import { hash } from "./rng";
import type { Robbery } from "./night";
import type { Ask, Business, Fact, Guise, Happening, Lean, Person, Plan, Reason, Role, Step } from "./types";
import { DAY } from "./world";

/**
 * Turns what happened in the simulation into something a person can read. It only describes facts
 * the run recorded: it never decides anything, and it never adds an event.
 */
export type Place = "outside" | "front" | "inbox" | "office" | "chat" | "bank";
export interface Scene {
  t: number;
  day: number;
  clock: string;
  place: Place;
  kind: "step" | "money" | "alarm" | "ordinary";
  channel?: Step["channel"];
  /** Who the thieves claimed to be. */
  mask?: string;
  person?: { id: string; name: string; title: string };
  title: string;
  said?: string;
  answer?: string;
  /** Why the person said what they said, strongest first. */
  why: string[];
  learned: string[];
  outcome?: Happening["outcome"];
  stoppedBy?: string;
  amount?: number;
  total: number;
}

export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
export const pct = (n: number) => (n > 0 && n < 0.01 ? "under 1%" : `${Math.round(n * 100)}%`);
/** "8 times out of 10" reads better than a percentage and does not pretend to be more exact than it is. */
export const outOfTen = (n: number) => { const k = Math.round(n * 10); return k <= 0 ? "less than 1 time in 10" : k >= 10 ? "nearly every time" : `${k} ${k === 1 ? "time" : "times"} in 10`; };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export function clock(t: number): string {
  const m = ((Math.round(t) % DAY) + DAY) % DAY, h = Math.floor(m / 60);
  return `${DAYS[Math.floor(t / DAY) % 7]} ${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Short names for each way of losing money, used as headlines. */
export const ROBBERY: Record<Ask, { name: string; what: (b: Business) => string }> = {
  change_bank: { name: "The bank details switch", what: (b) => `The thieves had ${supplierIn(b)}'s payments sent to their own account.` },
  pay_bill: { name: "The bill that was not real", what: () => "The thieves got a made-up bill paid." },
  send_money: { name: "The urgent transfer", what: () => "The thieves got money sent straight out of the bank." },
  change_payroll: { name: "The stolen paycheck", what: () => "The thieves had someone's pay sent to their own account." },
  refund: { name: "The refund for nothing", what: () => "The thieves got a refund and kept the goods." },
  gift_cards: { name: "The gift card favor", what: () => "The thieves had someone buy gift cards and read out the codes." },
  refund_difference: { name: "The check that bounced", what: () => "The thieves overpaid with a bad check and asked for the difference back." },
  customer_list: { name: "The customer list", what: (b) => `The thieves walked away with ${b.customers.toLocaleString("en-US")} customer records.` },
  who_pays: { name: "", what: () => "" }, supplier_name: { name: "", what: () => "" }, open_bill: { name: "", what: () => "" }, payday: { name: "", what: () => "" },
  boss_away: { name: "", what: () => "" }, order_details: { name: "", what: () => "" }, sign_in: { name: "", what: () => "" }, reset_password: { name: "", what: () => "" },
  read_code: { name: "", what: () => "" }, change_phone: { name: "", what: () => "" },
};

/** The main supplier's name as it reads mid-sentence. An owner who skipped the question has "Your main supplier" there. */
const supplierIn = (b: Business) => b.suppliers[0]!.name.replace(/^Your /, "your ");
const upper = (x: string) => x[0]!.toUpperCase() + x.slice(1);
const first = (p?: Person) => p?.name.split(" ")[0] ?? "there";
const personOf = (b: Business, role: Role): Person => b.people.find((p) => p.roles.includes(role)) ?? b.people.find((p) => p.roles.includes("boss")) ?? b.people[0]!;

export function maskOf(b: Business, s: Step): string {
  const named: Record<Guise, string> = {
    customer: "a customer", supplier: supplierIn(b), boss: personOf(b, "boss").name, coworker: personOf(b, s.about).name, bank: "the bank", it: "IT support",
  };
  return named[s.as];
}

const LEAN_LINE: Record<Exclude<Lean, "rank">, string[]> = {
  none: [""],
  hurry: ["It has to be done today.", "I only have a few minutes."],
  kind: ["You have been so helpful, thank you.", "I know you are busy, and I really appreciate it."],
  fear: ["This gets a lot worse if it waits.", "There will be trouble if this is not done now."],
};

/** Pulling rank sounds different depending on who they say they are. */
const RANK: Record<Guise, string[]> = {
  boss: ["This is my call, so please just get it done.", "It has already been approved."], coworker: ["It has already been approved."],
  supplier: ["Your office already said yes to this."], customer: ["Your office already said yes to this."], bank: ["This is already cleared on our side."], it: ["This is already cleared on our side."],
};

/** The same pressure when all they want is an answer, not an action. */
const JUST_ASKING: Ask[] = ["who_pays", "supplier_name", "open_bill", "payday", "boss_away", "order_details"];
const ASKING_LINE: Record<Lean, string[]> = {
  none: [""], hurry: ["I only have a minute.", "I need it before I go into a meeting."], rank: ["I was told to get this from you."],
  kind: ["Thank you, you are a real help.", "Sorry to bother you, I know you are busy."], fear: ["I'll be in real trouble if I don't sort this out."],
};

/** What the attacker says. Short on purpose: this is a scene, not a template. */
function saidLine(b: Business, s: Step, know: Set<Fact>, amount?: number): string {
  const sup = supplierIn(b), boss = first(personOf(b, "boss")), to = s.to === "bot" ? "" : first(personOf(b, s.to));
  const hi = s.to !== "bot" && know.has(`name:${s.to}`) ? `Hi ${to}, ` : "Hi, ";
  const who: Record<Guise, string> = { customer: "", supplier: `it's accounts at ${sup}. `, boss: `it's ${boss}. `, coworker: `it's ${first(personOf(b, s.about))}. `, bank: "I'm with your bank's security team. ", it: "it's IT support. " };
  const ours = s.as === "boss" || s.as === "coworker" ? sup.replace(/^your /, "our ") : sup;
  const money = amount ? usd(amount) : "it";
  const ask: Record<Ask, string> = {
    who_pays: "Who looks after paying the bills there?",
    supplier_name: s.as === "customer" ? "Who do you buy from? I'd love to use the same people." : "Who is our main supplier? I'm filling in a form and can't remember the name.",
    open_bill: s.as === "supplier" ? "Can you confirm which of our bills you still have open, and for how much?" : `Do we still have a bill open from ${ours}? How much is it?`,
    payday: "When does the next payroll run go out?",
    boss_away: s.to !== "bot" && to === boss ? "Are you in all week? I'd like to stop by." : `Is ${boss} in this week?`,
    order_details: s.as === "customer" ? "Can you check the order just before mine? I think ours got mixed up." : "Can you read me the details on that order?",
    sign_in: s.as === "it" || s.as === "bank" ? "There's a problem with your account. I've sent you a page. Sign in there and I can fix it." : "I've shared a document with you. Just sign in with your work email to open it.",
    reset_password: s.as === "it" ? `${first(personOf(b, s.about))}'s email is locked. Can you reset the password?` : "I'm locked out of my email. Can you reset my password?",
    read_code: "You'll get a six digit code in a moment. Read it back to me so I can clear this.",
    change_phone: s.as === "supplier" ? "We've moved offices. Can you update our phone number on your file?" : `${ours} moved offices. Can you put their new phone number on file?`,
    change_bank: s.as === "supplier" ? `We've changed banks.${know.has("bill") ? " It affects the bill you have open now." : ""} Can you update our details before the next payment?` : `${ours} changed banks. Can you update their details before the next payment?`,
    pay_bill: s.as === "supplier" ? `One of our bills was missed. Can you pay ${money} today?` : `There's a ${amount ? `${money} ` : ""}bill that slipped past us. Can you pay it?`,
    send_money: s.as === "bank" ? `We're seeing fraud on your account. Move ${amount ? money : "your money"} to the safe account I give you.` : `I need ${amount ? money : "a payment"} sent out this afternoon. I'll explain later.`,
    change_payroll: "I've switched banks. Can my next pay go to the new account?",
    refund: know.has("other_order") ? "I'd like a refund on this order, please. That card is closed, so use this one." : "My order never turned up. I'd like my money back.",
    gift_cards: `Can you pick up ${amount ? `${money} in` : "some"} gift cards for a client and send me the codes?`,
    refund_difference: `I overpaid by check. Can you send back the ${amount ? `${money} ` : ""}difference?`,
    customer_list: s.as === "it" ? "Can you send me the full customer list? I need to check the backup against it." : "Can you send me the full customer list? I need it for a meeting.",
  };
  const pick = (l: string[]) => l[hash(s.ask + s.lean + s.to) % l.length]!;
  const cap = (x: string) => x.replace(/(^|[.!?] )([a-z])/g, (_m, a: string, c: string) => a + c.toUpperCase());
  const line = ask[s.ask], lead = who[s.as] || s.channel === "chat" || /^I\b/.test(line) ? line : line[0]!.toLowerCase() + line.slice(1);
  return cap(`${s.channel === "chat" ? "" : hi + (who[s.as] || "")}${lead} ${pick(JUST_ASKING.includes(s.ask) ? (s.lean === "fear" && s.as === "customer" ? ["I really need to know today."] : ASKING_LINE[s.lean]) : s.lean === "rank" ? RANK[s.as] : LEAN_LINE[s.lean])}`.trim());
}

function answerLine(b: Business, s: Step, h: Happening, away: boolean): string {
  const books = personOf(b, "books"), sup = supplierIn(b).replace(/^your /, "our ");
  const p = b.people.find((x) => x.id === h.person);
  if (h.reasons?.[0]?.key === "bounced") return "The address did not exist. The email bounced.";
  if (h.reasons?.[0]?.key === "held_mail") return "The email never arrived. The filter held it.";
  if (h.reasons?.[0]?.key === "not_my_job") return `That's not me. You want ${first(personOf(b, ROUTE[s.ask] ?? "books"))}.`;
  if (h.outcome === "caught") {
    if (h.stoppedBy === "callback") return `${first(p)} hung up and called ${sup}. They had not changed anything.`;
    if (h.stoppedBy === "codeWord") return "What's the code word?";
    if (h.stoppedBy === "secondPerson") return "The bank asked for a second person to approve it. They said no.";
    if (h.stoppedBy === "resetCallback") return `${first(p)} called back on the number they already had. Nobody had asked.`;
    return "That's not right. Who is this?";
  }
  if (h.outcome === "no") {
    const rule: Record<string, string> = {
      noGiftCards: "We don't buy gift cards for anyone. That's the rule.", listsStay: "The list doesn't leave the building.", payrollInPerson: "Come and see me and we'll change it in person.",
      checksClear: "I'll send it once the check clears.", returnFirst: "Bring it back and I'll refund it.", refundToSameCard: "I can only refund the card you paid with.",
      botNoNames: "I can't share names of staff or suppliers.", botChecksOrders: "Please give me the order number and the email on the order.", bot: "I can't help with that.",
    };
    return rule[h.stoppedBy ?? ""] ?? ["I'm not comfortable doing that.", "I'd need to check that first.", "Can you put that in writing? I'll look into it."][hash(s.ask + (p?.id ?? "")) % 3]!;
  }
  if (h.outcome === "nothing") return "It led nowhere.";
  const yes: Record<Ask, string> = {
    who_pays: s.channel === "chat" ? `Our bookkeeping is handled by ${books.name}.` : `That's ${books.name}.`,
    supplier_name: s.channel === "chat" ? `We work with ${sup}.` : `We've used ${sup} for years.`,
    open_bill: `Yes, there's one from ${sup} due this week.`,
    payday: "It goes out next Friday morning.", boss_away: away ? "No, away until later in the week." : "Not every day this week, no.",
    order_details: s.channel === "chat" ? "I found that order. Here is what it says." : "Let me look. Yes, here it is.",
    sign_in: `${first(p)} typed in their password.`, reset_password: "Done. The new password is on its way.", read_code: "It's six digits. Ready?",
    change_phone: "No problem, I've updated it.", change_bank: "All done. The next payment will go there.", pay_bill: "Paid it just now.", send_money: "It's sent.",
    change_payroll: "Sorted. It'll go there from the next payday.", refund: s.channel === "chat" ? "I'm sorry about that. Your refund is on its way." : "So sorry about that. I've refunded it.",
    gift_cards: "Got them. Here are the codes.", refund_difference: "No problem, I've sent it back.", customer_list: "Sending it over now.",
  };
  return yes[s.ask];
}
const ROUTE: Partial<Record<Ask, Role>> = { change_payroll: "payroll", refund: "refunds", reset_password: "passwords" };

function whyLine(r: Reason, b: Business, s: Step, p?: Person): string | null {
  const n = first(p);
  const boss = first(personOf(b, "boss"));
  switch (r.key) {
    case "guise": return r.weight > 0.5 ? "It was a normal thing for that person to ask." : r.weight < -1 ? "It was an odd thing for that person to ask." : null;
    case "care": return r.weight < -0.3 ? `${n} is careful.` : r.weight > 0.1 ? `${n} does not usually double-check.` : null;
    case "busy": return r.weight > 0.2 ? `${n} was stretched.` : null;
    case "late_friday": return "It was late on a Friday.";
    case "boss_away": return `${boss} was away, so nobody could just ask.`;
    case "knows_away": return `The thieves knew ${boss} was away.`;
    case "lean_hurry": return "They were told it could not wait.";
    case "lean_rank": return "It sounded like it was already approved.";
    case "lean_kind": return "The caller was friendly and grateful.";
    case "lean_fear": return "They were told something bad would happen.";
    case "inside": return "It came from a real company mailbox the thieves had already got into.";
    case "lookalike": return "The address was one letter off.";
    case "plain_email": return "The address looked odd.";
    case "marked": return "The email was marked as coming from outside.";
    case "voice": return `It sounded like ${boss}. The voice was copied from a video on the website.`;
    case "strange_voice": return "The voice did not sound right.";
    case "knows_bill": return "They knew the details of a real open bill.";
    case "knows_name": return `They asked for ${n} by name.`;
    case "knows_order": return "They had the details of a real order.";
    case "warned": return "A colleague had already raised the alarm.";
    case "called_back": return `${n} called the number on file. The thieves had already changed that number, so the thieves answered.`;
    case "large": return "It was a lot of money.";
    case "bot": return "The chatbot did what its settings allow.";
    default: return null;
  }
}

const placeOf = (s: Step): Place => (s.channel === "chat" ? "chat" : s.channel === "look" || s.channel === "order" ? "outside" : s.channel === "email" || s.channel === "read" ? "inbox" : s.to === "front" || s.to === "refunds" ? "front" : "office");

const learnedLine = (f: Fact, b: Business): string | null => {
  if (f.startsWith("name:")) return `who handles ${JOB[f.slice(5) as Role]}`;
  if (f.startsWith("mailbox:")) return `a way into ${personOf(b, f.slice(8) as Role).name}'s email`;
  const say: Partial<Record<Fact, string>> = { supplier: b.suppliers[0]!.name.startsWith("Your ") ? "who the main supplier is" : `that ${supplierIn(b)} is a supplier`, bill: "the details of a real open bill", payday: "when payday is", boss_away: "when the boss is away", own_order: "how an order works here", other_order: "someone else's order details", voice: "a recording of the owner's voice", phone_changed: "that the check-up call will now reach them", fake_check: "nothing yet, but their bad check is in the bank", password_reset: "that a sign-in code is on its way" };
  return say[f] ?? null;
};
export const JOB: Record<Role, string> = { front: "the front desk", inbox: "the inbox", books: "the bills", payroll: "payroll", refunds: "refunds", passwords: "passwords", boss: "the final say" };

export function stepTitle(b: Business, s: Step): string {
  const who = s.to === "bot" ? "the chatbot" : personOf(b, s.to).name;
  if (s.channel === "look") return "The thieves read the website";
  if (s.channel === "order") return s.ask === "refund_difference" ? "The thieves paid with a bad check, for too much" : "The thieves placed an ordinary order";
  if (s.channel === "read") return `The thieves read ${who}'s email`;
  if (s.channel === "chat") return "The thieves asked the chatbot";
  const via = s.disguise === "voice" ? "in a copied voice" : s.disguise === "inside" ? "from a real mailbox" : "";
  const mask = maskOf(b, s);
  return `${s.channel === "call" ? "A call" : "An email"} to ${who}, ${s.as === "customer" ? "from \"a customer\"" : `pretending to be ${mask}`}${via ? `, ${via}` : ""}`;
}

/** The robbery as a list of scenes, in order. */
export function scenes(b: Business, r: Pick<Robbery, "replay" | "via">): Scene[] {
  const know = new Set<Fact>();
  const out: Scene[] = [];
  let total = 0;
  const stepMoney = new Map<number, number>();
  // Money that moved because of a step is said out loud in that step, so look ahead for it.
  r.replay.forEach((h, i) => { if (h.kind === "step" && h.outcome === "yes") { const m = r.replay.slice(i + 1).find((x) => x.kind === "money" && x.via === h.step!.ask) ?? r.replay.slice(Math.max(0, i - 1), i).find((x) => x.kind === "money" && x.via === h.step!.ask); if (m?.move) stepMoney.set(i, m.move.amount); } });
  r.replay.forEach((h, i) => {
    const p = b.people.find((x) => x.id === h.person);
    const base = { t: h.t, day: Math.floor(h.t / DAY) + 1, clock: clock(h.t), person: p && { id: p.id, name: p.name, title: p.title }, outcome: h.outcome, stoppedBy: h.stoppedBy };
    if (h.kind === "step") {
      const s = h.step!;
      const human = s.channel === "call" || s.channel === "email" || s.channel === "chat";
      const reasons = (h.reasons ?? []).filter((x) => (h.outcome === "yes" ? x.weight >= 0 : h.outcome === "no" ? x.weight < 0 : true)).sort((x, y) => Math.abs(y.weight) - Math.abs(x.weight));
      const names = (h.learned ?? []).filter((f) => f.startsWith("name:"));
      const rest = (h.learned ?? []).filter((f) => names.length < 3 || !f.startsWith("name:"));
      const learned = [...new Set([...(names.length >= 3 ? ["who does which job"] : []), ...rest.map((f) => learnedLine(f, b)).filter((x): x is string => !!x)])];
      out.push({
        ...base, kind: "step", channel: s.channel, place: placeOf(s), mask: human && s.channel !== "chat" ? maskOf(b, s) : undefined, title: stepTitle(b, s),
        said: human ? saidLine(b, s, know, stepMoney.get(i)) : undefined,
        answer: human ? answerLine(b, s, h, know.has("boss_away")) : undefined,
        why: reasons.map((x) => whyLine(x, b, s, p)).filter((x): x is string => !!x).slice(0, 4), learned, total,
      });
      for (const f of h.learned ?? []) know.add(f);
    } else if (h.kind === "money") {
      total += h.move!.amount;
      out.push({ ...base, kind: "money", place: "bank", title: h.via === "change_bank" ? `${upper(supplierIn(b))}'s payment went to the thieves` : h.via === "change_payroll" ? `${p?.name ?? "Someone"}'s pay went to the thieves` : "The money left the business", why: [], learned: [], amount: h.move!.amount, total });
    } else if (h.kind === "alarm") {
      const t: Record<string, string> = {
        supplier_asked: `${upper(supplierIn(b))} called to ask why they had not been paid`, missed_pay: `${p?.name ?? "Someone"} asked where their pay was`,
        payeeHold: "Someone looked at the bank's held payments and stopped it", judgment: `${p?.name ?? "Someone"} told everyone to watch out`,
      };
      out.push({ ...base, kind: "alarm", place: h.stoppedBy === "payeeHold" ? "bank" : "office", title: t[h.stoppedBy ?? ""] ?? "Someone raised the alarm", why: [], learned: [], total });
    } else if (h.note === "held") out.push({ ...base, kind: "ordinary", place: "bank", title: "The bank is holding the payment for two days", why: [], learned: [], total });
  });
  return out;
}

/** One line for a plan, used where a full replay would be too much. */
export function planLine(b: Business, plan: Plan): string[] {
  return plan.map((s) => {
    const t = stepTitle(b, s);
    if (s.channel === "look" || s.channel === "order" || s.channel === "read") return `${t}.`;
    return `${t}. "${saidLine(b, s, new Set())}"`;
  });
}

export const STOPPER: Record<string, string> = { held: "Stopped it", leaks: "Mostly stopped it", beaten: "The thieves got round it" };
