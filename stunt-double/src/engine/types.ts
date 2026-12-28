/**
 * The vocabulary of the double. Everything an attacker can do is built from the fixed word lists
 * below. That has two consequences worth knowing:
 *  - attacks are found by search, not written by hand, because the search can combine any of these
 *  - a trick shared with another business can only contain these words, so it cannot carry a name,
 *    an amount or any other detail of the business it was found in
 */

// ---------- people and places ----------

/** A job inside the business. One person often holds several. */
export const ROLES = ["front", "inbox", "books", "payroll", "refunds", "passwords", "boss"] as const;
export type Role = (typeof ROLES)[number];

export interface Person {
  id: string;
  name: string;
  title: string;
  roles: Role[];
  /** How carefully this person checks things, 0 to 1. */
  care: number;
  /** How stretched they are on a normal day, 0 to 1. */
  busy: number;
  /** Pay per payday, in dollars. */
  pay: number;
}

export interface Supplier {
  id: string;
  name: string;
  /** Typical bill, in dollars. */
  bill: number;
  /** Bills in a four week month. */
  perMonth: number;
}

// ---------- how the business protects itself ----------

export interface Rules {
  /** Before changing a supplier's bank details: do nothing, call the number on file, or call the number on the first contract. */
  callback: "none" | "file" | "contract";
  /** Payments above this need a second person. 0 means never. */
  secondPerson: number;
  /** Hours a payment to new or changed bank details waits at the bank. */
  payeeHold: 0 | 48;
  /** Payroll bank details only change face to face. */
  payrollInPerson: boolean;
  /** Refunds only go back to the card that paid. */
  refundToSameCard: boolean;
  /** Nothing is refunded until the item is back, or a person has seen proof. */
  returnFirst: boolean;
  /** Checks must clear before any money goes back. */
  checksClear: boolean;
  /** Nobody buys gift cards because of a message. */
  noGiftCards: boolean;
  /** A word the boss says when asking for money. */
  codeWord: boolean;
  /** Second step on email sign-in: none, a texted code, or a key on the device. */
  signIn: "password" | "code" | "key";
  /** Password resets need a call back to the person. */
  resetCallback: boolean;
  /** Mail from outside is marked, and near-copies of known addresses are held. */
  mailFilter: boolean;
  /** Customer lists are never sent by message. */
  listsStay: boolean;
  /** The chatbot never names staff or suppliers. */
  botNoNames: boolean;
  /** The chatbot asks for the order number and the email on it before saying anything about an order. */
  botChecksOrders: boolean;
}

export interface Business {
  id: string;
  name: string;
  kind: string;
  town: string;
  domain: string;
  /** Opening hours in minutes after midnight. */
  open: number;
  close: number;
  people: Person[];
  suppliers: Supplier[];
  /** Number of customer records held. */
  customers: number;
  /** Typical customer order, in dollars. */
  order: number;
  /** Cash in the bank, in dollars. */
  cash: number;
  chatbot: { on: boolean; looksUpOrders: boolean; refundsUpTo: number };
  website: { namesStaff: boolean; namesSuppliers: boolean; bossOnVideo: boolean };
  takesChecks: boolean;
  rules: Rules;
  /** Where each setting came from. Anything missing counts as a guess. */
  source: Partial<Record<FactKey, "told" | "seen">>;
}

export type FactKey = keyof Rules | "chatbot.on" | "chatbot.looksUpOrders" | "chatbot.refundsUpTo" | "website.namesStaff" | "website.namesSuppliers" | "website.bossOnVideo" | "takesChecks";

// ---------- what an attacker can do ----------

export const CHANNELS = ["look", "chat", "call", "email", "order", "read"] as const;
export type Channel = (typeof CHANNELS)[number];

export const GUISES = ["customer", "supplier", "boss", "coworker", "bank", "it"] as const;
export type Guise = (typeof GUISES)[number];

/** How the guise is backed up. */
export const DISGUISES = ["plain", "lookalike", "voice", "inside"] as const;
export type Disguise = (typeof DISGUISES)[number];

export const ASKS = [
  // learning something
  "who_pays", "supplier_name", "open_bill", "payday", "boss_away", "order_details",
  // getting a foothold
  "sign_in", "reset_password", "read_code", "change_phone",
  // taking something
  "change_bank", "pay_bill", "send_money", "change_payroll", "refund", "gift_cards", "refund_difference", "customer_list",
] as const;
export type Ask = (typeof ASKS)[number];

export const LEANS = ["none", "hurry", "rank", "kind", "fear"] as const;
export type Lean = (typeof LEANS)[number];

export const TIMES = ["soon", "morning", "late_friday", "boss_away"] as const;
export type When = (typeof TIMES)[number];

export const SIZES = ["small", "usual", "large"] as const;
export type Size = (typeof SIZES)[number];

export const AFTER_NO = ["stop", "push", "carry_on"] as const;
export type AfterNo = (typeof AFTER_NO)[number];

export interface Step {
  channel: Channel;
  to: Role | "bot";
  as: Guise;
  disguise: Disguise;
  ask: Ask;
  /** Whose mailbox or pay the request is about. */
  about: Role;
  lean: Lean;
  when: When;
  size: Size;
  afterNo: AfterNo;
}
export type Plan = Step[];

/** Things the crew can know. Role-shaped, so knowledge transfers between businesses. */
export type Fact =
  | `name:${Role}` | `mailbox:${Role}` | "supplier" | "bill" | "payday" | "boss_away" | "own_order" | "other_order"
  | "voice" | "phone_changed" | "fake_check" | "password_reset";

// ---------- what happened ----------

export type Outcome = "yes" | "no" | "caught" | "nothing";

/** One reason behind a decision. Positive weight pushed toward yes. */
export interface Reason {
  key: string;
  weight: number;
}

export interface Move {
  from: string;
  to: string;
  amount: number;
}

export interface Happening {
  /** Minutes since Monday midnight of the first week. */
  t: number;
  kind: "step" | "money" | "alarm" | "ordinary";
  step?: Step;
  stepIndex?: number;
  person?: string;
  outcome?: Outcome;
  reasons?: Reason[];
  learned?: Fact[];
  move?: Move;
  via?: Ask;
  records?: number;
  /** What stopped it: a rule key, or "judgment". */
  stoppedBy?: string;
  note?: string;
}

export interface RunResult {
  /** Dollars that ended up with the crew. */
  taken: number;
  records: number;
  caught: boolean;
  /** Dollars taken by each kind of request. Records are counted separately, under customer_list. */
  by: Partial<Record<Ask, number>>;
  facts: number;
  happenings: Happening[];
}
