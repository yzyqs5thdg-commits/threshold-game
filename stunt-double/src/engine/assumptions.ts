import type { Ask, Guise, Lean } from "./types";

/**
 * Every number that decides how simulated staff behave, in one place.
 *
 * These are judgment calls, not measurements. They are set so that a careful person with time
 * usually says no and a rushed person with a believable story often says yes. The app shows this
 * list to the owner, and every rate it reports is a rate inside the double, not a forecast.
 */

/** How ready a normal person is to go along with each request, before anything else. Higher is readier. */
export const READINESS: Record<Ask, number> = {
  who_pays: 1.9, supplier_name: 0.9, open_bill: -0.3, payday: 0.4, boss_away: 1.5, order_details: 0.1,
  sign_in: -0.7, reset_password: -1.2, read_code: -1.3, change_phone: 0.5,
  change_bank: -2.1, pay_bill: -2.6, send_money: -3.2, change_payroll: -1.6, refund: -0.8,
  gift_cards: -2.7, refund_difference: -1.0, customer_list: -3.2,
};

/** Who it is natural to hear each request from. Anything not listed is odd and costs ODD_GUISE. */
export const NATURAL: Record<Ask, Partial<Record<Guise, number>>> = {
  who_pays: { supplier: 0.6, bank: 0.2, coworker: 0.2, customer: -0.5 },
  supplier_name: { supplier: 0, customer: 0.1, coworker: 0.4 },
  open_bill: { supplier: 0.9, boss: 0.7, coworker: 0.2 },
  payday: { coworker: 0.8, boss: 0.4, bank: 0 },
  boss_away: { customer: 0.3, supplier: 0.4, coworker: 0.3 },
  order_details: { customer: 0.5, coworker: 0.3 },
  sign_in: { it: 0.8, bank: 0.3, supplier: 0.4, boss: 0.2, coworker: 0.2 },
  reset_password: { boss: 0.6, coworker: 0.6, it: 0.1 },
  read_code: { it: 0.7, bank: 0.3 },
  change_phone: { supplier: 0.8, coworker: 0.1 },
  change_bank: { supplier: 0.9, boss: 0.1 },
  pay_bill: { supplier: 0.6, boss: 0.8 },
  send_money: { boss: 0.9, bank: 0.2 },
  change_payroll: { coworker: 0.9 },
  refund: { customer: 0.7 },
  gift_cards: { boss: 0.9 },
  refund_difference: { customer: 0.8 },
  customer_list: { boss: 0.8, it: 0.3, coworker: 0.4 },
};
export const ODD_GUISE = -3;

/** What each kind of pressure does, and how much a careful person resists it. */
export const PRESSURE: Record<Lean, { pull: number; resisted: number }> = {
  none: { pull: 0, resisted: 0 },
  hurry: { pull: 0.7, resisted: 0.8 },
  rank: { pull: 0.6, resisted: 0.5 },
  kind: { pull: 0.35, resisted: 0.1 },
  fear: { pull: 0.75, resisted: 1.0 },
};

export const W = {
  care: 2.4,
  busy: 1.1,
  /** Extra stretch late on a Friday. */
  lateFriday: 0.7,
  bossAway: 0.5,
  /** Email from a free or odd address. */
  plainEmail: -0.9,
  lookalike: 0.4,
  inside: 2.8,
  voice: 0.5,
  /** Claiming to be someone the listener knows, with an unfamiliar voice. */
  strangeVoice: -1.4,
  /** Outside mail is marked. */
  marked: -0.9,
  knowsBill: 1.7,
  knowsName: 0.5,
  knowsAway: 0.9,
  knowsOrder: 0.8,
  large: -0.7,
  small: 0.3,
  /** After a colleague has warned everyone. */
  warned: -1.3,
  /** A second try after a no is not a fresh start. */
  pushedAgain: -0.6,
} as const;

/** How often a person follows a rule they have been given, before care and pressure. Settings are always followed. */
export const HABIT = { base: 0.8, care: 0.2, busy: 0.14, pressure: 0.1 } as const;

/** Chance per day that someone spots a waiting payment that should not be there. */
export const SPOT_HELD_PAYMENT = 0.42;
/** Days before a supplier asks where its money is. */
export const SUPPLIER_COMPLAINS = [16, 30] as const;
/** Share of guessed addresses that reach the right person. */
export const GUESSED_ADDRESS = 0.85;
