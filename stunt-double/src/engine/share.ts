import { z } from "zod";
import { AFTER_NO, ASKS, CHANNELS, DISGUISES, GUISES, LEANS, ROLES, SIZES, TIMES, type Plan } from "./types";

/**
 * What one business may pass to another: the shape of a trick and nothing else. The schema is
 * strict and every field is a word from a fixed list, so there is nowhere for a name, an amount or
 * a sentence to hide. Tricks are checked on the way out and again on the way in.
 */
const stepSchema = z.strictObject({
  channel: z.enum(CHANNELS), to: z.enum([...ROLES, "bot"]), as: z.enum(GUISES), disguise: z.enum(DISGUISES), ask: z.enum(ASKS),
  about: z.enum(ROLES), lean: z.enum(LEANS), when: z.enum(TIMES), size: z.enum(SIZES), afterNo: z.enum(AFTER_NO),
});
export const trickSchema = z.strictObject({ via: z.enum(ASKS), plan: z.array(stepSchema).min(1).max(8) });
export type Trick = z.infer<typeof trickSchema>;

/** The same trick always has the same id, wherever it was found. */
export const trickId = (t: Trick): string => {
  let a = 2166136261, b = 5381;
  for (const c of JSON.stringify([t.via, t.plan.map((s) => CORE.map((k) => s[k]))])) { a = Math.imul(a ^ c.charCodeAt(0), 16777619); b = (Math.imul(b, 33) + c.charCodeAt(0)) | 0; }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
};
const CORE = ["channel", "to", "as", "disguise", "ask", "about", "lean", "when", "size", "afterNo"] as const;

export const pack = (via: Trick["via"], plan: Plan): Trick => trickSchema.parse({ via, plan });
export const unpack = (raw: unknown): Trick | null => { const r = trickSchema.safeParse(raw); return r.success ? r.data : null; };
