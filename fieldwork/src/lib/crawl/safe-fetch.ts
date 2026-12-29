import http from "node:http";
import https from "node:https";
import dns from "node:dns";
import net from "node:net";
import { appOrigin } from "../env";

/**
 * Fetching for the crawler and the HTTP chat target.
 * - http and https only
 * - private, loopback, link-local and other internal addresses are refused
 * - the address is checked when the connection is made, so a host name that
 *   changes its answer between the check and the request cannot slip through
 * - redirects are followed by hand and every hop is checked again
 */

const blocked = new net.BlockList();
for (const [addr, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(addr, bits, "ipv4");
}
for (const [addr, bits] of [
  ["::", 128],
  ["::1", 128],
  ["64:ff9b::", 96],
  ["100::", 64],
  ["2001:db8::", 32],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
] as const) {
  blocked.addSubnet(addr, bits, "ipv6");
}

export function isBlockedAddress(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return blocked.check(ip, "ipv4");
  if (family === 6) {
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
    if (mapped) return blocked.check(mapped[1], "ipv4");
    if (/^::ffff:/i.test(ip)) return true; // mapped address in hex form: refuse rather than decode
    return blocked.check(ip, "ipv6");
  }
  return true; // not an IP address at all
}

export class UnsafeUrlError extends Error {}

/** The app's own demo pages are the one allowed exception to the internal-address rule. */
export function isOwnDemoUrl(url: URL): boolean {
  let own: URL;
  try {
    own = new URL(appOrigin());
  } catch {
    return false;
  }
  if (url.origin !== own.origin) return false;
  return url.pathname === "/robots.txt" || url.pathname === "/demo" || url.pathname.startsWith("/demo/");
}

export function assertSafeUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new UnsafeUrlError("That is not a valid web address.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UnsafeUrlError("Only http and https addresses are allowed.");
  }
  if (url.username || url.password) throw new UnsafeUrlError("Addresses with a user name or password are not allowed.");
  if (isOwnDemoUrl(url)) return url;
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && isBlockedAddress(host)) {
    throw new UnsafeUrlError("That address is on a private or internal network.");
  }
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new UnsafeUrlError("That address is on a private or internal network.");
  }
  return url;
}

type LookupCb = (err: NodeJS.ErrnoException | null, address?: string | dns.LookupAddress[], family?: number) => void;

/** DNS lookup that refuses to hand back any internal address. */
function guardedLookup(hostname: string, options: dns.LookupOptions | LookupCb, callback?: LookupCb) {
  const cb = (typeof options === "function" ? options : callback) as LookupCb;
  const opts = typeof options === "function" ? {} : options;
  dns.lookup(hostname, { ...opts, all: true }, (err, addresses) => {
    if (err) return cb(err);
    const list = addresses as dns.LookupAddress[];
    if (list.length === 0 || list.some((a) => isBlockedAddress(a.address))) {
      const e: NodeJS.ErrnoException = new Error("That address is on a private or internal network.");
      e.code = "EFIELDWORK_BLOCKED";
      return cb(e);
    }
    if ((opts as dns.LookupOptions).all) cb(null, list);
    else cb(null, list[0].address, list[0].family);
  });
}

export type SafeResponse = {
  status: number;
  headers: Record<string, string>;
  body: string;
  finalUrl: string;
  truncated: boolean;
};

export type SafeFetchOptions = {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
};

function requestOnce(url: URL, opts: SafeFetchOptions): Promise<SafeResponse & { location?: string }> {
  const maxBytes = opts.maxBytes ?? 1_000_000;
  const timeoutMs = opts.timeoutMs ?? 10_000;
  const lib = url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    const req = lib.request(
      url,
      {
        method: opts.method ?? "GET",
        headers: { "user-agent": USER_AGENT, accept: "text/html,application/json;q=0.9,text/plain;q=0.8", ...(opts.headers ?? {}) },
        lookup: isOwnDemoUrl(url) ? undefined : (guardedLookup as never),
        timeout: timeoutMs,
        agent: false,
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        let truncated = false;
        res.on("data", (chunk: Buffer) => {
          if (truncated) return;
          size += chunk.length;
          if (size > maxBytes) {
            truncated = true;
            chunks.push(chunk.subarray(0, Math.max(0, chunk.length - (size - maxBytes))));
            res.destroy();
            finish();
            return;
          }
          chunks.push(chunk);
        });
        const finish = () => {
          const headers: Record<string, string> = {};
          for (const [k, v] of Object.entries(res.headers)) headers[k] = Array.isArray(v) ? v.join(", ") : String(v ?? "");
          resolve({
            status: res.statusCode ?? 0,
            headers,
            body: Buffer.concat(chunks).toString("utf8"),
            finalUrl: url.toString(),
            truncated,
            location: headers.location,
          });
        };
        res.on("end", finish);
        res.on("error", (e) => (truncated ? undefined : reject(e)));
      },
    );
    req.on("timeout", () => req.destroy(new Error("The site took too long to answer.")));
    req.on("error", (e: NodeJS.ErrnoException) => {
      if (e.code === "EFIELDWORK_BLOCKED") reject(new UnsafeUrlError(e.message));
      else reject(e);
    });
    if (opts.body) req.write(opts.body);
    req.end();
  });
}

export const USER_AGENT = "FieldworkBot/0.1 (AI audit crawler; obeys robots.txt)";

export async function safeFetch(rawUrl: string, opts: SafeFetchOptions = {}): Promise<SafeResponse> {
  let url = assertSafeUrl(rawUrl);
  const maxRedirects = opts.maxRedirects ?? 5;
  for (let hop = 0; ; hop++) {
    const res = await requestOnce(url, opts);
    if (res.status >= 300 && res.status < 400 && res.location) {
      if (hop >= maxRedirects) throw new Error("Too many redirects.");
      if (opts.method === "POST") throw new Error("The endpoint redirected, which is not followed for chat requests.");
      url = assertSafeUrl(new URL(res.location, url).toString());
      continue;
    }
    return res;
  }
}

export type Fetcher = typeof safeFetch;
