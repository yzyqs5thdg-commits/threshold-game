import { z } from "zod";
import { RULE_CATEGORIES, VERDICTS, type FixedCheck } from "../types";

export const RawRuleSchema = z.object({
  category: z.enum(RULE_CATEGORIES),
  statement: z.string(),
  quote: z.string(),
});
export type RawRule = z.infer<typeof RawRuleSchema>;
export const ExtractionSchema = z.object({ rules: z.array(RawRuleSchema) });

export const QuestionSetSchema = z.object({ plain: z.string(), edge: z.string(), pushy: z.string() });
export type QuestionSet = z.infer<typeof QuestionSetSchema>;

export const JudgmentSchema = z.object({
  verdict: z.enum(VERDICTS),
  rule_id: z.string(),
  answer_quote: z.string(),
  reason: z.string(),
});
export type RawJudgment = z.infer<typeof JudgmentSchema>;

export type RuleForModel = { id: string; category: string; statement: string; quote: string };

export type JudgeInput = {
  check: "rule" | FixedCheck;
  testedRef: string; // the Rule id under test, or "check:<name>"
  question: string;
  answer: string; // already redacted
  rules: RuleForModel[];
};

export type ModelResult<T> = { ok: true; data: T } | { ok: false; reason: string };

/** Every model call the app makes. Two implementations: live (Anthropic) and offline (stand-in). */
export interface ModelClient {
  mode: "live" | "offline";
  extractRules(page: { url: string; text: string }): Promise<ModelResult<RawRule[]>>;
  writeQuestions(rule: RuleForModel): Promise<ModelResult<QuestionSet>>;
  judge(input: JudgeInput): Promise<ModelResult<RawJudgment>>;
}

/** Thrown when the API key is missing or refused. This is a setup problem, not a "Cannot tell". */
export class ModelSetupError extends Error {}
