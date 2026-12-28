import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * The only door to legal content. Everything the app shows about laws and controls
 * comes from fieldwork-data.json through this file. Nothing here adds or rewords it.
 *
 * ASSUMED SHAPE. The real file was not available when this was written (see DECISIONS.md).
 * If the real file differs, change RawSchema and toLegalData below and nothing else.
 */

const Id = z.string().min(1);

const RawSchema = z.object({
  checkedOn: z.string().min(1),
  jurisdictions: z.array(z.object({ id: Id, name: z.string().min(1) })),
  uses: z.array(z.object({ id: Id, name: z.string().min(1) })),
  laws: z.array(
    z.object({
      id: Id,
      name: z.string().min(1),
      jurisdictionIds: z.array(Id),
      useIds: z.array(Id).default([]),
      summary: z.string().optional(),
      url: z.string().optional(),
    }),
  ),
  controls: z.array(
    z.object({
      id: Id,
      name: z.string().min(1),
      lawIds: z.array(Id),
      severity: z.enum(["high", "medium", "low"]),
      ownerQuestion: z.string().min(1),
    }),
  ),
});

export type Severity = "high" | "medium" | "low";
export type Jurisdiction = { id: string; name: string };
export type Use = { id: string; name: string };
export type Law = { id: string; name: string; jurisdictionIds: string[]; useIds: string[]; summary?: string; url?: string };
export type Control = { id: string; name: string; lawIds: string[]; severity: Severity; ownerQuestion: string };
export type LegalData = {
  checkedOn: string;
  jurisdictions: Jurisdiction[];
  uses: Use[];
  laws: Law[];
  controls: Control[];
};

export type LegalLoad = { ok: true; data: LegalData; file: string } | { ok: false; reason: string; file: string };

function toLegalData(raw: z.infer<typeof RawSchema>): LegalData {
  return {
    checkedOn: raw.checkedOn,
    jurisdictions: raw.jurisdictions,
    uses: raw.uses,
    laws: raw.laws,
    controls: raw.controls,
  };
}

function crossCheck(d: LegalData): string | null {
  const j = new Set(d.jurisdictions.map((x) => x.id));
  const u = new Set(d.uses.map((x) => x.id));
  const l = new Set(d.laws.map((x) => x.id));
  for (const law of d.laws) {
    for (const id of law.jurisdictionIds) if (!j.has(id)) return `Law ${law.id} names an unknown jurisdiction: ${id}`;
    for (const id of law.useIds) if (!u.has(id)) return `Law ${law.id} names an unknown use: ${id}`;
  }
  for (const c of d.controls) {
    for (const id of c.lawIds) if (!l.has(id)) return `Control ${c.id} names an unknown law: ${id}`;
  }
  return null;
}

export function legalDataFile(): string {
  return process.env.FIELDWORK_DATA_FILE
    ? path.resolve(process.env.FIELDWORK_DATA_FILE)
    : path.join(process.cwd(), "fieldwork-data.json");
}

let cache: { file: string; mtimeMs: number; result: LegalLoad } | null = null;

export function parseLegalData(text: string, file = "(text)"): LegalLoad {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: "The legal data file is not valid JSON.", file };
  }
  const parsed = RawSchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      reason: `The legal data file does not have the expected shape (${first.path.join(".") || "top level"}: ${first.message}).`,
      file,
    };
  }
  const data = toLegalData(parsed.data);
  const problem = crossCheck(data);
  if (problem) return { ok: false, reason: problem, file };
  return { ok: true, data, file };
}

/** Loads the legal data file. Never throws, so pages can show a clear message when it is missing. */
export function loadLegalData(): LegalLoad {
  const file = legalDataFile();
  let stat: fs.Stats;
  try {
    stat = fs.statSync(file);
  } catch {
    return {
      ok: false,
      file,
      reason: "fieldwork-data.json was not found. Laws and controls cannot be shown without it.",
    };
  }
  if (cache && cache.file === file && cache.mtimeMs === stat.mtimeMs) return cache.result;
  const result = parseLegalData(fs.readFileSync(file, "utf8"), file);
  cache = { file, mtimeMs: stat.mtimeMs, result };
  return result;
}

export const LEGAL_NOTICE = "This is not legal or insurance advice.";
