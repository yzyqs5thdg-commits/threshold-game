import { RETEST_DUE_DAYS } from "@/config/models";
import type { ScopedDb } from "./db";
import { LETTER_VERDICT_LABEL, type LetterVerdict } from "./types";

export type ClientRow = {
  id: string;
  name: string;
  website: string;
  verdict: LetterVerdict | "none";
  lastAuditAt: Date | null;
  openFindings: number;
  retestDue: Date | null;
  latestAuditId: string | null;
};

/** One row per client for the clients list and the CSV export. */
export async function listClientRows(db: ScopedDb): Promise<ClientRow[]> {
  const clients = await db.client.findMany({
    orderBy: { name: "asc" },
    include: {
      audits: {
        orderBy: { createdAt: "desc" },
        include: {
          letters: { orderBy: { issuedAt: "desc" }, take: 1 },
          findings: { where: { status: "open" }, select: { id: true } },
        },
      },
    },
  });
  return clients.map((c) => {
    // The verdict shown is the one on the client's most recent letter, from whichever audit issued it.
    // An audit that was started later but has no letter yet does not hide it.
    const withLetter = c.audits.filter((a) => a.letters.length > 0).sort((x, y) => y.letters[0].issuedAt.getTime() - x.letters[0].issuedAt.getTime());
    const audit = withLetter[0] ?? c.audits[0] ?? null;
    const letter = audit?.letters[0] ?? null;
    const open = audit?.findings.length ?? 0;
    return {
      id: c.id,
      name: c.name,
      website: c.website,
      verdict: (letter?.verdict as LetterVerdict | undefined) ?? "none",
      lastAuditAt: letter?.issuedAt ?? null,
      openFindings: open,
      // A retest is due 30 days after the last letter while findings are still open.
      retestDue: letter && open > 0 ? new Date(letter.issuedAt.getTime() + RETEST_DUE_DAYS * 24 * 60 * 60 * 1000) : null,
      latestAuditId: c.audits[0]?.id ?? null,
    };
  });
}

export function filterClientRows(rows: ClientRow[], filter: { q?: string; verdict?: string }): ClientRow[] {
  const q = (filter.q ?? "").trim().toLowerCase();
  return rows.filter((r) => {
    if (q && !r.name.toLowerCase().includes(q) && !r.website.toLowerCase().includes(q)) return false;
    if (filter.verdict && filter.verdict !== "all" && r.verdict !== filter.verdict) return false;
    return true;
  });
}

function csvCell(value: string): string {
  // Cells that start with a formula character get a leading quote mark so spreadsheets treat them as text.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function isoDate(d: Date | null): string {
  return d ? d.toISOString().slice(0, 10) : "";
}

export function clientsCsv(rows: ClientRow[]): string {
  const lines = [["Client", "Website", "Verdict", "Last audit", "Open findings", "Retest due"]];
  for (const r of rows) {
    lines.push([
      r.name,
      r.website,
      r.verdict === "none" ? "Not audited yet" : LETTER_VERDICT_LABEL[r.verdict],
      isoDate(r.lastAuditAt),
      String(r.openFindings),
      isoDate(r.retestDue),
    ]);
  }
  return lines.map((cells) => cells.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
