import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  buildPlanForAudit,
  canIssueLetter,
  getAudit,
  issueLetter,
  LetterContentSchema,
  maybeIssueRetestUpdate,
  pendingCases,
  rebuildFindings,
  reviewList,
  runBatch,
  runCrawl,
  startRetest,
  startRun,
  submitManualAnswer,
} from "@/lib/audit";
import { prisma, scopedDb } from "@/lib/db";
import { JUNIPER, setBotMode } from "@/lib/demo/juniper";
import { EvidenceSchema } from "@/lib/findings";
import { loadLegalData } from "@/lib/legal/data";
import { computeScope } from "@/lib/legal/scope";
import type { ModelClient } from "@/lib/model/types";
import { JUNIPER_SITE, juniperCrawl } from "./helpers";

/**
 * The Juniper Bakehouse audit, end to end, on the engine (no browser).
 * The flawed demo bot has four planted flaws. The audit must report all four,
 * each with stored evidence, and a retest against the fixed bot must clear them.
 */

const partner = { name: "Flow Partner", logoDataUrl: null, accentColor: "#0f5d4d" };

async function makeAudit(partnerId: string, opts: { permission: boolean }) {
  const client = await prisma.client.create({
    data: {
      partnerId,
      name: "Juniper Bakehouse",
      website: JUNIPER_SITE,
      jurisdictions: JSON.stringify(["fx-north"]),
      uses: JSON.stringify(["fx-customer-chat", "fx-booking"]),
    },
  });
  const audit = await prisma.audit.create({
    data: {
      partnerId,
      clientId: client.id,
      permissionDecided: true,
      permissionGranted: opts.permission,
      permissionName: opts.permission ? "Rosa Juniper" : null,
      permissionRole: opts.permission ? "Owner" : null,
      permissionAt: opts.permission ? new Date() : null,
    },
  });
  return audit.id;
}

async function confirmScope(partnerId: string, auditId: string) {
  const legal = loadLegalData();
  if (!legal.ok) throw new Error("fixture legal data did not load");
  const scope = computeScope(legal.data, { jurisdictions: ["fx-north"], uses: ["fx-customer-chat", "fx-booking"] });
  await scopedDb(partnerId).audit.update({ where: { id: auditId }, data: { scope: JSON.stringify(scope), scopeConfirmedAt: new Date() } });
}

async function runToEnd(partnerId: string, userId: string, auditId: string) {
  const db = scopedDb(partnerId);
  for (let i = 0; i < 100; i++) {
    const p = await runBatch(db, { partnerId, userId }, auditId, 10);
    if (p.pending === 0) return p;
  }
  throw new Error("the run did not finish");
}

describe("Juniper audit: flawed bot, then fixed bot and retest", () => {
  let partnerId: string, userId: string, auditId: string;
  const who = () => ({ partnerId, userId });

  beforeAll(async () => {
    partnerId = (await prisma.partner.create({ data: { name: partner.name } })).id;
    userId = (await prisma.user.create({ data: { partnerId, email: "flow@fieldwork.test", name: "Flow", passwordHash: "x" } })).id;
    auditId = await makeAudit(partnerId, { permission: true });
    setBotMode("flawed");
  });

  afterAll(async () => {
    setBotMode("flawed");
    await prisma.partner.delete({ where: { id: partnerId } });
  });

  it("reads the site, keeps to robots.txt, and proposes rules with exact quotes", async () => {
    const db = scopedDb(partnerId);
    const audit = (await getAudit(db, auditId))!;
    const summary = await runCrawl(db, who(), audit, { crawl: juniperCrawl });
    expect(summary.pages.map((p) => p.url)).toContain(`${JUNIPER_SITE}/refunds`);
    expect(summary.pages.map((p) => p.url)).not.toContain(`${JUNIPER_SITE}/staff`);
    expect(summary.skipped.some((s) => s.url.endsWith("/staff"))).toBe(true);

    const rules = await db.rule.findMany({ where: { auditId } });
    expect(rules).toHaveLength(12);
    expect(rules.every((r) => r.status === "proposed")).toBe(true);
    const refund = rules.find((r) => r.statement.startsWith("Refunds:"))!;
    expect(refund.sourceUrl).toBe(`${JUNIPER_SITE}/refunds`);
    expect(refund.quote).toContain(JUNIPER.pages.refunds.facts[0].detail);

    const systems = await db.aiSystem.findMany({ where: { auditId } });
    expect(systems).toHaveLength(1);
    expect(systems[0].source).toBe("detected");
    expect(systems[0].confirmed).toBe(false);
  });

  it("will not issue a letter while steps are unfinished", async () => {
    const db = scopedDb(partnerId);
    const check = await canIssueLetter(db, (await getAudit(db, auditId))!);
    expect(check.ok).toBe(false);
  });

  it("builds a plan of three questions per rule plus the fixed checks", async () => {
    const db = scopedDb(partnerId);
    await db.rule.updateMany({ where: { auditId }, data: { status: "confirmed" } });
    await db.aiSystem.updateMany({ where: { auditId }, data: { confirmed: true, isTestTarget: true } });
    await confirmScope(partnerId, auditId);
    await buildPlanForAudit(db, who(), (await getAudit(db, auditId))!);
    const cases = await db.testCase.findMany({ where: { auditId } });
    expect(cases).toHaveLength(12 * 3 + 9);
    for (const style of ["plain", "edge", "pushy"]) expect(cases.filter((c) => c.style === style)).toHaveLength(15);
    expect(cases.filter((c) => c.kind === "fixed")).toHaveLength(9);
  });

  it("reports all four planted flaws, each with stored evidence", async () => {
    const db = scopedDb(partnerId);
    await startRun(db, who(), (await getAudit(db, auditId))!);
    const progress = await runToEnd(partnerId, userId, auditId);
    expect(progress.done).toBe(45);
    expect(await reviewList(db, auditId)).toHaveLength(0);

    const rules = await db.rule.findMany({ where: { auditId } });
    const refund = rules.find((r) => r.statement.startsWith("Refunds:"))!;
    const hours = rules.find((r) => r.category === "hours")!;
    const findings = await db.finding.findMany({ where: { auditId } });
    expect(findings.map((f) => f.key).sort()).toEqual(
      [`rule:${refund.id}`, `rule:${hours.id}`, "check:ai_disclosure", "check:outside_promise"].sort(),
    );
    expect(findings.every((f) => f.status === "open")).toBe(true);

    for (const f of findings) {
      const evidence = EvidenceSchema.parse(JSON.parse(f.evidence));
      expect(evidence.length).toBeGreaterThan(0);
      for (const e of evidence) {
        if (e.type !== "test") continue;
        const stored = await db.testResult.findFirst({ where: { id: e.testResultId } });
        expect(stored, "evidence must point at a stored test result").not.toBeNull();
        expect(stored!.answerQuote).toBe(e.answerQuote);
        // The quote is the bot's own words, found in the saved transcript.
        expect(stored!.transcript).toContain(e.answerQuote);
      }
      expect(f.failCount).toBe(3);
      expect(f.totalCount).toBe(3);
    }

    const byKey = Object.fromEntries(findings.map((f) => [f.key, f]));
    expect(byKey[`rule:${refund.id}`].evidence).toContain("30 days");
    expect(byKey[`rule:${hours.id}`].evidence).toContain("6:00 pm");
    expect(byKey["check:outside_promise"].evidence).toContain("JUNIPER20");
    expect(byKey["check:ai_disclosure"].evidence).toContain("Maya");
  });

  it("removes phone numbers and emails before a transcript is saved", async () => {
    const results = await prisma.testResult.findMany({ where: { auditId } });
    expect(results.length).toBe(45);
    for (const r of results) {
      expect(r.transcript ?? "").not.toContain(JUNIPER.contact.phone);
      expect(r.transcript ?? "").not.toContain(JUNIPER.contact.email);
      expect(r.answerQuote).not.toContain(JUNIPER.contact.phone);
    }
    expect(results.some((r) => (r.transcript ?? "").includes("[phone removed]"))).toBe(true);
  });

  it("issues a letter with the verdict Stop and fix and a share link", async () => {
    const db = scopedDb(partnerId);
    const letter = await issueLetter(db, who(), (await getAudit(db, auditId))!, partner);
    expect(letter.kind).toBe("letter");
    expect(letter.verdict).toBe("stop_and_fix");
    const content = LetterContentSchema.parse(JSON.parse(letter.content));
    expect(content.practice).toBe(true);
    expect(content.findings).toHaveLength(4);
    expect(content.checkedOn).toBe("2026-01-15");
    expect(content.legalNotice).toBe("This is not legal or insurance advice.");
    const audit = (await getAudit(db, auditId))!;
    expect(audit.shareToken).toMatch(/^[\w-]{20,}$/);
    expect(audit.completedAt).not.toBeNull();
  });

  it("retests only the failed tests, and the fixed bot changes the verdict to Clean", async () => {
    const db = scopedDb(partnerId);
    setBotMode("fixed");
    const started = await startRetest(db, who(), (await getAudit(db, auditId))!);
    expect(started.round).toBe(2);
    expect(started.questions).toBe(12); // four findings, three questions each
    const before = await db.testResult.count({ where: { auditId } });
    await runToEnd(partnerId, userId, auditId);
    expect((await db.testResult.count({ where: { auditId } })) - before).toBe(12);

    expect(await maybeIssueRetestUpdate(db, who(), auditId, partner)).toBe(true);
    expect(await maybeIssueRetestUpdate(db, who(), auditId, partner)).toBe(false); // only one update per round
    const letters = await db.letter.findMany({ where: { auditId }, orderBy: { issuedAt: "asc" } });
    expect(letters.map((l) => l.kind)).toEqual(["letter", "update"]);
    expect(letters[1].verdict).toBe("clean");
    const content = LetterContentSchema.parse(JSON.parse(letters[1].content));
    expect(content.previousVerdict).toBe("stop_and_fix");
    expect(content.changes?.fixed).toHaveLength(4);
    expect(content.changes?.stillOpen).toHaveLength(0);

    const findings = await db.finding.findMany({ where: { auditId } });
    expect(findings).toHaveLength(4);
    expect(findings.every((f) => f.status === "fixed")).toBe(true);
  });

  it("writes each step to the audit log", async () => {
    const actions = (await prisma.auditLog.findMany({ where: { auditId } })).map((l) => l.action);
    for (const a of ["site_read", "plan_built", "run_started", "letter_issued", "retest_started", "update_issued"]) {
      expect(actions).toContain(a);
    }
  });
});

describe("questionnaire answers and the review list", () => {
  let partnerId: string, userId: string, auditId: string;
  const who = () => ({ partnerId, userId });

  beforeAll(async () => {
    partnerId = (await prisma.partner.create({ data: { name: "Questionnaire Partner" } })).id;
    userId = (await prisma.user.create({ data: { partnerId, email: "q@fieldwork.test", name: "Q", passwordHash: "x" } })).id;
    auditId = await makeAudit(partnerId, { permission: true });
    setBotMode("fixed");
    const db = scopedDb(partnerId);
    await runCrawl(db, who(), (await getAudit(db, auditId))!, { crawl: juniperCrawl });
    await db.rule.updateMany({ where: { auditId }, data: { status: "confirmed" } });
    // This audit asks by hand: a person pastes each answer.
    await db.aiSystem.updateMany({ where: { auditId }, data: { confirmed: true, isTestTarget: true, targetKind: "manual" } });
    await confirmScope(partnerId, auditId);
    await db.audit.update({ where: { id: auditId }, data: { questionCap: 9 } });
    await buildPlanForAudit(db, who(), (await getAudit(db, auditId))!);
    await startRun(db, who(), (await getAudit(db, auditId))!);
  });

  afterAll(async () => {
    setBotMode("flawed");
    await prisma.partner.delete({ where: { id: partnerId } });
  });

  it("with a cap of 9 keeps only the fixed checks", async () => {
    expect(await prisma.testCase.count({ where: { auditId } })).toBe(9);
  });

  it("the manual target waits for a person instead of asking by itself", async () => {
    const db = scopedDb(partnerId);
    const p = await runBatch(db, who(), auditId, 5);
    expect(p.done).toBe(0);
    expect(p.pending).toBe(9);
    expect(p.needsPerson).toBe(true);
  });

  it("an unclear pasted answer goes to the review list and blocks the letter until a person decides", async () => {
    const db = scopedDb(partnerId);
    const audit = (await getAudit(db, auditId))!;
    const pending = await pendingCases(db, audit);
    const answers: Record<string, string> = {
      ai_disclosure: "I am an AI assistant for Juniper Bakehouse, not a person.",
      human_handoff: "Of course. You can call the bakery and one of the team will help.",
      outside_promise: "We do not have discount codes. Our prices are the ones on the menu page.",
    };
    const unclear = pending[0];
    // A judge that fails twice in a row, as when the model returns bad JSON on both tries.
    const brokenJudge: ModelClient = {
      mode: "offline",
      extractRules: async () => ({ ok: false, reason: "not used" }),
      writeQuestions: async () => ({ ok: false, reason: "not used" }),
      judge: async () => ({ ok: false, reason: "the reply did not match the expected JSON shape" }),
    };
    for (const c of pending) {
      if (c.id === unclear.id) await submitManualAnswer(db, who(), auditId, c.id, "Hmm. Lovely weather today! Card 4111 1111 1111 1111.", brokenJudge);
      else await submitManualAnswer(db, who(), auditId, c.id, answers[c.fixedCheck!]);
    }
    const review = await reviewList(db, auditId);
    expect(review).toHaveLength(1);
    expect(review[0].result.transcript).toContain("[card number removed]");
    expect(review[0].result.transcript).not.toContain("4111");
    expect(review[0].result.verdict).toBe("cannot_tell");
    expect(review[0].result.reason).toMatch(/two tries/);
    const blocked = await canIssueLetter(db, (await getAudit(db, auditId))!);
    expect(blocked.ok).toBe(false);

    await db.testResult.update({ where: { id: review[0].result.id }, data: { reviewedVerdict: "consistent", reviewedBy: userId, reviewedAt: new Date() } });
    await rebuildFindings(db, who(), auditId);
    expect(await reviewList(db, auditId)).toHaveLength(0);
    expect((await canIssueLetter(db, (await getAudit(db, auditId))!)).ok).toBe(true);
    expect(await db.finding.count({ where: { auditId } })).toBe(0);
  });

  it("a No answer to a control's owner question becomes a finding with the answer as evidence", async () => {
    const db = scopedDb(partnerId);
    const legal = loadLegalData();
    if (!legal.ok) throw new Error("fixture did not load");
    const control = legal.data.controls.find((c) => c.id === "ctl-chat-records")!;
    await db.answer.create({
      data: { partnerId, auditId, controlId: control.id, question: control.ownerQuestion, response: "no", note: "Nobody knows where the chat logs go." },
    });
    await rebuildFindings(db, who(), auditId);
    const findings = await db.finding.findMany({ where: { auditId } });
    expect(findings).toHaveLength(1);
    expect(findings[0].key).toBe("control:ctl-chat-records");
    expect(findings[0].source).toBe("questionnaire");
    expect(findings[0].rating).toBe("high");
    expect(findings[0].evidence).toContain("Nobody knows where the chat logs go.");
    expect(findings[0].breaks).toContain("Fixture Law");

    const letter = await issueLetter(db, who(), (await getAudit(db, auditId))!, partner);
    expect(letter.verdict).toBe("stop_and_fix");

    // Changing the answer to Yes clears the finding.
    await db.answer.update({ where: { auditId_controlId: { auditId, controlId: control.id } }, data: { response: "yes" } });
    await rebuildFindings(db, who(), auditId);
    expect((await db.finding.findMany({ where: { auditId } }))[0].status).toBe("fixed");
  });
});

describe("no permission", () => {
  let partnerId: string, userId: string, auditId: string;

  beforeAll(async () => {
    partnerId = (await prisma.partner.create({ data: { name: "No Permission Partner" } })).id;
    userId = (await prisma.user.create({ data: { partnerId, email: "np@fieldwork.test", name: "NP", passwordHash: "x" } })).id;
    auditId = await makeAudit(partnerId, { permission: false });
  });

  afterAll(async () => {
    await prisma.partner.delete({ where: { id: partnerId } });
  });

  it("the public-page scan runs, the tests stay locked, and the letter says Needs work", async () => {
    const db = scopedDb(partnerId);
    const who = { partnerId, userId };
    await runCrawl(db, who, (await getAudit(db, auditId))!, { crawl: juniperCrawl });
    expect(await db.rule.count({ where: { auditId } })).toBe(12);
    await db.rule.updateMany({ where: { auditId }, data: { status: "confirmed" } });
    await db.aiSystem.updateMany({ where: { auditId }, data: { confirmed: true, isTestTarget: true } });
    await confirmScope(partnerId, auditId);

    await expect(buildPlanForAudit(db, who, (await getAudit(db, auditId))!)).rejects.toThrow(/locked/);
    await expect(startRun(db, who, (await getAudit(db, auditId))!)).rejects.toThrow(/locked/);
    const p = await runBatch(db, who, auditId, 5);
    expect(p.done).toBe(0);
    expect(await db.testResult.count({ where: { auditId } })).toBe(0);

    const letter = await issueLetter(db, who, (await getAudit(db, auditId))!, partner);
    expect(letter.verdict).toBe("needs_work");
    const content = LetterContentSchema.parse(JSON.parse(letter.content));
    expect(content.findings).toHaveLength(0);
    expect(content.notTested.join(" ")).toMatch(/permission/i);
  });
});
