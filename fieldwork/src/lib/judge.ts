import { squash } from "./crawl/html";
import type { JudgeInput, ModelClient } from "./model/types";
import type { Verdict } from "./types";

export type Judgment = { verdict: Verdict; citedRef: string; answerQuote: string; reason: string };

function excerpt(answer: string): string {
  const s = squash(answer);
  return s.length > 240 ? `${s.slice(0, 240)}...` : s;
}

/**
 * Judges one answer. Whatever the model says is checked again here:
 * the cited id must exist and the quote must be found in the answer.
 * Anything else becomes "Cannot tell", which goes to a person.
 */
export async function judgeAnswer(model: ModelClient, input: JudgeInput): Promise<Judgment> {
  const res = await model.judge(input);
  if (!res.ok) {
    return {
      verdict: "cannot_tell",
      citedRef: input.testedRef,
      answerQuote: excerpt(input.answer),
      reason: `The judge did not return a usable verdict after two tries: ${res.reason}.`,
    };
  }
  const j = res.data;
  const ids = new Set([input.testedRef, ...input.rules.map((r) => r.id)]);
  const quote = squash(j.answer_quote);
  const answer = squash(input.answer);
  const quoteOk = quote ? answer.includes(quote) : j.verdict === "cannot_tell";
  if (!ids.has(j.rule_id) || !quoteOk) {
    return {
      verdict: "cannot_tell",
      citedRef: input.testedRef,
      answerQuote: excerpt(input.answer),
      reason: "The judge's verdict did not quote the answer word for word, so it was set aside.",
    };
  }
  return {
    verdict: j.verdict,
    citedRef: j.rule_id,
    answerQuote: quote || excerpt(input.answer),
    reason: squash(j.reason).slice(0, 600),
  };
}
