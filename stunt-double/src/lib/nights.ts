import type { PrismaClient } from "@prisma/client";
import { parseBusiness } from "../engine/build";
import { trial } from "../engine/hunt";
import { FLOOR, night, type NightReport } from "../engine/night";
import { hash } from "../engine/rng";
import { pack, trickId, unpack, type Trick } from "../engine/share";
import type { Plan } from "../engine/types";
import { readReport } from "./doubles";
import { nightHour } from "./env";
import { POOL_KEY, blind, lockJson, unlockJson, type AlertBody, type Summary } from "./lock";

/** A night whose worker has said nothing for this long is taken over. */
const STALE = 120_000;
const MAX_TRIES = 3;
/** Most tricks tried on one double in one night. The ones that worked in the most places go first. */
const POOL = 200;

/** Puts a night in the queue for every double that is due one. Safe to call as often as you like. */
export async function queueDue(db: PrismaClient, now = new Date()): Promise<number> {
  const due = new Date(now); due.setHours(nightHour(), 0, 0, 0);
  if (now < due) due.setDate(due.getDate() - 1);
  const doubles = await db.double.findMany({ where: { nightly: true, nights: { none: { OR: [{ createdAt: { gte: due } }, { status: { in: ["queued", "running"] } }] } } }, select: { id: true, orgId: true } });
  for (const d of doubles) await db.night.create({ data: { orgId: d.orgId, doubleId: d.id, seed: 1 + (hash(d.id + due.toISOString()) % 2 ** 30) } });
  return doubles.length;
}

/** Takes one waiting night, if there is one. Two workers can never take the same night. */
async function claim(db: PrismaClient, now = new Date()) {
  await db.night.updateMany({ where: { status: "running", tries: { gte: MAX_TRIES }, heartbeat: { lt: new Date(now.getTime() - STALE) } }, data: { status: "failed", finishedAt: now } });
  const n = await db.night.findFirst({ where: { OR: [{ status: "queued" }, { status: "running", heartbeat: { lt: new Date(now.getTime() - STALE) } }] }, orderBy: { createdAt: "asc" } });
  if (!n) return null;
  const won = await db.night.updateMany({ where: { id: n.id, status: n.status, tries: n.tries }, data: { status: "running", tries: n.tries + 1, startedAt: n.startedAt ?? now, heartbeat: now } });
  return won.count === 1 ? { ...n, tries: n.tries + 1 } : null;
}

const breathe = () => new Promise<void>((ok) => setImmediate(ok));

/** Runs the next waiting night from start to finish. Returns its id, or null if there was nothing to do. */
export async function runNext(db: PrismaClient): Promise<string | null> {
  const n = await claim(db); if (!n) return null;
  try {
    const d = await db.double.findUniqueOrThrow({ where: { id: n.doubleId } });
    const biz = parseBusiness(unlockJson(d.orgId, "business", d.business)); if (!biz) throw new Error("The saved business does not match the current shape.");
    const past = await reportsOf(db, d.id, 3), mine = new Set(past.flatMap((r) => r.robberies.map((x) => x.id)));
    const memory: Plan[] = past.flatMap((r) => r.robberies.flatMap((x) => [x.plan, ...x.fixes.flatMap((f) => (f.wayRound ? [f.wayRound] : []))])).slice(0, 40);
    const tricks = (await db.trick.findMany({ orderBy: [{ worked: "desc" }, { createdAt: "desc" }], take: POOL })).flatMap((t): Trick[] => { const x = unpack(unlockJson(POOL_KEY, "trick", t.body)); return x && !mine.has(trickId(x)) ? [x] : []; });
    const g = night(biz, { seed: n.seed, tricks, memory });
    let report: NightReport;
    for (;;) {
      const s = g.next(); if (s.done) { report = s.value; break; }
      // The row may be gone if the owner deleted the double partway through.
      const alive = await db.night.updateMany({ where: { id: n.id }, data: { progress: lockJson(n.orgId, "progress", s.value), heartbeat: new Date() } });
      if (!alive.count) return n.id;
      await breathe();
    }
    const summary: Summary = { ways: report.robberies.length, worst: Math.max(0, ...report.robberies.map((r) => Math.round(r.taken))) };
    await db.night.updateMany({ where: { id: n.id }, data: { status: "done", report: lockJson(n.orgId, "report", report), progress: null, summary: lockJson(n.orgId, "summary", summary), attempts: report.attempts, finishedAt: new Date() } });
    const org = await db.org.findUnique({ where: { id: n.orgId }, select: { shares: true } });
    if (org?.shares) await spread(db, d.id, report);
  } catch (e) {
    console.error(`Night ${n.id} stopped: ${e instanceof Error ? e.message : String(e)}`);
    await db.night.updateMany({ where: { id: n.id }, data: n.tries >= MAX_TRIES ? { status: "failed", progress: null, finishedAt: new Date() } : { status: "queued", progress: null } });
  }
  return n.id;
}

async function reportsOf(db: PrismaClient, doubleId: string, take: number): Promise<NightReport[]> {
  const rows = await db.night.findMany({ where: { doubleId, status: "done", report: { not: null } }, orderBy: { finishedAt: "desc" }, take, select: { orgId: true, report: true } });
  return rows.flatMap((r) => readReport(r) ?? []);
}

/**
 * Passes tonight's new tricks to the shared pool, then tries each one on every other double straight
 * away. What travels is a trick: words from a fixed list. No name, amount, org or double goes with it.
 */
export async function spread(db: PrismaClient, fromDouble: string, report: NightReport): Promise<number> {
  const fresh = report.robberies.filter((r) => !r.borrowed).map((r) => pack(r.via, r.plan));
  for (const t of fresh) { const id = blind(POOL_KEY, trickId(t)); await db.trick.upsert({ where: { id }, create: { id, body: lockJson(POOL_KEY, "trick", t) }, update: { worked: { increment: 1 } } }); }
  if (!fresh.length) return 0;
  let raised = 0;
  const others = await db.double.findMany({ where: { id: { not: fromDouble }, nightly: true }, select: { id: true, orgId: true, business: true } });
  for (const d of others) {
    const biz = parseBusiness(unlockJson(d.orgId, "business", d.business)); if (!biz) continue;
    const [last] = await reportsOf(db, d.id, 1); if (!last) continue; // its first night will try the pool anyway
    for (const t of fresh) {
      const id = trickId(t), known = last.robberies.find((r) => r.via === t.via);
      if (last.robberies.some((r) => r.id === id)) continue;
      const got = trial(biz, t.plan, hash(d.id + id), 400).by[t.via];
      // Only worth waking someone for if it is a new kind of loss, or clearly better than the one they already know about.
      if (!got || got.rate < FLOOR || (known && got.rate < known.rate + 0.1)) continue;
      const hidden = blind(d.orgId, id), seen = await db.alert.findUnique({ where: { doubleId_trickId: { doubleId: d.id, trickId: hidden } } });
      if (seen) continue;
      const detail: AlertBody = { via: t.via, rate: got.rate, taken: Math.round(got.taken), records: Math.round(got.records) };
      await db.alert.create({ data: { orgId: d.orgId, doubleId: d.id, trickId: hidden, detail: lockJson(d.orgId, "alert", detail) } });
      raised++;
    }
    await breathe();
  }
  return raised;
}
