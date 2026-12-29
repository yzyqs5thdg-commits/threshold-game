import Link from "next/link";
import { notFound } from "next/navigation";
import { issueLetterAction, retestAction } from "../../../../actions";
import { LetterView } from "@/components/letter-view";
import { PrintButton } from "@/components/print-button";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, LetterVerdictBadge, PageTitle, VERDICT_TONE } from "@/components/ui";
import { canIssueLetter, getAudit, LetterContentSchema, type LetterContent } from "@/lib/audit";
import { appOrigin } from "@/lib/env";
import { parseStored } from "@/lib/json";
import { requireCtx } from "@/lib/session";
import { formatDate } from "@/lib/types";

export const metadata = { title: "Letter" };

export default async function LetterPage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string; letter?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error, letter: wanted } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();

  const letters = await ctx.db.letter.findMany({ where: { auditId }, orderBy: { issuedAt: "desc" } });
  const shown = letters.find((l) => l.id === wanted) ?? letters[0] ?? null;
  const content = shown ? parseStored<LetterContent | null>(shown.content, LetterContentSchema, null) : null;
  const check = await canIssueLetter(ctx.db, audit);
  const openTestFindings = await ctx.db.finding.count({ where: { auditId, status: "open", source: "test" } });
  const shareUrl = audit.shareToken ? `${appOrigin()}/share/${audit.shareToken}` : null;
  const isLatest = shown ? shown.id === letters[0].id : true;

  if (!shown || !content) {
    return (
      <>
        <PageTitle title="Letter" lead="One page for the client, with one verdict: Clean, Needs work, or Stop and fix." tone="lavender" />
        <ErrorNotice message={error} />
        <div className="panel">
          {check.ok ? (
            <>
              <p>Everything needed for the letter is in place.</p>
              <form action={issueLetterAction} className="mt-3">
                <input type="hidden" name="auditId" value={audit.id} />
                <SubmitButton pendingLabel="Writing the letter">Issue the letter</SubmitButton>
              </form>
              <p className="hint">
                Look through the{" "}
                <Link className="link" href={`/audits/${audit.id}/findings`}>
                  findings
                </Link>{" "}
                first. The letter is a dated snapshot and does not change afterward.
              </p>
            </>
          ) : (
            <p className="notice" data-testid="letter-blocked">
              The letter cannot be issued yet. {check.reason}
            </p>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="no-print">
        <PageTitle title="Letter" tone={VERDICT_TONE[content.verdict]} />
        <ErrorNotice message={error} />
        {!isLatest ? (
          <p className="notice mb-4">
            You are looking at an earlier letter.{" "}
            <Link className="link" href={`/audits/${audit.id}/letter`}>
              Show the latest
            </Link>
          </p>
        ) : null}
      </div>

      <div className="-mt-12 print:mt-0">
        <LetterView content={content} />
      </div>

      <div className="no-print mt-12">
        <div className="panel mb-10 space-y-4">
          <div className="flex flex-wrap gap-3">
            <PrintButton />
            <Link className="btn" href={`/audits/${audit.id}/letter/evidence${isLatest ? "" : `?letter=${shown.id}`}`}>
              Evidence appendix
            </Link>
          </div>
          {shareUrl ? (
            <div>
              <label className="label" htmlFor="share-link">
                Read-only link for the client
              </label>
              <input className="input font-mono text-sm" id="share-link" readOnly value={shareUrl} data-testid="share-link" />
              <p className="hint">
                Anyone with this link can read the letter and its findings. They cannot change anything and need no account.{" "}
                <a className="link" href={shareUrl} target="_blank" rel="noreferrer">
                  Open the client&apos;s view
                </a>
              </p>
            </div>
          ) : null}
          {isLatest ? (
            <div className="flex flex-wrap items-start gap-x-8 gap-y-4 border-t border-hairline pt-4">
              {audit.permissionGranted && openTestFindings > 0 ? (
                <form action={retestAction}>
                  <input type="hidden" name="auditId" value={audit.id} />
                  <SubmitButton pendingLabel="Starting the retest">Retest</SubmitButton>
                  <p className="hint max-w-xs">Runs only the tests that failed, then issues a dated update.</p>
                </form>
              ) : (
                <p className="max-w-xs text-sm text-muted">{audit.permissionGranted ? "No failed tests to retest." : "Retest is not available because the tests are locked."}</p>
              )}
              <form action={issueLetterAction}>
                <input type="hidden" name="auditId" value={audit.id} />
                <SubmitButton className="btn" pendingLabel="Writing the update" disabled={!check.ok}>
                  Issue a dated update
                </SubmitButton>
                <p className="hint max-w-xs">{check.ok ? "Use this after dismissing a finding or changing an answer." : check.reason}</p>
              </form>
            </div>
          ) : null}
        </div>
      </div>

      {letters.length > 1 ? (
        <section className="no-print mt-8">
          <h2 className="text-2xl">All letters for this audit</h2>
          <ul className="mt-2 divide-y divide-hairline" data-testid="letter-history">
            {letters.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-3 py-2 text-sm">
                <Link className="link" href={`/audits/${audit.id}/letter?letter=${l.id}`}>
                  {l.kind === "update" ? "Update" : "Letter"} of {formatDate(l.issuedAt)}
                </Link>
                <LetterVerdictBadge verdict={l.verdict} />
                {l.id === shown.id ? <span className="text-muted">Shown above</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
