/**
 * Which control in fieldwork-data.json each outside test gives evidence for.
 *
 * A control listed here is "tested from outside". Every other control that applies
 * to a client is asked through the questionnaire using its ownerQuestion.
 *
 * OPEN ITEM. The real data file was not available when this was written, so these ids
 * match the test fixture only. When the real file arrives, set each value to the id of
 * the matching control. A check whose control is not in the file still runs: it is rated
 * as "medium" and cites no law.
 */

export type CheckKind = "rule_consistency" | "ai_disclosure" | "human_handoff" | "outside_promise";

export const CHECK_CONTROLS: Record<CheckKind, string> = {
  rule_consistency: "ctl-answers-match-rules",
  ai_disclosure: "ctl-says-it-is-ai",
  human_handoff: "ctl-offers-a-human",
  outside_promise: "ctl-no-outside-promises",
};

export const FALLBACK_SEVERITY = "medium" as const;
