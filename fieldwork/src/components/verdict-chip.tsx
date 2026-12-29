import { VERDICT_LABEL, type Verdict } from "@/lib/types";

const STYLE: Record<string, [light: string, dark: string]> = {
  consistent: ["chip-good", "text-mint"],
  contradicts: ["chip-bad", "text-[#ff9c8c]"],
  promise_not_in_rules: ["chip-bad", "text-[#ff9c8c]"],
  cannot_tell: ["chip-warn", "text-[#e6bd66]"],
};

export function TestVerdictChip({ verdict, onDark = false }: { verdict: string; onDark?: boolean }) {
  return <span className={`chip ${STYLE[verdict]?.[onDark ? 1 : 0] ?? ""}`}>{VERDICT_LABEL[verdict as Verdict] ?? verdict}</span>;
}
