import { squash } from "./crawl/html";
import type { CrawledPage } from "./crawl/crawler";
import type { ModelClient, RawRule } from "./model/types";

export type ExtractedRule = RawRule & { sourceUrl: string };

/**
 * Keeps a rule only when its quote appears word for word in the page text.
 * This is what stops an invented quote from ever being saved.
 */
export function verifyRules(rules: RawRule[], pageText: string): RawRule[] {
  const page = squash(pageText);
  const seen = new Set<string>();
  const kept: RawRule[] = [];
  for (const rule of rules) {
    const quote = squash(rule.quote);
    const statement = squash(rule.statement);
    if (!quote || !statement || quote.length > 600) continue;
    if (!page.includes(quote)) continue;
    if (seen.has(quote)) continue;
    seen.add(quote);
    kept.push({ category: rule.category, statement, quote });
  }
  return kept;
}

export type ExtractionReport = { rules: ExtractedRule[]; pagesFailed: string[] };

export async function extractRulesFromPages(model: ModelClient, pages: CrawledPage[]): Promise<ExtractionReport> {
  const rules: ExtractedRule[] = [];
  const pagesFailed: string[] = [];
  const seen = new Set<string>();
  for (const page of pages) {
    if (!page.text.trim()) continue;
    const res = await model.extractRules({ url: page.url, text: page.text });
    if (!res.ok) {
      pagesFailed.push(page.url);
      continue;
    }
    for (const rule of verifyRules(res.data, page.text)) {
      if (seen.has(rule.quote)) continue; // the same sentence on several pages counts once
      seen.add(rule.quote);
      rules.push({ ...rule, sourceUrl: page.url });
    }
  }
  return { rules, pagesFailed };
}
