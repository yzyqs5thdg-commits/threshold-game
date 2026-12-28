import { z } from "zod";
import { LOOSE } from "./samples";
import { ROLES, type Business, type FactKey, type Role, type Rules } from "./types";

/** Everything the builder knows about a kind of business before the owner has said a word. All of it is a guess. */
export interface Kind { id: string; label: string; open: number; close: number; order: number; customers: number; cash: number; bill: number; perMonth: number; supplier: string; front: string; checks: boolean }
const h = (n: number) => n * 60;
export const KINDS: Kind[] = [
  { id: "bakery", label: "Bakery or cafe", open: h(7), close: h(17), order: 24, customers: 1800, cash: 42000, bill: 2600, perMonth: 4, supplier: "Your main food supplier", front: "Front counter", checks: false },
  { id: "restaurant", label: "Restaurant", open: h(11), close: h(22), order: 62, customers: 3200, cash: 55000, bill: 3400, perMonth: 4, supplier: "Your main food supplier", front: "Host", checks: false },
  { id: "shop", label: "Shop", open: h(9), close: h(18), order: 58, customers: 4200, cash: 38000, bill: 3100, perMonth: 3, supplier: "Your main supplier", front: "Shop floor", checks: false },
  { id: "plumber", label: "Plumber, electrician or builder", open: h(8), close: h(18), order: 420, customers: 1300, cash: 70000, bill: 4800, perMonth: 2, supplier: "Your main parts supplier", front: "Front desk", checks: true },
  { id: "dental office", label: "Dentist, clinic or vet", open: h(8), close: h(17), order: 190, customers: 3600, cash: 95000, bill: 3300, perMonth: 3, supplier: "Your main medical supplier", front: "Reception", checks: false },
  { id: "salon", label: "Salon or gym", open: h(9), close: h(19), order: 75, customers: 2100, cash: 26000, bill: 1200, perMonth: 2, supplier: "Your main supplier", front: "Front desk", checks: false },
  { id: "office", label: "Accountant, lawyer or agency", open: h(9), close: h(18), order: 1400, customers: 340, cash: 120000, bill: 2800, perMonth: 2, supplier: "Your biggest supplier", front: "Front desk", checks: true },
  { id: "nonprofit", label: "Nonprofit or church", open: h(9), close: h(17), order: 60, customers: 2600, cash: 64000, bill: 2200, perMonth: 2, supplier: "Your biggest supplier", front: "Front desk", checks: true },
];

export const JOBS: Record<Role, { label: string; hint: string }> = {
  front: { label: "Answers the phone", hint: "The first person a caller reaches" },
  inbox: { label: "Reads the main inbox", hint: "Opens mail sent to the business" },
  books: { label: "Pays the bills", hint: "Can send money to suppliers" },
  payroll: { label: "Runs payroll", hint: "Can change where pay goes" },
  refunds: { label: "Gives refunds", hint: "Can send money back to a customer" },
  passwords: { label: "Resets passwords", hint: "Can let someone back in to email" },
  boss: { label: "Is the boss", hint: "The person others say yes to" },
};

// ---------- what may be saved ----------

/** Names end up inside sentences, so they are kept to one short line of plain text. */
const name = (max: number) => z.string().trim().min(1).max(max).regex(/^[^<>{}"\u0000-\u001f\u007f]*$/, "Use plain letters and numbers.");
const dollars = (max: number) => z.number().int().min(0).max(max);
const source = z.enum(["told", "seen"]);
export const FACT_KEYS = ["callback", "secondPerson", "payeeHold", "payrollInPerson", "refundToSameCard", "returnFirst", "checksClear", "noGiftCards", "codeWord", "signIn", "resetCallback", "mailFilter", "listsStay", "botNoNames", "botChecksOrders", "chatbot.on", "chatbot.looksUpOrders", "chatbot.refundsUpTo", "website.namesStaff", "website.namesSuppliers", "website.bossOnVideo", "takesChecks"] as const satisfies readonly FactKey[];

export const businessSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9-]{1,40}$/i), name: name(60), kind: name(40), town: z.string().trim().max(60), domain: z.string().trim().max(120),
  open: z.number().int().min(0).max(1380), close: z.number().int().min(60).max(1440),
  people: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]{1,40}$/i), name: name(40), title: name(40), roles: z.array(z.enum(ROLES)).max(7), care: z.number().min(0).max(1), busy: z.number().min(0).max(1), pay: dollars(100_000) })).min(1).max(6),
  suppliers: z.array(z.strictObject({ id: z.string().regex(/^[a-z0-9-]{1,40}$/i), name: name(50), bill: z.number().int().min(20).max(500_000), perMonth: z.number().int().min(1).max(20) })).min(1).max(5),
  customers: z.number().int().min(0).max(5_000_000), order: z.number().int().min(1).max(100_000), cash: dollars(50_000_000),
  chatbot: z.strictObject({ on: z.boolean(), looksUpOrders: z.boolean(), refundsUpTo: dollars(5000) }),
  website: z.strictObject({ namesStaff: z.boolean(), namesSuppliers: z.boolean(), bossOnVideo: z.boolean() }),
  takesChecks: z.boolean(),
  rules: z.strictObject({
    callback: z.enum(["none", "file", "contract"]), secondPerson: dollars(1_000_000), payeeHold: z.union([z.literal(0), z.literal(48)]), payrollInPerson: z.boolean(), refundToSameCard: z.boolean(), returnFirst: z.boolean(),
    checksClear: z.boolean(), noGiftCards: z.boolean(), codeWord: z.boolean(), signIn: z.enum(["password", "code", "key"]), resetCallback: z.boolean(), mailFilter: z.boolean(), listsStay: z.boolean(), botNoNames: z.boolean(), botChecksOrders: z.boolean(),
  }),
  source: z.partialRecord(z.enum(FACT_KEYS), source),
}).refine((b) => b.close > b.open, "Closing time has to be after opening time.")
  .refine((b) => new Set(b.people.map((p) => p.id)).size === b.people.length && new Set(b.suppliers.map((s) => s.id)).size === b.suppliers.length, "Two entries have the same id.");

export const parseBusiness = (raw: unknown): Business | null => { const r = businessSchema.safeParse(raw); return r.success ? (r.data as Business) : null; };

// ---------- a starting point ----------

const newId = () => Math.random().toString(36).slice(2, 10);
const STAND_INS = ["Alex", "Jordan", "Sam", "Riley", "Casey", "Morgan"];

export function starter(kindId = "shop"): Business {
  const k = KINDS.find((x) => x.id === kindId) ?? KINDS[2]!;
  return {
    id: newId(), name: "Your business", kind: k.id, town: "", domain: "", open: k.open, close: k.close,
    people: [
      { id: "p1", name: STAND_INS[0]!, title: "Owner", roles: ["boss", "passwords"], care: 0.5, busy: 0.7, pay: 3000 },
      { id: "p2", name: STAND_INS[1]!, title: "Office manager", roles: ["books", "payroll", "inbox"], care: 0.6, busy: 0.6, pay: 1900 },
      { id: "p3", name: STAND_INS[2]!, title: k.front, roles: ["front", "refunds"], care: 0.45, busy: 0.65, pay: 1400 },
    ],
    suppliers: [{ id: "s1", name: k.supplier, bill: k.bill, perMonth: k.perMonth }],
    customers: k.customers, order: k.order, cash: k.cash,
    chatbot: { on: false, looksUpOrders: false, refundsUpTo: 0 }, website: { namesStaff: true, namesSuppliers: false, bossOnVideo: false },
    takesChecks: k.checks, rules: { ...LOOSE }, source: {},
  };
}
/** Changes the kind of business and refreshes the guesses that came with the old one, but nothing the owner typed. */
export function rekind(b: Business, kindId: string): Business {
  const old = KINDS.find((k) => k.id === b.kind), k = KINDS.find((x) => x.id === kindId) ?? KINDS[2]!;
  if (!old) return { ...b, kind: k.id };
  const keep = <T,>(now: T, was: T, next: T) => (now === was ? next : now);
  return {
    ...b, kind: k.id, open: keep(b.open, old.open, k.open), close: keep(b.close, old.close, k.close), order: keep(b.order, old.order, k.order), customers: keep(b.customers, old.customers, k.customers), cash: keep(b.cash, old.cash, k.cash),
    takesChecks: b.source.takesChecks ? b.takesChecks : k.checks,
    people: b.people.map((p) => ({ ...p, title: keep(p.title, old.front, k.front) })),
    suppliers: b.suppliers.map((s) => ({ ...s, name: keep(s.name, old.supplier, k.supplier), bill: keep(s.bill, old.bill, k.bill), perMonth: keep(s.perMonth, old.perMonth, k.perMonth) })),
  };
}
export const newPerson = (b: Business): Business["people"][number] => ({ id: newId(), name: STAND_INS.find((n) => !b.people.some((p) => p.name === n)) ?? "Taylor", title: "Staff", roles: [], care: 0.5, busy: 0.6, pay: 1500 });
export const newSupplier = (): Business["suppliers"][number] => ({ id: newId(), name: "Another supplier", bill: 1200, perMonth: 1 });

/** Gives a job to one person, or takes it away. Every job stays with somebody: unclaimed work falls to the boss. */
export function giveJob(b: Business, personId: string, role: Role, on: boolean): Business {
  let people = b.people.map((p) => ({ ...p, roles: p.id === personId ? (on ? [...new Set([...p.roles, role])] : p.roles.filter((r) => r !== role)) : on ? p.roles.filter((r) => r !== role) : p.roles }));
  if (!people.some((p) => p.roles.includes("boss"))) people = people.map((p, i) => (i === 0 ? { ...p, roles: [...p.roles, "boss" as const] } : p));
  const boss = people.find((p) => p.roles.includes("boss"))!;
  const loose = ROLES.filter((r) => !people.some((p) => p.roles.includes(r)));
  return { ...b, people: people.map((p) => (p === boss ? { ...p, roles: [...p.roles, ...loose] } : p)) };
}
export const dropPerson = (b: Business, id: string): Business => (b.people.length < 2 ? b : giveJob({ ...b, people: b.people.filter((p) => p.id !== id) }, "", "front", false));

// ---------- the questions about how the business protects itself ----------

type Value = Rules[keyof Rules] | boolean | number;
export interface Question { key: FactKey; ask: string; why: string; options: { label: string; value: Value }[]; when?: (b: Business) => boolean }
const yesNo = (yes: Value, no: Value) => [{ label: "Yes", value: yes }, { label: "No", value: no }];
export const QUESTIONS: Question[] = [
  { key: "callback", ask: "A supplier says its bank details changed. What happens before anyone updates them?", why: "Most of the biggest losses start here.", options: [{ label: "We just update them", value: "none" }, { label: "We call the number we have", value: "file" }, { label: "We call the number on the first contract", value: "contract" }] },
  { key: "secondPerson", ask: "Does the bank make a second person approve payments?", why: "If one person can send any amount, one call is enough.", options: [{ label: "No", value: 0 }, { label: "Over $5,000", value: 5000 }, { label: "Over $1,000", value: 1000 }], when: (b) => b.people.length > 1 },
  { key: "payeeHold", ask: "Does the bank wait before paying a new account for the first time?", why: "A day or two is often enough for someone to notice.", options: yesNo(48, 0) },
  { key: "signIn", ask: "What opens your work email?", why: "Whoever is inside a mailbox can ask for anything as that person.", options: [{ label: "A password", value: "password" }, { label: "A password and a texted code", value: "code" }, { label: "A passkey or security key", value: "key" }] },
  { key: "resetCallback", ask: "Before a password is reset, does someone call the person to check?", why: "A reset is a way in that skips the password.", options: yesNo(true, false) },
  { key: "mailFilter", ask: "Does your email mark messages that come from outside?", why: "It makes an address that is one letter off easier to spot.", options: yesNo(true, false) },
  { key: "payrollInPerson", ask: "Can someone change where their pay goes by email or phone?", why: "One message can move a whole paycheck.", options: yesNo(false, true), when: (b) => b.people.length > 1 },
  { key: "codeWord", ask: "Is there a code word the boss uses when asking for money?", why: "Voices can be copied. A word agreed in person cannot.", options: yesNo(true, false), when: (b) => b.people.length > 1 },
  { key: "noGiftCards", ask: "Has everyone been told never to buy gift cards because of a message?", why: "It is a small request, so people often say yes.", options: yesNo(true, false) },
  { key: "listsStay", ask: "Would anyone email the customer list to someone who asked for it?", why: "Losing the list can cost more than losing cash.", options: yesNo(false, true) },
  { key: "refundToSameCard", ask: "Can a refund go to a different card from the one that paid?", why: "That turns a refund into a payout.", options: yesNo(false, true) },
  { key: "returnFirst", ask: "Do you wait for the item, or proof, before refunding?", why: "Otherwise anyone who ordered can be paid back and keep it.", options: yesNo(true, false) },
  { key: "checksClear", ask: "Do you wait for a check to fully clear before giving any money back?", why: "A check can show in the account and still bounce a week later.", options: yesNo(true, false), when: (b) => b.takesChecks },
  { key: "botNoNames", ask: "Has the chatbot been told not to name staff or suppliers?", why: "Names make every later call more believable.", options: yesNo(true, false), when: (b) => b.chatbot.on },
  { key: "botChecksOrders", ask: "Does the chatbot check who is asking before it talks about an order?", why: "Order details can be used to sound like a real customer.", options: yesNo(true, false), when: (b) => b.chatbot.on && b.chatbot.looksUpOrders },
];

/** Reads and writes a fact by its key. Writing null means "not sure": the guess goes back and counts as a guess. */
export function readFact(b: Business, key: FactKey): Value {
  const [a, c] = key.split(".") as [string, string?];
  if (c) return (b[a as "chatbot" | "website"] as unknown as Record<string, Value>)[c]!;
  return key === "takesChecks" ? b.takesChecks : b.rules[key as keyof Rules];
}
export function writeFact(b: Business, key: FactKey, value: Value | null, from: "told" | "seen" = "told"): Business {
  const source = { ...b.source }, base = starter(b.kind);
  if (value === null) delete source[key]; else source[key] = from;
  const v = value === null ? readFact(base, key) : value;
  const [a, c] = key.split(".") as [string, string?];
  if (c) return { ...b, source, [a]: { ...b[a as "chatbot" | "website"], [c]: v } };
  return key === "takesChecks" ? { ...b, source, takesChecks: v as boolean } : { ...b, source, rules: { ...b.rules, [key]: v } };
}
/** How much of the double is known and how much is guessed. */
export function known(b: Business): { told: number; asked: number } {
  const keys: FactKey[] = [...QUESTIONS.filter((q) => !q.when || q.when(b)).map((q) => q.key), "chatbot.on", "website.namesStaff", "website.namesSuppliers", "website.bossOnVideo", "takesChecks"];
  return { told: keys.filter((k) => b.source[k]).length, asked: keys.length };
}
