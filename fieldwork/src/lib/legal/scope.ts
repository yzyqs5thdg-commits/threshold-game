import { z } from "zod";
import type { LegalData, Law } from "./data";

export const ScopeDecisionSchema = z.object({
  controlId: z.string(),
  inScope: z.boolean(),
  lawIds: z.array(z.string()), // the laws that make this control apply
  reason: z.string(),
  decidedBy: z.enum(["rule", "person"]),
  decidedAt: z.string(),
});
export type ScopeDecision = z.infer<typeof ScopeDecisionSchema>;
export const ScopeListSchema = z.array(ScopeDecisionSchema);

export function lawApplies(law: Law, jurisdictions: string[], uses: string[]): boolean {
  const inPlace = law.jurisdictionIds.some((id) => jurisdictions.includes(id));
  const inUse = law.useIds.length === 0 || law.useIds.some((id) => uses.includes(id));
  return inPlace && inUse;
}

export function applicableLaws(data: LegalData, jurisdictions: string[], uses: string[]): Law[] {
  return data.laws.filter((law) => lawApplies(law, jurisdictions, uses));
}

function names(ids: string[], list: { id: string; name: string }[]): string {
  return ids.map((id) => list.find((x) => x.id === id)?.name ?? id).join(", ");
}

/**
 * Works out which controls apply to a client, straight from the data file.
 * A control applies when at least one of its laws covers a place the client operates in
 * and a kind of AI the client uses. Each decision carries its reason.
 */
export function computeScope(
  data: LegalData,
  client: { jurisdictions: string[]; uses: string[] },
  now = new Date(),
): ScopeDecision[] {
  const decidedAt = now.toISOString();
  return data.controls.map((control) => {
    const laws = data.laws.filter((l) => control.lawIds.includes(l.id) && lawApplies(l, client.jurisdictions, client.uses));
    if (laws.length === 0) {
      return {
        controlId: control.id,
        inScope: false,
        lawIds: [],
        reason: "Does not apply: none of the laws behind this control cover where the client operates and how it uses AI.",
        decidedBy: "rule" as const,
        decidedAt,
      };
    }
    const parts = laws.map((law) => {
      const where = names(law.jurisdictionIds.filter((id) => client.jurisdictions.includes(id)), data.jurisdictions);
      const how = names(law.useIds.filter((id) => client.uses.includes(id)), data.uses);
      return how ? `${law.name} (operates in ${where}; uses ${how})` : `${law.name} (operates in ${where})`;
    });
    return {
      controlId: control.id,
      inScope: true,
      lawIds: laws.map((l) => l.id),
      reason: `Applies because of ${parts.join("; ")}.`,
      decidedBy: "rule" as const,
      decidedAt,
    };
  });
}
