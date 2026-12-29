import { describe, expect, it } from "vitest";
import { FACT_KEYS, KINDS, QUESTIONS, businessSchema, dropPerson, giveJob, known, newPerson, newSupplier, parseBusiness, readFact, rekind, starter, writeFact } from "@/engine/build";
import { hunt, trial } from "@/engine/hunt";
import { makeRng } from "@/engine/rng";
import { SAMPLES } from "@/engine/samples";
import { ROLES, type Business } from "@/engine/types";
import { scenes } from "@/engine/words";
import { run } from "@/engine/run";

describe("building a double", () => {
  it("starts from a valid business for every kind", () => {
    for (const k of KINDS) expect(businessSchema.safeParse(starter(k.id)).error?.issues, k.id).toBeUndefined();
    for (const b of SAMPLES) expect(businessSchema.safeParse(b).error?.issues, b.id).toBeUndefined();
  });
  it("counts anything not answered as a guess", () => {
    let b = starter("shop");
    expect(known(b).told).toBe(0);
    b = writeFact(b, "callback", "contract");
    expect(b.rules.callback).toBe("contract"); expect(b.source.callback).toBe("told"); expect(known(b).told).toBe(1);
    b = writeFact(b, "callback", null);
    expect(b.rules.callback).toBe("none"); expect(b.source.callback).toBeUndefined();
  });
  it("can write every fact it can read", () => { const b = starter("bakery"); for (const k of FACT_KEYS) expect(parseBusiness(writeFact(b, k, readFact(b, k))), k).not.toBeNull(); });
  it("only offers answers that can be saved", () => { for (const q of QUESTIONS) for (const o of q.options) expect(parseBusiness(writeFact(starter("shop"), q.key, o.value)), `${q.key} ${o.label}`).not.toBeNull(); });
  it("keeps every job with somebody, and one boss", () => {
    let b = starter("shop");
    b = giveJob(b, "p3", "books", true); b = giveJob(b, "p1", "boss", false); b = dropPerson(b, "p2"); b = dropPerson(b, "p3");
    for (const r of ROLES) expect(b.people.filter((p) => p.roles.includes(r)).length, r).toBe(1);
    expect(dropPerson(b, b.people[0]!.id).people).toHaveLength(1);
  });
  it("changing the kind keeps what the owner typed", () => {
    const b = { ...starter("shop"), order: 999 };
    const c = rekind(b, "dental office");
    expect(c.order).toBe(999); expect(c.cash).toBe(KINDS.find((k) => k.id === "dental office")!.cash); expect(c.people[2]!.title).toBe("Reception");
  });
  it("refuses markup, extra fields and impossible numbers", () => {
    const b = starter("shop");
    expect(parseBusiness({ ...b, name: "<script>" })).toBeNull();
    expect(parseBusiness({ ...b, extra: 1 })).toBeNull();
    expect(parseBusiness({ ...b, cash: -5 })).toBeNull();
    expect(parseBusiness({ ...b, people: [] })).toBeNull();
    expect(parseBusiness({ ...b, close: b.open })).toBeNull();
  });
});

/** Any answers at all, picked by dice. */
function anyBusiness(seed: number): Business {
  const r = makeRng(seed); let b = starter(r.pick(KINDS).id);
  const size = Math.floor(r.next() * 6) + 1;
  while (b.people.length > size) b = dropPerson(b, b.people.at(-1)!.id);
  while (b.people.length < size) b = { ...b, people: [...b.people, newPerson(b)] };
  for (let i = 0; i < 6; i++) b = giveJob(b, r.pick(b.people).id, r.pick(ROLES), r.chance(0.7));
  while (r.chance(0.4) && b.suppliers.length < 5) b = { ...b, suppliers: [...b.suppliers, newSupplier()] };
  b = { ...b, chatbot: { on: r.chance(0.5), looksUpOrders: r.chance(0.5), refundsUpTo: r.chance(0.5) ? 50 : 0 }, cash: r.pick([0, 200, 40000, 9_000_000]), customers: r.pick([0, 50, 100000]), takesChecks: r.chance(0.5) };
  for (const q of QUESTIONS) if (r.chance(0.6)) b = writeFact(b, q.key, r.pick(q.options).value);
  return b;
}
describe("odd businesses", () => {
  it("survive the crew: valid, no broken money, every scene readable", () => {
    for (let seed = 1; seed <= 24; seed++) {
      const b = anyBusiness(seed);
      expect(businessSchema.safeParse(b).error?.issues, `seed ${seed}`).toBeUndefined();
      const h = hunt(b, { seed, crowd: 20, rounds: 5, tries: 3 });
      for (const f of h.found.slice(0, 4)) {
        const t = trial(b, f.plan, seed, 40).by[f.via];
        if (t) { expect(Number.isFinite(t.taken)).toBe(true); expect(t.rate).toBeLessThanOrEqual(1); }
        const x = run(b, f.plan, seed, { trace: true });
        expect(x.taken).toBeGreaterThanOrEqual(0);
        const words = scenes(b, { ...f, replay: x.happenings } as never).map((s) => [s.title, s.said, s.answer, ...s.why, ...s.learned].join(" ")).join(" ");
        expect(words, `seed ${seed}`).not.toMatch(/undefined|NaN|\[object|null/);
      }
    }
  });
});
