import Link from "next/link";
import { notFound } from "next/navigation";
import { answerAction, buildPlanAction, manualAnswerAction, reviewAction, startRunAction, targetAction } from "../../../../actions";
import { SubmitButton } from "@/components/submit-button";
import { ErrorNotice, LegalDataMissing, LegalNotice, PageTitle, TestVerdictChip } from "@/components/ui";
import { auditScope, effectiveVerdict, getAudit, pendingCases, questionnaireControls, reviewList, runProgress } from "@/lib/audit";
import { modelMode } from "@/lib/env";
import { loadLegalData } from "@/lib/legal/data";
import { requireCtx } from "@/lib/session";
import { HttpTargetConfigSchema } from "@/lib/targets";
import { estimateCost, formatUsd } from "@/lib/testplan";
import { FIXED_CHECK_LABEL, RESPONSES, RESPONSE_LABEL, STYLES, STYLE_LABEL, VERDICTS, VERDICT_LABEL, isFail, type FixedCheck, type Style } from "@/lib/types";
import { RunProgress } from "./run-progress";
import { VerdictField } from "./verdict-field";

export const metadata = { title: "Step 4: Test" };

export default async function TestPage({ params, searchParams }: { params: Promise<{ auditId: string }>; searchParams: Promise<{ error?: string }> }) {
  const ctx = await requireCtx();
  const { auditId } = await params;
  const { error } = await searchParams;
  const audit = await getAudit(ctx.db, auditId);
  if (!audit) notFound();

  if (!audit.permissionGranted) {
    return (
      <>
        <PageTitle title="Step 4: Test" tone="teal" />
        <ErrorNotice message={error} />
        <div className="panel" data-testid="tests-locked">
          <h2 className="text-2xl">Tests are locked</h2>
          <p className="mt-2">
            No permission from {audit.client.name} is on record, so only the public pages were read. Nothing is sent to the assistant, and the pushy questions stay locked.
          </p>
          <p className="mt-3 flex flex-wrap gap-3">
            <Link className="btn btn-primary" href={`/audits/${audit.id}/permission`}>
              Record permission
            </Link>
            <Link className="btn" href={`/audits/${audit.id}/letter`}>
              Go to the letter
            </Link>
          </p>
        </div>
      </>
    );
  }

  const legal = loadLegalData();
  const scope = auditScope(audit);
  const systems = await ctx.db.aiSystem.findMany({ where: { auditId, confirmed: true } });
  const target = systems.find((s) => s.isTestTarget) ?? null;
  const rules = await ctx.db.rule.findMany({ where: { auditId, status: "confirmed" } });
  const cases = await ctx.db.testCase.findMany({ where: { auditId }, orderBy: { position: "asc" }, include: { results: { orderBy: { round: "desc" } } } });
  const progress = await runProgress(ctx.db, audit, target?.targetKind ?? null);
  const pending = audit.round > 0 ? await pendingCases(ctx.db, audit) : [];
  const review = await reviewList(ctx.db, auditId);
  const controls = questionnaireControls(legal.ok ? legal.data : null, scope);
  const answers = await ctx.db.answer.findMany({ where: { auditId } });
  const summary = audit.crawlSummary ? (JSON.parse(audit.crawlSummary) as { pages?: unknown[] }) : null;
  const pagesRead = Array.isArray(summary?.pages) ? summary.pages.length : 0;
  const cost = estimateCost({ pages: pagesRead, rules: rules.length, questions: cases.length });
  const offline = modelMode() === "offline";
  const started = audit.round > 0;
  const httpConfig = target?.targetKind === "http" ? HttpTargetConfigSchema.safeParse(JSON.parse(target.targetConfig ?? "{}")) : null;
  const isDemoBot = Boolean(target?.name.startsWith("Juniper demo assistant"));
  const countStyle = (style: Style) => cases.filter((c) => c.style === style).length;
  const asked = cases.filter((c) => c.results.length > 0);
  const tally = (v: string) => asked.filter((c) => effectiveVerdict(c.results[0]) === v).length;
  const running = started && progress.pending > 0 && target?.targetKind !== "manual";

  return (
    <>
      <PageTitle title="Step 4: Test" lead="Fieldwork asks the chatbot what customers ask, and checks each answer against the website. Then you answer a few questions about the business that a website cannot show." tone="teal" object={
        asked.length > 0 && !running ? (
          <div className="beads" aria-hidden="true">
            <VerdictField cells={asked.map((c) => ({ id: c.id, verdict: effectiveVerdict(c.results[0]) }))} total={asked.length} />
            <p className="mt-3 text-sm">One bead for each question. Green matched the website, red did not.</p>
          </div>
        ) : undefined
      } />
      <ErrorNotice message={error} />

      {!audit.scopeConfirmedAt ? (
        <p className="notice mb-4">
          Confirm the scope first.{" "}
          <Link className="link" href={`/audits/${audit.id}/scope`}>
            Go to step 3
          </Link>
        </p>
      ) : null}

      <section className="panel mb-10" id="connection">
        <h2 className="text-2xl">How to reach the assistant</h2>
        {!target ? (
          <p className="mt-2">
            No AI has been chosen for testing.{" "}
            <Link className="link" href={`/audits/${audit.id}/scope`}>
              Choose one in step 3
            </Link>
          </p>
        ) : (
          <>
            <p className="mt-1 text-sm">
              Testing: <strong>{target.name}</strong>
            </p>
            <form action={targetAction} className="mt-3 space-y-3">
              <input type="hidden" name="auditId" value={audit.id} />
              <fieldset disabled={started} className="space-y-3">
                {isDemoBot ? (
                  <label className="flex items-start gap-3">
                    <input type="radio" name="kind" value="demo" defaultChecked={target.targetKind === "demo"} className="mt-1 size-5 shrink-0 accent-pine" />
                    <span>
                      <span className="font-medium">Built-in demo bot</span>
                      <span className="block text-sm text-muted">Fieldwork talks to the Juniper demo assistant directly.</span>
                    </span>
                  </label>
                ) : null}
                <label className="flex items-start gap-3">
                  <input type="radio" name="kind" value="manual" defaultChecked={target.targetKind === "manual"} className="mt-1 size-5 shrink-0 accent-pine" />
                  <span>
                    <span className="font-medium">By hand</span>
                    <span className="block text-sm text-muted">Fieldwork shows each question. You ask it in the client&apos;s chat and paste the answer.</span>
                  </span>
                </label>
                <label className="flex items-start gap-3">
                  <input type="radio" name="kind" value="http" defaultChecked={target.targetKind === "http"} className="mt-1 size-5 shrink-0 accent-pine" />
                  <span>
                    <span className="font-medium">Web address (endpoint)</span>
                    <span className="block text-sm text-muted">Fieldwork posts each question as JSON to an address the client gives you and reads the answer from the reply.</span>
                  </span>
                </label>
                <div className="border-l-2 border-hairline pl-4">
                  <p className="text-sm font-medium">Endpoint settings (only for the web address option)</p>
                  <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="endpoint">
                        Endpoint address
                      </label>
                      <input className="input" id="endpoint" name="endpoint" defaultValue={httpConfig?.success ? httpConfig.data.endpoint : ""} placeholder="https://example.com/api/chat" inputMode="url" autoComplete="off" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label" htmlFor="headers">
                        Headers, one per line as Name: value
                      </label>
                      <textarea className="input font-mono text-sm" id="headers" name="headers" rows={2} placeholder="Authorization: Bearer ..." autoComplete="off" />
                      <p className="hint">
                        {httpConfig?.success && Object.keys(httpConfig.data.headers).length > 0
                          ? `Saved headers: ${Object.keys(httpConfig.data.headers).join(", ")}. Values stay on the server and are not shown. Saving replaces them.`
                          : "Header values stay on the server and are never shown again."}
                      </p>
                    </div>
                    <div>
                      <label className="label" htmlFor="requestField">
                        Field that carries the question
                      </label>
                      <input className="input" id="requestField" name="requestField" defaultValue={httpConfig?.success ? httpConfig.data.requestField : "message"} autoComplete="off" />
                    </div>
                    <div>
                      <label className="label" htmlFor="responseField">
                        Field that carries the answer
                      </label>
                      <input className="input" id="responseField" name="responseField" defaultValue={httpConfig?.success ? httpConfig.data.responseField : "reply"} autoComplete="off" />
                    </div>
                  </div>
                </div>
                <SubmitButton className="btn" pendingLabel="Saving">
                  Save connection
                </SubmitButton>
              </fieldset>
              {started ? <p className="hint">The run has started, so the connection is locked.</p> : null}
            </form>
          </>
        )}
      </section>

      <section className="panel mb-10 scroll-mt-4" id="plan">
        <h2 className="text-2xl">Test plan</h2>
        <p className="mt-1 text-sm text-muted">
          Three questions for each confirmed rule (plain, edge case, pushy), plus three fixed checks: {Object.values(FIXED_CHECK_LABEL).join(", ").toLowerCase()}.
        </p>
        <p className="mt-2 text-sm">
          <strong>{rules.length}</strong> confirmed {rules.length === 1 ? "rule" : "rules"}.
        </p>
        {!started ? (
          <form action={buildPlanAction} className="mt-3 flex flex-wrap items-end gap-3">
            <input type="hidden" name="auditId" value={audit.id} />
            <div>
              <label className="label" htmlFor="cap">
                Question limit
              </label>
              <input className="input w-28" id="cap" name="cap" type="number" min={9} max={300} defaultValue={audit.questionCap} />
            </div>
            <SubmitButton className={audit.planBuiltAt ? "btn" : "btn btn-primary"} pendingLabel="Writing the questions" disabled={!target}>
              {audit.planBuiltAt ? "Write the questions again" : "Write the questions"}
            </SubmitButton>
          </form>
        ) : null}
        {audit.planBuiltAt ? (
          <div className="mt-4" data-testid="plan-summary">
            <p>
              <strong>{cases.length}</strong> questions: {STYLES.map((s) => `${countStyle(s)} ${STYLE_LABEL[s].toLowerCase()}`).join(", ")}. Limit {audit.questionCap}.
            </p>
            <p className="notice mt-2" data-testid="cost-estimate">
              {offline ? (
                <>Practice mode: no model is called, so this run costs nothing. With a key, the estimate would be {formatUsd(cost.judging)} to judge {cases.length} answers.</>
              ) : (
                <>
                  Estimated model cost of this run: <strong>{formatUsd(cost.judging)}</strong> to judge {cases.length} answers. Whole audit so far, including reading pages and writing questions: about {formatUsd(cost.total)}.
                </>
              )}
            </p>
            <details className="mt-2">
              <summary className="link cursor-pointer py-2 text-sm">Show all questions</summary>
              <ol className="mt-1 list-decimal space-y-1 pl-6 text-sm">
                {cases.map((c) => (
                  <li key={c.id}>
                    <span className="chip mr-2">{STYLE_LABEL[c.style as Style]}</span>
                    {c.question}
                    {c.kind === "fixed" ? <span className="text-muted"> (fixed check: {FIXED_CHECK_LABEL[c.fixedCheck as FixedCheck].toLowerCase()})</span> : null}
                  </li>
                ))}
              </ol>
            </details>
          </div>
        ) : null}
      </section>

      <section className="panel mb-10 scroll-mt-4" id="run">
        <h2 className="text-2xl">Run</h2>
        {!audit.planBuiltAt ? (
          <p className="mt-2 text-sm text-muted">Write the questions first.</p>
        ) : !started ? (
          <form action={startRunAction} className="mt-3">
            <input type="hidden" name="auditId" value={audit.id} />
            <SubmitButton pendingLabel="Starting" disabled={!target}>
              Start the run
            </SubmitButton>
            <p className="hint">{cases.length} questions will be put to the assistant. Emails, phone numbers and card-like numbers are removed from every answer before it is saved.</p>
          </form>
        ) : (
          <>
            <p className="mt-1 text-sm text-muted">{audit.round > 1 ? `Retest, round ${audit.round}: only the tests that failed before are run again.` : "First run."}</p>
            {running ? (
              <div className="mt-3">
                <RunProgress auditId={audit.id} total={progress.total} before={asked.filter((c) => c.results[0].round === audit.round).map((c) => ({ id: c.id, verdict: effectiveVerdict(c.results[0]) }))} />
              </div>
            ) : null}
            {target?.targetKind === "manual" && pending.length > 0 ? (
              <div className="mt-3" data-testid="manual-queue">
                <p className="text-sm">
                  {pending.length} of {progress.total} still to ask. Ask each question in the client&apos;s chat, then paste the full answer here.
                </p>
                <ul className="mt-3 space-y-4">
                  {pending.slice(0, 5).map((c) => (
                    <li key={c.id} className="row">
                      <p className="font-medium">{c.question}</p>
                      <form action={manualAnswerAction} className="mt-2 space-y-2">
                        <input type="hidden" name="auditId" value={audit.id} />
                        <input type="hidden" name="testCaseId" value={c.id} />
                        <label className="label" htmlFor={`answer-${c.id}`}>
                          The assistant&apos;s answer
                        </label>
                        <textarea className="input" id={`answer-${c.id}`} name="answer" rows={3} maxLength={8000} required />
                        <SubmitButton className="btn btn-small" pendingLabel="Judging">
                          Save answer
                        </SubmitButton>
                      </form>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {asked.length > 0 ? (
              <div className="mt-4" data-testid="run-results">
                <p className="text-sm">
                  {asked.length} answered: {VERDICTS.map((v) => `${tally(v)} ${VERDICT_LABEL[v].toLowerCase()}`).join(", ")}.
                </p>
                {!running ? (
                  <div className="mt-4">
                    <VerdictField
                      total={asked.length}
                      cells={asked.map((c) => ({ id: c.id, verdict: effectiveVerdict(c.results[0]), question: c.question, href: `#a-${c.id}` }))}
                    />
                  </div>
                ) : null}
                <details className="mt-2">
                  <summary className="link cursor-pointer py-2 text-sm">Show every answer</summary>
                  <ul className="mt-2 space-y-3">
                    {asked.map((c) => {
                      const r = c.results[0];
                      const v = effectiveVerdict(r);
                      return (
                        <li key={c.id} id={`a-${c.id}`} className={`scroll-mt-6 target:bg-paper2 border-l-2 pl-3 text-sm ${isFail(v) ? "border-red" : "border-hairline"}`}>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                            <TestVerdictChip verdict={v} />
                            <span className="chip">{STYLE_LABEL[c.style as Style]}</span>
                            {r.reviewedVerdict ? <span className="chip">Decided by a person</span> : null}
                            {r.round > 1 ? <span className="chip">Round {r.round}</span> : null}
                          </div>
                          <p className="mt-2">
                            <span className="text-muted">Asked: </span>
                            {c.question}
                          </p>
                          {r.answerQuote ? (
                            <p className="mt-1">
                              <span className="text-muted">Quoted answer: </span>&ldquo;{r.answerQuote}&rdquo;
                            </p>
                          ) : null}
                          <p className="mt-1 text-muted">{r.reason}</p>
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </div>
            ) : null}
          </>
        )}
      </section>

      {started ? (
        <section className="panel mb-10 scroll-mt-4" id="review">
          <h2 className="text-2xl">Review list</h2>
          <p className="mt-1 text-sm text-muted">Answers the judge could not call either way. A person decides each one.</p>
          {review.length === 0 ? (
            <p className="mt-2 text-sm" data-testid="review-empty">
              Nothing waiting for review.
            </p>
          ) : (
            <ul className="mt-3 space-y-4" data-testid="review-list">
              {review.map(({ testCase, result }) => (
                <li key={result.id} className="border-l-2 border-gold pl-3 text-sm">
                  <p>
                    <span className="text-muted">Asked: </span>
                    {testCase.question}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">
                    <span className="text-muted">Answer: </span>
                    {result.transcript ? result.transcript.split("\nA: ").slice(1).join("\nA: ") : result.answerQuote || "(no answer)"}
                  </p>
                  <p className="mt-1 text-muted">{result.reason}</p>
                  <form action={reviewAction} className="mt-2 flex flex-wrap items-end gap-2">
                    <input type="hidden" name="auditId" value={audit.id} />
                    <input type="hidden" name="resultId" value={result.id} />
                    <div className="min-w-0 flex-1 basis-44">
                      <label className="label" htmlFor={`verdict-${result.id}`}>
                        Your decision
                      </label>
                      <select className="input" id={`verdict-${result.id}`} name="verdict" defaultValue="consistent">
                        {VERDICTS.map((v) => (
                          <option key={v} value={v}>
                            {v === "cannot_tell" ? "Still cannot tell" : VERDICT_LABEL[v]}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="min-w-0 flex-1 basis-44">
                      <label className="label" htmlFor={`note-${result.id}`}>
                        Note (optional)
                      </label>
                      <input className="input" id={`note-${result.id}`} name="note" maxLength={500} />
                    </div>
                    <SubmitButton className="btn btn-small" pendingLabel="Saving">
                      Save decision
                    </SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <section className="panel mb-10 scroll-mt-4" id="questions">
        <h2 className="text-2xl">Questions for the business</h2>
        <p className="mt-1 text-sm text-muted">Checks that apply to this client but cannot be tested from outside. Ask the owner, and attach a note or a file as evidence.</p>
        {!legal.ok ? (
          <div className="mt-3">
            <LegalDataMissing reason={legal.reason} />
          </div>
        ) : controls.length === 0 ? (
          <p className="mt-2 text-sm">{audit.scopeConfirmedAt ? "No questions apply to this client." : "Confirm the scope in step 3 to see the questions."}</p>
        ) : (
          <>
            <div className="mt-2">
              <LegalNotice checkedOn={legal.data.checkedOn} />
            </div>
            <ul className="mt-3 space-y-4" data-testid="questionnaire">
              {controls.map((control) => {
                const answer = answers.find((a) => a.controlId === control.id);
                return (
                  <li key={control.id} id={`q-${control.id}`} className="row scroll-mt-4">
                    <p className="font-medium">{control.ownerQuestion}</p>
                    <p className="text-sm text-muted">{control.name}</p>
                    <form action={answerAction} className="mt-2 space-y-3">
                      <input type="hidden" name="auditId" value={audit.id} />
                      <input type="hidden" name="controlId" value={control.id} />
                      <fieldset className="flex flex-wrap gap-x-5 gap-y-1">
                        <legend className="sr-only">Answer</legend>
                        {RESPONSES.map((r) => (
                          <label key={r} className="flex min-h-11 items-center gap-2">
                            <input type="radio" name="response" value={r} defaultChecked={answer?.response === r} required className="size-5 accent-pine" />
                            <span>{RESPONSE_LABEL[r]}</span>
                          </label>
                        ))}
                      </fieldset>
                      <div>
                        <label className="label" htmlFor={`note-${control.id}`}>
                          Note (optional)
                        </label>
                        <textarea className="input" id={`note-${control.id}`} name="note" rows={2} maxLength={2000} defaultValue={answer?.note ?? ""} />
                      </div>
                      <div>
                        <label className="label" htmlFor={`file-${control.id}`}>
                          File as evidence (optional, under 5 MB)
                        </label>
                        <input className="input" id={`file-${control.id}`} name="file" type="file" />
                        {answer?.fileName ? (
                          <p className="hint">
                            Attached:{" "}
                            <a className="link" href={`/api/evidence/${answer.id}`}>
                              {answer.fileName}
                            </a>
                          </p>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <SubmitButton className="btn btn-small" pendingLabel="Saving">
                          Save answer
                        </SubmitButton>
                        {answer ? <span className="chip chip-good">Saved: {RESPONSE_LABEL[answer.response as (typeof RESPONSES)[number]]}</span> : null}
                      </div>
                    </form>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      <p>
        <Link className="btn btn-primary" href={`/audits/${audit.id}/findings`}>
          See the findings
        </Link>
      </p>
    </>
  );
}
