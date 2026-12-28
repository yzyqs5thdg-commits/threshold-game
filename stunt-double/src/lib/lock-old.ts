import type { PrismaClient } from "@prisma/client";
import { POOL_KEY, blind, isLocked, lock, lockJson, unlock, type Kind } from "./lock";

type Row = Record<string, string | number | null>;
/** Rows saved before locking existed still have readable columns that the app itself no longer knows about, hence the plain SQL. */
const PLAIN = {
  double: `SELECT id, orgId, name, business FROM "Double" WHERE name NOT GLOB 'v1.*' OR business NOT GLOB 'v1.*'`,
  night: `SELECT id, orgId, report, progress, summary, ways, worst, status FROM "Night" WHERE report NOT GLOB 'v1.*' OR progress NOT GLOB 'v1.*' OR (status = 'done' AND summary IS NULL) OR ways <> 0 OR worst <> 0`,
  change: `SELECT id, orgId, control, before FROM "Change" WHERE control NOT GLOB 'v1.*' OR before NOT GLOB 'v1.*'`,
  alert: `SELECT id, orgId, trickId, via, rate, taken, records FROM "Alert" WHERE detail = ''`,
  trick: `SELECT id, body FROM "Trick" WHERE body NOT GLOB 'v1.*'`,
};
const s = (v: Row[string]) => String(v ?? "");

/**
 * Runs before the website starts. First makes sure the key in use is the one the data was locked with, then locks
 * anything left over from before. Returns how many rows it locked. Safe to run again, or after being cut off.
 */
export async function lockOld(db: PrismaClient): Promise<number> {
  const kept = await db.double.findFirst({ where: { name: { startsWith: "v1." } }, select: { orgId: true, name: true } }), pooled = kept ? null : await db.trick.findFirst({ where: { body: { startsWith: "v1." } } });
  if (kept) unlock(kept.orgId, "name", kept.name); else if (pooled) unlock(POOL_KEY, "trick", pooled.body);
  const text = (r: Row, k: string, kind: Kind) => (r[k] === null || r[k] === undefined ? null : isLocked(s(r[k])) ? s(r[k]) : lock(s(r.orgId), kind, s(r[k])));
  let done = 0;
  const each = async (sql: string, act: (r: Row) => Promise<unknown>) => {
    // A few at a time: a report can be large.
    for (;;) { const rows = await db.$queryRawUnsafe<Row[]>(`${sql} LIMIT 50`); if (!rows.length) return; for (const r of rows) { await act(r); done++; } }
  };
  await each(PLAIN.double, (r) => db.double.update({ where: { id: s(r.id) }, data: { name: text(r, "name", "name")!, business: text(r, "business", "business")! } }));
  await each(PLAIN.night, (r) => {
    const summary = r.summary === null ? (r.status === "done" ? lockJson(s(r.orgId), "summary", { ways: Number(r.ways), worst: Number(r.worst) }) : null) : s(r.summary);
    return db.$executeRaw`UPDATE "Night" SET report = ${text(r, "report", "report")}, progress = ${text(r, "progress", "progress")}, summary = ${summary}, ways = 0, worst = 0 WHERE id = ${s(r.id)}`;
  });
  await each(PLAIN.change, (r) => db.change.update({ where: { id: s(r.id) }, data: { control: text(r, "control", "change")!, before: text(r, "before", "before")! } }));
  await each(PLAIN.alert, (r) => {
    const org = s(r.orgId), detail = lockJson(org, "alert", { via: s(r.via), rate: Number(r.rate), taken: Number(r.taken), records: Number(r.records) });
    return db.$executeRaw`UPDATE "Alert" SET detail = ${detail}, trickId = ${blind(org, s(r.trickId))}, via = '', rate = 0, taken = 0, records = 0 WHERE id = ${s(r.id)}`;
  });
  await each(PLAIN.trick, (r) => db.$executeRaw`UPDATE "Trick" SET id = ${blind(POOL_KEY, s(r.id))}, body = ${lock(POOL_KEY, "trick", s(r.body))}, via = '' WHERE id = ${s(r.id)}`);
  // SQLite keeps old text in the unused parts of its file until the file is rewritten.
  if (done) await db.$executeRawUnsafe("VACUUM");
  return done;
}
