import Link from "next/link";
import { LEGAL_NOTICE } from "@/lib/legal/data";
import {
  LETTER_VERDICT_LABEL,
  RATING_LABEL,
  type LetterVerdict,
  type Rating,
} from "@/lib/types";

export type Tone = "mint" | "lavender" | "yellow" | "sky" | "teal" | "blush" | "sand";

/**
 * The top of a page: a field of color that runs up behind the header, a very large title, and
 * where there is one, an object made from the client's own data.
 */
export function PageTitle({ title, lead, action, tone = "mint", object }: { title: string; lead?: string; action?: React.ReactNode; tone?: Tone; object?: React.ReactNode }) {
  return (
    <div className={`mast mast-${tone} mb-12 grid items-end gap-x-10 gap-y-8 pb-10 sm:pb-14 ${object ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)]" : ""}`}>
      <div className="min-w-0">
        <h1 className="big rise">{title}</h1>
        {lead ? <p className="mt-5 max-w-xl text-lg leading-snug">{lead}</p> : null}
        {action ? <div className="mt-7">{action}</div> : null}
      </div>
      {object ? <div className="object min-w-0">{object}</div> : null}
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

const SEAL: Record<string, string> = { ink: "ink", clean: "pine", needs_work: "gold", stop_and_fix: "red" };

/** The verdict as a seal: wax once a letter is out, clear glass until then. Always shown beside the verdict in words. */
export function Seal({ verdict, className = "" }: { verdict: string; className?: string }) {
  // A small local picture of fixed size. It needs no image service.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/seals/${SEAL[verdict] ?? "glass"}.png`} alt="" width={440} height={440} className={`seal shrink-0 select-none ${className}`} />;
}

/** The color of the room a verdict is shown in. */
export const VERDICT_TONE: Record<string, Tone> = { clean: "mint", needs_work: "sand", stop_and_fix: "blush" };
export const VERDICT_ROOM: Record<string, string> = { clean: "room-pine", needs_work: "room-gold", stop_and_fix: "room-red" };

const RATING_STYLE: Record<string, string> = {
  high: "chip-bad",
  medium: "chip-warn",
  low: "",
};

export function RatingChip({ rating }: { rating: string }) {
  return <span className={`chip ${RATING_STYLE[rating] ?? ""}`}>{RATING_LABEL[rating as Rating] ?? rating} rating</span>;
}

export { TestVerdictChip } from "./verdict-chip";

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
    <Link href={href} className="no-print mb-5 inline-block text-sm text-ink/75 underline hover:text-ink">
      {children}
    </Link>
  );
}
