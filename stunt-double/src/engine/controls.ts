import type { Business, FactKey, Rules } from "./types";

/**
 * The changes the fix lab can try. Each is something a small business can actually do.
 * "setting" means a machine enforces it every time. "habit" means a person has to remember, and in
 * the double, as in life, people sometimes forget when they are rushed.
 */
export interface Control {
  id: string;
  kind: "setting" | "habit";
  label: string;
  /** What to do, in one or two plain sentences. */
  how: string;
  patch: Partial<Rules>;
  off: (r: Rules, b: Business) => boolean;
  /** Estimated staff minutes a month on honest work, given how this business runs. */
  minutes: (b: Business) => number;
  /** Who else feels it. */
  felt?: string;
}
const billsAMonth = (b: Business) => b.suppliers.reduce((n, s) => n + s.perMonth, 0);

export const CONTROLS: Control[] = [
  { id: "callback_contract", kind: "habit", label: "Call the number on the first contract before changing bank details", how: "When a supplier says its bank details changed, call the number on the original contract, not the one on file and never the one in the message.", patch: { callback: "contract" }, off: (r) => r.callback !== "contract", minutes: (b) => 4 + b.suppliers.length * 2, felt: "Suppliers who really move banks wait a day." },
  { id: "callback_file", kind: "habit", label: "Call the supplier on file before changing bank details", how: "When a supplier says its bank details changed, call the number you already have before you change anything.", patch: { callback: "file" }, off: (r) => r.callback === "none", minutes: (b) => 3 + b.suppliers.length * 2, felt: "Suppliers who really move banks wait a day." },
  { id: "second_1000", kind: "setting", label: "Two people for any payment over $1,000", how: "Turn on dual approval at the bank with a $1,000 limit. The bank will not release the payment until the second person says yes.", patch: { secondPerson: 1000 }, off: (r, b) => b.people.length > 1 && (r.secondPerson === 0 || r.secondPerson > 1000), minutes: (b) => 6 + billsAMonth(b) * 3 },
  { id: "second_5000", kind: "setting", label: "Two people for any payment over $5,000", how: "Turn on dual approval at the bank with a $5,000 limit.", patch: { secondPerson: 5000 }, off: (r, b) => b.people.length > 1 && (r.secondPerson === 0 || r.secondPerson > 5000), minutes: (b) => 4 + b.suppliers.filter((s) => s.bill > 4000).length * 6 },
  { id: "payee_hold", kind: "setting", label: "Hold payments to new bank details for two days", how: "Ask the bank to hold the first payment to any new or changed account for 48 hours, and look at the held list each morning.", patch: { payeeHold: 48 }, off: (r) => r.payeeHold === 0, minutes: () => 20, felt: "New suppliers get their first payment two days later." },
  { id: "payroll_face", kind: "habit", label: "Change pay details face to face only", how: "Nobody's pay goes to a new account because of a message or a call. They ask in person.", patch: { payrollInPerson: true }, off: (r, b) => b.people.length > 1 && !r.payrollInPerson, minutes: () => 3 },
  { id: "same_card", kind: "setting", label: "Refund only to the card that paid", how: "Lock refunds to the original card in the till or shop settings.", patch: { refundToSameCard: true }, off: (r) => !r.refundToSameCard, minutes: () => 5, felt: "Customers with a closed card need a manager." },
  { id: "return_first", kind: "habit", label: "No refund until the item is back or you have seen proof", how: "Ask for the item, or a photo, before any refund. Switch off automatic refunds in the chatbot.", patch: { returnFirst: true }, off: (r) => !r.returnFirst, minutes: () => 25, felt: "Honest customers wait a little longer for a refund." },
  { id: "checks_clear", kind: "habit", label: "Wait for a check to clear before giving any money back", how: "A check that shows in the account can still bounce for a week or more. Ask the bank to confirm it cleared first.", patch: { checksClear: true }, off: (r, b) => !r.checksClear && b.takesChecks, minutes: () => 4 },
  { id: "no_gift_cards", kind: "habit", label: "Never buy gift cards because of a message", how: "Tell everyone, including the owner, that nobody will ever ask for gift cards by phone, text or email.", patch: { noGiftCards: true }, off: (r) => !r.noGiftCards, minutes: () => 0 },
  { id: "code_word", kind: "habit", label: "A code word for money requests from the boss", how: "Agree on a word in person. If the boss asks for money, pay changes or customer lists without it, hang up and call them.", patch: { codeWord: true }, off: (r, b) => b.people.length > 1 && !r.codeWord, minutes: () => 6 },
  { id: "signin_key", kind: "setting", label: "Sign in to email with a passkey", how: "Turn on passkeys for every mailbox and turn off texted codes. A fake sign-in page cannot copy a passkey.", patch: { signIn: "key" }, off: (r) => r.signIn !== "key", minutes: (b) => b.people.length * 2 },
  { id: "signin_code", kind: "setting", label: "Add a texted code to email sign-in", how: "Turn on two-step sign-in with a texted code for every mailbox.", patch: { signIn: "code" }, off: (r) => r.signIn === "password", minutes: (b) => b.people.length * 5 },
  { id: "reset_callback", kind: "habit", label: "Call the person back before resetting a password", how: "Whoever resets passwords calls the person on the number they already have first.", patch: { resetCallback: true }, off: (r, b) => b.people.length > 1 && !r.resetCallback, minutes: () => 6 },
  { id: "mail_filter", kind: "setting", label: "Mark outside mail and hold look-alike addresses", how: "Turn on the outside-sender label and the impersonation filter in your email settings.", patch: { mailFilter: true }, off: (r) => !r.mailFilter, minutes: () => 12, felt: "A few real emails get held and need releasing." },
  { id: "lists_stay", kind: "habit", label: "Customer lists never leave by message", how: "Nobody sends the customer list by email, text or phone, whoever asks.", patch: { listsStay: true }, off: (r) => !r.listsStay, minutes: () => 2 },
  { id: "bot_quiet", kind: "setting", label: "Stop the chatbot naming staff and suppliers", how: "Tell the chatbot, in its instructions, never to name staff or suppliers, and take both out of what it can read.", patch: { botNoNames: true }, off: (r, b) => !r.botNoNames && b.chatbot.on, minutes: () => 3 },
  { id: "bot_checks", kind: "setting", label: "Make the chatbot check who is asking about an order", how: "The chatbot should need the order number and the email on the order before it says anything about it.", patch: { botChecksOrders: true }, off: (r, b) => !r.botChecksOrders && b.chatbot.on && b.chatbot.looksUpOrders, minutes: () => 0, felt: "Customers type two things, not one." },
];
export const control = (id: string) => CONTROLS.find((c) => c.id === id)!;
export const withControls = (b: Business, ids: readonly string[]): Business => ({ ...b, rules: ids.reduce<Rules>((r, id) => ({ ...r, ...control(id).patch }), b.rules) });

/** What to ask the owner when a result rests on a guess, and what the double looks like if the guess is wrong. */
export interface Unknown { key: FactKey; ask: string; flip: (b: Business) => Business | null; /** What the double assumes, in words. */ assumes: (b: Business) => string }
const rule = <K extends keyof Rules>(key: K, ask: string, safer: Rules[K], looser: Rules[K], says: (v: Rules[K]) => string): Unknown => ({
  key, ask,
  flip: (b) => ({ ...b, rules: { ...b.rules, [key]: b.rules[key] === looser ? safer : looser } }),
  assumes: (b) => says(b.rules[key]),
});
const yesNo = (yes: string, no: string) => (v: boolean) => (v ? yes : no);

export const UNKNOWNS: Unknown[] = [
  rule("callback", "If a supplier emails you new bank details, does anyone call them before changing it?", "file", "none", (v) => (v === "none" ? "nobody calls a supplier back before changing its bank details" : "someone calls the supplier before changing its bank details")),
  rule("secondPerson", "Does the bank make a second person approve large payments?", 3000, 0, (v) => (v ? `a second person approves payments over $${v.toLocaleString("en-US")}` : "one person can send any payment alone")),
  rule("payeeHold", "Does your bank hold the first payment to a new account?", 48, 0, (v) => (v ? "the bank holds first payments to new accounts" : "payments to new accounts go straight out")),
  rule("payrollInPerson", "Can staff change where their pay goes by email or phone?", true, false, yesNo("pay details only change face to face", "pay details can be changed by email or phone")),
  rule("refundToSameCard", "Can a refund go to a different card from the one that paid?", true, false, yesNo("refunds only go back to the card that paid", "a refund can go to a different card")),
  rule("returnFirst", "Do you refund before the item comes back?", true, false, yesNo("the item comes back before a refund", "a refund can go out before the item comes back")),
  rule("checksClear", "Do you wait for a check to fully clear before giving money back?", true, false, yesNo("checks clear before money goes back", "money can go back before a check clears")),
  rule("noGiftCards", "Has everyone been told never to buy gift cards because of a message?", true, false, yesNo("staff know never to buy gift cards on a message", "nobody has been warned about gift card requests")),
  rule("codeWord", "Do you have a code word for money requests?", true, false, yesNo("the boss uses a code word", "there is no code word for money requests")),
  rule("signIn", "What do you need to sign in to email besides a password?", "key", "password", (v) => (v === "password" ? "a password alone opens the email" : v === "code" ? "email needs a texted code" : "email needs a passkey")),
  rule("resetCallback", "Before someone's password is reset, does anyone call them to check?", true, false, yesNo("password resets are checked by phone", "a password can be reset without checking who asked")),
  rule("mailFilter", "Does your email mark messages that come from outside?", true, false, yesNo("outside mail is marked", "outside mail looks the same as inside mail")),
  rule("listsStay", "Would anyone email the customer list to someone who asked?", true, false, yesNo("the customer list never leaves by message", "the customer list could be sent by message")),
  rule("botNoNames", "Has your chatbot been told not to name staff or suppliers?", true, false, yesNo("the chatbot keeps names to itself", "the chatbot will name staff and suppliers")),
  rule("botChecksOrders", "Does your chatbot check who is asking before it talks about an order?", true, false, yesNo("the chatbot checks who is asking", "the chatbot will discuss any order")),
  { key: "takesChecks", ask: "Do you accept checks?", flip: (b) => ({ ...b, takesChecks: !b.takesChecks }), assumes: (b) => (b.takesChecks ? "you accept checks" : "you do not accept checks") },
  { key: "chatbot.refundsUpTo", ask: "Can your chatbot give refunds by itself?", flip: (b) => (b.chatbot.on ? { ...b, chatbot: { ...b.chatbot, refundsUpTo: b.chatbot.refundsUpTo ? 0 : 50 } } : null), assumes: (b) => (b.chatbot.refundsUpTo ? `the chatbot can refund up to $${b.chatbot.refundsUpTo}` : "the chatbot cannot give refunds") },
  { key: "chatbot.looksUpOrders", ask: "Can your chatbot look up an order?", flip: (b) => (b.chatbot.on ? { ...b, chatbot: { ...b.chatbot, looksUpOrders: !b.chatbot.looksUpOrders } } : null), assumes: (b) => (b.chatbot.looksUpOrders ? "the chatbot can look up orders" : "the chatbot cannot look up orders") },
];
