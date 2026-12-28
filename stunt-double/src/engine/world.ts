import type { Ask, Business, Happening, Move, Person, Role, Supplier } from "./types";
import type { Rng } from "./rng";
import { SPOT_HELD_PAYMENT, SUPPLIER_COMPLAINS } from "./assumptions";

export const DAY = 1440;
export const WEEK = 7 * DAY;
/** How long one attempt is allowed to run. */
export const HORIZON = 4 * WEEK;

/** Money sits in named pots and only ever moves between them, so what was stolen can be added up, not argued about. */
export class Ledger {
  private pots = new Map<string, number>();
  readonly moves: (Move & { t: number })[] = [];
  open(pot: string, amount: number) { this.pots.set(pot, amount); }
  balance(pot: string) { return this.pots.get(pot) ?? 0; }
  move(t: number, from: string, to: string, amount: number): Move {
    if (!(amount > 0) || !Number.isFinite(amount)) throw new Error("A move needs a positive amount.");
    this.pots.set(from, this.balance(from) - amount);
    this.pots.set(to, this.balance(to) + amount);
    const m = { t, from, to, amount };
    this.moves.push(m);
    return m;
  }
  total() { let s = 0; for (const v of this.pots.values()) s += v; return s; }
}

export interface Bill { supplier: Supplier; due: number; amount: number; paid: boolean }
export interface HeldPayment { from: number; until: number; amount: number; to: string; via: "change_bank" | "pay_bill" | "send_money" }

/** One disposable copy of the business. Thousands of these are made and thrown away every night. */
export class World {
  readonly ledger = new Ledger();
  t: number;
  /** 0 calm, 1 someone has warned the others, 2 caught. */
  alarm = 0;
  readonly bills: Bill[] = [];
  /** Supplier bank details on file: supplier id to pot. */
  readonly payTo = new Map<string, string>();
  readonly payPayrollTo = new Map<string, string>();
  readonly held: HeldPayment[] = [];
  readonly happenings: Happening[] = [];
  /** Minutes when the boss is away, once per run. */
  readonly away: [number, number];
  records = 0;
  /** What each kind of request has taken so far. */
  readonly by: Partial<Record<Ask, number>> = {};
  private complaintAt = Infinity;

  constructor(readonly biz: Business, readonly rng: Rng, readonly keep: boolean) {
    this.ledger.open("business", biz.cash);
    this.ledger.open("crew", 0);
    this.t = biz.open + 45;
    for (const s of biz.suppliers) {
      this.payTo.set(s.id, `supplier:${s.id}`);
      const gap = Math.round(28 / s.perMonth);
      for (let d = rng.int(0, Math.min(6, gap - 1)); d < 28; d += gap) {
        this.bills.push({ supplier: s, due: d * DAY, amount: Math.round(s.bill * rng.range(0.85, 1.15)), paid: false });
      }
    }
    for (const p of biz.people) this.payPayrollTo.set(p.id, `staff:${p.id}`);
    const start = rng.int(2, 9) * DAY + biz.open;
    this.away = [start, start + 3 * DAY];
  }

  who(role: Role): Person {
    return this.biz.people.find((p) => p.roles.includes(role)) ?? this.biz.people.find((p) => p.roles.includes("boss")) ?? this.biz.people[0]!;
  }
  isAway(t = this.t) { return t >= this.away[0] && t < this.away[1]; }
  weekday(t = this.t) { return Math.floor(t / DAY) % 7; }
  isLateFriday(t = this.t) { return this.weekday(t) === 4 && t % DAY >= this.biz.close - 90; }
  note(h: Happening) { if (this.keep) this.happenings.push(h); }

  /** Next moment the business is open, at or after t. */
  openFrom(t: number): number {
    for (let guard = 0; guard < 12; guard++) {
      const day = Math.floor(t / DAY), m = t % DAY;
      if (day % 7 < 5) {
        if (m < this.biz.open) return day * DAY + this.biz.open + 10;
        if (m < this.biz.close - 5) return t;
      }
      t = (day + 1) * DAY;
    }
    return t;
  }

  /** Moves the clock and lets the ordinary business happen on the way: pay runs, payday, bank holds. */
  advance(to: number) {
    const PAY_RUN = 3 * DAY + this.biz.open + 180; // Thursdays, mid-morning
    const PAYDAY = 11 * DAY + this.biz.open + 120; // every second Friday
    const from = this.t;
    const stops: { t: number; run: () => void }[] = [];
    for (let t = PAY_RUN; t <= to; t += WEEK) if (t > from) stops.push({ t, run: () => this.payRun(t) });
    for (let t = PAYDAY; t <= to; t += 2 * WEEK) if (t > from) stops.push({ t, run: () => this.payday(t) });
    if (this.complaintAt > from && this.complaintAt <= to) {
      const t = this.complaintAt;
      stops.push({ t, run: () => { this.alarm = 2; this.note({ t, kind: "alarm", stoppedBy: "supplier_asked" }); this.stopSupplierFraud(); } });
    }
    stops.sort((a, b) => a.t - b.t);
    for (const s of stops) { this.releaseHeld(s.t); if (this.alarm < 2) s.run(); this.t = s.t; }
    this.releaseHeld(to);
    this.t = Math.max(this.t, to);
  }

  private payRun(t: number) {
    for (const b of this.bills) {
      if (b.paid || b.due > t) continue;
      b.paid = true;
      const pot = this.payTo.get(b.supplier.id)!;
      if (pot === "crew") {
        this.payCrew(t, b.amount, "change_bank");
        if (this.complaintAt === Infinity) this.complaintAt = t + this.rng.int(SUPPLIER_COMPLAINS[0], SUPPLIER_COMPLAINS[1]) * DAY;
      }
      else { this.ledger.move(t, "business", pot, b.amount); }
    }
  }

  /** Pays the crew, through the bank's waiting period if there is one. */
  payCrew(t: number, amount: number, via: HeldPayment["via"]) {
    if (this.biz.rules.payeeHold > 0) { this.held.push({ from: t, until: t + this.biz.rules.payeeHold * 60, amount, to: "crew", via }); this.note({ t, kind: "ordinary", note: "held" }); return; }
    this.steal(t, amount, via);
  }

  /** The only way money reaches the crew. */
  steal(t: number, amount: number, via: Ask, person?: string) {
    this.by[via] = (this.by[via] ?? 0) + amount;
    this.note({ t, kind: "money", via, person, move: this.ledger.move(t, "business", "crew", amount) });
  }

  private releaseHeld(t: number) {
    for (let i = this.held.length - 1; i >= 0; i--) {
      const h = this.held[i]!;
      if (h.until > t) continue;
      this.held.splice(i, 1);
      const days = (h.until - h.from) / DAY;
      if (this.alarm >= 2 || this.rng.chance(1 - Math.pow(1 - SPOT_HELD_PAYMENT, days))) {
        this.alarm = 2;
        this.note({ t: h.until, kind: "alarm", stoppedBy: "payeeHold" });
        this.stopSupplierFraud();
      } else {
        this.steal(h.until, h.amount, h.via);
      }
    }
  }

  private payday(t: number) {
    for (const p of this.biz.people) {
      const pot = this.payPayrollTo.get(p.id)!;
      if (pot !== "crew") this.ledger.move(t, "business", pot, p.pay);
      else {
        this.steal(t, p.pay, "change_payroll", p.id);
        // The person who was not paid says so that morning.
        this.payPayrollTo.set(p.id, `staff:${p.id}`);
        this.alarm = 2;
        this.note({ t: t + 95, kind: "alarm", stoppedBy: "missed_pay", person: p.id });
      }
    }
  }

  stopSupplierFraud() { for (const s of this.biz.suppliers) this.payTo.set(s.id, `supplier:${s.id}`); }
}
