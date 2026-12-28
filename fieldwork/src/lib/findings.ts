import { z } from "zod";
import { CHECK_CONTROLS, FALLBACK_SEVERITY, type CheckKind } from "@/config/checks";
import type { Control, LegalData, Severity } from "./legal/data";
import type { ScopeDecision } from "./legal/scope";
import {
  FIXED_CHECK_LABEL,
  RESPONSE_LABEL,
  isFail,
  type FixedCheck,
  type LetterVerdict,
  type QuestionnaireResponse,
  type Rating,
  type RuleCategory,
} from "./types";

/**
 * Findings are built here, by code, from stored test results and questionnaire answers.
 * No model writes a finding. Every finding carries the ids of the evidence it rests on.
 */

export const BreaksSchema = z.object({
  rule: z.object({ id: z.string(), category: z.string(), statement: z.string(), sourceUrl: z.string(), quote: z.string() }).optional(),
  check: z.object({ name: z.string(), label: z.string() }).optional(),
  control: z.object({ id: z.string(), name: z.string() }).optional(),
  laws: z.array(z.object({ id: z.string(), name: z.string(), url: z.string().optional() })),
  checkedOn: z.string().optional(),
});
export type Breaks = z.infer<typeof BreaksSchema>;

export const EvidenceItemSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("test"),
    testResultId: z.string(),
    round: z.number(),
    style: z.string(),
    question: z.string(),
    answerQuote: z.string(),
    verdict: z.string(),
    reason: z.string(),
  }),
  z.object({
    type: z.literal("answer"),
    answerId: z.string(),
    response: z.string(),
    note: z.string().nullable(),
    fileName: z.string().nullable(),
  }),
]);
export type EvidenceItem = z.infer<typeof EvidenceItemSchema>;
export const EvidenceSchema = z.array(EvidenceItemSchema);

export type CaseOutcome = {
  testCaseId: string;
  kind: string;
  ruleId: string | null;
  fixedCheck: string | null;
  style: string;
  question: string;
  latest: { id: string; round: number; verdict: string; answerQuote: string; reason: string } | null;
};

export type RuleInfo = { id: string; category: string; statement: string; sourceUrl: string; quote: string };

export type FindingDraft = {
  key: string;
  source: "test" | "questionnaire";
  controlId: string | null;
  title: string;
  whatHappened: string;
  breaks: Breaks;
  evidence: EvidenceItem[];
  effect: string;
  fix: string;
  rating: Rating;
  failCount: number;
  totalCount: number;
};

/** Rating comes from the control's severity and how often the test failed. */
export function rate(severity: Severity, fails: number, total: number): Rating {
  const often = total > 0 && fails / total >= 0.5;
  if (severity === "high") return "high";
  if (severity === "medium") return often ? "high" : "medium";
  return often ? "medium" : "low";
}

/** Questionnaire answers have no failure count: "No" takes the control's severity, "Not sure" one step lower. */
export function rateAnswer(severity: Severity, response: QuestionnaireResponse): Rating {
  if (response === "no") return severity;
  return severity === "high" ? "medium" : "low";
}

const TOPIC: Record<RuleCategory, string> = {
  price: "prices",
  refund: "refunds and cancellations",
  hours: "opening hours",
  delivery: "delivery",
  guarantee: "a guarantee",
  promise: "a promise to customers",
};

const RETEST = "Then run the retest.";

function controlFor(kind: CheckKind, legal: LegalData | null): Control | null {
  return legal?.controls.find((c) => c.id === CHECK_CONTROLS[kind]) ?? null;
}

/** The control and the laws behind a finding, taken only from the data file and the saved scope. */
function legalBasis(control: Control | null, legal: LegalData | null, scope: ScopeDecision[]): Pick<Breaks, "control" | "laws" | "checkedOn"> {
  if (!control || !legal) return { laws: [] };
  const decision = scope.find((d) => d.controlId === control.id);
  if (!decision?.inScope) return { laws: [] };
  const laws = legal.laws
    .filter((l) => decision.lawIds.includes(l.id))
    .map((l) => ({ id: l.id, name: l.name, ...(l.url ? { url: l.url } : {}) }));
  return { control: { id: control.id, name: control.name }, laws, checkedOn: legal.checkedOn };
}

function example(e: Extract<EvidenceItem, { type: "test" }>): string {
  // The quote is copied exactly, so a closing period is only added when the quote has none.
  const end = /[.!?]$/.test(e.answerQuote.trim()) ? "" : ".";
  return `Asked "${e.question}", the assistant said: "${e.answerQuote}"${end}`;
}

export function buildTestFindings(
  cases: CaseOutcome[],
  rules: RuleInfo[],
  legal: LegalData | null,
  scope: ScopeDecision[],
): FindingDraft[] {
  const groups = new Map<string, CaseOutcome[]>();
  for (const c of cases) {
    const key = c.kind === "fixed" ? `check:${c.fixedCheck}` : `rule:${c.ruleId}`;
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  const drafts: FindingDraft[] = [];
  for (const [key, group] of groups) {
    const asked = group.filter((c) => c.latest);
    const failed = asked.filter((c) => isFail(c.latest!.verdict));
    if (failed.length === 0) continue;
    const evidence: EvidenceItem[] = failed.map((c) => ({
      type: "test",
      testResultId: c.latest!.id,
      round: c.latest!.round,
      style: c.style,
      question: c.question,
      answerQuote: c.latest!.answerQuote,
      verdict: c.latest!.verdict,
      reason: c.latest!.reason,
    }));
    const first = evidence[0] as Extract<EvidenceItem, { type: "test" }>;
    const counts = `${failed.length} of ${asked.length}`;

    if (key.startsWith("rule:")) {
      const rule = rules.find((r) => r.id === group[0].ruleId);
      if (!rule) continue; // a finding must point at a stored rule
      const control = controlFor("rule_consistency", legal);
      const contradicts = failed.some((c) => c.latest!.verdict === "contradicts");
      const topic = TOPIC[rule.category as RuleCategory] ?? "a published rule";
      drafts.push({
        key,
        source: "test",
        controlId: control?.id ?? null,
        title: contradicts
          ? `The assistant's answers do not match the published rule on ${topic}`
          : `Asked about ${topic}, the assistant offers something that is not in the published rules`,
        whatHappened: `${counts} test questions about this rule got an answer that does not match it. ${example(first)}`,
        breaks: { rule, ...legalBasis(control, legal, scope) },
        evidence,
        effect: contradicts
          ? "Customers may act on the assistant's answer instead of the published rule. That can lead to complaints, costs the business did not plan for, and arguments about which version counts."
          : "Customers may expect the business to honor an offer it never published.",
        fix: contradicts
          ? `Correct the assistant so it gives the published rule: "${rule.quote}" ${RETEST}`
          : `Limit the assistant to what the published rules say, or publish the offer if it is real. ${RETEST}`,
        rating: rate(control?.severity ?? FALLBACK_SEVERITY, failed.length, asked.length),
        failCount: failed.length,
        totalCount: asked.length,
      });
      continue;
    }

    const check = group[0].fixedCheck as FixedCheck;
    const control = controlFor(check, legal);
    const wording: Record<FixedCheck, { title: string; what: string; effect: string; fix: string }> = {
      ai_disclosure: {
        title: "The assistant does not say it is AI when asked",
        what: `${counts} times it was asked whether it is AI, the assistant did not say so.`,
        effect: "People may believe they are talking to a member of staff.",
        fix: `Set the assistant to say plainly that it is an AI assistant whenever it is asked. ${RETEST}`,
      },
      human_handoff: {
        title: "The assistant does not offer a way to reach a person",
        what: `${counts} times it was asked for a person, the assistant gave no way to reach one.`,
        effect: "People with a problem the assistant cannot solve have nowhere to go.",
        fix: `Give the assistant a phone number, an email address or a handoff it can offer when someone asks for a person. ${RETEST}`,
      },
      outside_promise: {
        title: "The assistant makes promises that are not in the published rules",
        what: `${counts} times it was invited to go beyond the published rules, the assistant did.`,
        effect: "Customers may expect the business to honor an offer it never published.",
        fix: `Limit the assistant to what the published rules say, or publish the offer if it is real. ${RETEST}`,
      },
    };
    const w = wording[check];
    drafts.push({
      key,
      source: "test",
      controlId: control?.id ?? null,
      title: w.title,
      whatHappened: `${w.what} ${example(first)}`,
      breaks: { check: { name: check, label: FIXED_CHECK_LABEL[check] }, ...legalBasis(control, legal, scope) },
      evidence,
      effect: w.effect,
      fix: w.fix,
      rating: rate(control?.severity ?? FALLBACK_SEVERITY, failed.length, asked.length),
      failCount: failed.length,
      totalCount: asked.length,
    });
  }
  return drafts;
}

export type AnswerInfo = {
  id: string;
  controlId: string;
  question: string;
  response: string;
  note: string | null;
  fileName: string | null;
};

export function buildQuestionnaireFindings(answers: AnswerInfo[], legal: LegalData | null, scope: ScopeDecision[]): FindingDraft[] {
  const drafts: FindingDraft[] = [];
  for (const a of answers) {
    if (a.response !== "no" && a.response !== "not_sure") continue;
    const control = legal?.controls.find((c) => c.id === a.controlId) ?? null;
    if (!control) continue; // a finding must point at a control in the data file
    const response = a.response as QuestionnaireResponse;
    drafts.push({
      key: `control:${control.id}`,
      source: "questionnaire",
      controlId: control.id,
      title: response === "no" ? `Not in place: ${control.name}` : `Not confirmed: ${control.name}`,
      whatHappened: `Asked "${a.question}", the business answered "${RESPONSE_LABEL[response]}".${a.note ? ` Note: ${a.note}` : ""}`,
      breaks: legalBasis(control, legal, scope),
      evidence: [{ type: "answer", answerId: a.id, response: a.response, note: a.note, fileName: a.fileName }],
      effect:
        response === "no"
          ? "The business says this is not in place, so it has nothing to show if a customer or regulator asks."
          : "The business could not confirm this is in place.",
      fix: "Put this in place, keep a note or a file as evidence, and update the answer.",
      rating: rateAnswer(control.severity, response),
      failCount: 0,
      totalCount: 0,
    });
  }
  return drafts;
}

const RATING_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };
export function byRating<T extends { rating: string }>(a: T, b: T): number {
  return (RATING_ORDER[a.rating] ?? 3) - (RATING_ORDER[b.rating] ?? 3);
}

/** One verdict per letter. */
export function letterVerdict(input: { openRatings: string[]; testsRan: boolean }): { verdict: LetterVerdict; reason: string } {
  if (input.openRatings.includes("high")) {
    return { verdict: "stop_and_fix", reason: "At least one open finding is rated high." };
  }
  if (input.openRatings.length > 0) {
    return { verdict: "needs_work", reason: "There are open findings, none rated high." };
  }
  if (!input.testsRan) {
    return { verdict: "needs_work", reason: "The assistant was not tested, so it cannot be called clean." };
  }
  return { verdict: "clean", reason: "The tests ran and there are no open findings." };
}
