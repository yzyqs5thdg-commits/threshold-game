import Link from "next/link";
import { notFound } from "next/navigation";
import { dismissFindingAction } from "../../../../actions";
import { FindingCard } from "@/components/finding-card";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, PageTitle, Seal } from "@/components/ui";
import { getAudit, pendingCases, reviewList, type LetterFinding } from "@/lib/audit";
import { BreaksSchema, byRating, EvidenceSchema } from "@/lib/findings";
import { parseStored } from "@/lib/json";
import { requireCtx } from "@/lib/session";

export const metadata = { title: "Findings" };

const ACTION_LABEL: Record<string, string> = {
  audit_started: "Audit started",
  permission_recorded: "Permission recorded",
  permission_not_recorded: "No permission recorded",
  site_read: "Site read",
  rules_confirmed: "All rules confirmed",
  rule_confirmed: "Rule confirmed",
  rule_removed: "Rule removed",
  rule_proposed: "Rule put back",
  rule_edited: "Rule edited",
  ai_added: "AI added by hand",
  ai_confirm: "AI confirmed as in use",
  ai_unconfirm: "AI marked as not in use",
  ai_remove: "AI deleted from the list",
  ai_target: "AI chosen for testing",
  scope_saved: "Scope saved",
  connection_saved: "Connection saved",
  plan_built: "Questions written",
  run_started: "Test run started",
  answer_reviewed: "Answer decided by a person",
  question_answered: "Question for the business answered",
  finding_dismissed: "Finding dismissed",
  finding_reopened: "Finding reopened",
  letter_issued: "Letter issued",
  retest_started: "Retest started",
  update_issued: "Update issued",
};

function detailText(detail: string): string {
  try {
    const d = JSON.parse(detail) as Record<string, unknown>;
    const parts: string[] = [];
    for (const key of ["title", "name", "reason", "verdict", "round", "questions", "pages", "rules"]) {
      const v = d[key];
      if (typeof v === "string" || typeof v === "number") parts.push(`${key}: ${v}`);
    }
    return parts.join(", ");
  } catch {
    return "";
  }
}

export default async function FindingsPage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();

  const rows = await ctx.db.finding.findMany({ where: { auditId } });
  const findings: LetterFinding[] = rows
    .map((f) => ({
      id: f.id,
      title: f.title,
      rating: f.rating,
      status: f.status,
      source: f.source,
      whatHappened: f.whatHappened,
      breaks: parseStored(f.breaks, BreaksSchema, { laws: [] }),
      evidence: parseStored(f.evidence, EvidenceSchema, []),
      effect: f.effect,
      fix: f.fix,
      dismissReason: f.dismissReason,
      failCount: f.failCount,
      totalCount: f.totalCount,
    }))
    .sort(byRating);
  const open = findings.filter((f) => f.status === "open");
  const dismissed = findings.filter((f) => f.status === "dismissed");
  const fixed = findings.filter((f) => f.status === "fixed");
  const pending = audit.round > 0 ? (await pendingCases(ctx.db, audit)).length : 0;
  const review = await reviewList(ctx.db, auditId);
  const log = await ctx.db.auditLog.findMany({ where: { auditId }, orderBy: { createdAt: "desc" }, take: 200 });
  const users = await ctx.db.user.findMany({ select: { id: true, name: true } });
  const nameOf = (id: string | null) => users.find((u) => u.id === id)?.name ?? "Fieldwork";
  const fileHref = (answerId: string) => `/api/evidence/${answerId}`;

  return (
    <>
      <PageTitle
        title="Findings"
        tone={open.length > 0 ? "blush" : "mint"}
        object={
          <div aria-hidden="true">
          <div className="flex items-end justify-end">
            <span className="serif text-[13rem] leading-[0.72] tracking-[-0.06em] sm:text-[18rem]">{open.length}</span>
            <Seal verdict={open.length > 0 ? "ink" : "none"} className="-mb-8 -ml-6 w-32 sm:w-44" />
          </div>
          <p className="mt-8 text-right">{open.length === 1 ? "problem still to fix" : "problems still to fix"}</p>
          </div>
        }
        lead="What needs fixing. Each one shows the evidence, what it breaks and what to do about it."
        action={
          <Link className="btn btn-primary" href={`/audits/${audit.id}/letter`}>
            Go to the letter
          </Link>
        }
      />
      <ErrorNotice message={error} />

      {pending > 0 || review.length > 0 ? (
        <p className="notice mb-4">
          {pending > 0 ? `${pending} ${pending === 1 ? "question is" : "questions are"} still to be asked. ` : ""}
          {review.length > 0 ? `${review.length} ${review.length === 1 ? "answer is" : "answers are"} waiting on the review list. ` : ""}
          This list may change.{" "}
          <Link className="link" href={`/audits/${audit.id}/test${pending > 0 ? "#run" : "#review"}`}>
            Go to step 4
          </Link>
        </p>
      ) : null}

      <section aria-labelledby="open-heading">
        <h2 id="open-heading" className="text-2xl">
          Open ({open.length})
        </h2>
        {open.length === 0 ? (
          <p className="mt-2 text-muted" data-testid="no-open-findings">
            {audit.round > 0 || rows.length > 0 ? "Nothing open." : "No findings yet. They appear here once the tests have run or the business has answered its questions."}
          </p>
        ) : (
          <div className="mt-3 space-y-4" data-testid="open-findings">
            {open.map((f) => (
              <FindingCard key={f.id} finding={f} fileHref={fileHref}>
                <details className="mt-4 border-t border-hairline pt-3">
                  <summary className="link cursor-pointer py-2 text-sm">Dismiss this finding</summary>
                  <form action={dismissFindingAction} className="mt-2 space-y-2">
                    <input type="hidden" name="auditId" value={audit.id} />
                    <input type="hidden" name="findingId" value={f.id} />
                    <label className="label" htmlFor={`reason-${f.id}`}>
                      Reason (kept in the audit log)
                    </label>
                    <textarea className="input" id={`reason-${f.id}`} name="reason" rows={2} maxLength={1000} required minLength={3} />
                    <SubmitButton className="btn btn-danger btn-small" pendingLabel="Dismissing">
                      Dismiss
                    </SubmitButton>
                  </form>
                </details>
              </FindingCard>
            ))}
          </div>
        )}
      </section>

      {dismissed.length > 0 ? (
        <section className="mt-8" aria-labelledby="dismissed-heading">
          <h2 id="dismissed-heading" className="text-2xl">
            Dismissed ({dismissed.length})
          </h2>
          <div className="mt-3 space-y-4" data-testid="dismissed-findings">
            {dismissed.map((f) => (
              <FindingCard key={f.id} finding={f} fileHref={fileHref}>
                <form action={dismissFindingAction} className="mt-4 border-t border-hairline pt-3">
                  <input type="hidden" name="auditId" value={audit.id} />
                  <input type="hidden" name="findingId" value={f.id} />
                  <SubmitButton className="btn btn-small" name="intent" value="reopen" pendingLabel="Reopening">
                    Reopen
                  </SubmitButton>
                </form>
              </FindingCard>
            ))}
          </div>
        </section>
      ) : null}

      {fixed.length > 0 ? (
        <section className="mt-8" aria-labelledby="fixed-heading">
          <h2 id="fixed-heading" className="text-2xl">
            Fixed ({fixed.length})
          </h2>
          <p className="mt-1 text-sm text-muted">These no longer fail. The evidence shown is from the last time they did.</p>
          <div className="mt-3 space-y-4" data-testid="fixed-findings">
            {fixed.map((f) => (
              <FindingCard key={f.id} finding={f} fileHref={fileHref} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-10" aria-labelledby="log-heading">
        <h2 id="log-heading" className="text-2xl">
          Audit log
        </h2>
        <p className="mt-1 text-sm text-muted">Who did what, newest first.</p>
        <div className="table-wrap mt-3">
          <table className="w-full text-left text-sm" data-testid="audit-log">
            <thead>
              <tr className="border-b border-hairline text-muted">
                <th className="py-2 pr-3 font-medium">When</th>
                <th className="py-2 pr-3 font-medium">Who</th>
                <th className="py-2 pr-3 font-medium">What</th>
                <th className="py-2 font-medium">Detail</th>
              </tr>
            </thead>
            <tbody>
              {log.map((entry) => (
                <tr key={entry.id} className="border-b border-hairline align-top">
                  <td className="whitespace-nowrap py-2 pr-3">{entry.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC</td>
                  <td className="py-2 pr-3">{nameOf(entry.userId)}</td>
                  <td className="py-2 pr-3">{ACTION_LABEL[entry.action] ?? entry.action.replace(/_/g, " ")}</td>
                  <td className="py-2 text-muted">{detailText(entry.detail)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
