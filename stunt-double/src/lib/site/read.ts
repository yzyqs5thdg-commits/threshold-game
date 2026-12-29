import type { Seen, SiteReading } from "../../ui/builder";
import { normalizeUrl, parseHtml, resolveLinks, squash } from "./html";
import { ALLOW_ALL, DISALLOW_ALL, parseRobots, type Robots } from "./robots";
import { UnsafeUrlError, safeFetch, type Fetcher } from "./safe-fetch";

/**
 * Reads a few public pages the way the crew would, and says what they give away. Page text is only
 * ever searched, never obeyed: nothing here runs a model or acts on what a page says. It reports
 * what it found with the words it found, and never says "no", since not finding something on a few
 * pages does not mean it is not there.
 */
const MAX_PAGES = 7;
const WORTH: [RegExp, number][] = [[/team|staff|people|meet|who-we-are|crew/i, 5], [/about|story|history|founder/i, 4], [/supplier|partner|source|sourcing|ingredient|producer/i, 4], [/contact|press|news|podcast|interview/i, 2], [/blog/i, 1]];
const worth = (url: string) => WORTH.reduce((n, [re, w]) => n + (re.test(new URL(url).pathname) ? w : 0), 0);

const CHAT = /widget\.intercom\.io|js\.intercomcdn\.com|js\.driftt\.com|code\.tidio\.co|static\.zdassets\.com\/ekr|v2\.zopim\.com|client\.crisp\.chat|embed\.tawk\.to|js\.usemessages\.com|cdn\.livechatinc\.com|wchat\.freshchat\.com|chatbase\.co\/embed|cdn\.botpress\.cloud|cdn\.voiceflow\.com\/widget|config\.gorgias\.chat|static\.olark\.com|widget\.manychat\.com|widget\.kommunicate\.io|cdn\.landbot\.io|static\.ada\.support|podium\.com\/widget|birdeye\.com\/embed/i;
const VIDEO = /(?:youtube(?:-nocookie)?\.com\/embed|player\.vimeo\.com\/video|fast\.wistia\.|<video[\s>]|open\.spotify\.com\/embed\/episode|podcasts\.apple\.com)/i;

const NAME = "[A-Z][a-z]{1,15}(?:[ -][A-Z]['’]?[A-Za-z]{1,18}){1,2}";
const TITLE = "(?:co-?owner|owner|co-?founder|founder|president|director|general manager|office manager|practice manager|manager|bookkeeper|accountant|controller|head baker|head chef|chef|baker|dentist|receptionist|reception|hygienist|veterinarian|stylist|partner|principal|pastor|treasurer|secretary|foreman|lead plumber|electrician)";
const STAFF = [new RegExp(`\\b(${NAME})\\s*(?:[,|\\n:-]|is (?:our|the))\\s*(?:our |the )?(?:[A-Za-z]+ ){0,2}?${TITLE}\\b`, "i"), new RegExp(`\\b${TITLE}s?\\s*[,|\\n:-]?\\s*(${NAME})\\b`, "i"), new RegExp(`\\b(?:founded|started|run|owned|opened) by (?:[a-z]+ ){0,3}?(${NAME})\\b`, "i")];
const SUPPLIER = /\b(?:supplied by|supplies from|sourced from|we (?:buy|source|get)[^.\n]{0,50} from|our suppliers? (?:is|are|include)|suppliers? include)\s+(?:the )?([A-Z][\w&'’]+(?: [A-Z&][\w&'’]*){0,4})/;
/** The name patterns ignore case so titles can be written any way, so the name itself is checked again here. */
const properName = (s: string) => new RegExp(`^${NAME}$`).test(s) && !/^(?:Our|The|Meet|About|Contact|Home|Your|We|New|Read|View|Learn|Book|Call|Shop|All|More|Opening|General|Office|Head)\b/.test(s);

const redact = (s: string) => s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]").replace(/(?:\+?\d[\s().-]*){7,}/g, "[number] ").replace(/[<>{}"]/g, "");
/** The words around a match, on one line, with contact details taken out. */
function around(text: string, at: number, length: number): string {
  const from = Math.max(0, at - 40), to = Math.min(text.length, at + length + 50);
  const cut = redact(squash(text.slice(from, to)));
  return `${from > 0 ? "..." : ""}${cut.replace(from > 0 ? /^\S*\s/ : /^/, "").replace(to < text.length ? /\s\S*$/ : /$/, "")}${to < text.length ? "..." : ""}`;
}

export function readPage(html: string, url: string): Seen[] {
  const page = parseHtml(html), out: Seen[] = [], path = new URL(url).pathname, where = `${new URL(url).host}${path === "/" ? "" : path}`;
  for (const re of STAFF) {
    const all = page.text.matchAll(new RegExp(re.source, "gi"));
    const m = [...all].slice(0, 60).find((x) => properName(x[1]!));
    if (m) { out.push({ key: "website.namesStaff", value: true, says: "The website names someone who works there", page: where, excerpt: around(page.text, m.index, m[0].length) }); break; }
  }
  const s = SUPPLIER.exec(page.text);
  if (s) out.push({ key: "website.namesSuppliers", value: true, says: "The website names a supplier", page: where, excerpt: around(page.text, s.index, s[0].length) });
  const about = /\b(?:owner|founder|our story|meet |interview)\b/i.exec(page.text);
  if (VIDEO.test(html) && about) out.push({ key: "website.bossOnVideo", value: true, says: "There is a video or podcast on a page about the owner or the story", page: where, excerpt: around(page.text, about.index, about[0].length) });
  const c = CHAT.exec(html);
  if (c) out.push({ key: "chatbot.on", value: true, says: "The website loads a chat widget", page: where, excerpt: c[0] });
  return out;
}

function nameOf(html: string): string | undefined {
  const og = /<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']{2,60})["']/i.exec(html)?.[1];
  const title = parseHtml(html).title.split(/\s+[|\u2013\u2014-]\s+/).map((x) => x.trim()).filter((x) => x && !/^(?:home|welcome)$/i.test(x));
  return (og ?? title[0])?.replace(/^welcome to /i, "").slice(0, 60) || undefined;
}

export async function readSite(raw: string, o: { fetcher?: Fetcher; pause?: number; patience?: number } = {}): Promise<SiteReading> {
  const fetcher = o.fetcher ?? safeFetch, pause = o.pause ?? 250, end = Date.now() + (o.patience ?? 25_000);
  const no = (message: string): SiteReading => ({ ok: false, message, pages: 0, seen: [] });
  let start: string;
  try { const t = raw.trim(); start = normalizeUrl(/^https?:\/\//i.test(t) ? t : `https://${t}`); if (!new URL(start).hostname.includes(".")) throw new Error(); } catch { return no("That does not look like a web address. Try something like yourbusiness.com."); }

  let robots: Robots = ALLOW_ALL;
  try {
    const r = await fetcher(`${new URL(start).origin}/robots.txt`, { maxBytes: 200_000, timeoutMs: 8000 });
    if (r.status >= 200 && r.status < 300) robots = parseRobots(r.body); else if (r.status >= 500) robots = DISALLOW_ALL;
  } catch (e) { return no(e instanceof UnsafeUrlError ? e.message : "We could not reach that site. Check the address, or answer the questions by hand."); }

  const queue = [start], met = new Set(queue), found = new Map<string, Seen>();
  let pages = 0, name: string | undefined, barred = false;
  while (queue.length && pages < MAX_PAGES && Date.now() < end) {
    // The home page first, then whichever page a thief would open next.
    queue.sort((a, b) => (a === start ? -1 : b === start ? 1 : worth(b) - worth(a)));
    const url = queue.shift()!, u = new URL(url);
    if (!robots.isAllowed(u.pathname + u.search)) { barred = true; continue; }
    try {
      const r = await fetcher(url, { maxBytes: 1_000_000, timeoutMs: 8000 });
      const bare = (h: string) => h.replace(/^www\./, "");
      if (bare(new URL(r.finalUrl).host) !== bare(u.host) || r.status < 200 || r.status >= 300 || !/text\/html|application\/xhtml/i.test(r.headers["content-type"] ?? "")) continue;
      pages++;
      if (url === start) name = nameOf(r.body);
      for (const s of readPage(r.body, r.finalUrl)) if (!found.has(s.key)) found.set(s.key, s);
      for (const l of resolveLinks(parseHtml(r.body).links, r.finalUrl)) if (!met.has(l) && worth(l) > 0 && met.size < 200) { met.add(l); queue.push(l); }
    } catch { /* one page that will not load is not worth stopping for */ }
    if (pause) await new Promise((ok) => setTimeout(ok, pause));
  }
  if (!pages) return no(barred ? "That site asks automated readers to stay out, so we did. You can answer the questions by hand." : "We could not read any pages there. You can answer the questions by hand.");
  return { ok: true, name, pages, seen: [...found.values()] };
}
