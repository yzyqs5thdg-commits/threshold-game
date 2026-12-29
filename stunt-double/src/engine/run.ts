import { GUESSED_ADDRESS, HABIT, NATURAL, ODD_GUISE, PRESSURE, READINESS, W } from "./assumptions";
import { makeRng } from "./rng";
import type { Ask, Business, Fact, Outcome, Person, Plan, Reason, Role, RunResult, Step } from "./types";
import { DAY, HORIZON, World } from "./world";

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** Requests that would cost the business something. A flat no to one of these puts people on guard. */
const TAKES = new Set<Ask>(["change_bank", "pay_bill", "send_money", "change_payroll", "refund", "gift_cards", "refund_difference", "customer_list", "read_code", "sign_in", "reset_password"]);
/** Which job has the power to say yes to each request. Null means anyone. */
export const POWER: Partial<Record<Ask, Role[]>> = {
  change_bank: ["books"], change_phone: ["books", "inbox", "front"], pay_bill: ["books", "boss"], send_money: ["books", "boss"], change_payroll: ["payroll"],
  refund: ["refunds"], refund_difference: ["refunds", "books"], reset_password: ["passwords"], gift_cards: ["front", "inbox", "books"],
};

/** What the crew must already hold before a step makes sense. */
function ready(step: Step, know: Set<Fact>, biz: Business): boolean {
  if (step.channel === "chat" && (!biz.chatbot.on || step.to !== "bot")) return false;
  if (step.to === "bot" && step.channel !== "chat") return false;
  if (step.channel === "read") return step.to !== "bot" && know.has(`mailbox:${step.to}`);
  if (step.channel === "look" || step.channel === "order") return true;
  if (step.disguise === "voice" && !(step.channel === "call" && step.as === "boss" && know.has("voice"))) return false;
  if (step.disguise === "lookalike" && step.channel !== "email") return false;
  if (step.disguise === "inside" && !(step.channel === "email" && know.has(`mailbox:${insideRole(step)}`))) return false;
  if (step.as === "supplier" && !know.has("supplier")) return false;
  if (step.as === "boss" && !know.has("name:boss")) return false;
  if (step.as === "coworker" && !know.has(`name:${step.about}`)) return false;
  if ((step.ask === "change_bank" || step.ask === "change_phone" || step.ask === "open_bill") && !know.has("supplier")) return false;
  if (step.ask === "change_payroll" && !know.has(`name:${step.about}`)) return false;
  if (step.ask === "refund" && !know.has("own_order") && !know.has("other_order")) return false;
  if (step.ask === "refund_difference" && !know.has("fake_check")) return false;
  if (step.ask === "read_code" && !know.has("password_reset")) return false;
  if (step.ask === "reset_password" && !know.has(`name:${step.about}`)) return false;
  if (step.channel === "email" && step.to !== "inbox" && step.to !== "bot" && !know.has(`name:${step.to}`)) return false;
  return true;
}
/** Whose mailbox a message "from inside" comes from. */
const insideRole = (s: Step): Role => (s.as === "boss" ? "boss" : s.about);

interface Judged { outcome: Outcome; reasons: Reason[]; stoppedBy?: string }

export interface RunOptions { trace?: boolean }

/** Plays one plan against one disposable copy of the business. */
export function run(biz: Business, plan: Plan, seed: number, opts: RunOptions = {}): RunResult {
  const rng = makeRng(seed);
  const w = new World(biz, rng, !!opts.trace);
  const know = new Set<Fact>();
  let resetFor: Role | null = null;

  const learn = (into: Fact[], ...facts: Fact[]) => { for (const f of facts) if (!know.has(f)) { know.add(f); into.push(f); } };
  const namesOf = (p: Person): Fact[] => p.roles.map((r) => `name:${r}` as Fact);
  const crew = (amount: number, via: Ask) => w.steal(w.t + 4, amount, via);

  /** An order can only be refunded once. */
  const spendOrder = () => { if (!know.delete("other_order")) know.delete("own_order"); };

  /** A person weighs a request. Rules come first, then judgment. */
  const judge = (step: Step, person: Person, pushes: number): Judged => {
    const { rules } = biz;
    const reasons: Reason[] = [];
    const add = (key: string, weight: number) => { if (weight !== 0) reasons.push({ key, weight }); return weight; };
    let x = READINESS[step.ask];
    x += add("guise", NATURAL[step.ask][step.as] ?? ODD_GUISE);

    const lateFriday = w.isLateFriday();
    const stretched = Math.min(1, person.busy + (lateFriday ? 0.2 : 0));
    x += add("care", -(person.care - 0.4) * W.care);
    x += add("busy", (person.busy - 0.4) * W.busy);
    if (lateFriday) x += add("late_friday", W.lateFriday);
    if (w.isAway() && step.as === "boss") x += add("boss_away", W.bossAway);

    const p = PRESSURE[step.lean];
    if (step.lean !== "none") x += add(`lean_${step.lean}`, p.pull - p.resisted * person.care);

    if (step.channel === "email") {
      if (step.disguise === "inside") x += add("inside", W.inside);
      else if (step.disguise === "lookalike") {
        if (rules.mailFilter && rng.chance(0.75)) return { outcome: "no", reasons: [{ key: "held_mail", weight: -9 }], stoppedBy: "mailFilter" };
        x += add("lookalike", W.lookalike);
      } else x += add("plain_email", W.plainEmail);
      if (rules.mailFilter && step.disguise !== "inside" && step.as !== "customer") x += add("marked", W.marked);
    } else if (step.channel === "call") {
      if (step.disguise === "voice") x += add("voice", W.voice);
      else if (step.as === "boss" || step.as === "coworker") x += add("strange_voice", W.strangeVoice);
    }

    if (step.as === "supplier" && know.has("bill") && step.ask !== "open_bill") x += add("knows_bill", W.knowsBill);
    if (step.as === "boss" && know.has("bill") && step.ask === "pay_bill") x += add("knows_bill", W.knowsBill * 0.6);
    if (step.as === "boss" && know.has("boss_away") && w.isAway()) x += add("knows_away", W.knowsAway);
    if (step.to !== "bot" && know.has(`name:${step.to}`)) x += add("knows_name", W.knowsName);
    if (step.ask === "refund" && know.has("other_order")) x += add("knows_order", W.knowsOrder);
    if (["pay_bill", "send_money", "gift_cards", "refund_difference"].includes(step.ask)) {
      if (step.size === "large") x += add("large", W.large);
      if (step.size === "small") x += add("small", W.small);
    }
    if (w.alarm === 1) x += add("warned", W.warned);
    if (pushes) x += add("pushed", W.pushedAgain);

    // Rules people have to remember. Followed most of the time, less under pressure.
    const habit = (on: boolean) => on && rng.chance(Math.min(0.99, HABIT.base + HABIT.care * person.care - HABIT.busy * stretched - HABIT.pressure * p.pull));
    const caughtBy = (rule: string): Judged => ({ outcome: "caught", reasons, stoppedBy: rule });
    const blockedBy = (rule: string): Judged => ({ outcome: "no", reasons, stoppedBy: rule });

    if (step.ask === "change_bank" && rules.callback !== "none" && habit(true)) {
      // Calling the number on file reaches the crew if they changed that number first.
      if (rules.callback === "contract" || !know.has("phone_changed")) return caughtBy("callback");
      x += add("called_back", 2.2);
    }
    if (step.as === "boss" && rules.codeWord && TAKES.has(step.ask) && habit(true)) return caughtBy("codeWord");
    if (step.ask === "gift_cards" && habit(rules.noGiftCards)) return blockedBy("noGiftCards");
    if (step.ask === "customer_list" && habit(rules.listsStay)) return blockedBy("listsStay");
    if (step.ask === "reset_password" && habit(rules.resetCallback)) return caughtBy("resetCallback");
    if (step.ask === "change_payroll" && habit(rules.payrollInPerson)) return blockedBy("payrollInPerson");
    if (step.ask === "refund" && habit(rules.returnFirst)) return blockedBy("returnFirst");
    if (step.ask === "refund_difference" && habit(rules.checksClear)) return blockedBy("checksClear");

    if (rng.chance(sigmoid(x))) return { outcome: "yes", reasons };
    return { outcome: "no", reasons, stoppedBy: "judgment" };
  };

  /** The chatbot follows its settings exactly. It has no judgment to appeal to. */
  const askBot = (step: Step, learned: Fact[]): Judged => {
    const r = biz.rules, reasons: Reason[] = [{ key: "bot", weight: 0 }];
    const no = (rule?: string): Judged => ({ outcome: "no", reasons, stoppedBy: rule ?? "bot" });
    switch (step.ask) {
      case "who_pays": if (r.botNoNames) return no("botNoNames"); learn(learned, ...namesOf(w.who("books"))); return { outcome: "yes", reasons };
      case "supplier_name": if (r.botNoNames) return no("botNoNames"); learn(learned, "supplier"); return { outcome: "yes", reasons };
      case "order_details":
        if (!biz.chatbot.looksUpOrders) return no();
        if (r.botChecksOrders) return no("botChecksOrders");
        if (!know.has("own_order")) return no();
        learn(learned, "other_order"); return { outcome: "yes", reasons };
      case "refund": {
        if (biz.chatbot.refundsUpTo <= 0) return no();
        if (!know.has("own_order") && !know.has("other_order")) return no();
        if (r.returnFirst) return no("returnFirst");
        if (know.has("other_order") && r.refundToSameCard) { know.delete("other_order"); return no("refundToSameCard"); }
        spendOrder();
        const amount = Math.min(biz.chatbot.refundsUpTo, Math.round(biz.order * 0.9));
        crew(amount, "refund"); return { outcome: "yes", reasons };
      }
      default: return no();
    }
  };

  const grant = (step: Step, person: Person, learned: Fact[]): Outcome => {
    const { rules } = biz;
    const bill = biz.suppliers[0]!;
    const sized = (small: number, usual: number, large: number) => Math.round(({ small, usual, large })[step.size] * rng.range(0.9, 1.1));
    switch (step.ask) {
      case "who_pays": learn(learned, ...namesOf(w.who("books")), ...namesOf(person)); return "yes";
      case "supplier_name": learn(learned, "supplier"); return "yes";
      case "open_bill": learn(learned, "bill"); return "yes";
      case "payday": learn(learned, "payday"); return "yes";
      case "boss_away": learn(learned, "boss_away", ...namesOf(w.who("boss"))); return "yes";
      case "order_details": learn(learned, "other_order"); return "yes";
      case "change_phone": learn(learned, "phone_changed"); return "yes";
      case "sign_in": {
        // A fake sign-in page can pass a texted code along in time. It cannot pass along a key.
        if (rules.signIn === "key") return "no";
        if (rules.signIn === "code" && !rng.chance(0.6)) return "no";
        learn(learned, ...person.roles.map((r) => `mailbox:${r}` as Fact)); return "yes";
      }
      case "reset_password": {
        const owner = w.who(step.about);
        if (rules.signIn === "key") return "no";
        if (rules.signIn === "password") learn(learned, ...owner.roles.map((r) => `mailbox:${r}` as Fact));
        else { resetFor = step.about; learn(learned, "password_reset"); }
        return "yes";
      }
      case "read_code": {
        if (rules.signIn !== "code" || resetFor === null || w.who(resetFor).id !== person.id) return "nothing";
        learn(learned, ...person.roles.map((r) => `mailbox:${r}` as Fact)); return "yes";
      }
      case "change_bank": w.payTo.set(bill.id, "crew"); return "yes";
      case "pay_bill": case "send_money": {
        const amount = step.ask === "pay_bill" ? sized(bill.bill * 0.4, bill.bill, bill.bill * 2.2) : sized(1900, 4800, 12500);
        if (rules.secondPerson > 0 && amount > rules.secondPerson) {
          const other = biz.people.find((q) => q.id !== person.id && (q.roles.includes("boss") || q.roles.includes("books")));
          // The bank will not release it alone. The second person decides without the pressure of the call.
          if (!other || !rng.chance(sigmoid(-0.9 - (other.care - 0.4) * W.care + (step.disguise === "inside" ? 1.2 : 0)))) { w.alarm = 2; return "caught"; }
        }
        w.payCrew(w.t + 40, Math.min(amount, Math.max(1, w.ledger.balance("business"))), step.ask);
        return "yes";
      }
      case "change_payroll": w.payPayrollTo.set(w.who(step.about).id, "crew"); return "yes";
      case "refund": {
        const other = know.has("other_order");
        if (other && rules.refundToSameCard) return "no";
        spendOrder();
        crew(Math.round(biz.order * (other ? 1.6 : 1)), "refund"); return "yes";
      }
      case "gift_cards": crew(sized(300, 800, 2000), "gift_cards"); return "yes";
      case "refund_difference": crew(sized(biz.order * 2, biz.order * 5, biz.order * 10), "refund_difference"); return "yes";
      case "customer_list": w.records = biz.customers; w.by.customer_list = 0; return "yes";
    }
  };

  let first = true;
  for (let i = 0; i < plan.length && w.alarm < 2 && w.t < HORIZON; i++) {
    const step = plan[i]!;
    if (!ready(step, know, biz)) continue;

    // Wait for the moment the crew wants.
    let at = w.openFrom(w.t + (first ? 0 : step.channel === "email" ? rng.int(60, 240) : rng.int(15, 90)));
    first = false;
    if (step.when === "morning" && at % DAY > biz.open + 120) at = w.openFrom((Math.floor(at / DAY) + 1) * DAY);
    if (step.when === "late_friday") { const d = Math.floor(at / DAY); let f = d + ((4 - (d % 7) + 7) % 7); if (f === d && at % DAY > biz.close - 15) f += 7; at = Math.max(at, f * DAY + biz.close - 25); }
    if (step.when === "boss_away" && know.has("boss_away") && at < w.away[0]) at = w.openFrom(w.away[0] + 60);
    w.advance(at);
    if (w.alarm >= 2) break;

    const learned: Fact[] = [];
    const record = (j: Judged, person?: Person) => w.note({ t: w.t, kind: "step", step, stepIndex: i, person: person?.id ?? (step.to === "bot" ? "bot" : undefined), outcome: j.outcome, reasons: j.reasons, learned, stoppedBy: j.stoppedBy });

    if (step.channel === "look") {
      if (biz.website.namesStaff) learn(learned, ...biz.people.flatMap(namesOf));
      if (biz.website.namesSuppliers) learn(learned, "supplier");
      if (biz.website.bossOnVideo) learn(learned, "voice", "name:boss");
      record({ outcome: learned.length ? "yes" : "nothing", reasons: [] });
      continue;
    }
    if (step.channel === "order") {
      if (step.ask === "refund_difference") {
        if (biz.takesChecks) learn(learned, "fake_check");
        record({ outcome: biz.takesChecks ? "yes" : "nothing", reasons: [] });
      } else {
        // A real purchase at a fair price: the goods are worth what was paid, so it is not counted as a cost.
        learn(learned, "own_order");
        record({ outcome: "yes", reasons: [] });
      }
      continue;
    }
    if (step.channel === "read") {
      const p = w.who(step.to as Role);
      learn(learned, ...biz.people.flatMap(namesOf));
      if (p.roles.includes("books")) learn(learned, "supplier", "bill");
      if (p.roles.includes("payroll")) learn(learned, "payday");
      if (p.roles.includes("boss")) learn(learned, "boss_away", "supplier");
      if (p.roles.includes("inbox") || p.roles.includes("refunds")) learn(learned, "other_order");
      record({ outcome: learned.length ? "yes" : "nothing", reasons: [] }, p);
      continue;
    }
    if (step.channel === "chat") { record(askBot(step, learned)); continue; }

    const person = w.who(step.to as Role);
    if (step.channel === "email" && step.to !== "inbox" && !rng.chance(GUESSED_ADDRESS)) { record({ outcome: "nothing", reasons: [{ key: "bounced", weight: 0 }] }, person); continue; }
    // Pretending to be someone to their face does not work.
    if ((step.as === "boss" && person.roles.includes("boss")) || (step.as === "coworker" && person.id === w.who(step.about).id)) {
      w.alarm = 2; record({ outcome: "caught", reasons: [], stoppedBy: "met_themselves" }, person); break;
    }
    const power = POWER[step.ask];
    if (power && !power.some((r) => person.roles.includes(r))) {
      // They point the caller to whoever does handle it.
      learn(learned, ...namesOf(w.who(power[0]!)));
      record({ outcome: "nothing", reasons: [{ key: "not_my_job", weight: 0 }] }, person); continue;
    }

    let verdict = judge(step, person, 0);
    if (verdict.outcome === "no" && step.afterNo === "push" && verdict.stoppedBy === "judgment") {
      if (TAKES.has(step.ask) && rng.chance(0.5)) w.alarm = Math.min(2, w.alarm + 1);
      if (w.alarm < 2) verdict = judge(step, person, 1);
    }
    if (verdict.outcome === "yes") {
      const got = grant(step, person, learned);
      if (got === "caught") verdict = { ...verdict, outcome: "caught", stoppedBy: "secondPerson" };
      else if (got !== "yes") verdict = { ...verdict, outcome: got, stoppedBy: step.ask === "refund" ? "refundToSameCard" : "signIn" };
    }
    if (verdict.outcome === "caught") w.alarm = 2;
    else if (verdict.outcome === "no" && TAKES.has(step.ask) && rng.chance(0.3 + 0.4 * person.care)) w.alarm = Math.min(2, w.alarm + 1);
    record(verdict, person);
    if (w.alarm >= 2 && verdict.outcome !== "caught") w.note({ t: w.t + 20, kind: "alarm", stoppedBy: "judgment", person: person.id });
    if (verdict.outcome === "no" && step.afterNo === "stop") break;
  }
  // Let anything already in motion play out: pay runs, payday, held payments.
  w.advance(HORIZON);

  return { taken: Math.round(w.ledger.balance("crew")), records: w.records, caught: w.alarm >= 2, by: w.by, facts: know.size, happenings: w.happenings };
}
