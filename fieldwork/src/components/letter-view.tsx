import { FindingCard } from "@/components/finding-card";
import { RatingChip, Seal, VERDICT_ROOM } from "@/components/ui";
import type { LetterContent } from "@/lib/audit";
import { LETTER_VERDICT_LABEL, formatDate, type LetterVerdict } from "@/lib/types";

const VERDICT_INK: Record<LetterVerdict, string> = {
  clean: "text-pine",
  needs_work: "text-[#7a5a14]",
  stop_and_fix: "text-red",
};

const TOP_FINDINGS = 3;
const MAX_CHANGE_LINES = 5;

/**
 * The one-page letter. It is drawn only from the snapshot saved when the letter
 * was issued, so a letter never changes after the fact.
 */
export function LetterView({ content }: { content: LetterContent }) {
  const open = content.findings.filter((f) => f.status === "open");
  const top = open.slice(0, TOP_FINDINGS);
  const changeLines = content.changes
    ? [
        ...content.changes.fixed.map((t) => `Fixed: ${t}`),
        ...content.changes.stillOpen.map((t) => `Still open: ${t}`),
        ...content.changes.added.map((t) => `New: ${t}`),
      ]
    : [];
  const accent = /^#[0-9a-f]{6}$/i.test(content.partner.accentColor) ? content.partner.accentColor : "#0f5d4d";
  return (
    <div className={`room ${VERDICT_ROOM[content.verdict]}`}>
    <article className="print-page letter sheet relative mx-auto max-w-[8.5in] p-5 text-[13px] leading-snug sm:p-12" data-testid="letter">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {content.partner.logoDataUrl ? (
            // The logo is a small data URL the partner uploaded. It is not a remote image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={content.partner.logoDataUrl} alt="" className="h-10 w-auto max-w-[160px] object-contain" />
          ) : null}
          <span className="serif text-[22px] leading-none" style={{ color: accent }}>
            {content.partner.name}
          </span>
        </div>
        <p className="text-muted" data-testid="letter-date">
          {formatDate(content.issuedAt)}
        </p>
      </header>
      <div className="mt-3 h-[3px]" style={{ backgroundColor: accent }} />

      <Seal verdict={content.verdict} className="absolute right-4 top-[5.2rem] size-[92px] sm:right-10 sm:top-[5.1rem] sm:size-[100px] print:right-0 print:top-[3.6rem] print:size-[84px]" />
      <p className="eyebrow mt-5 pr-24">
        {content.kind === "update" ? `Update to the AI audit letter (retest, round ${content.round})` : "AI audit letter"}
      </p>
      <h1 className="mt-1 pr-24 text-[30px] leading-tight">{content.client.name}</h1>
      <p className="break-words pr-24 text-muted">{content.client.website}</p>

      {content.practice ? (
        <p className="mt-3 border-l-[3px] border-gold bg-[#f8f0dc] px-3 py-1.5 text-xs print:bg-transparent" data-testid="practice-mark">
          Practice run. Answers were judged by the built-in stand-in, not by the AI judge. Do not rely on this letter.
        </p>
      ) : null}

      <div className="mt-4 border-y border-ink py-3 sm:grid sm:grid-cols-[minmax(0,auto)_minmax(0,1fr)] sm:items-end sm:gap-x-8 print:grid print:grid-cols-[minmax(0,auto)_minmax(0,1fr)] print:items-end print:gap-x-8">
        <div>
          <p className="eyebrow">Verdict</p>
          <p className={`serif text-[38px] leading-none ${VERDICT_INK[content.verdict]}`} data-testid="letter-verdict">
            {LETTER_VERDICT_LABEL[content.verdict]}
          </p>
        </div>
        <div className="mt-2 sm:mt-0 print:mt-0">
          <p>{content.verdictReason}</p>
          {content.previousVerdict && content.previousVerdict !== content.verdict ? (
            <p className="mt-0.5">Before this retest the verdict was {LETTER_VERDICT_LABEL[content.previousVerdict]}.</p>
          ) : null}
        </div>
      </div>

      <p className="mt-3">{content.summary}</p>

      {content.changes ? (
        <div className="mt-3" data-testid="letter-changes">
          <h2 className="text-[17px]">What changed since the last letter</h2>
          <ul className="mt-1 list-disc pl-5">
            {changeLines.slice(0, MAX_CHANGE_LINES).map((line) => (
              <li key={line}>{line}</li>
            ))}
            {changeLines.length > MAX_CHANGE_LINES ? <li>And {changeLines.length - MAX_CHANGE_LINES} more, listed in the evidence appendix.</li> : null}
            {changeLines.length === 0 ? <li>Nothing changed.</li> : null}
          </ul>
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 print:grid-cols-2">
        <div>
          <h2 className="text-[17px]">What we tested</h2>
          <ul className="mt-1 list-disc pl-5">
            {content.tested.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-[17px]">What we did not test</h2>
          <ul className="mt-1 list-disc pl-5">
            {content.notTested.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3">
        <h2 className="text-[17px]">{open.length > TOP_FINDINGS ? `Top findings (${TOP_FINDINGS} of ${open.length})` : "Findings"}</h2>
        {top.length === 0 ? (
          <p className="mt-1">No open findings.</p>
        ) : (
          <ol className="mt-1">
            {top.map((f, i) => (
              <li key={f.id} className="break-inside-avoid border-t border-hairline py-2 first:border-t-0 first:pt-1" data-testid="letter-finding">
                <p className="flex flex-wrap items-baseline gap-x-3 font-medium">
                  <span>
                    {i + 1}. {f.title}
                  </span>
                  <RatingChip rating={f.rating} />
                </p>
                <p className="mt-0.5 line-clamp-4">{f.whatHappened}</p>
                <p className="mt-0.5 line-clamp-3">
                  <span className="font-medium">Fix: </span>
                  {f.fix}
                </p>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-2 text-muted">
          {open.length > TOP_FINDINGS ? `${open.length - TOP_FINDINGS} more ${open.length - TOP_FINDINGS === 1 ? "finding is" : "findings are"} in the evidence appendix. ` : ""}
          Every finding, with the questions asked and the exact words quoted, is in the evidence appendix.
        </p>
      </div>

      <footer className="mt-4 border-t border-ink pt-2 text-xs text-muted">
        {content.laws.length > 0 ? (
          <p>
            {content.laws.length} {content.laws.length === 1 ? "law was" : "laws were"} considered for this business. They are listed in the evidence appendix.
            {content.checkedOn ? ` Laws checked on ${content.checkedOn}.` : ""}
          </p>
        ) : (
          <p>No laws are listed on this letter{content.checkedOn ? `. Laws checked on ${content.checkedOn}` : " because the legal data file was not loaded"}.</p>
        )}
        <p className="mt-1 font-medium text-ink" data-testid="legal-notice">
          {content.legalNotice}
        </p>
        <p className="mt-1">Prepared by {content.partner.name} with Fieldwork.</p>
      </footer>
    </article>
    </div>
  );
}

/** Every finding on the letter, with its evidence. */
export function EvidenceAppendix({ content, fileHref }: { content: LetterContent; fileHref?: (answerId: string) => string }) {
  const groups: Array<{ title: string; status: string; note?: string }> = [
    { title: "Open", status: "open" },
    { title: "Dismissed", status: "dismissed", note: "Set aside by the auditor, with the reason given." },
    { title: "Fixed", status: "fixed", note: "These no longer fail. The evidence shown is from the last time they did." },
  ];
  const changeCount = content.changes ? content.changes.fixed.length + content.changes.stillOpen.length + content.changes.added.length : 0;
  return (
    <div data-testid="evidence-appendix">
      <h2 className="text-2xl">Evidence appendix</h2>
      <p className="mt-1 text-sm text-muted">
        {content.client.name}, {formatDate(content.issuedAt)}. {content.checkedOn ? `Laws checked on ${content.checkedOn}. ` : ""}
        {content.legalNotice}
      </p>
      {content.laws.length > 0 ? (
        <section className="mt-4" data-testid="appendix-laws">
          <h3 className="text-xl">Laws considered for this business</h3>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {content.laws.map((l) => (
              <li key={l.id}>
                {l.name}
                {l.url ? <span className="break-words text-muted"> ({l.url})</span> : null}
              </li>
            ))}
          </ul>
          <p className="mt-1 text-sm text-muted">
            {content.checkedOn ? `Laws checked on ${content.checkedOn}. ` : ""}
            {content.legalNotice}
          </p>
        </section>
      ) : null}
      {content.changes && changeCount > 0 ? (
        <section className="mt-4">
          <h3 className="text-xl">What changed since the last letter</h3>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {content.changes.fixed.map((t) => (
              <li key={`f-${t}`}>Fixed: {t}</li>
            ))}
            {content.changes.stillOpen.map((t) => (
              <li key={`s-${t}`}>Still open: {t}</li>
            ))}
            {content.changes.added.map((t) => (
              <li key={`a-${t}`}>New: {t}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {content.findings.length === 0 ? <p className="mt-3">There are no findings on this letter.</p> : null}
      {groups.map((g) => {
        const list = content.findings.filter((f) => f.status === g.status);
        if (list.length === 0) return null;
        return (
          <section key={g.status} className="mt-6">
            <h3 className="text-xl">
              {g.title} ({list.length})
            </h3>
            {g.note ? <p className="text-sm text-muted">{g.note}</p> : null}
            <div className="mt-3 space-y-4">
              {list.map((f) => (
                <FindingCard key={f.id} finding={f} fileHref={fileHref} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
