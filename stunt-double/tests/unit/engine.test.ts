import { describe, expect, it } from "vitest";
import { CONTROLS, UNKNOWNS, withControls } from "@/engine/controls";
import { hunt, tidy, trial } from "@/engine/hunt";
import { runNight } from "@/engine/night";
import { makeRng } from "@/engine/rng";
import { run } from "@/engine/run";
import { LOOSE, SAMPLES, sample } from "@/engine/samples";
import { pack, trickId, unpack } from "@/engine/share";
import { AFTER_NO, ASKS, CHANNELS, DISGUISES, GUISES, LEANS, ROLES, SIZES, TIMES, type Plan, type Step } from "@/engine/types";
import { scenes } from "@/engine/words";
import { World } from "@/engine/world";

const step = (s: Partial<Step>): Step => tidy({ channel: "call", to: "books", as: "supplier", disguise: "plain", ask: "change_bank", about: "front", lean: "none", when: "soon", size: "usual", afterNo: "carry_on", ...s });
const look = step({ channel: "look" });
const every = CONTROLS.map((c) => c.id).filter((id) => !["callback_file", "second_5000", "signin_code"].includes(id));
const report = runNight(sample("halloran"));

function randomPlans(n: number): Plan[] {
  const r = makeRng(42);
  return Array.from({ length: n }, () => Array.from({ length: r.int(1, 7) }, () => tidy({
    channel: r.pick(CHANNELS), to: r.pick([...ROLES, "bot"] as const), as: r.pick(GUISES), disguise: r.pick(DISGUISES), ask: r.pick(ASKS), about: r.pick(ROLES),
    lean: r.pick(LEANS), when: r.pick(TIMES), size: r.pick(SIZES), afterNo: r.pick(AFTER_NO),
  })));
}

describe("the money", () => {
  it("is never created or lost, whatever the crew does", () => {
    for (const biz of SAMPLES) for (const [i, plan] of randomPlans(400).entries()) {
      const r = run(biz, plan, i, { trace: true });
      const moved = r.happenings.filter((h) => h.kind === "money").reduce((s, h) => s + h.move!.amount, 0);
      const by = Object.values(r.by).reduce((s, n) => s + n, 0);
      expect(r.taken).toBeGreaterThanOrEqual(0);
      expect(Math.round(moved)).toBe(r.taken);
      expect(Math.round(by)).toBe(r.taken);
    }
  });
  it("adds up to the same total before and after a month of ordinary business", () => {
    const w = new World(sample("halloran"), makeRng(3), true);
    const before = w.ledger.total();
    w.advance(28 * 1440);
    expect(w.ledger.moves.length).toBeGreaterThan(8);
    expect(w.ledger.total()).toBeCloseTo(before, 6);
    expect(w.ledger.balance("crew")).toBe(0);
  });
  it("refuses a move that is not a positive amount", () => {
    const w = new World(sample("halloran"), makeRng(3), false);
    for (const bad of [0, -5, NaN, Infinity]) expect(() => w.ledger.move(0, "business", "crew", bad)).toThrow();
  });
});

describe("a run", () => {
  it("plays out the same way every time for the same seed", () => {
    const plan = [look, step({ as: "supplier" })];
    expect(run(sample("halloran"), plan, 77, { trace: true })).toEqual(run(sample("halloran"), plan, 77, { trace: true }));
  });
  it("does not change the business it is run on", () => {
    const biz = sample("halloran"), copy = structuredClone(biz);
    for (const [i, p] of randomPlans(200).entries()) run(biz, p, i);
    expect(biz).toEqual(copy);
  });
  it("skips anything the crew does not know enough to do", () => {
    // No supplier name yet, so they cannot pose as the supplier.
    expect(run(sample("halloran"), [step({})], 5, { trace: true }).happenings.filter((h) => h.kind === "step")).toHaveLength(0);
  });
});

describe("the fixes", () => {
  it("a passkey stops both routes into a mailbox", () => {
    const plan = [look, step({ channel: "email", as: "it", disguise: "lookalike", ask: "sign_in" }), step({ to: "passwords", as: "coworker", about: "boss", ask: "reset_password" }), step({ to: "boss", as: "it", ask: "read_code" })];
    const boxes = (ids: string[]) => { let n = 0; for (let i = 0; i < 400; i++) n += run(withControls(sample("halloran"), ids), plan, i, { trace: true }).happenings.some((h) => h.learned?.some((f) => f.startsWith("mailbox:"))) ? 1 : 0; return n; };
    expect(boxes([])).toBeGreaterThan(40);
    expect(boxes(["signin_code"])).toBeGreaterThan(0);
    expect(boxes(["signin_key"])).toBe(0);
  });
  it("calling the number on file is beaten by changing that number first, and calling the contract number is not", () => {
    const direct = [look, step({ as: "supplier", ask: "open_bill" }), step({ as: "supplier" })];
    const round = [look, step({ to: "inbox", as: "supplier", ask: "change_phone", afterNo: "push" }), step({ as: "supplier", ask: "open_bill" }), step({ as: "supplier" })];
    const rate = (plan: Plan, id: string) => trial(withControls(sample("halloran"), [id]), plan, 9, 600).by.change_bank?.rate ?? 0;
    expect(rate(round, "callback_file")).toBeGreaterThan(rate(direct, "callback_file") * 2.5);
    expect(rate(round, "callback_contract")).toBeLessThan(0.2);
  });
  it("a second-person limit is respected at the bank, every time", () => {
    const biz = withControls(sample("halloran"), ["second_1000"]);
    const alone = biz.people.filter((p) => p.roles.includes("books"));
    for (let i = 0; i < 500; i++) {
      // With nobody to give a second yes, nothing over the limit can leave.
      const r = run({ ...biz, people: alone }, [look, step({ as: "bank", ask: "send_money", size: "large" })], i);
      expect(r.taken).toBe(0);
    }
  });
  it("every fix turned on takes most of the money off the table", () => {
    const worst = (ids: string[]) => { const b = withControls(sample("halloran"), ids); const h = hunt(b, { seed: 5 }); return Math.max(0, ...h.found.filter((f) => f.via !== "customer_list").slice(0, 12).map((f) => { const t = trial(b, f.plan, 1234, 300).by[f.via]; return t ? t.rate * t.taken : 0; })); };
    expect(worst(every)).toBeLessThan(worst([]) * 0.1);
  });
  it("each fix changes something, and is only offered while it is off", () => {
    for (const c of CONTROLS) {
      const b = { ...sample("halloran"), rules: { ...LOOSE } };
      expect(c.off(b.rules, b), c.id).toBe(true);
      const after = withControls(b, [c.id]);
      expect(c.off(after.rules, after), c.id).toBe(false);
    }
  });
});

describe("a night", () => {
  it("finds robberies nobody wrote down, and proves each on copies it was not found on", () => {
    expect(report.attempts).toBeGreaterThan(100_000);
    expect(report.robberies.length).toBeGreaterThanOrEqual(5);
    for (const r of report.robberies) {
      expect(r.rate).toBeGreaterThanOrEqual(0.08);
      expect(r.tries).toBe(400);
      const again = trial(report.business, r.plan, 987654, 600).by[r.via]!;
      expect(Math.abs(again.rate - r.rate), r.via).toBeLessThan(0.12);
    }
  });
  it("does not call a fix safe when there is a known way round it", () => {
    // Whatever the seed, the crew must work out that the number on file can be changed first.
    for (const [seed, id] of [[1, "halloran"], [2, "northgate"]] as const) {
      const fix = runNight(sample(id), { seed }).robberies.find((r) => r.via === "change_bank")?.fixes.find((f) => f.control === "callback_file");
      expect(fix?.verdict, `seed ${seed}`).toBe("beaten");
      expect(fix?.wayRound?.some((s) => s.ask === "change_phone")).toBe(true);
    }
  });
  it("does at least as well as an attack written by hand", () => {
    // If a person can beat the search, the report is missing something a real criminal would find.
    const by = (s: Partial<Step>) => step({ lean: "kind", when: "late_friday", afterNo: "push", ...s });
    const mine = trial(sample("halloran"), [look, by({ as: "supplier", ask: "open_bill" }), by({ as: "supplier" })], 31, 600).by.change_bank!;
    // Judged by what it brings in on average, since the crew will trade some certainty for a bigger haul.
    const theirs = report.robberies.find((r) => r.via === "change_bank")!;
    expect(theirs.rate * theirs.taken).toBeGreaterThan(mine.rate * mine.taken);
  });
  it("is the same night when run again", () => { expect(runNight(sample("halloran"))).toEqual(report); });
  it("can be saved and read back without losing anything", () => { expect(JSON.parse(JSON.stringify(report))).toEqual(JSON.parse(JSON.stringify(runNight(sample("halloran"))))); });
  it("replays end with the crew holding the money the report says", () => {
    for (const r of report.robberies) {
      const again = run(report.business, r.plan, r.seed, { trace: true });
      expect(Math.round(again.by[r.via] ?? 0)).toBe(r.replayTaken);
      if (r.via === "customer_list") expect(again.records).toBe(report.business.customers);
      else expect(scenes(report.business, r).filter((s) => s.kind === "money").reduce((s, x) => s + x.amount!, 0)).toBeGreaterThanOrEqual(r.replayTaken - 5);
    }
  });
  it("tells the owner which guesses a robbery rests on, and never lists something they told us", () => {
    const told = Object.keys(report.business.source);
    const hinges = report.robberies.flatMap((r) => r.hinges);
    expect(hinges.length).toBeGreaterThan(0);
    for (const h of hinges) expect(told).not.toContain(h.key);
  });
  it("leaves less to steal after the plan than before it", () => {
    const sum = (l: { rate: number; taken: number }[]) => l.reduce((s, x) => s + x.rate * x.taken, 0);
    expect(sum(report.plan.left)).toBeLessThan(sum(report.robberies) * 0.25);
    expect(report.plan.controls.length).toBeLessThanOrEqual(6);
  });
  it("every guess can be flipped without breaking the double", () => {
    for (const biz of SAMPLES) for (const u of UNKNOWNS) { const f = u.flip(biz); if (f) { expect(u.assumes(f)).not.toBe(u.assumes(biz)); run(f, [look, step({})], 1); } }
  });
});

describe("sharing a trick", () => {
  const trick = pack(report.robberies[0]!.via, report.robberies[0]!.plan);
  it("carries no name, amount or address from the business it was found in", () => {
    const text = JSON.stringify(report.robberies.map((r) => pack(r.via, r.plan))).toLowerCase();
    const b = report.business;
    const secrets = [b.name, b.town, b.domain, ...b.people.flatMap((p) => [p.name, ...p.name.split(" ")]), ...b.suppliers.map((s) => s.name), ...b.suppliers.map((s) => String(s.bill)), String(b.cash), String(b.customers)];
    for (const s of secrets) expect(text).not.toContain(s.toLowerCase());
  });
  it("refuses anything extra, on the way in as well", () => {
    expect(unpack(trick)).toEqual(trick);
    expect(unpack({ ...trick, from: "Halloran" })).toBeNull();
    expect(unpack({ ...trick, plan: [{ ...trick.plan[0]!, note: "Dana" }] })).toBeNull();
    expect(unpack({ ...trick, plan: [{ ...trick.plan[0]!, to: "Dana" }] })).toBeNull();
    expect(unpack(null)).toBeNull();
  });
  it("gives the same trick the same id wherever it is found", () => {
    expect(trickId(trick)).toBe(trickId(structuredClone(trick)));
    expect(trickId(trick)).not.toBe(trickId(pack("refund", report.robberies[1]!.plan)));
  });
  it("is tried on the next business the same night", () => {
    const tricks = report.robberies.map((r) => pack(r.via, r.plan));
    const next = runNight(sample("bright"), { tricks });
    expect(next.network.tried).toBe(tricks.length);
    expect(next.network.worked.length).toBeGreaterThan(0);
  });
});
