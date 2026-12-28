import { describe, expect, it } from "vitest";
import { crawlSite } from "@/lib/crawl/crawler";
import { parseHtml, resolveLinks } from "@/lib/crawl/html";
import { parseRobots } from "@/lib/crawl/robots";
import { assertSafeUrl, isBlockedAddress, safeFetch, UnsafeUrlError, type SafeResponse } from "@/lib/crawl/safe-fetch";
import { detectWidgets } from "@/lib/crawl/widgets";

describe("robots.txt", () => {
  const robots = parseRobots(
    ["User-agent: *", "Disallow: /private", "Allow: /private/ok", "Disallow: /*.pdf$", "", "User-agent: FieldworkBot", "Disallow: /no-fieldwork"].join("\n"),
  );
  it("uses the group for our own user agent when there is one", () => {
    expect(robots.isAllowed("/no-fieldwork/page")).toBe(false);
    expect(robots.isAllowed("/private")).toBe(true);
  });
  it("falls back to the * group, longest match wins", () => {
    const r = parseRobots("User-agent: *\nDisallow: /private\nAllow: /private/ok\nDisallow: /*.pdf$");
    expect(r.isAllowed("/private/secret")).toBe(false);
    expect(r.isAllowed("/private/ok/page")).toBe(true);
    expect(r.isAllowed("/files/menu.pdf")).toBe(false);
    expect(r.isAllowed("/files/menu.pdf.html")).toBe(true);
    expect(r.isAllowed("/")).toBe(true);
  });
  it("treats an empty Disallow as allow all", () => {
    expect(parseRobots("User-agent: *\nDisallow:").isAllowed("/anything")).toBe(true);
  });
});

describe("HTML reader", () => {
  it("returns visible text, links and the title, and drops scripts and styles", () => {
    const page = parseHtml(
      `<html><head><title>Shop &amp; Co</title><style>p{color:red}</style></head><body>
       <!-- hidden --><h1>Hello</h1><p><strong>Refunds:</strong> within 2&nbsp;days</p>
       <script>var x = "<p>not text</p>";</script><a href="/menu">Menu</a><a href='mailto:a@b.com'>Mail</a></body></html>`,
    );
    expect(page.title).toBe("Shop & Co");
    expect(page.text).toContain("Refunds: within 2 days");
    expect(page.text).not.toContain("not text");
    expect(page.text).not.toContain("color:red");
    expect(page.links).toEqual(["/menu", "mailto:a@b.com"]);
  });
  it("survives broken and deeply nested markup", () => {
    const deep = "<div>".repeat(50_000) + "text" + "<script>never closed";
    expect(parseHtml(deep).text).toBe("text");
  });
  it("keeps only same-host page links", () => {
    const links = resolveLinks(["/a", "/a#top", "https://other.example/x", "/file.pdf", "tel:123", "b/"], "https://shop.example/dir/page");
    expect(links).toEqual(["https://shop.example/a", "https://shop.example/dir/b"]);
  });
});

describe("safe fetch", () => {
  it("blocks private and internal addresses", () => {
    for (const ip of ["127.0.0.1", "10.1.2.3", "172.16.0.9", "192.168.1.1", "169.254.169.254", "0.0.0.0", "100.64.0.1", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) {
      expect(isBlockedAddress(ip), ip).toBe(true);
    }
    for (const ip of ["93.184.216.34", "8.8.8.8", "2606:4700:4700::1111"]) expect(isBlockedAddress(ip), ip).toBe(false);
  });
  it("allows http and https only", () => {
    for (const url of ["ftp://example.com/", "file:///etc/passwd", "javascript:alert(1)", "gopher://example.com"]) {
      expect(() => assertSafeUrl(url), url).toThrow(UnsafeUrlError);
    }
    expect(assertSafeUrl("https://example.com/page").hostname).toBe("example.com");
  });
  it("refuses internal hosts written as addresses or names", () => {
    for (const url of ["http://127.0.0.1/", "http://localhost:8080/", "http://[::1]/", "http://192.168.0.10/admin", "http://printer.local/", "http://user:pass@example.com/", "http://169.254.169.254/latest/meta-data"]) {
      expect(() => assertSafeUrl(url), url).toThrow(UnsafeUrlError);
    }
  });
  it("lets through only the app's own demo pages on localhost", () => {
    expect(assertSafeUrl("http://localhost:3000/demo/juniper").pathname).toBe("/demo/juniper");
    expect(assertSafeUrl("http://localhost:3000/robots.txt").pathname).toBe("/robots.txt");
    expect(() => assertSafeUrl("http://localhost:3000/clients")).toThrow(UnsafeUrlError);
    expect(() => assertSafeUrl("http://localhost:3000/api/demo/juniper/mode")).toThrow(UnsafeUrlError);
    expect(() => assertSafeUrl("http://localhost:3001/demo/juniper")).toThrow(UnsafeUrlError);
  });
  it("refuses a host name that resolves to a loopback address", async () => {
    await expect(safeFetch("http://localhost.localdomain.invalid./", { timeoutMs: 3000 })).rejects.toThrow();
    await expect(safeFetch("http://127.0.0.1.nip.invalid/", { timeoutMs: 3000 })).rejects.toThrow();
  });
});

describe("widget detection", () => {
  it("spots known chat widgets and the demo bot", () => {
    const hits = detectWidgets(`<script src="https://widget.intercom.io/widget/abc"></script><div data-fieldwork-demo-bot="juniper"></div>`, "https://x.example/");
    expect(hits.map((h) => h.name)).toEqual(["Juniper demo assistant (built-in demo bot)", "Intercom"]);
    expect(hits[0].demo).toBe(true);
    expect(detectWidgets("<p>No chat here</p>", "https://x.example/")).toEqual([]);
  });
});

function fakeSite(pages: Record<string, string>, robots?: string) {
  const calls: { url: string; at: number }[] = [];
  let clock = 0;
  const fetcher = async (url: string): Promise<SafeResponse> => {
    calls.push({ url, at: clock });
    const u = new URL(url);
    if (u.pathname === "/robots.txt") {
      return robots === undefined
        ? { status: 404, headers: {}, body: "", finalUrl: url, truncated: false }
        : { status: 200, headers: { "content-type": "text/plain" }, body: robots, finalUrl: url, truncated: false };
    }
    const body = pages[u.pathname];
    if (body === undefined) return { status: 404, headers: { "content-type": "text/html" }, body: "", finalUrl: url, truncated: false };
    return { status: 200, headers: { "content-type": "text/html; charset=utf-8" }, body, finalUrl: url, truncated: false };
  };
  return {
    calls,
    options: {
      fetcher: fetcher as never,
      now: () => clock,
      sleep: async (ms: number) => {
        clock += ms;
      },
    },
  };
}

describe("crawler", () => {
  it("reads linked pages on the same host and obeys robots.txt", async () => {
    const site = fakeSite(
      {
        "/": `<a href="/a">A</a><a href="/secret">S</a><a href="https://elsewhere.example/">E</a>`,
        "/a": `<p>Page A</p><a href="/">home</a><a href="/missing">gone</a>`,
        "/secret": "<p>secret</p>",
      },
      "User-agent: *\nDisallow: /secret",
    );
    const result = await crawlSite("https://shop.example/", site.options);
    expect(result.pages.map((p) => new URL(p.url).pathname)).toEqual(["/", "/a"]);
    expect(result.skipped).toEqual([
      { url: "https://shop.example/secret", reason: "Blocked by robots.txt" },
      { url: "https://shop.example/missing", reason: "The site answered with status 404" },
    ]);
    expect(result.robots).toBe("found");
    expect(site.calls.some((c) => c.url.includes("elsewhere"))).toBe(false);
    expect(site.calls.some((c) => c.url.endsWith("/secret"))).toBe(false);
  });

  it("stops at 25 pages and waits a second between requests", async () => {
    const pages: Record<string, string> = {};
    for (let i = 0; i < 40; i++) pages[`/p${i}`] = `<a href="/p${i + 1}">next</a>`;
    pages["/"] = `<a href="/p0">start</a>`;
    const site = fakeSite(pages);
    const result = await crawlSite("https://shop.example/", site.options);
    expect(result.pages).toHaveLength(25);
    expect(result.hitPageCap).toBe(true);
    for (let i = 1; i < site.calls.length; i++) {
      expect(site.calls[i].at - site.calls[i - 1].at).toBeGreaterThanOrEqual(1000);
    }
  });

  it("crawls nothing when robots.txt cannot be read", async () => {
    const fetcher = async (url: string): Promise<SafeResponse> => ({
      status: url.endsWith("/robots.txt") ? 503 : 200,
      headers: { "content-type": "text/html" },
      body: "<p>hi</p>",
      finalUrl: url,
      truncated: false,
    });
    const result = await crawlSite("https://shop.example/", { fetcher: fetcher as never, delayMs: 0 });
    expect(result.pages).toHaveLength(0);
    expect(result.robots).toBe("unreadable");
  });

  it("refuses to start on an internal address", async () => {
    const result = await crawlSite("http://192.168.1.20/", { delayMs: 0 });
    expect(result.pages).toHaveLength(0);
    expect(result.skipped[0].reason).toMatch(/private or internal/);
  });
});
