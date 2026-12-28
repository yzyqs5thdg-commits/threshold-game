export const appOrigin = (): string => (process.env.APP_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");
/** Hour of the night, by the server's clock, when nightly runs become due. */
export const nightHour = (): number => { const h = Number(process.env.NIGHT_HOUR ?? 2); return Number.isInteger(h) && h >= 0 && h < 24 ? h : 2; };
/** Locks what is saved about each business. Without it nothing saved can be read, by us or by anyone else. */
export function dataKey(): Buffer {
  const k = process.env.DATA_KEY ?? "";
  if (!/^[0-9a-f]{64}$/i.test(k)) throw new Error("DATA_KEY is missing or is not 64 hex characters. Run `npm run setup` or set it in .env.");
  return Buffer.from(k, "hex");
}
export function sessionSecret(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or too short. Run `npm run setup` or set it in .env.");
  return new TextEncoder().encode(s);
}
