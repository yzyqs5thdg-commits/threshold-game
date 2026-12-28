import Link from "next/link";
import { notFound } from "next/navigation";
import { EvidenceAppendix } from "@/components/letter-view";
import { PrintButton } from "@/components/print-button";
import { getAudit, LetterContentSchema, type LetterContent } from "@/lib/audit";
import { parseStored } from "@/lib/json";
import { requireCtx } from "@/lib/session";

export const metadata = { title: "Evidence appendix" };

export default async function EvidencePage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ letter?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { letter: wanted } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const letters = await ctx.db.letter.findMany({ where: { auditId }, orderBy: { issuedAt: "desc" } });
  const shown = letters.find((l) => l.id === wanted) ?? letters[0] ?? null;
  const content = shown ? parseStored<LetterContent | null>(shown.content, LetterContentSchema, null) : null;

  return (
    <>
      <div className="no-print mb-4 flex flex-wrap items-center gap-3">
        <Link className="link" href={`/audits/${audit.id}/letter${shown && shown.id !== letters[0].id ? `?letter=${shown.id}` : ""}`}>
          Back to the letter
        </Link>
        {content ? <PrintButton /> : null}
      </div>
      {content ? (
        <EvidenceAppendix content={content} fileHref={(answerId) => `/api/evidence/${answerId}`} />
      ) : (
        <p className="notice">The appendix appears once a letter has been issued.</p>
      )}
    </>
  );
}
