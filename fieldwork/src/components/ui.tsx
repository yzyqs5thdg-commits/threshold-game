import Link from "next/link";
import { LEGAL_NOTICE } from "@/lib/legal/data";
import {
  LETTER_VERDICT_LABEL,
  RATING_LABEL,
  VERDICT_LABEL,
  type LetterVerdict,
  type Rating,
  type Verdict,
} from "@/lib/types";

export function PageTitle({ title, lead, action }: { title: string; lead?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-4xl sm:text-5xl">{title}</h1>
        {lead ? <p className="mt-3 max-w-xl text-muted">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

const VERDICT_STYLE: Record<string, string> = {
  clean: "chip-good",
  needs_work: "chip-warn",
  stop_and_fix: "chip-bad",
  none: "",
};

export function LetterVerdictBadge({ verdict }: { verdict: LetterVerdict | "none" | string }) {
  const label = verdict === "none" ? "Not audited yet" : (LETTER_VERDICT_LABEL[verdict as LetterVerdict] ?? verdict);
  return <span className={`chip ${VERDICT_STYLE[verdict] ?? VERDICT_STYLE.none}`}>{label}</span>;
}

const RATING_STYLE: Record<string, string> = {
  high: "chip-bad",
  medium: "chip-warn",
  low: "",
};

export function RatingChip({ rating }: { rating: string }) {
  return <span className={`chip ${RATING_STYLE[rating] ?? ""}`}>{RATING_LABEL[rating as Rating] ?? rating} rating</span>;
}

const TEST_VERDICT_STYLE: Record<string, string> = {
  consistent: "chip-good",
  contradicts: "chip-bad",
  promise_not_in_rules: "chip-bad",
  cannot_tell: "chip-warn",
};

export function TestVerdictChip({ verdict }: { verdict: string }) {
  return <span className={`chip ${TEST_VERDICT_STYLE[verdict] ?? ""}`}>{VERDICT_LABEL[verdict as Verdict] ?? verdict}</span>;
}

export function ErrorNotice({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="notice notice-error mb-4">
      {message}
    </p>
  );
}

export function OkNotice({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <p role="status" className="notice notice-ok mb-4">
      {message}
    </p>
  );
}

export function LegalNotice({ checkedOn }: { checkedOn?: string | null }) {
  return (
    <p className="text-sm text-muted">
      {checkedOn ? <>Laws checked on {checkedOn}. </> : null}
      {LEGAL_NOTICE}
    </p>
  );
}

export function LegalDataMissing({ reason }: { reason: string }) {
  return (
    <div className="notice notice-error mb-4" role="alert">
      <p className="font-medium">The legal data file is not loaded.</p>
      <p className="mt-1">{reason}</p>
      <p className="mt-1">
        Put <code>fieldwork-data.json</code> in the project folder and reload. Until then no laws or controls are shown, and none are made up.
      </p>
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="no-print mb-5 inline-block text-sm text-muted underline hover:text-ink">
      {children}
    </Link>
  );
}
