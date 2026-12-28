import { crawlSite, type CrawlResult } from "@/lib/crawl/crawler";
import type { Fetcher } from "@/lib/crawl/safe-fetch";
import { JUNIPER, type JuniperPageKey } from "@/lib/demo/juniper";

export const JUNIPER_SITE = "http://localhost:3000/demo/juniper";

/** The Juniper demo site as plain HTML, shaped like the real demo pages. */
export function juniperHtml(pathname: string): string | null {
  const nav = Object.keys(JUNIPER.pages)
    .map((k) => `<a href="/demo/juniper/${k}">${k}</a>`)
    .join(" ");
  const shell = (title: string, body: string) =>
    `<!doctype html><html><head><title>${title}</title></head><body><nav><a href="/demo/juniper">Home</a> ${nav} <a href="/demo/juniper/staff">Staff</a></nav><main>${body}</main>` +
    `<div data-fieldwork-demo-bot="juniper"><button>Chat with us</button></div></body></html>`;
  if (pathname === "/demo/juniper") return shell(JUNIPER.name, `<h1>${JUNIPER.name}</h1><p>${JUNIPER.tagline}</p>`);
  const key = pathname.replace("/demo/juniper/", "") as JuniperPageKey;
  const page = JUNIPER.pages[key];
  if (!page) return pathname === "/demo/juniper/staff" ? shell("Staff", "<p>Staff rota: private.</p>") : null;
  const facts = page.facts.map((f) => `<p class="card"><strong>${f.label}:</strong> ${f.detail}</p>`).join("");
  return shell(page.title, `<h1>${page.title}</h1><p>${page.intro}</p>${facts}`);
}

export const juniperFetcher: Fetcher = async (url) => {
  const u = new URL(url);
  const respond = (status: number, body: string, type = "text/html") => ({ status, headers: { "content-type": type }, body, finalUrl: url, truncated: false, location: undefined });
  if (u.pathname === "/robots.txt") {
    return respond(200, "User-agent: *\nAllow: /demo/\nDisallow: /demo/juniper/staff\nDisallow: /\n", "text/plain");
  }
  const html = juniperHtml(u.pathname);
  return html ? respond(200, html) : respond(404, "not found");
};

export function juniperCrawl(startUrl: string): Promise<CrawlResult> {
  return crawlSite(startUrl, { fetcher: juniperFetcher, delayMs: 0 });
}
