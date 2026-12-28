import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes } from "node:crypto";
import { dataKey } from "./env";

/**
 * Everything that would help someone rob a business is locked before it reaches the database: the answers, the
 * reports, the amounts, the alerts and the changes. The key is not in the database, so a stolen database or backup
 * cannot be read. Each org has its own key, made from DATA_KEY, so a row copied to another org does not open there.
 */
export type Kind = "name" | "business" | "report" | "progress" | "summary" | "change" | "before" | "alert" | "trick";
/** The shared pool has its own key, like an org. */
export const POOL_KEY = "shared-pool";
const MARK = "v1.";
const derive = (org: string, use: string) => { if (!org) throw new Error("A lock needs an org id."); return Buffer.from(hkdfSync("sha256", dataKey(), "", `stunt-double:${use}:${org}`, 32)); };

export const isLocked = (s: string) => s.startsWith(MARK);
/** AES-256-GCM. The kind is bound in, so a locked value cannot be moved to another column either. */
export function lock(org: string, kind: Kind, value: string): string {
  const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", derive(org, "lock"), iv); c.setAAD(Buffer.from(kind));
  const body = Buffer.concat([c.update(value, "utf8"), c.final()]);
  return MARK + Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}
/** Throws if the value was changed, was locked with another key, or was never locked. */
export function unlock(org: string, kind: Kind, value: string): string {
  const b = isLocked(value) ? Buffer.from(value.slice(MARK.length), "base64url") : null;
  if (!b || b.length < 28) throw new Error(`A saved ${kind} is not locked the way it should be.`);
  try {
    const d = createDecipheriv("aes-256-gcm", derive(org, "lock"), b.subarray(0, 12), { authTagLength: 16 }); d.setAAD(Buffer.from(kind)); d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch { throw new Error(`A saved ${kind} could not be unlocked. DATA_KEY may not be the one it was saved with.`); }
}
export const lockJson = (org: string, kind: Kind, value: unknown) => lock(org, kind, JSON.stringify(value));
export const unlockJson = <T = unknown>(org: string, kind: Kind, value: string): T => JSON.parse(unlock(org, kind, value)) as T;
/** Turns an id that says something into one that does not, the same way every time, so rows can still be matched. */
export const blind = (org: string, id: string) => createHmac("sha256", derive(org, "blind")).update(id).digest("base64url");

export interface Summary { ways: number; worst: number }
export interface AlertBody { via: string; rate: number; taken: number; records: number }
