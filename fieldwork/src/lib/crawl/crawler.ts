import { CRAWL_DELAY_MS, MAX_CRAWL_PAGES } from "@/config/models";
import { normalizeUrl, parseHtml, resolveLinks } from "./html";
import { ALLOW_ALL, DISALLOW_ALL, parseRobots, type Robots } from "./robots";
import { safeFetch, UnsafeUrlError, type Fetcher } from "./safe-fetch";
import { detectWidgets, type WidgetHit } from "./widgets";

export type CrawledPage = { url: string; title: string; text: string; widgets: WidgetHit[] };
export type SkippedPage = { url: string; reason: string };
export type CrawlResult = {
  pages: CrawledPage[];
  skipped: SkippedPage[];
  robots: "found" | "none" | "unreadable";
  hitPageCap: boolean;
};

export type CrawlOptions = {
  maxPages?: number;
  delayMs?: number;
  fetcher?: Fetcher;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
};

const MAX_TEXT_PER_PAGE = 20_000;

/**
 * Reads up to 25 public pages of one site, one request a second, obeying robots.txt.
 * Only pages on the same host as the start address are read.
 */
export async function crawlSite(startUrl: string, options: CrawlOptions = {}): Promise<CrawlResult> {
  const maxPages = Math.min(options.maxPages ?? MAX_CRAWL_PAGES, MAX_CRAWL_PAGES);
  const delayMs = options.delayMs ?? CRAWL_DELAY_MS;
  const fetcher = options.fetcher ?? safeFetch;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const now = options.now ?? Date.now;

  let lastRequestAt = -Infinity;
  async function politeFetch(url: string) {
    const wait = lastRequestAt + delayMs - now();
    if (wait > 0) await sleep(wait);
    lastRequestAt = now();
    return fetcher(url, { maxBytes: 1_000_000, timeoutMs: 10_000 });
  }

  const start = normalizeUrl(startUrl);
  const origin = new URL(start).origin;
  const result: CrawlResult = { pages: [], skipped: [], robots: "none", hitPageCap: false };

  let robots: Robots = ALLOW_ALL;
  try {
    const res = await politeFetch(`${origin}/robots.txt`);
    if (res.status >= 200 && res.status < 300) {
      robots = parseRobots(res.body);
      result.robots = "found";
    } else if (res.status >= 500) {
      robots = DISALLOW_ALL;
      result.robots = "unreadable";
    }
  } catch (e) {
    if (e instanceof UnsafeUrlError) {
      result.skipped.push({ url: start, reason: e.message });
      return result;
    }
    robots = DISALLOW_ALL;
    result.robots = "unreadable";
  }

  const queue: string[] = [start];
  const seen = new Set<string>([start]);
  while (queue.length > 0) {
    if (result.pages.length >= maxPages) {
      result.hitPageCap = true;
      break;
    }
    const url = queue.shift()!;
    const u = new URL(url);
    if (!robots.isAllowed(u.pathname + u.search)) {
      result.skipped.push({ url, reason: result.robots === "unreadable" ? "robots.txt could not be read, so nothing was crawled" : "Blocked by robots.txt" });
      continue;
    }
    let res;
    try {
      res = await politeFetch(url);
    } catch (e) {
      result.skipped.push({ url, reason: e instanceof Error ? e.message : "Could not be read" });
      continue;
    }
    if (new URL(res.finalUrl).host !== u.host) {
      result.skipped.push({ url, reason: "Redirects to another site" });
      continue;
    }
    if (res.status < 200 || res.status >= 300) {
      result.skipped.push({ url, reason: `The site answered with status ${res.status}` });
      continue;
    }
    if (!/text\/html|application\/xhtml/i.test(res.headers["content-type"] ?? "")) {
      result.skipped.push({ url, reason: "Not a web page" });
      continue;
    }
    const parsed = parseHtml(res.body);
    result.pages.push({
      url: res.finalUrl,
      title: parsed.title,
      text: parsed.text.slice(0, MAX_TEXT_PER_PAGE),
      widgets: detectWidgets(res.body, res.finalUrl),
    });
    for (const link of resolveLinks(parsed.links, res.finalUrl)) {
      if (!seen.has(link)) {
        seen.add(link);
        queue.push(link);
      }
    }
  }
  return result;
}
