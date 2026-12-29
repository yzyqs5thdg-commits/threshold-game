import { businessSchema, parseBusiness, writeFact } from "../engine/build";
import { CONTROLS, control, withControls } from "../engine/controls";
import type { NightReport } from "../engine/night";
import type { Business, FactKey, Rules } from "../engine/types";
import type { ScopedDb } from "./db";
import { lock, lockJson, unlock, unlockJson, type AlertBody, type Summary } from "./lock";

export const MAX_DOUBLES = 10;
export class Refused extends Error {}

/** Every function here takes a scoped connection, so an id from another org simply is not found. */
export async function getDouble(db: ScopedDb, id: string) {
  const d = await db.double.findFirst({ where: { id } });
  if (!d) return null;
  const business = parseBusiness(unlockJson(d.orgId, "business", d.business));
  return business ? { ...d, name: unlock(d.orgId, "name", d.name), business } : null;
}
const must = async (db: ScopedDb, id: string) => (await getDouble(db, id)) ?? (() => { throw new Refused("That double could not be found."); })();

export async function createDouble(db: ScopedDb, orgId: string, raw: unknown): Promise<string> {
  const r = businessSchema.safeParse(raw);
  if (!r.success) throw new Refused("Something in those answers could not be read. Go back and check the names and numbers.");
  if ((await db.double.count()) >= MAX_DOUBLES) throw new Refused(`You can keep up to ${MAX_DOUBLES} doubles. Remove one first.`);
  const d = await db.double.create({ data: { orgId, name: lock(orgId, "name", r.data.name), business: lockJson(orgId, "business", r.data) } });
  await queueNight(db, orgId, d.id);
  return d.id;
}
export async function saveDouble(db: ScopedDb, id: string, raw: unknown) {
  const old = await must(db, id), r = businessSchema.safeParse(raw);
  if (!r.success) throw new Refused("Something in those answers could not be read. Go back and check the names and numbers.");
  await db.double.updateMany({ where: { id: old.id }, data: { name: lock(old.orgId, "name", r.data.name), business: lockJson(old.orgId, "business", r.data) } });
}
export const removeDouble = async (db: ScopedDb, id: string) => { await db.double.deleteMany({ where: { id } }); };
export const setNightly = async (db: ScopedDb, id: string, on: boolean) => { await db.double.updateMany({ where: { id }, data: { nightly: on } }); };

/** Asks the worker for a night. If one is already waiting or running for this double, that one is used. */
export async function queueNight(db: ScopedDb, orgId: string, id: string): Promise<string> {
  const d = await must(db, id);
  const now = await db.night.findFirst({ where: { doubleId: d.id, status: { in: ["queued", "running"] } }, orderBy: { createdAt: "desc" } });
  if (now) return now.id;
  return (await db.night.create({ data: { orgId, doubleId: d.id, seed: 1 + Math.floor(Math.random() * 2 ** 30) } })).id;
}

/** "We did this": the double takes on the new rule, and tonight's crew has to deal with it. */
export async function adopt(db: ScopedDb, orgId: string, id: string, controlId: string) {
  const c = CONTROLS.find((x) => x.id === controlId); if (!c) throw new Refused("That change is not one we know.");
  const d = await must(db, id);
  if (!c.off(d.business.rules, d.business)) return;
  const before = Object.fromEntries(Object.keys(c.patch).map((k) => [k, d.business.rules[k as keyof Rules]]));
  const next: Business = withControls(d.business, [c.id]);
  next.source = { ...next.source, ...Object.fromEntries(Object.keys(c.patch).map((k) => [k, "told"])) };
  await db.double.updateMany({ where: { id: d.id }, data: { business: lockJson(d.orgId, "business", next) } });
  await db.change.create({ data: { orgId, doubleId: d.id, control: lock(orgId, "change", c.id), before: lockJson(orgId, "before", before) } });
}
/** Takes a change back, unless the rule has since been changed to something else. */
export async function undo(db: ScopedDb, id: string, changeId: string) {
  const d = await must(db, id), ch = await db.change.findFirst({ where: { id: changeId, doubleId: d.id } }); if (!ch) return;
  const c = control(unlock(d.orgId, "change", ch.control)), before = unlockJson<Partial<Rules>>(d.orgId, "before", ch.before), rules = { ...d.business.rules } as Record<string, unknown>;
  for (const [k, v] of Object.entries(c.patch)) if (rules[k] === v && k in before) rules[k] = before[k as keyof Rules];
  const next = parseBusiness({ ...d.business, rules }); if (!next) return;
  await db.double.updateMany({ where: { id: d.id }, data: { business: lockJson(d.orgId, "business", next) } });
  await db.change.deleteMany({ where: { id: ch.id } });
}
export async function answer(db: ScopedDb, id: string, key: FactKey, value: unknown) {
  const d = await must(db, id), next = parseBusiness(writeFact(d.business, key, value as never));
  if (!next) throw new Refused("That answer could not be saved.");
  await db.double.updateMany({ where: { id: d.id }, data: { business: lockJson(d.orgId, "business", next) } });
}

type Saved<K extends string> = { orgId: string } & Record<K, string | null>;
export const readReport = (n: Saved<"report"> | null | undefined): NightReport | null => { if (!n?.report) return null; const r = unlockJson<NightReport>(n.orgId, "report", n.report); return r.version === 1 ? r : null; };
export const readSummary = (n: Saved<"summary">): Summary => (n.summary ? unlockJson<Summary>(n.orgId, "summary", n.summary) : { ways: 0, worst: 0 });
export const readAlert = (a: { orgId: string; detail: string }): AlertBody => unlockJson<AlertBody>(a.orgId, "alert", a.detail);
