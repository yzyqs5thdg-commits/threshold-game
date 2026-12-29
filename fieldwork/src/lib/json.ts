import type { z } from "zod";

/** Parses JSON text stored in the database and checks its shape. Returns the fallback on any problem. */
export function parseStored<T>(text: string | null | undefined, schema: z.ZodType<T>, fallback: T): T {
  if (!text) return fallback;
  try {
    const parsed = schema.safeParse(JSON.parse(text));
    return parsed.success ? parsed.data : fallback;
  } catch {
    return fallback;
  }
}
