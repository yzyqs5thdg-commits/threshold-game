/** A small in-memory limit. Enough for one server; several servers would need a shared store. */
const seen = new Map<string, number[]>();
export function tooMany(key: string, most: number, within: number, now = Date.now()): boolean {
  const hits = (seen.get(key) ?? []).filter((t) => t > now - within);
  hits.push(now);
  seen.set(key, hits);
  if (seen.size > 5000) for (const [k, v] of seen) if ((v.at(-1) ?? 0) < now - within) seen.delete(k);
  return hits.length > most;
}
