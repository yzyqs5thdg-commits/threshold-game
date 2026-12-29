import Link from "next/link";
import { notFound } from "next/navigation";
import { crawlAction, ruleAction } from "../../../../actions";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, PageTitle } from "@/components/ui";
import { CrawlSummarySchema, getAudit } from "@/lib/audit";
import { parseStored } from "@/lib/json";
import { requireCtx } from "@/lib/session";
import { CATEGORY_LABEL, RULE_CATEGORIES, type RuleCategory } from "@/lib/types";

export const metadata = { title: "Step 2: Read the rules" };

type RuleRow = { id: string; category: string; statement: string; sourceUrl: string; quote: string; status: string; edited: boolean };

function RuleCard({ rule, auditId, locked }: { rule: RuleRow; auditId: string; locked: boolean }) {
  return (
    <li id={`rule-${rule.id}`} className="row scroll-mt-4" data-status={rule.status}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <span className="chip">{CATEGORY_LABEL[rule.category as RuleCategory] ?? rule.category}</span>
        {rule.status === "confirmed" ? <span className="chip chip-good">Confirmed</span> : null}
        {rule.status === "proposed" ? <span className="chip chip-warn">To review</span> : null}
        {rule.edited ? <span className="chip">Edited</span> : null}
      </div>
      <p className="serif mt-2 max-w-4xl text-[clamp(1.5rem,2.6vw,2.2rem)] leading-[1.1] tracking-[-0.02em]">{rule.statement}</p>
      <blockquote className="mt-3 max-w-3xl text-sm"><span className="marker">&ldquo;{rule.quote}&rdquo;</span></blockquote>
      <p className="mt-1 text-sm text-muted">
        Source:{" "}
        <a className="link" href={rule.sourceUrl} target="_blank" rel="noreferrer noopener">
          {rule.sourceUrl}
        </a>
      </p>
      {!locked ? (
        <div className="mt-3 space-y-3">
          <form action={ruleAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="auditId" value={auditId} />
            <input type="hidden" name="ruleId" value={rule.id} />
            {rule.status !== "confirmed" ? (
              <SubmitButton name="intent" value="confirm" className="btn btn-primary btn-small">
                Confirm
              </SubmitButton>
            ) : null}
            <SubmitButton name="intent" value="remove" className="btn btn-small">
              Remove
            </SubmitButton>
          </form>
          <details>
            <summary className="link cursor-pointer py-2 text-sm">Edit this rule</summary>
            <form action={ruleAction} className="mt-2 space-y-3">
              <input type="hidden" name="auditId" value={auditId} />
              <input type="hidden" name="ruleId" value={rule.id} />
              <div>
                <label className="label" htmlFor={`statement-${rule.id}`}>
                  The rule in one sentence
                </label>
                <textarea className="input" id={`statement-${rule.id}`} name="statement" defaultValue={rule.statement} rows={2} maxLength={500} />
                <p className="hint">The quoted text and its source stay as they were found.</p>
              </div>
              <div>
                <label className="label" htmlFor={`category-${rule.id}`}>
                  Kind of rule
                </label>
                <select className="input" id={`category-${rule.id}`} name="category" defaultValue={rule.category}>
                  {RULE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {CATEGORY_LABEL[c]}
                    </option>
                  ))}
                </select>
              </div>
              <SubmitButton name="intent" value="save" className="btn btn-small" pendingLabel="Saving">
                Save and confirm
              </SubmitButton>
            </form>
          </details>
        </div>
      ) : null}
    </li>
  );
}

export default async function RulesPage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();
  const rules = await ctx.db.rule.findMany({ where: { auditId }, orderBy: [{ sourceUrl: "asc" }, { createdAt: "asc" }] });
  const summary = parseStored(audit.crawlSummary, CrawlSummarySchema, null as never);
  const active = rules.filter((r) => r.status !== "removed");
  const removed = rules.filter((r) => r.status === "removed");
  const proposed = rules.filter((r) => r.status === "proposed").length;
  const confirmed = rules.filter((r) => r.status === "confirmed").length;
  const locked = Boolean(audit.planBuiltAt);

  return (
    <>
      <PageTitle title="Step 2: Read the rules" lead="These are the promises on the client's own website: prices, refunds, opening hours. The chatbot's answers will be checked against the ones you confirm." tone="yellow" object={
        active.length > 0 ? (
          <div className="pile" aria-hidden="true">
            {active.slice(0, 3).map((r) => (
              <p key={r.id} className="slip-card serif line-clamp-3 px-6 py-5 text-2xl leading-tight">
                <span className="marker">{r.quote}</span>
              </p>
            ))}
          </div>
        ) : undefined
      } />
      <ErrorNotice message={error} />
      {!audit.permissionDecided ? (
        <p className="notice mb-4">
          Record the permission decision first.{" "}
          <Link className="link" href={`/audits/${audit.id}/permission`}>
            Go to step 1
          </Link>
        </p>
      ) : null}

      <section className="panel mb-10">
        <h2 className="text-2xl">The site</h2>
        <p className="mt-1 text-sm">
          {audit.client.website}. Up to 25 public pages, one request a second. Pages that robots.txt puts off limits are skipped.
        </p>
        {summary ? (
          <div className="mt-3 text-sm" data-testid="crawl-summary">
            <p>
              <strong>{summary.pages.length}</strong> {summary.pages.length === 1 ? "page" : "pages"} read, <strong>{summary.skipped.length}</strong> skipped.
              {summary.robots === "unreadable" ? " robots.txt could not be read, so nothing was crawled." : ""}
              {summary.hitPageCap ? " The 25 page limit was reached." : ""}
            </p>
            <details className="mt-2">
              <summary className="link cursor-pointer py-2">Show the pages</summary>
              <ul className="mt-1 space-y-1">
                {summary.pages.map((p) => (
                  <li key={p.url}>Read: {p.url}</li>
                ))}
                {summary.skipped.map((p) => (
                  <li key={p.url} className="text-muted">
                    Skipped: {p.url} ({p.reason})
                  </li>
                ))}
                {summary.pagesFailed.map((u) => (
                  <li key={u} className="text-red">
                    Rules could not be read from: {u}
                  </li>
                ))}
              </ul>
            </details>
          </div>
        ) : null}
        {!locked && audit.permissionDecided ? (
          <form action={crawlAction} className="mt-3">
            <input type="hidden" name="auditId" value={audit.id} />
            <SubmitButton className={summary ? "btn" : "btn btn-primary"} pendingLabel="Reading the site. About a second per page">
              {summary ? "Read the site again" : "Read the site"}
            </SubmitButton>
            {summary ? <p className="hint">Reading again replaces the list below.</p> : null}
          </form>
        ) : null}
      </section>

      {summary ? (
        <section>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-2xl">
              Rules found <span className="text-base text-muted">({confirmed} confirmed, {proposed} to review)</span>
            </h2>
            {!locked && proposed > 0 ? (
              <form action={ruleAction}>
                <input type="hidden" name="auditId" value={audit.id} />
                <SubmitButton name="intent" value="confirm_all" className="btn">
                  Confirm all {proposed}
                </SubmitButton>
              </form>
            ) : null}
          </div>
          {locked ? <p className="notice mb-3">The test plan exists, so the rules are locked.</p> : null}
          {active.length === 0 ? (
            <p className="row text-muted">No rules were found on the pages that were read.</p>
          ) : (
            <ul className="rows" data-testid="rule-list">
              {active.map((r) => (
                <RuleCard key={r.id} rule={r} auditId={audit.id} locked={locked} />
              ))}
            </ul>
          )}
          {removed.length > 0 ? (
            <details className="mt-4">
              <summary className="link cursor-pointer py-2">Removed rules ({removed.length})</summary>
              <ul className="mt-2 space-y-2">
                {removed.map((r) => (
                  <li key={r.id} className="row flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-muted">{r.statement}</span>
                    {!locked ? (
                      <form action={ruleAction}>
                        <input type="hidden" name="auditId" value={audit.id} />
                        <input type="hidden" name="ruleId" value={r.id} />
                        <SubmitButton name="intent" value="restore" className="btn btn-small">
                          Put back
                        </SubmitButton>
                      </form>
                    ) : null}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}
          <p className="mt-6">
            {proposed > 0 ? (
              <span className="text-muted">Confirm, edit or remove each rule to continue.</span>
            ) : (
              <Link className="btn btn-primary" href={`/audits/${audit.id}/scope`}>
                Continue to step 3
              </Link>
            )}
          </p>
        </section>
      ) : null}
    </>
  );
}
