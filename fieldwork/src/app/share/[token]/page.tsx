import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceAppendix, LetterView } from "@/components/letter-view";
import { PrintButton } from "@/components/print-button";
import { LetterVerdictBadge } from "@/components/ui";
import { LetterContentSchema, type LetterContent } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { parseStored } from "@/lib/json";
import { formatDate } from "@/lib/types";

export const metadata: Metadata = {
  title: "AI audit letter",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

/**
 * The client's read-only view. There is no account: the long random token in
 * the address is the only key, so this is one of the few places that looks up
 * a row without a partner id. It reads letters and nothing else, and it has no
 * forms and no actions.
 */
export default async function SharePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ letter?: string }> }) {
  const { token } = await params;
  const { letter: wanted } = await searchParams;
  if (!/^[\w-]{20,64}$/.test(token)) notFound();
  const audit = await prisma.audit.findUnique({ where: { shareToken: token }, select: { id: true, partnerId: true } });
  if (!audit) notFound();
  const letters = await prisma.letter.findMany({ where: { auditId: audit.id, partnerId: audit.partnerId }, orderBy: { issuedAt: "desc" } });
  const shown = letters.find((l) => l.id === wanted) ?? letters[0] ?? null;
  const content = shown ? parseStored<LetterContent | null>(shown.content, LetterContentSchema, null) : null;
  if (!shown || !content) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 sm:py-8" data-testid="share-page">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">Read-only copy shared by {content.partner.name}.</p>
        <PrintButton />
      </div>
      {shown.id !== letters[0].id ? (
        <p className="notice no-print mb-4">
          This is an earlier letter.{" "}
          <a className="link" href={`/share/${token}`}>
            Show the latest
          </a>
        </p>
      ) : null}
      <LetterView content={content} />
      <div className="mt-10 print:break-before-page">
        <EvidenceAppendix content={content} />
      </div>
      {letters.length > 1 ? (
        <section className="no-print mt-10">
          <h2 className="text-2xl">All letters for this audit</h2>
          <ul className="mt-2 divide-y divide-hairline">
            {letters.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                <a className="link" href={`/share/${token}?letter=${l.id}`}>
                  {l.kind === "update" ? "Update" : "Letter"} of {formatDate(l.issuedAt)}
                </a>
                <LetterVerdictBadge verdict={l.verdict} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </main>
  );
}
