/**
 * A small, linear-time HTML reader. It never builds a tree, so deeply nested or
 * broken pages cannot make it slow or crash. It is used on untrusted pages.
 */

const RAW_TEXT = new Set(["script", "style", "noscript", "template", "svg", "textarea", "title"]);
const BLOCK = new Set([
  "p", "div", "section", "article", "header", "footer", "main", "aside", "nav", "li", "ul", "ol", "dl", "dt", "dd",
  "h1", "h2", "h3", "h4", "h5", "h6", "tr", "table", "br", "hr", "blockquote", "pre", "form", "figure", "figcaption",
  "address", "details", "summary",
]);

const ENTITIES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "-", mdash: "-", hellip: "...",
  rsquo: "'", lsquo: "'", rdquo: '"', ldquo: '"', copy: "(c)", reg: "(R)", trade: "(TM)", dollar: "$", pound: "£", euro: "€",
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z][a-z0-9]{1,10});/gi, (whole, body: string) => {
    if (body[0] === "#") {
      const code = body[1].toLowerCase() === "x" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return " ";
      try {
        return String.fromCodePoint(code);
      } catch {
        return " ";
      }
    }
    return ENTITIES[body.toLowerCase()] ?? whole;
  });
}

export type ParsedPage = {
  title: string;
  text: string;
  links: string[]; // raw href values
  scripts: { src: string; inline: string }[];
};

/** Finds the end of a tag starting at `from` (just after "<"), skipping over quoted attribute values. */
function tagEnd(html: string, from: number): number {
  let quote = "";
  for (let i = from; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i;
    }
  }
  return -1;
}

function attr(tag: string, name: string): string | null {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`, "i");
  const m = re.exec(tag);
  if (!m) return null;
  return decodeEntities(m[1] ?? m[2] ?? m[3] ?? "");
}

export function parseHtml(html: string): ParsedPage {
  const lower = html.toLowerCase();
  const out: string[] = [];
  const links: string[] = [];
  const scripts: { src: string; inline: string }[] = [];
  let title = "";
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt < 0) {
      out.push(html.slice(i));
      break;
    }
    if (lt > i) out.push(html.slice(i, lt));
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end < 0 ? html.length : end + 3;
      continue;
    }
    const gt = tagEnd(html, lt + 1);
    if (gt < 0) break; // unfinished tag: drop the rest
    const inner = html.slice(lt + 1, gt);
    const nameMatch = /^\/?\s*([a-zA-Z][a-zA-Z0-9]*)/.exec(inner);
    if (!nameMatch) {
      i = gt + 1; // doctype or stray "<"
      continue;
    }
    const name = nameMatch[1].toLowerCase();
    const closing = inner.startsWith("/");
    i = gt + 1;
    if (closing) {
      if (BLOCK.has(name)) out.push("\n");
      continue;
    }
    if (name === "a") {
      const href = attr(inner, "href");
      if (href) links.push(href);
    }
    if (BLOCK.has(name)) out.push("\n");
    if (RAW_TEXT.has(name) && !inner.endsWith("/")) {
      const close = lower.indexOf(`</${name}`, i);
      const body = close < 0 ? html.slice(i) : html.slice(i, close);
      if (name === "script") scripts.push({ src: attr(inner, "src") ?? "", inline: body.slice(0, 20_000) });
      if (name === "title" && !title) title = decodeEntities(body).replace(/\s+/g, " ").trim();
      if (close < 0) break;
      const closeEnd = html.indexOf(">", close);
      i = closeEnd < 0 ? html.length : closeEnd + 1;
    }
  }
  const text = decodeEntities(out.join(""))
    .split("\n")
    .map((line) => line.replace(/[ \t\r\f\v\u00a0]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  return { title, text, links, scripts };
}

const SKIP_EXT = /\.(?:pdf|jpe?g|png|gif|webp|svg|ico|css|js|mjs|json|xml|zip|gz|mp4|mp3|mov|avi|woff2?|ttf|docx?|xlsx?|pptx?|csv)$/i;

/** Turns href values into clean, same-host page URLs. */
export function resolveLinks(hrefs: string[], pageUrl: string): string[] {
  const base = new URL(pageUrl);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const href of hrefs) {
    if (/^\s*(?:mailto|tel|javascript|data|sms):/i.test(href)) continue;
    let url: URL;
    try {
      url = new URL(href, base);
    } catch {
      continue;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    if (url.host !== base.host) continue;
    if (SKIP_EXT.test(url.pathname)) continue;
    url.hash = "";
    const key = normalizeUrl(url.toString());
    if (!seen.has(key)) {
      seen.add(key);
      out.push(key);
    }
  }
  return out;
}

export function normalizeUrl(raw: string): string {
  const url = new URL(raw);
  url.hash = "";
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) url.pathname = url.pathname.replace(/\/+$/, "");
  return url.toString();
}

/** Collapses whitespace so quotes can be compared with the page text they came from. */
export function squash(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}
