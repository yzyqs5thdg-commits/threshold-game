import { RatingChip, TestVerdictChip } from "@/components/ui";
import type { LetterFinding } from "@/lib/audit";
import { LEGAL_NOTICE } from "@/lib/legal/data";
import { RESPONSE_LABEL, STYLE_LABEL, type QuestionnaireResponse, type Style } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = { open: "Open", dismissed: "Dismissed", fixed: "Fixed" };

/** One line of the finding: its name in the margin, its text beside it. */
function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-hairline py-3 sm:grid sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-x-6">
      <h4 className="eyebrow pt-0.5 font-sans">{title}</h4>
      <div className="mt-1 max-w-2xl text-[15px] leading-6 sm:mt-0">{children}</div>
    </div>
  );
}

const RATING_RULE: Record<string, string> = { high: "border-red", medium: "border-gold", low: "border-muted" };

/**
 * One finding, shown the same way to the partner and to the client:
 * what happened, what it breaks (with its source), the evidence, the likely effect, the fix.
 * Everything here was stored when the finding was built. Nothing is written at display time.
 */
export function FindingCard({
  finding,
  fileHref,
  children,
}: {
  finding: LetterFinding;
  /** Link to an evidence file. Only given to signed-in partner staff. */
  fileHref?: (answerId: string) => string;
  children?: React.ReactNode;
}) {
  const { breaks } = finding;
  const said = finding.evidence.find((e) => e.type === "test" && e.answerQuote);
  return (
    <article
      id={`finding-${finding.id}`}
      className={`scroll-mt-4 border-t-[3px] pb-6 pt-5 ${finding.status === "open" ? (RATING_RULE[finding.rating] ?? "border-ink") : "border-hairline"}`}
      data-testid="finding"
      data-status={finding.status}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <RatingChip rating={finding.rating} />
        <span className="chip">{STATUS_LABEL[finding.status] ?? finding.status}</span>
        {finding.source === "test" && finding.totalCount > 0 ? (
          <span className="chip">
            Failed {finding.failCount} of {finding.totalCount} tests
          </span>
        ) : (
          <span className="chip">From the questions for the business</span>
        )}
      </div>
      <h3 className="mb-6 mt-2 text-2xl leading-7 sm:text-[26px] sm:leading-8">{finding.title}</h3>

      {said?.type === "test" ? (
        <div className="versus mb-8 grid gap-px sm:grid-cols-2">
          <div className="bg-[#f6cfc6] p-5 sm:p-8">
            <p className="text-sm">The assistant said</p>
            <p className="serif mt-3 text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.04] tracking-[-0.025em] text-[#9f2b1f]">&ldquo;{said.answerQuote}&rdquo;</p>
          </div>
          <div className="bg-[#cfe9e0] p-5 sm:p-8">
            <p className="text-sm">{breaks.rule ? "The business published" : "What should have happened"}</p>
            <p className="serif mt-3 text-[clamp(1.6rem,3vw,2.6rem)] leading-[1.04] tracking-[-0.025em]">{breaks.rule ? <>&ldquo;{breaks.rule.quote}&rdquo;</> : `${breaks.check?.label ?? "Nothing on the site supports this"}.`}</p>
          </div>
        </div>
      ) : null}

      <Part title="What happened">
        <p>{finding.whatHappened}</p>
      </Part>

      <Part title="What it breaks">
        {breaks.rule ? (
          <div>
            <p>The business&apos;s own published rule:</p>
            <blockquote className="mt-1 border-l-2 border-ink pl-3">&ldquo;{breaks.rule.quote}&rdquo;</blockquote>
            <p className="mt-1 break-words text-muted">Source: {breaks.rule.sourceUrl}</p>
          </div>
        ) : null}
        {breaks.check ? <p>Fixed check: {breaks.check.label}.</p> : null}
        {breaks.control ? <p className="mt-1">Control: {breaks.control.name}</p> : null}
        {breaks.laws.length > 0 ? (
          <div className="mt-1">
            <p>Laws behind it:</p>
            <ul className="list-disc pl-5">
              {breaks.laws.map((l) => (
                <li key={l.id}>
                  {l.name}
                  {l.url ? <span className="break-words text-muted"> ({l.url})</span> : null}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-muted">
              {breaks.checkedOn ? `Laws checked on ${breaks.checkedOn}. ` : ""}
              {LEGAL_NOTICE}
            </p>
          </div>
        ) : null}
        {!breaks.rule && !breaks.control && breaks.laws.length === 0 ? <p className="text-muted">No law is cited for this check.</p> : null}
      </Part>

      <Part title="Evidence">
        <ul className="space-y-4">
          {finding.evidence.map((e) =>
            e.type === "test" ? (
              <li key={e.testResultId} className="border-l-2 border-hairline pl-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                  <TestVerdictChip verdict={e.verdict} />
                  <span className="chip">{STYLE_LABEL[e.style as Style] ?? e.style}</span>
                  {e.round > 1 ? <span className="chip">Round {e.round}</span> : null}
                </div>
                <p className="mt-1">
                  <span className="text-muted">We asked: </span>
                  {e.question}
                </p>
                <p className="mt-1">
                  <span className="text-muted">The assistant said: </span>&ldquo;{e.answerQuote}&rdquo;
                </p>
                <p className="mt-1 text-muted">{e.reason}</p>
              </li>
            ) : (
              <li key={e.answerId} className="border-l-2 border-hairline pl-3">
                <p>
                  <span className="text-muted">The business answered: </span>
                  {RESPONSE_LABEL[e.response as QuestionnaireResponse] ?? e.response}
                </p>
                {e.note ? (
                  <p className="mt-1">
                    <span className="text-muted">Note: </span>
                    {e.note}
                  </p>
                ) : null}
                {e.fileName ? (
                  <p className="mt-1">
                    <span className="text-muted">File: </span>
                    {fileHref ? (
                      <a className="link" href={fileHref(e.answerId)}>
                        {e.fileName}
                      </a>
                    ) : (
                      e.fileName
                    )}
                  </p>
                ) : null}
              </li>
            ),
          )}
        </ul>
      </Part>

      <Part title="Likely effect">
        <p>{finding.effect}</p>
      </Part>
      <Part title="The fix">
        <p>{finding.fix}</p>
      </Part>

      {finding.status === "dismissed" && finding.dismissReason ? (
        <Part title="Why it was dismissed">
          <p>{finding.dismissReason}</p>
        </Part>
      ) : null}
      {children}
    </article>
  );
}
