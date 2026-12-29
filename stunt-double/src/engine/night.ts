import { CONTROLS, UNKNOWNS, control, withControls } from "./controls";
import { hunt, rehearse, shorten, trial, type Found, type Hunt } from "./hunt";
import { hash } from "./rng";
import { run } from "./run";
import { pack, trickId, type Trick } from "./share";
import type { Ask, Business, FactKey, Happening, Plan } from "./types";

/** Robberies that work less often than this are not reported. */
export const FLOOR = 0.08;
/** A fix holds if the crew, given another go at the fixed copy, does no better than this. */
const HELD = 0.1;
const CREWS = 3;
/** Fresh copies used to measure a robbery. Never the ones it was found on. */
const MEASURE = 400;

export interface FixTest {
  control: string;
  /** How often the same robbery works with the fix in place. */
  same: number;
  /** How often it works once the crew has had time to adapt. */
  adapted: number;
  verdict: "held" | "leaks" | "beaten";
  /** The new way round, when the crew found a better one. */
  wayRound?: Plan;
  minutes: number;
}
export interface Hinge { key: FactKey; ask: string; assumes: string; rateIfNot: number }
export interface Robbery {
  id: string;
  via: Ask;
  plan: Plan;
  /** Share of fresh copies it worked on. */
  rate: number;
  tries: number;
  /** Typical take when it works. */
  taken: number;
  records: number;
  /** One full run that worked, seeded so it always plays the same. */
  seed: number;
  replay: Happening[];
  replayTaken: number;
  fixes: FixTest[];
  hinges: Hinge[];
  /** True if this trick came from another business. */
  borrowed: boolean;
}
export interface NightReport {
  version: 1;
  business: Business;
  seed: number;
  attempts: number;
  broke: number;
  robberies: Robbery[];
  /** Shared tricks tried tonight and which of them worked here. */
  network: { tried: number; worked: string[] };
  /** The short list of changes that does the most, and what the crew manages after them. */
  plan: { controls: string[]; minutes: number; attempts: number; left: { via: Ask; rate: number; taken: number; records: number }[] };
}
export interface Progress { stage: "learn" | "attack" | "measure" | "fix" | "plan"; done: number; attempts: number; broke: number }

const bestPer = (found: Found[]) => { const m = new Map<Ask, Found>(); for (const f of found) { const o = m.get(f.via); if (!o || f.score > o.score) m.set(f.via, f); } return [...m.values()]; };
/** A plan can look good on six lucky copies. Take several finalists of each kind and measure them again on more. */
function finalists(biz: Business, found: Found[], seed: number, keep: number, tries: number): { best: Found[]; attempts: number } {
  const kinds = new Map<Ask, Found[]>();
  for (const f of [...found].sort((a, b) => b.score - a.score)) { const l = kinds.get(f.via) ?? []; if (l.length < keep) l.push(f); kinds.set(f.via, l); }
  const best: Found[] = [];
  let attempts = 0;
  for (const [via, list] of kinds) {
    let top: Found | null = null, score = 0;
    for (const f of list) {
      const t = trial(biz, f.plan, seed, tries).by[via]; attempts += tries;
      const s = t ? weight(t) : 0;
      if (t && s > score) { score = s; top = { ...f, rate: t.rate, taken: t.taken, records: t.records }; }
    }
    if (top) best.push(top);
  }
  return { best, attempts };
}

/** Records have no dollar figure, so they are weighed separately and only to rank fixes. */
const weight = (r: { rate: number; taken: number; records: number }) => r.rate * (r.taken + r.records * 2);

/** Gives the crew a fresh, shorter go at a changed business, starting from what already worked. */
function adapt(biz: Business, via: Ask, seeds: Plan[], seed: number): { rate: number; plan?: Plan; attempts: number; taken: number; records: number } {
  const h = hunt(biz, { seed, crowd: 80, rounds: 22, tries: 5, seeds });
  let best = { rate: 0, taken: 0, records: 0 } as { rate: number; plan?: Plan; taken: number; records: number };
  let attempts = h.attempts;
  const mine = h.found.filter((x) => x.via === via).slice(0, 10);
  for (const f of mine) {
    const t = trial(biz, f.plan, seed ^ 0x5bd1e995, 150).by[via]; attempts += 150;
    if (t && t.rate > best.rate) best = { rate: t.rate, plan: f.plan, taken: t.taken, records: t.records };
  }
  if (best.plan) {
    const p = rehearse(biz, best.plan, via, seed, { ideas: [...mine.map((f) => f.plan), ...seeds], changes: 260 }); attempts += p.attempts;
    const t = trial(biz, p.plan, seed ^ 0x5bd1e995, 300).by[via];
    if (t) best = { rate: t.rate, plan: p.plan, taken: t.taken, records: t.records };
  }
  return { ...best, attempts };
}

/** Runs a whole night. Written as a generator so a page or a server can show progress and stop partway. */
export function* night(biz: Business, o: { seed?: number; tricks?: Trick[]; /** What this crew already did here on earlier nights. */ memory?: Plan[] } = {}): Generator<Progress, NightReport> {
  const seed = o.seed ?? hash(biz.id + JSON.stringify(biz.rules));
  let attempts = 0, broke = 0;

  // 1. Try what worked on other businesses first.
  const worked: string[] = [];
  const known: Plan[] = [...(o.memory ?? [])], ours = new Set(known.map((p) => JSON.stringify(p)));
  const borrowedBy = new Map<string, true>();
  for (const [i, t] of (o.tricks ?? []).entries()) {
    const got = trial(biz, t.plan, seed ^ 0x1234567, 60);
    attempts += 60; broke += got.broke;
    const y = got.by[t.via];
    if (y && y.rate >= FLOOR) { worked.push(trickId(t)); known.push(t.plan); if (!ours.has(JSON.stringify(t.plan))) borrowedBy.set(JSON.stringify(t.plan), true); }
    if (i % 20 === 19) yield { stage: "learn", done: (i + 1) / o.tricks!.length, attempts, broke };
  }
  yield { stage: "learn", done: 1, attempts, broke };

  // 2. Three crews that do not talk to each other, then their best ideas pooled.
  const hunts: Hunt[] = [];
  for (let c = 0; c < CREWS; c++) {
    const h = hunt(biz, { seed: seed + c * 101, seeds: known });
    hunts.push(h); attempts += h.attempts; broke += h.broke;
    yield { stage: "attack", done: (c + 1) / (CREWS + 1), attempts, broke };
  }
  const pooled = hunt(biz, { seed: seed + 999, seeds: hunts.flatMap((h) => bestPer(h.found).map((f) => f.plan)), rounds: 25 });
  attempts += pooled.attempts; broke += pooled.broke;
  yield { stage: "attack", done: 1, attempts, broke };

  // 3. Measure the best of each kind on copies nobody has seen.
  const all = [...hunts.flatMap((h) => h.found), ...pooled.found];
  const robberies: Robbery[] = [];
  const picked = finalists(biz, all, seed ^ 0x2f0b, 14, 120);
  const kinds = picked.best;
  attempts += picked.attempts;
  for (const [i, k] of kinds.entries()) {
    const sharp = rehearse(biz, k.plan, k.via, seed ^ 0x33aa, { ideas: all.filter((f) => f.via === k.via).slice(0, 12).map((f) => f.plan), changes: 420 });
    attempts += sharp.attempts;
    const plan = shorten(biz, sharp.plan, k.via, seed ^ 0x9e37);
    const t = trial(biz, plan, seed ^ 0x51f15e, MEASURE).by[k.via];
    attempts += MEASURE;
    if (t && t.rate >= FLOOR) {
      broke += t.broke;
      const r = replayOf(biz, plan, k.via, t.taken, seed);
      if (r) robberies.push({ id: trickId(pack(k.via, plan)), via: k.via, plan, rate: t.rate, tries: MEASURE, taken: t.taken, records: t.records, ...r, fixes: [], hinges: hingesOf(biz, plan, k.via, t.rate, seed), borrowed: borrowedBy.has(JSON.stringify(plan)) || borrowedBy.has(JSON.stringify(k.plan)) });
    }
    yield { stage: "measure", done: (i + 1) / kinds.length, attempts, broke };
  }
  robberies.sort((a, b) => weight(b) - weight(a));

  // 4. Try fixes on each, and let the crew try to get round the promising ones.
  const usable = CONTROLS.filter((c) => c.off(biz.rules, biz));
  // The crew brings every other way it found of taking the same thing, not only the one that was blocked.
  const ideas = (via: Ask) => all.filter((f) => f.via === via).sort((a, b) => b.score - a.score).slice(0, 16).map((f) => f.plan);
  const roundTrips: Plan[] = [];
  for (const [i, r] of robberies.entries()) {
    const promising = usable
      .map((c) => ({ c, same: trial(withControls(biz, [c.id]), r.plan, seed ^ 0x77, 160).by[r.via]?.rate ?? 0 }))
      .filter((x) => x.same < r.rate * 0.6)
      .sort((a, b) => a.same - b.same || a.c.minutes(biz) - b.c.minutes(biz)).slice(0, 4);
    attempts += usable.length * 160;
    for (const { c, same } of promising) {
      const fixed = withControls(biz, [c.id]), from = [r.plan, ...ideas(r.via), ...roundTrips];
      const judge = (rate: number): FixTest["verdict"] => (rate <= HELD ? "held" : rate < Math.max(0.2, r.rate * 0.6) ? "leaks" : "beaten");
      // Telling someone a fix is safe when it is not would be the worst mistake here, so a fix that
      // looks good gets a second and third crew before we say so.
      let a = adapt(fixed, r.via, from, seed + hash(c.id + r.via));
      attempts += a.attempts;
      for (let again = 1; again < 2 && judge(a.rate) !== "beaten"; again++) {
        const b = adapt(fixed, r.via, a.plan ? [a.plan, ...from] : from, seed + hash(c.id + r.via) + again * 7001);
        attempts += b.attempts;
        if (b.rate > a.rate) a = b;
      }
      const verdict = judge(a.rate);
      if (verdict === "beaten" && a.plan) roundTrips.push(a.plan);
      r.fixes.push({ control: c.id, same, adapted: Math.max(a.rate, same), verdict: same > HELD && verdict === "held" ? "leaks" : verdict, wayRound: verdict === "beaten" && a.plan ? shorten(withControls(biz, [c.id]), a.plan, r.via, seed ^ 0x9e37) : undefined, minutes: Math.round(c.minutes(biz)) });
    }
    const order = { held: 0, leaks: 1, beaten: 2 };
    r.fixes.sort((a, b) => order[a.verdict] - order[b.verdict] || a.adapted - b.adapted || a.minutes - b.minutes);
    yield { stage: "fix", done: (i + 1) / robberies.length, attempts, broke };
  }

  // 5. Calling the number on file is left out here: the crew can change that number first.
  // Pick the few changes that do the most together, one at a time, letting the crew adapt after each.
  const chosen: string[] = [];
  let left = robberies.map((r) => ({ via: r.via, plan: r.plan, rate: r.rate, taken: r.taken, records: r.records }));
  const start = left.reduce((s, r) => s + weight(r), 0);
  let planAttempts = 0;
  while (chosen.length < 6 && left.reduce((s, r) => s + weight(r), 0) > start * 0.05) {
    const now = withControls(biz, chosen);
    let best: { id: string; score: number } | null = null;
    const before = left.reduce((s, r) => s + weight(r), 0);
    for (const c of CONTROLS.filter((x) => !chosen.includes(x.id) && x.off(now.rules, now) && x.id !== "callback_file")) {
      const b = withControls(now, [c.id]);
      const after = left.reduce((s, r) => { const t = trial(b, r.plan, seed ^ 0xabc, 80).by[r.via]; return s + (t ? weight(t) : 0); }, 0);
      planAttempts += left.length * 80;
      // A setting is worth a little more than a habit, and an easy change a little more than a costly one.
      const score = (before - after) * (c.kind === "setting" ? 1.1 : 1) - c.minutes(biz) * 6;
      if (score > (best?.score ?? Math.max(before * 0.05, start * 0.015))) best = { id: c.id, score };
    }
    if (!best) break;
    chosen.push(best.id);
    const h = hunt(withControls(biz, chosen), { seed: seed + 31 * chosen.length, crowd: 70, rounds: 22, seeds: left.map((x) => x.plan) });
    planAttempts += h.attempts;
    left = finalists(withControls(biz, chosen), h.found, seed ^ 0x77e1, 5, 80).best.flatMap((f) => {
      const t = trial(withControls(biz, chosen), f.plan, seed ^ 0x3c3c, 200).by[f.via];
      return t && t.rate >= FLOOR ? [{ via: f.via, plan: f.plan, rate: t.rate, taken: t.taken, records: t.records }] : [];
    });
    yield { stage: "plan", done: chosen.length / 6, attempts: attempts + planAttempts, broke };
  }
  attempts += planAttempts;

  return {
    version: 1, business: biz, seed, attempts, broke, robberies,
    network: { tried: o.tricks?.length ?? 0, worked },
    plan: { controls: chosen, minutes: Math.round(chosen.reduce((s, id) => s + control(id).minutes(biz), 0)), attempts: planAttempts, left: left.map(({ plan: _plan, ...x }) => x).sort((a, b) => weight(b) - weight(a)) },
  };
}

export function runNight(biz: Business, o: { seed?: number; tricks?: Trick[]; memory?: Plan[]; onProgress?: (p: Progress) => void } = {}): NightReport {
  const g = night(biz, o);
  for (;;) { const s = g.next(); if (s.done) return s.value; o.onProgress?.(s.value); }
}

/** Plays a plan against a business with some fixes already in place, to show how the crew got round them. */
export function replayWith(biz: Business, controls: string[], plan: Plan, via: Ask, seed: number) {
  const b = withControls(biz, controls), t = trial(b, plan, seed ^ 0x51f15e, 160).by[via];
  const r = t && replayOf(b, plan, via, t.taken, seed);
  return r ? { ...r, via } : null;
}

/** Finds a run that worked and took a typical amount, then plays it again with every step written down. */
function replayOf(biz: Business, plan: Plan, via: Ask, typical: number, seed: number) {
  let best: { s: number; gap: number } | null = null;
  for (let i = 0; i < 160; i++) {
    const s = (seed ^ 0x51f15e) + i * 7919;
    const r = run(biz, plan, s);
    if (r.by[via] === undefined) continue;
    const gap = Math.abs((r.by[via] ?? 0) - typical);
    if (!best || gap < best.gap) best = { s, gap };
  }
  if (!best) return null;
  const r = run(biz, plan, best.s, { trace: true });
  return { seed: best.s, replay: r.happenings.sort((a, b) => a.t - b.t), replayTaken: Math.round(r.by[via] ?? 0) };
}

/** Which guesses is this robbery standing on? Flip each one and see if it falls over. */
function hingesOf(biz: Business, plan: Plan, via: Ask, rate: number, seed: number): Hinge[] {
  const out: Hinge[] = [];
  for (const u of UNKNOWNS) {
    if (biz.source[u.key]) continue;
    const other = u.flip(biz);
    if (!other) continue;
    const r = trial(other, plan, seed ^ 0x51f15e, 160).by[via]?.rate ?? 0;
    if (r < rate * 0.5) out.push({ key: u.key, ask: u.ask, assumes: u.assumes(biz), rateIfNot: r });
  }
  return out.sort((a, b) => a.rateIfNot - b.rateIfNot);
}
