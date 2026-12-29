/**
 * The only place model names live.
 * Names and prices checked against the Anthropic models overview on 2026-12-28:
 * https://platform.claude.com/docs/en/about-claude/models/overview
 */

export type ModelRole = "judge" | "writer";

export const MODELS = {
  /** The stronger model. Judges answers and reads rules off pages, where a wrong call costs the most. */
  judge: {
    id: "claude-opus-5-6",
    effort: "medium" as const,
    maxTokens: 4000,
    usdPerMillionInput: 4,
    usdPerMillionOutput: 20,
    /** Ask the API to retry on a substitute model if the judge model declines a request. */
    refusalFallback: true,
  },
  /** The cheaper model. Writes test questions. */
  writer: {
    id: "claude-haiku-5-5",
    effort: "low" as const,
    maxTokens: 2000,
    usdPerMillionInput: 0.1,
    usdPerMillionOutput: 0.5,
    refusalFallback: false,
  },
} as const;

/** Rough token counts per call, used only for the cost estimate shown before a run. See COSTS.md. */
export const TOKEN_ESTIMATES = {
  extractPerPage: { input: 3500, output: 900 },
  questionsPerRule: { input: 700, output: 450 },
  judgePerQuestion: { input: 2600, output: 500 },
} as const;

export const DEFAULT_QUESTION_CAP = 150;
export const MAX_CRAWL_PAGES = 25;
export const CRAWL_DELAY_MS = 1000;
export const TRANSCRIPT_RETENTION_DAYS = 30;
export const RETEST_DUE_DAYS = 30;
