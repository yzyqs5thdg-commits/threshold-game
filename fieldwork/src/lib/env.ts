import path from "node:path";

export function appOrigin(): string {
  return (process.env.APP_ORIGIN || "http://localhost:3000").replace(/\/+$/, "");
}

export type ModelMode = "live" | "offline";

/** "live" calls the Anthropic API. "offline" uses the built-in stand-in (tests and practice runs). */
export function modelMode(): ModelMode {
  const forced = process.env.FIELDWORK_MODEL;
  if (forced === "offline" || forced === "live") return forced;
  return process.env.ANTHROPIC_API_KEY ? "live" : "offline";
}

export function dataDir(): string {
  return process.env.FIELDWORK_DATA_DIR || path.join(process.cwd(), "data");
}

export function sessionSecret(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    throw new Error("SESSION_SECRET is missing or too short. Run `npm run setup` or set it in .env.");
  }
  return new TextEncoder().encode(s);
}
