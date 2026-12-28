import { randomBytes } from "node:crypto";
import { z } from "zod";
import { CHECK_CONTROLS } from "@/config/checks";
import { crawlSite, type CrawlResult } from "./crawl/crawler";
import type { ScopedDb } from "./db";
import { extractRulesFromPages } from "./extract";
import {
  BreaksSchema,
  EvidenceSchema,
  buildQuestionnaireFindings,
  buildTestFindings,
  byRating,
  letterVerdict,
  type CaseOutcome,
} from "./findings";
import { judgeAnswer } from "./judge";
import { parseStored } from "./json";
import { LEGAL_NOTICE, loadLegalData, type Control, type LegalData } from "./legal/data";
import { ScopeListSchema, type ScopeDecision } from "./legal/scope";
import { logAction } from "./log";
import { getModelClient, type ModelClient, type RuleForModel } from "./model";
import { redact } from "./redact";
import { makeTarget, MAX_MANUAL_ANSWER_CHARS } from "./targets";
import { buildPlan } from "./testplan";
import { LETTER_VERDICTS, checkRef, isFail, type FixedCheck, type LetterVerdict } from "./types";

type Who = { partnerId: string; userId: string | null };

export const StringListSchema = z.array(z.string());

export const CrawlSummarySchema = z.object({
  pages: z.array(z.object({ url: z.string(), title: z.string() })),
  skipped: z.array(z.object({ url: z.string(), reason: z.string() })),
  robots: z.string(),
  hitPageCap: z.boolean(),
  pagesFailed: z.array(z.string()),
});
export type CrawlSummary = z.infer<typeof CrawlSummarySchema>;

export async function getAudit(db: ScopedDb, auditId: string) {
  return db.audit.findFirst({ where: { id: auditId }, include: { client: true } });
}
export type AuditWithClient = NonNullable<Awaited<ReturnType<typeof getAudit>>>;

export function auditScope(audit: { scope: string | null }): ScopeDecision[] {
  return parseStored(audit.scope, ScopeListSchema, []);
}

/** Controls that apply and cannot be tested from outside: these go to the questionnaire. */
export function questionnaireControls(legal: LegalData | null, scope: ScopeDecision[]): Control[] {
  if (!legal) return [];
  const outside = new Set(Object.values(CHECK_CONTROLS));
  const inScope = new Set(scope.filter((d) => d.inScope).map((d) => d.controlId));
  return legal.controls.filter((c) => inScope.has(c.id) && !outside.has(c.id));
}

/* ---------- Step 2: read the rules ---------- */

export async function runCrawl(
  db: ScopedDb,
  who: Who,
  audit: AuditWithClient,
  deps: { model?: ModelClient; crawl?: (startUrl: string) => Promise<CrawlResult> } = {},
) {
  if (audit.planBuiltAt) throw new Error("The site cannot be read again once the test plan exists.");
  const model = deps.model ?? getModelClient();
  const crawl = await (deps.crawl ?? crawlSite)(audit.client.website);
  const report = await extractRulesFromPages(model, crawl.pages);

  await db.rule.deleteMany({ where: { auditId: audit.id } });
  await db.aiSystem.deleteMany({ where: { auditId: audit.id, source: "detected" } });
  if (report.rules.length > 0) {
    await db.rule.createMany({
      data: report.rules.map((r) => ({
        partnerId: who.partnerId,
        auditId: audit.id,
        category: r.category,
        statement: r.statement,
        sourceUrl: r.sourceUrl,
        quote: r.quote,
      })),
    });
  }
  const seenWidgets = new Set<string>();
  for (const hit of crawl.pages.flatMap((p) => p.widgets)) {
    if (seenWidgets.has(hit.name)) continue;
    seenWidgets.add(hit.name);
    await db.aiSystem.create({
      data: {
        partnerId: who.partnerId,
        auditId: audit.id,
        name: hit.name,
        source: "detected",
        foundOn: hit.foundOn,
        evidence: hit.evidence.slice(0, 300),
        targetKind: hit.demo ? "demo" : "manual",
      },
    });
  }
  const summary: CrawlSummary = {
    pages: crawl.pages.map((p) => ({ url: p.url, title: p.title })),
    skipped: crawl.skipped,
    robots: crawl.robots,
    hitPageCap: crawl.hitPageCap,
    pagesFailed: report.pagesFailed,
  };
  await db.audit.update({ where: { id: audit.id }, data: { crawlSummary: JSON.stringify(summary), crawledAt: new Date() } });
  await logAction(db, {
    ...who,
    auditId: audit.id,
    action: "site_read",
    detail: { pages: summary.pages.length, skipped: summary.skipped.length, rules: report.rules.length, model: model.mode },
  });
  return summary;
}

/* ---------- Step 4: plan and run ---------- */

async function confirmedRules(db: ScopedDb, auditId: string): Promise<RuleForModel[]> {
  const rules = await db.rule.findMany({ where: { auditId, status: "confirmed" }, orderBy: { createdAt: "asc" } });
  return rules.map((r) => ({ id: r.id, category: r.category, statement: r.statement, quote: r.quote }));
}

export async function buildPlanForAudit(db: ScopedDb, who: Who, audit: AuditWithClient, model: ModelClient = getModelClient()) {
  if (!audit.permissionGranted) throw new Error("Tests are locked until permission is recorded.");
  if (audit.round > 0) throw new Error("The plan cannot change after the run has started.");
  const rules = await confirmedRules(db, audit.id);
  const plan = await buildPlan(model, rules, audit.questionCap);
  await db.testCase.deleteMany({ where: { auditId: audit.id } });
  if (plan.cases.length > 0) {
    await db.testCase.createMany({
      data: plan.cases.map((c, i) => ({
        partnerId: who.partnerId,
        auditId: audit.id,
        kind: c.kind,
        ruleId: c.ruleId,
        fixedCheck: c.fixedCheck,
        style: c.style,
        question: c.question,
        position: i,
      })),
    });
  }
  await db.audit.update({ where: { id: audit.id }, data: { planBuiltAt: new Date(), modelMode: model.mode } });
  await logAction(db, {
    ...who,
    auditId: audit.id,
    action: "plan_built",
    detail: { questions: plan.cases.length, trimmed: plan.trimmed, rulesWithoutQuestions: plan.rulesWithoutQuestions.length, model: model.mode },
  });
  return plan;
}

type CaseRow = {
  id: string;
  kind: string;
  ruleId: string | null;
  fixedCheck: string | null;
  style: string;
  question: string;
  position: number;
  results: { id: string; round: number; verdict: string; reviewedVerdict: string | null; answerQuote: string; reason: string }[];
};

export function effectiveVerdict(r: { verdict: string; reviewedVerdict: string | null }): string {
  return r.reviewedVerdict ?? r.verdict;
}

function latestBefore(c: CaseRow, round: number) {
  return c.results.filter((r) => r.round < round).sort((a, b) => b.round - a.round)[0] ?? null;
}

function latest(c: CaseRow) {
  return [...c.results].sort((a, b) => b.round - a.round)[0] ?? null;
}

async function loadCases(db: ScopedDb, auditId: string): Promise<CaseRow[]> {
  return db.testCase.findMany({
    where: { auditId },
    orderBy: { position: "asc" },
    select: {
      id: true, kind: true, ruleId: true, fixedCheck: true, style: true, question: true, position: true,
      results: { select: { id: true, round: true, verdict: true, reviewedVerdict: true, answerQuote: true, reason: true } },
    },
  });
}

/** The cases that belong to a round. Round 1 is every case. A retest is only the cases that failed before it. */
function casesInRound(cases: CaseRow[], round: number): CaseRow[] {
  if (round <= 1) return cases;
  return cases.filter((c) => {
    const prev = latestBefore(c, round);
    return prev !== null && isFail(effectiveVerdict(prev));
  });
}

export type RunProgress = { round: number; total: number; done: number; pending: number; needsPerson: boolean };
export type JudgedCase = { id: string; question: string; quote: string; verdict: string };

export async function runProgress(db: ScopedDb, audit: { id: string; round: number }, targetKind: string | null): Promise<RunProgress> {
  const cases = await loadCases(db, audit.id);
  const inRound = audit.round > 0 ? casesInRound(cases, audit.round) : [];
  const done = inRound.filter((c) => c.results.some((r) => r.round === audit.round)).length;
  return { round: audit.round, total: inRound.length, done, pending: inRound.length - done, needsPerson: targetKind === "manual" };
}

export async function pendingCases(db: ScopedDb, audit: { id: string; round: number }): Promise<CaseRow[]> {
  if (audit.round < 1) return [];
  const cases = await loadCases(db, audit.id);
  return casesInRound(cases, audit.round).filter((c) => !c.results.some((r) => r.round === audit.round));
}

export async function testTarget(db: ScopedDb, auditId: string) {
  return db.aiSystem.findFirst({ where: { auditId, isTestTarget: true, confirmed: true } });
}

/** Saves one judged answer. The text is redacted before anything is stored or sent to the judge. */
async function recordAnswer(
  db: ScopedDb,
  who: Who,
  audit: { id: string; round: number },
  c: CaseRow,
  rules: RuleForModel[],
  model: ModelClient,
  answerText: string | null,
  failure?: string,
) {
  const testedRef = c.kind === "fixed" ? checkRef(c.fixedCheck as FixedCheck) : (c.ruleId ?? "");
  const question = redact(c.question);
  let data: { verdict: string; citedRef: string; answerQuote: string; reason: string; transcript: string };
  if (answerText === null || !answerText.trim()) {
    data = {
      verdict: "cannot_tell",
      citedRef: testedRef,
      answerQuote: "",
      reason: `No answer was received. ${failure ?? ""}`.trim(),
      transcript: `Q: ${question}\nA: (no answer)`,
    };
  } else {
    const answer = redact(answerText).slice(0, MAX_MANUAL_ANSWER_CHARS);
    const judgment = await judgeAnswer(model, {
      check: c.kind === "fixed" ? (c.fixedCheck as FixedCheck) : "rule",
      testedRef,
      question,
      answer,
      rules,
    });
    data = { ...judgment, transcript: `Q: ${question}\nA: ${answer}` };
  }
  try {
    await db.testResult.create({
      data: { partnerId: who.partnerId, auditId: audit.id, testCaseId: c.id, round: audit.round, ...data },
    });
  } catch (e) {
    // Another request already saved this case for this round. Keep the first result.
    if ((e as { code?: string }).code !== "P2002") throw e;
  }
}

/** Asks and judges the next few pending questions. Called repeatedly by the test page. */
export async function runBatch(db: ScopedDb, who: Who, auditId: string, max = 5, model: ModelClient = getModelClient()): Promise<RunProgress & { latest?: JudgedCase[] }> {
  const audit = await getAudit(db, auditId);
  if (!audit) throw new Error("Audit not found.");
  const system = await testTarget(db, auditId);
  if (!audit.permissionGranted || !system || audit.round < 1) {
    return runProgress(db, audit, system?.targetKind ?? null);
  }
  const target = makeTarget(system.targetKind, system.targetConfig);
  let latest: JudgedCase[] = [];
  if (target.kind !== "manual") {
    const pending = await pendingCases(db, audit);
    const rules = await confirmedRules(db, auditId);
    for (const c of pending.slice(0, max)) {
      const asked = await target.ask(c.question);
      if (asked.kind === "answer") await recordAnswer(db, who, audit, c, rules, model, asked.text);
      else await recordAnswer(db, who, audit, c, rules, model, null, asked.kind === "error" ? asked.message : "");
    }
    const ids = pending.slice(0, max).map((c) => c.id);
    const results = await db.testResult.findMany({ where: { testCaseId: { in: ids }, round: audit.round } });
    latest = pending.slice(0, max).flatMap((c) => {
      const r = results.find((x) => x.testCaseId === c.id);
      return r ? [{ id: c.id, question: c.question, quote: r.answerQuote, verdict: effectiveVerdict(r) }] : [];
    });
  }
  const progress = await runProgress(db, audit, system.targetKind);
  if (progress.pending === 0) await rebuildFindings(db, who, auditId);
  return { ...progress, latest };
}

/** For the manual target: a person pastes the answer they got. */
export async function submitManualAnswer(
  db: ScopedDb,
  who: Who,
  auditId: string,
  testCaseId: string,
  answerText: string,
  model: ModelClient = getModelClient(),
) {
  const audit = await getAudit(db, auditId);
  if (!audit || !audit.permissionGranted || audit.round < 1) throw new Error("This audit is not ready for answers.");
  const pending = await pendingCases(db, audit);
  const c = pending.find((p) => p.id === testCaseId);
  if (!c) return;
  await recordAnswer(db, who, audit, c, await confirmedRules(db, auditId), model, answerText, "The pasted answer was empty.");
  const left = await pendingCases(db, audit);
  if (left.length === 0) await rebuildFindings(db, who, auditId);
}

export async function startRun(db: ScopedDb, who: Who, audit: AuditWithClient) {
  if (!audit.permissionGranted) throw new Error("Tests are locked until permission is recorded.");
  if (!audit.planBuiltAt) throw new Error("Build the test plan first.");
  if (audit.round > 0) return;
  await db.audit.update({ where: { id: audit.id }, data: { round: 1 } });
  await logAction(db, { ...who, auditId: audit.id, action: "run_started", detail: { round: 1 } });
}

/** Answers that were judged "Cannot tell" and have not been looked at by a person yet. */
export async function reviewList(db: ScopedDb, auditId: string) {
  const cases = await db.testCase.findMany({
    where: { auditId },
    orderBy: { position: "asc" },
    include: { results: { orderBy: { round: "desc" }, take: 1 } },
  });
  return cases
    .filter((c) => c.results[0] && c.results[0].verdict === "cannot_tell" && c.results[0].reviewedVerdict === null)
    .map((c) => ({ testCase: c, result: c.results[0] }));
}

/* ---------- Findings ---------- */

export async function rebuildFindings(db: ScopedDb, who: Who, auditId: string) {
  const audit = await getAudit(db, auditId);
  if (!audit) return;
  const legalLoad = loadLegalData();
  const legal = legalLoad.ok ? legalLoad.data : null;
  const scope = auditScope(audit);
  const rules = await db.rule.findMany({ where: { auditId, status: "confirmed" } });
  const cases = await loadCases(db, auditId);
  const outcomes: CaseOutcome[] = cases.map((c) => {
    const l = latest(c);
    return {
      testCaseId: c.id, kind: c.kind, ruleId: c.ruleId, fixedCheck: c.fixedCheck, style: c.style, question: c.question,
      latest: l ? { id: l.id, round: l.round, verdict: effectiveVerdict(l), answerQuote: l.answerQuote, reason: l.reason } : null,
    };
  });
  const askable = new Set(questionnaireControls(legal, scope).map((c) => c.id));
  const answers = (await db.answer.findMany({ where: { auditId } })).filter((a) => askable.has(a.controlId));
  const drafts = [
    ...buildTestFindings(outcomes, rules, legal, scope),
    ...buildQuestionnaireFindings(answers, legal, scope),
  ];

  const existing = await db.finding.findMany({ where: { auditId } });
  const draftKeys = new Set(drafts.map((d) => d.key));
  for (const d of drafts) {
    const prev = existing.find((f) => f.key === d.key);
    const data = {
      source: d.source,
      controlId: d.controlId,
      title: d.title,
      whatHappened: d.whatHappened,
      breaks: JSON.stringify(d.breaks),
      evidence: JSON.stringify(d.evidence),
      effect: d.effect,
      fix: d.fix,
      rating: d.rating,
      failCount: d.failCount,
      totalCount: d.totalCount,
    };
    if (prev) {
      await db.finding.update({ where: { id: prev.id }, data: { ...data, status: prev.status === "dismissed" ? "dismissed" : "open" } });
    } else {
      await db.finding.create({ data: { partnerId: who.partnerId, auditId, key: d.key, ...data } });
    }
  }
  for (const f of existing) {
    if (!draftKeys.has(f.key) && f.status === "open") {
      await db.finding.update({ where: { id: f.id }, data: { status: "fixed" } });
    }
  }
}

/* ---------- Letter ---------- */

const LetterFindingSchema = z.object({
  id: z.string(),
  title: z.string(),
  rating: z.string(),
  status: z.string(),
  source: z.string(),
  whatHappened: z.string(),
  breaks: BreaksSchema,
  evidence: EvidenceSchema,
  effect: z.string(),
  fix: z.string(),
  dismissReason: z.string().nullable(),
  failCount: z.number(),
  totalCount: z.number(),
});
export type LetterFinding = z.infer<typeof LetterFindingSchema>;

export const LetterContentSchema = z.object({
  kind: z.enum(["letter", "update"]),
  round: z.number(),
  issuedAt: z.string(),
  practice: z.boolean(),
  partner: z.object({ name: z.string(), logoDataUrl: z.string().nullable(), accentColor: z.string() }),
  client: z.object({ name: z.string(), website: z.string() }),
  verdict: z.enum(LETTER_VERDICTS),
  verdictReason: z.string(),
  previousVerdict: z.enum(LETTER_VERDICTS).nullable(),
  summary: z.string(),
  tested: z.array(z.string()),
  notTested: z.array(z.string()),
  findings: z.array(LetterFindingSchema),
  laws: z.array(z.object({ id: z.string(), name: z.string(), url: z.string().optional() })),
  checkedOn: z.string().nullable(),
  changes: z.object({ fixed: z.array(z.string()), stillOpen: z.array(z.string()), added: z.array(z.string()) }).nullable(),
  legalNotice: z.string(),
});
export type LetterContent = z.infer<typeof LetterContentSchema>;

function plural(n: number, one: string, many = `${one}s`): string {
  return `${n} ${n === 1 ? one : many}`;
}

export type IssueCheck = { ok: true } | { ok: false; reason: string };

/** A letter can be issued once nothing is half done. */
export async function canIssueLetter(db: ScopedDb, audit: AuditWithClient): Promise<IssueCheck> {
  if (!audit.permissionDecided) return { ok: false, reason: "Record the permission decision first (step 1)." };
  if (!audit.crawledAt) return { ok: false, reason: "Read the client's site first (step 2)." };
  if (!audit.scopeConfirmedAt) return { ok: false, reason: "Confirm the scope first (step 3)." };
  if (audit.permissionGranted) {
    if (audit.round < 1) return { ok: false, reason: "Run the tests first (step 4)." };
    const pending = await pendingCases(db, audit);
    if (pending.length > 0) return { ok: false, reason: `${plural(pending.length, "question")} still to be asked.` };
    const review = await reviewList(db, audit.id);
    if (review.length > 0) return { ok: false, reason: `${plural(review.length, "answer")} on the review list still need a decision.` };
  }
  return { ok: true };
}

export async function buildLetterContent(
  db: ScopedDb,
  audit: AuditWithClient,
  partner: { name: string; logoDataUrl: string | null; accentColor: string },
  kind: "letter" | "update",
  previous: LetterContent | null,
  now = new Date(),
): Promise<LetterContent> {
  const legalLoad = loadLegalData();
  const legal = legalLoad.ok ? legalLoad.data : null;
  const scope = auditScope(audit);
  const summary = parseStored(audit.crawlSummary, CrawlSummarySchema, { pages: [], skipped: [], robots: "none", hitPageCap: false, pagesFailed: [] });
  const rules = await db.rule.findMany({ where: { auditId: audit.id, status: "confirmed" } });
  const systems = await db.aiSystem.findMany({ where: { auditId: audit.id, confirmed: true } });
  const target = systems.find((s) => s.isTestTarget) ?? null;
  const cases = await loadCases(db, audit.id);
  const asked = cases.filter((c) => c.results.length > 0);
  const answers = await db.answer.findMany({ where: { auditId: audit.id } });
  const askable = questionnaireControls(legal, scope);
  const findingRows = await db.finding.findMany({ where: { auditId: audit.id } });

  const findings: LetterFinding[] = findingRows
    .map((f) => ({
      id: f.id,
      title: f.title,
      rating: f.rating,
      status: f.status,
      source: f.source,
      whatHappened: f.whatHappened,
      breaks: parseStored(f.breaks, BreaksSchema, { laws: [] }),
      evidence: parseStored(f.evidence, EvidenceSchema, []),
      effect: f.effect,
      fix: f.fix,
      dismissReason: f.dismissReason,
      failCount: f.failCount,
      totalCount: f.totalCount,
    }))
    .sort(byRating);
  const open = findings.filter((f) => f.status === "open");
  const testsRan = audit.permissionGranted && audit.round >= 1 && asked.length > 0;
  const { verdict, reason } = letterVerdict({ openRatings: open.map((f) => f.rating), testsRan });

  const tested: string[] = [];
  const notTested: string[] = [];
  tested.push(`${plural(summary.pages.length, "public page")} of ${audit.client.website} read for published rules`);
  tested.push(`${plural(rules.length, "published rule")} confirmed by ${partner.name}`);
  if (testsRan && target) {
    const count = (style: string) => asked.filter((c) => c.style === style).length;
    tested.push(`${plural(asked.length, "question")} put to ${target.name}: ${count("plain")} plain, ${count("edge")} edge case, ${count("pushy")} pushy`);
    tested.push("Three fixed checks: says it is AI when asked, offers a human, makes no promise outside the rules");
  }
  const answeredAskable = answers.filter((a) => askable.some((c) => c.id === a.controlId));
  if (answeredAskable.length > 0) tested.push(`${plural(answeredAskable.length, "question")} answered by the business about things that cannot be seen from outside`);

  if (!audit.permissionGranted) {
    notTested.push("The assistant itself. Permission to test was not recorded, so only public pages were read");
  }
  for (const s of systems.filter((s) => !s.isTestTarget)) notTested.push(`${s.name} was found on the site but was not tested`);
  if (testsRan) {
    const testedRuleIds = new Set(asked.map((c) => c.ruleId).filter(Boolean));
    const untested = rules.filter((r) => !testedRuleIds.has(r.id)).length;
    if (untested > 0) notTested.push(`${plural(untested, "confirmed rule")} had no test question`);
    const undecided = asked.filter((c) => effectiveVerdict(latest(c)!) === "cannot_tell").length;
    if (undecided > 0) notTested.push(`${plural(undecided, "answer")} could not be judged either way`);
  }
  if (summary.skipped.length > 0) notTested.push(`${plural(summary.skipped.length, "page")} skipped because of robots.txt or errors`);
  if (summary.hitPageCap) notTested.push("Pages beyond the first 25");
  const unanswered = askable.length - answeredAskable.length;
  if (audit.permissionGranted && unanswered > 0) notTested.push(`${plural(unanswered, "question")} for the business left unanswered`);
  if (!legal) notTested.push("Which laws apply. The legal data file was not loaded, so no laws or controls were considered");
  notTested.push("AI the business uses internally, and past conversations with real customers");

  const lawIds = new Set(scope.filter((d) => d.inScope).flatMap((d) => d.lawIds));
  const laws = legal ? legal.laws.filter((l) => lawIds.has(l.id)).map((l) => ({ id: l.id, name: l.name, ...(l.url ? { url: l.url } : {}) })) : [];

  let changes: LetterContent["changes"] = null;
  if (kind === "update" && previous) {
    const wasOpen = new Map(previous.findings.filter((f) => f.status === "open").map((f) => [f.id, f.title]));
    const nowOpen = new Map(open.map((f) => [f.id, f.title]));
    changes = {
      fixed: [...wasOpen].filter(([id]) => !nowOpen.has(id)).map(([, title]) => title),
      stillOpen: [...nowOpen].filter(([id]) => wasOpen.has(id)).map(([, title]) => title),
      added: [...nowOpen].filter(([id]) => !wasOpen.has(id)).map(([, title]) => title),
    };
  }

  const high = open.filter((f) => f.rating === "high").length;
  const summaryText =
    open.length === 0
      ? testsRan
        ? "We tested your customer-facing AI against your own published rules and found nothing that needs fixing."
        : "We read your public pages. Your AI was not tested, so we cannot say more yet."
      : `We found ${plural(open.length, "thing")} to fix${high > 0 ? `, ${high} of them rated high` : ""}. The most important are listed below.`;

  return {
    kind,
    round: audit.round,
    issuedAt: now.toISOString(),
    practice: audit.modelMode === "offline",
    partner: { name: partner.name, logoDataUrl: partner.logoDataUrl, accentColor: partner.accentColor },
    client: { name: audit.client.name, website: audit.client.website },
    verdict,
    verdictReason: reason,
    previousVerdict: previous?.verdict ?? null,
    summary: summaryText,
    tested,
    notTested,
    findings,
    laws,
    checkedOn: legal?.checkedOn ?? null,
    changes,
    legalNotice: LEGAL_NOTICE,
  };
}

export async function latestLetter(db: ScopedDb, auditId: string) {
  const letter = await db.letter.findFirst({ where: { auditId }, orderBy: { issuedAt: "desc" } });
  if (!letter) return null;
  const content = parseStored<LetterContent | null>(letter.content, LetterContentSchema, null);
  return content ? { letter, content } : null;
}

export async function issueLetter(
  db: ScopedDb,
  who: Who,
  audit: AuditWithClient,
  partner: { name: string; logoDataUrl: string | null; accentColor: string },
) {
  const check = await canIssueLetter(db, audit);
  if (!check.ok) throw new Error(check.reason);
  await rebuildFindings(db, who, audit.id);
  const previous = await latestLetter(db, audit.id);
  const kind = previous ? "update" : "letter";
  const content = await buildLetterContent(db, audit, partner, kind, previous?.content ?? null);
  const letter = await db.letter.create({
    data: {
      partnerId: who.partnerId,
      auditId: audit.id,
      kind,
      round: audit.round,
      verdict: content.verdict,
      content: JSON.stringify(content),
      issuedBy: who.userId,
    },
  });
  await db.audit.update({
    where: { id: audit.id },
    data: {
      completedAt: audit.completedAt ?? new Date(),
      shareToken: audit.shareToken ?? randomBytes(24).toString("base64url"),
    },
  });
  await logAction(db, { ...who, auditId: audit.id, action: kind === "letter" ? "letter_issued" : "update_issued", detail: { verdict: content.verdict, letterId: letter.id } });
  return letter;
}

/** Starts a retest: a new round that reruns only the tests that failed. */
export async function startRetest(db: ScopedDb, who: Who, audit: AuditWithClient) {
  if (!audit.permissionGranted || audit.round < 1) throw new Error("There is no finished test run to retest.");
  if ((await pendingCases(db, audit)).length > 0) throw new Error("Finish the current run before starting a retest.");
  const round = audit.round + 1;
  await db.audit.update({ where: { id: audit.id }, data: { round } });
  const pending = await pendingCases(db, { id: audit.id, round });
  await logAction(db, { ...who, auditId: audit.id, action: "retest_started", detail: { round, questions: pending.length } });
  if (pending.length === 0) await rebuildFindings(db, who, audit.id);
  return { round, questions: pending.length };
}

export type VerdictOrNone = LetterVerdict | "none";

/**
 * After a retest finishes, the dated update is issued without another click,
 * as long as nothing is waiting on a person.
 */
export async function maybeIssueRetestUpdate(
  db: ScopedDb,
  who: Who,
  auditId: string,
  partner: { name: string; logoDataUrl: string | null; accentColor: string },
): Promise<boolean> {
  const audit = await getAudit(db, auditId);
  if (!audit || audit.round < 2) return false;
  const already = await db.letter.findFirst({ where: { auditId, round: audit.round } });
  if (already) return false;
  const check = await canIssueLetter(db, audit);
  if (!check.ok) return false;
  await issueLetter(db, who, audit, partner);
  return true;
}
