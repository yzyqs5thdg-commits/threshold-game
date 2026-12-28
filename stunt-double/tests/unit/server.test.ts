import fs from "node:fs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { starter, writeFact } from "@/engine/build";
import { runNight, type NightReport } from "@/engine/night";
import { sample } from "@/engine/samples";
import { trickId, unpack } from "@/engine/share";
import { prisma, scopedDb, type ScopedDb } from "@/lib/db";
import { MAX_DOUBLES, Refused, adopt, answer, createDouble, getDouble, queueNight, readAlert, readReport, readSummary, removeDouble, saveDouble, setNightly, undo } from "@/lib/doubles";
import { POOL_KEY, isLocked, lock, lockJson, unlock, unlockJson } from "@/lib/lock";
import { lockOld } from "@/lib/lock-old";
import { queueDue, runNext, spread } from "@/lib/nights";
import { hashPassword, verifyPassword } from "@/lib/password";

let a: string, b: string, A: ScopedDb, B: ScopedDb, report: NightReport;
beforeAll(() => { report = runNight(sample("halloran")); });
beforeEach(async () => {
  await prisma.trick.deleteMany(); await prisma.org.deleteMany();
  a = (await prisma.org.create({ data: {} })).id; b = (await prisma.org.create({ data: {} })).id; A = scopedDb(a); B = scopedDb(b);
});
const finished = async (orgId: string, doubleId: string, r: NightReport) => prisma.night.create({ data: { orgId, doubleId, seed: 1, status: "done", report: lockJson(orgId, "report", r), finishedAt: new Date(), summary: lockJson(orgId, "summary", { ways: r.robberies.length, worst: 1 }) } });

describe("one org cannot touch another's data", () => {
  it("cannot read, change, run, adopt, answer or delete it", async () => {
    const id = await createDouble(A, a, sample("halloran")), nightId = await queueNight(A, a, id);
    await adopt(A, a, id, "payee_hold");
    const before = await prisma.double.findUniqueOrThrow({ where: { id } }), change = await prisma.change.findFirstOrThrow();

    expect(await getDouble(B, id)).toBeNull();
    expect(await B.double.findMany()).toEqual([]); expect(await B.night.findMany()).toEqual([]); expect(await B.change.findMany()).toEqual([]); expect(await B.alert.findMany()).toEqual([]); expect(await B.user.findMany()).toEqual([]);
    expect(await B.night.findFirst({ where: { id: nightId } })).toBeNull();
    // Asking for the other org by name does not help.
    expect(await B.double.findMany({ where: { orgId: a } })).toEqual([]);
    expect(await B.double.findMany({ where: { OR: [{ orgId: a }, { id }] } })).toEqual([]);
    expect(await B.org.findMany()).toHaveLength(1);

    await expect(saveDouble(B, id, sample("bright"))).rejects.toThrow(Refused);
    await expect(queueNight(B, b, id)).rejects.toThrow(Refused);
    await expect(adopt(B, b, id, "code_word")).rejects.toThrow(Refused);
    await expect(answer(B, id, "codeWord", true)).rejects.toThrow(Refused);
    await expect(undo(B, id, change.id)).rejects.toThrow(Refused);
    await setNightly(B, id, false); await removeDouble(B, id);
    expect(await prisma.double.findUniqueOrThrow({ where: { id } })).toEqual(before);
    expect(await prisma.change.count()).toBe(1);
  });
  it("cannot plant rows in another org or move its own there", async () => {
    await B.double.create({ data: { orgId: a, name: "x", business: "{}" } });
    expect(await A.double.count()).toBe(0);
    await expect(B.double.updateMany({ data: { orgId: a } })).rejects.toThrow(/moved/);
  });
  it("cannot read the shared pool directly", async () => { await expect(B.trick.findMany()).rejects.toThrow(/pool/); });
});

describe("doubles", () => {
  it("refuses anything that is not a business, and too many", async () => {
    await expect(createDouble(A, a, { name: "x" })).rejects.toThrow(Refused);
    await expect(createDouble(A, a, { ...starter(), name: "<b>x</b>" })).rejects.toThrow(Refused);
    for (let i = 0; i < MAX_DOUBLES; i++) await createDouble(A, a, starter());
    await expect(createDouble(A, a, starter())).rejects.toThrow(/up to/);
  });
  it("'we did this' changes the rule once, and undo puts the old one back", async () => {
    const id = await createDouble(A, a, writeFact(sample("halloran"), "callback", "file"));
    await adopt(A, a, id, "callback_contract"); await adopt(A, a, id, "callback_contract");
    let d = (await getDouble(A, id))!; expect(d.business.rules.callback).toBe("contract"); expect(d.business.source.callback).toBe("told");
    const changes = await A.change.findMany({ where: { doubleId: id } }); expect(changes).toHaveLength(1);
    await undo(A, id, changes[0]!.id);
    d = (await getDouble(A, id))!; expect(d.business.rules.callback).toBe("file"); expect(await A.change.count()).toBe(0);
  });
  it("undo leaves a rule alone if it was changed again since", async () => {
    const id = await createDouble(A, a, sample("halloran"));
    await adopt(A, a, id, "second_5000"); await adopt(A, a, id, "second_1000");
    const first = await A.change.findFirstOrThrow({ orderBy: { createdAt: "asc" } });
    await undo(A, id, first.id);
    expect((await getDouble(A, id))!.business.rules.secondPerson).toBe(1000);
  });
  it("does not stack nights for the same double", async () => { const id = await createDouble(A, a, sample("halloran")); expect(await queueNight(A, a, id)).toBe(await queueNight(A, a, id)); expect(await A.night.count()).toBe(1); });
});

describe("the night worker", () => {
  it("queues each double once a night, whenever it is asked", async () => {
    const id = await createDouble(A, a, sample("halloran")); const off = await createDouble(A, a, sample("bright")); await setNightly(A, off, false);
    await prisma.night.deleteMany();
    const at = (h: number, day = 10) => new Date(2031, 0, day, h);
    expect(await queueDue(prisma, at(3))).toBe(1); expect(await queueDue(prisma, at(4))).toBe(0);
    await prisma.night.updateMany({ data: { status: "done", createdAt: at(3) } });
    expect(await queueDue(prisma, at(23))).toBe(0); expect(await queueDue(prisma, at(1, 11))).toBe(0); expect(await queueDue(prisma, at(2, 11))).toBe(1);
    expect(await prisma.night.count({ where: { doubleId: id } })).toBe(2);
  });
  it("runs a night to the end, and only one worker gets it", async () => {
    const id = await createDouble(A, a, sample("bright"));
    const got = await Promise.all([runNext(prisma), runNext(prisma)]);
    expect(got.filter(Boolean)).toHaveLength(1);
    const n = await A.night.findFirstOrThrow({ where: { doubleId: id } });
    expect(n.status).toBe("done"); expect(n.attempts).toBeGreaterThan(100_000); expect(readSummary(n).ways).toBeGreaterThan(0); expect(readReport(n)!.robberies.length).toBe(readSummary(n).ways); expect(n.tries).toBe(1);
    expect(await prisma.trick.count()).toBeGreaterThan(0);
  });
  it("takes over a night whose worker died, and gives up after three goes", async () => {
    const id = await createDouble(A, a, sample("bright")); const old = new Date(Date.now() - 10 * 60_000);
    await prisma.night.updateMany({ data: { status: "running", heartbeat: new Date(), tries: 1 } });
    expect(await runNext(prisma)).toBeNull();
    await prisma.night.updateMany({ data: { heartbeat: old, tries: 3 } });
    expect(await runNext(prisma)).toBeNull();
    expect((await A.night.findFirstOrThrow({ where: { doubleId: id } })).status).toBe("failed");
  });
  it("puts a broken night back in the queue instead of losing it", async () => {
    await createDouble(A, a, sample("bright")); await prisma.double.updateMany({ data: { business: "{}" } });
    await runNext(prisma); expect((await A.night.findFirstOrThrow()).status).toBe("queued");
    await runNext(prisma); await runNext(prisma); expect((await A.night.findFirstOrThrow()).status).toBe("failed");
  });
});

describe("shared tricks", () => {
  it("carry nothing about the business they came from", async () => {
    const id = await createDouble(A, a, sample("halloran"));
    await spread(prisma, id, report);
    const pool = await prisma.trick.findMany(); expect(pool.length).toBe(report.robberies.length);
    const open = pool.map((t) => unlock(POOL_KEY, "trick", t.body)), text = JSON.stringify(open).toLowerCase();
    const h = sample("halloran");
    for (const w of [h.name, h.town, h.domain, a, id, ...h.people.flatMap((p) => p.name.split(" ")), ...h.suppliers.map((s) => s.name), String(h.cash), ...report.robberies.filter((r) => r.taken > 99).map((r) => String(Math.round(r.taken)))]) expect(text, w).not.toContain(w.toLowerCase());
    for (const t of open) expect(unpack(JSON.parse(t)), "still a valid trick").not.toBeNull();
  });
  it("warn another org the same night, once, and only about what is new to it", async () => {
    const from = await createDouble(A, a, sample("halloran")), to = await createDouble(B, b, sample("northgate"));
    expect(await spread(prisma, from, report), "no night yet, so nothing to compare with").toBe(0);
    await finished(b, to, { ...report, robberies: [] });
    const raised = await spread(prisma, from, report);
    expect(raised).toBeGreaterThan(0); expect(await B.alert.count()).toBe(raised); expect(await A.alert.count()).toBe(0);
    expect(await spread(prisma, from, report), "not twice").toBe(0);
    await prisma.alert.deleteMany(); await prisma.night.deleteMany({ where: { orgId: b } });
    await finished(b, to, report);
    expect(await spread(prisma, from, report), "already on its own list").toBe(0);
  });
  it("are not passed on when an org has turned sharing off", async () => {
    await prisma.org.update({ where: { id: a }, data: { shares: false } });
    await createDouble(A, a, sample("bright")); await runNext(prisma);
    expect(await prisma.trick.count()).toBe(0);
  });
  it("are only called borrowed when they came from somewhere else", () => {
    const tricks = report.robberies.map((r) => ({ via: r.via, plan: r.plan }));
    const memory = report.robberies.map((r) => r.plan);
    const own = runNight(sample("halloran"), { seed: 5, tricks, memory });
    expect(own.robberies.some((r) => r.borrowed)).toBe(false);
    expect(own.network.worked).toContain(trickId(tricks[0]!));
  });
});

/** Everything a thief with a copy of the database could read. */
const stolen = () => ["data/vitest.db", "data/vitest.db-journal", "data/vitest.db-wal"].filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f).toString("latin1")).join("");
/** The names, amounts and words that would help someone rob this business. */
const useful = () => { const h = sample("halloran"); return [h.name, h.town, h.domain, ...h.people.map((p) => p.name), ...h.suppliers.map((s) => s.name), "robberies", "change_bank", "callback_contract", '"plan"', '"rules"', ...report.robberies.flatMap((r) => [r.id, r.via])].filter((w) => w.length > 3); };

describe("a stolen database", () => {
  it("holds nothing that helps rob a business", async () => {
    const id = await createDouble(A, a, writeFact(sample("halloran"), "callback", "file")), other = await createDouble(B, b, sample("northgate"));
    await adopt(A, a, id, "callback_contract"); await prisma.night.deleteMany({ where: { doubleId: other } });
    await finished(b, other, { ...report, robberies: [] }); await runNext(prisma);
    expect(await prisma.trick.count()).toBeGreaterThan(0); expect(await prisma.alert.count()).toBeGreaterThan(0);
    const all = stolen(); expect(all, "the right file").toContain(id);
    for (const w of useful()) expect(all.includes(w), `"${w}" is readable`).toBe(false);
    // The one with the key still reads everything.
    expect((await getDouble(A, id))!.name).toBe(sample("halloran").name); expect(readReport(await A.night.findFirst())!.robberies.length).toBeGreaterThan(0);
    expect(readAlert(await B.alert.findFirstOrThrow()).rate).toBeGreaterThan(0);
  });
  it("does not open with another key, in another org, in another column, or after being changed", () => {
    const x = lock(a, "report", "the plan"), key = process.env.DATA_KEY;
    expect(unlock(a, "report", x)).toBe("the plan"); expect(lock(a, "report", "the plan")).not.toBe(x);
    expect(() => unlock(b, "report", x)).toThrow(/unlocked/); expect(() => unlock(a, "business", x)).toThrow(/unlocked/);
    const i = x.length - 6; expect(() => unlock(a, "report", x.slice(0, i) + (x[i] === "A" ? "B" : "A") + x.slice(i + 1))).toThrow(/unlocked/);
    expect(() => unlock(a, "report", "the plan")).toThrow(/not locked/);
    try { process.env.DATA_KEY = "ab".repeat(32); expect(() => unlock(a, "report", x)).toThrow(/DATA_KEY/); process.env.DATA_KEY = "short"; expect(() => lock(a, "report", "x")).toThrow(/DATA_KEY/); } finally { process.env.DATA_KEY = key; }
  });
  it("is locked on the next start if it was saved before locking existed, and leaves no readable copy behind", async () => {
    const h = sample("halloran"), r = report.robberies[0]!, now = Date.now();
    await prisma.$executeRaw`INSERT INTO "Double" (id, orgId, name, business, updatedAt) VALUES ('old', ${a}, ${h.name}, ${JSON.stringify(h)}, ${now})`;
    await prisma.$executeRaw`INSERT INTO "Night" (id, orgId, doubleId, status, seed, report, ways, worst, finishedAt) VALUES ('n1', ${a}, 'old', 'done', 1, ${JSON.stringify(report)}, 7, 4321, ${now})`;
    await prisma.$executeRaw`INSERT INTO "Night" (id, orgId, doubleId, status, seed, progress) VALUES ('n2', ${a}, 'old', 'running', 1, '{"stage":"attack"}')`;
    await prisma.$executeRaw`INSERT INTO "Change" (id, orgId, doubleId, control, before) VALUES ('c1', ${a}, 'old', 'callback_contract', '{"callback":"none"}')`;
    await prisma.$executeRaw`INSERT INTO "Alert" (id, orgId, doubleId, trickId, via, rate, taken, records) VALUES ('a1', ${a}, 'old', ${r.id}, ${r.via}, 0.5, 900, 0)`;
    await prisma.$executeRaw`INSERT INTO "Trick" (id, via, body) VALUES (${r.id}, ${r.via}, ${JSON.stringify({ via: r.via, plan: r.plan })})`;
    expect(stolen()).toContain(h.name);
    expect(await lockOld(prisma)).toBe(6); expect(await lockOld(prisma), "nothing left to do").toBe(0);
    const all = stolen(); for (const w of [...useful(), "4321"]) expect(all.includes(w), `"${w}" is readable`).toBe(false);
    expect((await getDouble(A, "old"))!.business).toEqual(h);
    const n = await A.night.findFirstOrThrow({ where: { id: "n1" } }); expect(readReport(n)!.robberies.length).toBe(report.robberies.length); expect(readSummary(n)).toEqual({ ways: 7, worst: 4321 });
    expect(unlockJson(a, "progress", (await A.night.findFirstOrThrow({ where: { id: "n2" } })).progress!)).toEqual({ stage: "attack" });
    expect(readAlert(await A.alert.findFirstOrThrow())).toEqual({ via: r.via, rate: 0.5, taken: 900, records: 0 }); expect(isLocked((await A.change.findFirstOrThrow()).control)).toBe(true);
    // An alert from before still counts as already raised, and the pool does not gain a second copy.
    await spread(prisma, "someone-else", { ...report, robberies: [r] }); expect(await prisma.trick.count()).toBe(1); expect(await prisma.alert.count()).toBe(1);
    // Starting with the wrong key is refused before anything is touched.
    const key = process.env.DATA_KEY; try { process.env.DATA_KEY = "cd".repeat(32); await expect(lockOld(prisma)).rejects.toThrow(/DATA_KEY/); } finally { process.env.DATA_KEY = key; }
  });
});

it("passwords are checked against a salted hash", async () => { const h = await hashPassword("correct horse"); expect(h).not.toContain("correct"); expect(await verifyPassword("correct horse", h)).toBe(true); expect(await verifyPassword("wrong", h)).toBe(false); });
