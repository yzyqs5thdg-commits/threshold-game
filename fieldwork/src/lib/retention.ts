import { TRANSCRIPT_RETENTION_DAYS } from "@/config/models";
import { prisma } from "./db";
import { EvidenceSchema } from "./findings";
import { parseStored } from "./json";

/**
 * Deletes full transcripts 30 days after the audit, unless the partner opted in to keep them.
 * Only the quoted excerpts that findings rely on are kept.
 * This is a maintenance job across all partners, so it uses the raw client.
 */
export async function purgeOldTranscripts(now = new Date()): Promise<{ purged: number }> {
  const cutoff = new Date(now.getTime() - TRANSCRIPT_RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const audits = await prisma.audit.findMany({
    where: {
      partner: { keepTranscripts: false },
      OR: [{ completedAt: { lt: cutoff } }, { completedAt: null, createdAt: { lt: cutoff } }],
      results: { some: { transcript: { not: null }, createdAt: { lt: cutoff } } },
    },
    select: { id: true, findings: { select: { evidence: true } } },
  });
  let purged = 0;
  for (const audit of audits) {
    const relied = new Set<string>();
    for (const f of audit.findings) {
      for (const e of parseStored(f.evidence, EvidenceSchema, [])) if (e.type === "test") relied.add(e.testResultId);
    }
    const old = await prisma.testResult.findMany({
      where: { auditId: audit.id, transcript: { not: null }, createdAt: { lt: cutoff } },
      select: { id: true },
    });
    for (const r of old) {
      await prisma.testResult.update({
        where: { id: r.id },
        data: relied.has(r.id) ? { transcript: null } : { transcript: null, answerQuote: "" },
      });
      purged++;
    }
    await prisma.audit.update({ where: { id: audit.id }, data: { transcriptsPurgedAt: now } });
  }
  return { purged };
}

let lastRun = 0;
/** Runs the purge at most once an hour, from normal page loads. */
export function purgeInBackground() {
  if (Date.now() - lastRun < 60 * 60 * 1000) return;
  lastRun = Date.now();
  purgeOldTranscripts().catch(() => {
    lastRun = 0;
  });
}
