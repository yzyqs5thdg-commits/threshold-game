import { VERDICT_LABEL, type Verdict } from "@/lib/types";

const FILL: Record<string, string> = {
  consistent: "bg-pine",
  contradicts: "bg-red",
  promise_not_in_rules: "bg-red",
  cannot_tell: "bg-gold",
};

export type FieldCell = { id: string; verdict: string; question?: string; href?: string };

/** One square per question. The whole run at a glance: green held up, red did not, gold needs a person. */
export function VerdictField({ cells, total, live = false }: { cells: FieldCell[]; total: number; live?: boolean }) {
  return (
    <ol className="verdict-field" aria-hidden={live || undefined}>
      {Array.from({ length: total }, (_, i) => {
        const c = cells[i];
        const label = c ? `${VERDICT_LABEL[c.verdict as Verdict] ?? c.verdict}${c.question ? `: ${c.question}` : ""}` : "Not asked yet";
        return (
          <li key={i} className={`verdict-cell ${c ? `is-in ${live && c.verdict === "consistent" ? "bg-mint" : (FILL[c.verdict] ?? "bg-muted")}` : live ? "bg-paper/10" : "bg-hairline/60"}`}>
            {c?.href ? <a href={c.href} title={label} aria-label={label} className="absolute inset-0" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
