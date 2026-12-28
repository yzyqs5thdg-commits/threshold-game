export const appOrigin = (): string => (process.env.APP_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");
/** Hour of the night, by the server's clock, when nightly runs become due. */
export const nightHour = (): number => { const h = Number(process.env.NIGHT_HOUR ?? 2); return Number.isInteger(h) && h >= 0 && h < 24 ? h : 2; };
export function sessionSecret(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing or too short. Run `npm run setup` or set it in .env.");
  return new TextEncoder().encode(s);
}
