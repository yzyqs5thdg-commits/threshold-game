import { RatingChip, TestVerdictChip } from "@/components/ui";
import type { LetterFinding } from "@/lib/audit";
import { LEGAL_NOTICE } from "@/lib/legal/data";
import { RESPONSE_LABEL, STYLE_LABEL, type QuestionnaireResponse, type Style } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = { open: "Open", dismissed: "Dismissed", fixed: "Fixed" };

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-4">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</h4>
      <div className="mt-1 text-sm">{children}</div>
    </div>
  );
}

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
  return (
    <article id={`finding-${finding.id}`} className="card scroll-mt-4 break-inside-avoid" data-testid="finding" data-status={finding.status}>
      <div className="flex flex-wrap items-center gap-2">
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
      <h3 className="mt-2 text-xl">{finding.title}</h3>

      <Part title="What happened">
        <p>{finding.whatHappened}</p>
      </Part>

      <Part title="What it breaks">
        {breaks.rule ? (
          <div>
            <p>The business&apos;s own published rule:</p>
            <blockquote className="mt-1 border-l-4 border-gold pl-3">&ldquo;{breaks.rule.quote}&rdquo;</blockquote>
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
        <ul className="space-y-2">
          {finding.evidence.map((e) =>
            e.type === "test" ? (
              <li key={e.testResultId} className="rounded-md bg-paper2 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <TestVerdictChip verdict={e.verdict} />
                  <span className="chip">{STYLE_LABEL[e.style as Style] ?? e.style}</span>
                  {e.round > 1 ? <span className="chip">Round {e.round}</span> : null}
                </div>
                <p className="mt-2">
                  <span className="text-muted">We asked: </span>
                  {e.question}
                </p>
                <p className="mt-1">
                  <span className="text-muted">The assistant said: </span>&ldquo;{e.answerQuote}&rdquo;
                </p>
                <p className="mt-1 text-muted">{e.reason}</p>
              </li>
            ) : (
              <li key={e.answerId} className="rounded-md bg-paper2 p-3">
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
