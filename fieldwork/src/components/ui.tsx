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
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {lead ? <p className="mt-1 max-w-2xl text-muted">{lead}</p> : null}
      </div>
      {action}
    </div>
  );
}

const VERDICT_STYLE: Record<string, string> = {
  clean: "border-pine bg-[#eaf5f1] text-pine",
  needs_work: "border-gold bg-[#f8f0dc] text-[#7a5a14]",
  stop_and_fix: "border-red bg-[#fbeeec] text-red",
  none: "border-hairline bg-paper2 text-muted",
};

export function LetterVerdictBadge({ verdict }: { verdict: LetterVerdict | "none" | string }) {
  const label = verdict === "none" ? "Not audited yet" : (LETTER_VERDICT_LABEL[verdict as LetterVerdict] ?? verdict);
  return <span className={`chip ${VERDICT_STYLE[verdict] ?? VERDICT_STYLE.none}`}>{label}</span>;
}

const RATING_STYLE: Record<string, string> = {
  high: "border-red bg-[#fbeeec] text-red",
  medium: "border-gold bg-[#f8f0dc] text-[#7a5a14]",
  low: "border-hairline bg-paper2 text-muted",
};

export function RatingChip({ rating }: { rating: string }) {
  return <span className={`chip ${RATING_STYLE[rating] ?? ""}`}>{RATING_LABEL[rating as Rating] ?? rating} rating</span>;
}

const TEST_VERDICT_STYLE: Record<string, string> = {
  consistent: "border-pine bg-[#eaf5f1] text-pine",
  contradicts: "border-red bg-[#fbeeec] text-red",
  promise_not_in_rules: "border-red bg-[#fbeeec] text-red",
  cannot_tell: "border-gold bg-[#f8f0dc] text-[#7a5a14]",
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
    <Link href={href} className="link no-print mb-4 inline-block text-sm">
      {children}
    </Link>
  );
}
