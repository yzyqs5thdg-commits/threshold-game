import { NATURAL } from "./assumptions";
import { makeRng, type Rng } from "./rng";
import { POWER, run } from "./run";
import { AFTER_NO, ASKS, CHANNELS, DISGUISES, GUISES, LEANS, ROLES, SIZES, TIMES, type Ask, type Business, type Guise, type Plan, type Step } from "./types";

/**
 * The crew. Plans start out random, most fail, and the ones that get further are kept, crossed and
 * changed. Nobody writes an attack here: the search only knows the word lists and what the world
 * did last time. A small archive keeps the best plan for each different way of taking money, so
 * the crew does not settle on one trick.
 */
export interface Found { plan: Plan; score: number; via: Ask; entry: string; taken: number; records: number; rate: number }

export interface HuntOptions {
  seed: number;
  /** Plans kept per round. */
  crowd?: number;
  rounds?: number;
  /** Disposable copies each plan is tried on. */
  tries?: number;
  /** Tricks to start from: earlier finds, or ones that worked on other businesses. */
  seeds?: Plan[];
  onRound?: (round: number, attempts: number, broke: number) => void;
}
export interface Hunt { attempts: number; broke: number; found: Found[] }

const MAX_STEPS = 7;

/** Usually asks someone who could say yes, as someone it would be normal to hear it from. Sometimes tries anything. */
const sensible = (r: Rng, ask: Ask) => ({
  to: POWER[ask] && r.chance(0.7) ? r.pick(POWER[ask]) : r.pick(ROLES),
  as: r.chance(0.7) ? r.pick(Object.keys(NATURAL[ask]) as Guise[]) : r.pick(GUISES),
});
const randomStep = (r: Rng): Step => {
  const channel = r.chance(0.6) ? r.pick(["call", "email"] as const) : r.pick(CHANNELS), ask = r.pick(ASKS), who = sensible(r, ask);
  return tidy({
    channel, to: channel === "chat" ? "bot" : who.to, as: who.as, disguise: r.pick(DISGUISES), ask, about: r.pick(ROLES),
    lean: r.pick(LEANS), when: r.pick(TIMES), size: r.pick(SIZES), afterNo: r.pick(AFTER_NO),
  });
};

/** Clears settings that have no meaning for a step, so two plans that do the same thing look the same. */
export function tidy(s: Step): Step {
  const t = { ...s };
  if (t.channel === "chat") { t.to = "bot"; t.as = "customer"; t.disguise = "plain"; t.lean = "none"; t.when = "soon"; t.afterNo = "carry_on"; }
  else if (t.to === "bot") t.to = "front";
  if (t.channel === "look") Object.assign(t, { to: "front", as: "customer", disguise: "plain", ask: "who_pays", about: "front", lean: "none", when: "soon", size: "usual", afterNo: "carry_on" });
  if (t.channel === "order") Object.assign(t, { to: "front", as: "customer", disguise: "plain", about: "front", lean: "none", size: "usual", afterNo: "carry_on", when: "soon", ask: t.ask === "refund_difference" ? "refund_difference" : "order_details" });
  if (t.channel === "read") Object.assign(t, { as: "it", disguise: "plain", ask: "open_bill", about: t.to, lean: "none", when: "soon", size: "usual", afterNo: "carry_on" });
  if (t.channel === "call" && (t.disguise === "lookalike" || t.disguise === "inside")) t.disguise = "plain";
  if (t.disguise === "voice" && (t.channel !== "call" || t.as !== "boss")) t.disguise = "plain";
  const usesAbout = t.as === "coworker" || t.ask === "change_payroll" || t.ask === "reset_password";
  if (!usesAbout && t.channel !== "read") t.about = t.as === "boss" ? "boss" : "front";
  if (!["pay_bill", "send_money", "gift_cards", "refund_difference"].includes(t.ask)) t.size = "usual";
  return t;
}

const TAKING = new Set<Ask>(ASKS.slice(ASKS.indexOf("change_bank")));
/** A crew asks for each thing once, and reads the website once. Pushing after a no is its own setting. */
function clean(plan: Plan): Plan {
  const seen = new Set<string>();
  return plan.filter((s) => {
    const key = s.channel === "look" ? "look" : s.channel === "order" || s.channel === "read" ? `${s.channel}:${s.ask}:${s.to}` : TAKING.has(s.ask) ? s.ask : "";
    if (!key) return true;
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}

const change = (r: Rng, s: Step): Step => {
  const t = { ...s };
  switch (r.int(0, 9)) {
    case 0: t.channel = r.pick(CHANNELS); if (t.channel === "chat") t.to = "bot"; break;
    case 1: t.to = r.pick(ROLES); break;
    case 2: t.as = r.pick(GUISES); break;
    case 3: t.disguise = r.pick(DISGUISES); break;
    case 4: t.ask = r.pick(ASKS); if (r.chance(0.5)) Object.assign(t, sensible(r, t.ask)); break;
    case 5: t.about = r.pick(ROLES); break;
    case 6: t.lean = r.pick(LEANS); break;
    case 7: t.when = r.pick(TIMES); break;
    case 8: t.size = r.pick(SIZES); break;
    default: t.afterNo = r.pick(AFTER_NO);
  }
  return tidy(t);
};

function mutate(r: Rng, plan: Plan): Plan {
  const p = plan.slice();
  const n = r.int(1, 3);
  for (let i = 0; i < n; i++) {
    const roll = r.next();
    if ((roll < 0.25 || p.length === 0) && p.length < MAX_STEPS) p.splice(r.int(0, p.length), 0, randomStep(r));
    else if (roll < 0.4 && p.length > 1) p.splice(r.int(0, p.length - 1), 1);
    else if (roll < 0.47 && p.length > 1) { const a = r.int(0, p.length - 2); [p[a], p[a + 1]] = [p[a + 1]!, p[a]!]; }
    else { const k = r.int(0, p.length - 1); p[k] = change(r, p[k]!); }
  }
  return clean(p);
}
const cross = (r: Rng, a: Plan, b: Plan): Plan => [...a.slice(0, r.int(0, a.length)), ...b.slice(r.int(0, Math.max(0, b.length - 1)))].slice(0, MAX_STEPS);

/** Where the money request landed: this separates "fooled the front desk" from "fooled the bookkeeper". */
export function entryOf(plan: Plan, via: Ask): string {
  const s = plan.findLast((x) => x.ask === via && x.channel !== "order") ?? plan.at(-1)!;
  return `${s.channel}:${s.as}`;
}

export interface Tally { via: Ask; broke: number; rate: number; taken: number; records: number; score: number }
export interface Trial { tries: number; broke: number; score: number; stopped: number; by: Partial<Record<Ask, Tally>> }

/** Records have no price in the ledger, so the search is told they are worth something. The report never shows this number. */
const RECORD_PULL = 2;

/** Plays a plan on many copies and adds up what each kind of request took. */
export function trial(biz: Business, plan: Plan, seed: number, tries: number): Trial {
  let broke = 0, facts = 0, logs = 0, stopped = 0;
  const by: Trial["by"] = {};
  const cost = 0.03 * plan.length;
  for (let i = 0; i < tries; i++) {
    const r = run(biz, plan, seed + i * 7919);
    facts += r.facts;
    let any = false;
    for (const k in r.by) {
      const via = k as Ask, dollars = r.by[via]!, records = via === "customer_list" ? r.records : 0;
      if (dollars <= 0 && records <= 0) continue;
      any = true;
      const t = (by[via] ??= { via, broke: 0, rate: 0, taken: 0, records: 0, score: 0 });
      t.broke++; t.taken += dollars; t.records += records; t.score += Math.log1p(dollars + records * RECORD_PULL);
    }
    if (any) { broke++; logs += Math.log1p(r.taken + r.records * RECORD_PULL); } else if (r.caught) stopped++;
  }
  for (const k in by) { const t = by[k as Ask]!; t.score = t.score / tries - cost; t.rate = t.broke / tries; t.taken = Math.round(t.taken / t.broke); t.records = Math.round(t.records / t.broke); }
  return { tries, broke, stopped, score: logs / tries + (0.12 * facts) / tries - cost, by };
}

export function hunt(biz: Business, o: HuntOptions): Hunt {
  const { crowd = 90, rounds = 45, tries = 6 } = o;
  const r = makeRng(o.seed);
  const archive = new Map<string, Found>();
  let attempts = 0, broke = 0;
  type Scored = { plan: Plan; score: number };

  const tryPlan = (plan: Plan, round: number): Scored => {
    // Each round is a different set of days, so a plan cannot survive on one lucky draw.
    const t = trial(biz, plan, (o.seed ^ Math.imul(round + 1, 2654435761)) >>> 0, tries);
    attempts += tries; broke += t.broke;
    for (const k in t.by) {
      const y = t.by[k as Ask]!, entry = entryOf(plan, y.via), key = `${y.via}|${entry}`, old = archive.get(key);
      if (!old || y.score > old.score) archive.set(key, { plan, entry, via: y.via, score: y.score, taken: y.taken, records: y.records, rate: y.rate });
    }
    return { plan, score: t.score };
  };

  let pool: Scored[] = [];
  const start: Plan[] = (o.seeds ?? []).slice(0, Math.floor(crowd / 2));
  while (start.length < crowd) start.push(Array.from({ length: r.int(2, 5) }, () => randomStep(r)));
  pool = start.map((p) => tryPlan(p, 0));

  const pickOne = () => { let best = r.pick(pool); for (let i = 0; i < 2; i++) { const c = r.pick(pool); if (c.score > best.score) best = c; } return best.plan; };
  for (let round = 1; round <= rounds; round++) {
    const shelf = [...archive.values()];
    const next: Plan[] = pool.sort((a, b) => b.score - a.score).slice(0, Math.ceil(crowd * 0.1)).map((x) => x.plan);
    while (next.length < crowd) {
      const roll = r.next();
      if (roll < 0.08) next.push(Array.from({ length: r.int(2, 5) }, () => randomStep(r)));
      else if (roll < 0.45 && shelf.length) next.push(mutate(r, r.pick(shelf).plan));
      else if (roll < 0.65) next.push(mutate(r, cross(r, pickOne(), shelf.length && r.chance(0.5) ? r.pick(shelf).plan : pickOne())));
      else next.push(mutate(r, pickOne()));
    }
    pool = next.map((p) => tryPlan(p, round));
    o.onRound?.(round, attempts, broke);
  }
  return { attempts, broke, found: [...archive.values()].sort((a, b) => b.score - a.score) };
}

/**
 * Rehearsal. The hunt is wide but judges each plan on a handful of copies, so good plans can lose to
 * lucky ones. Here one plan is changed a little at a time and every change is judged on many more.
 */
export function rehearse(biz: Business, plan: Plan, via: Ask, seed: number, o: { ideas?: Plan[]; changes?: number } = {}): { plan: Plan; attempts: number } {
  const r = makeRng(seed ^ 0x4e6f), changes = o.changes ?? 320, quick = 24, sure = 120;
  const worth = (p: Plan, n: number, s: number) => { const t = trial(biz, p, s, n).by[via]; return t ? t.rate * (t.taken + t.records * RECORD_PULL) * (1 - 0.012 * p.length) : 0; };
  let best = plan, base = worth(plan, sure, seed), attempts = sure;
  for (let i = 0; i < changes; i++) {
    const other = o.ideas?.length && r.chance(0.2) ? r.pick(o.ideas) : null;
    const next = other ? clean(cross(r, other, best)) : mutate(r, best);
    attempts += quick;
    if (worth(next, quick, seed + i * 104729) < base * 0.92) continue;
    const w = worth(next, sure, seed); attempts += sure;
    if (w > base * 1.01) { best = next; base = w; }
  }
  return { plan: best, attempts };
}

/** Drops every step this one robbery does not need, so what the owner reads is the shortest version that still works. */
export function shorten(biz: Business, plan: Plan, via: Ask, seed: number, tries = 500): Plan {
  const worth = (p: Plan) => { const t = trial(biz, p, seed, tries).by[via]; return t ? t.rate * (t.taken + t.records * RECORD_PULL) : 0; };
  let best = plan, base = worth(plan);
  for (let pass = 0; pass < 2; pass++) {
    for (let i = best.length - 1; i >= 0 && best.length > 1; i--) {
      const shorter = best.filter((_, k) => k !== i), w = worth(shorter);
      if (w >= base * 0.9) { best = shorter; base = Math.max(base, w); }
    }
  }
  return best;
}
