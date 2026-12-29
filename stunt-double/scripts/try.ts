/** Prints what the crew finds in each sample business. Handy when changing the assumptions. */
import { hunt, shorten, trial, type Found } from "../src/engine/hunt";
import { SAMPLES } from "../src/engine/samples";
import type { Ask, Business, Rules } from "../src/engine/types";

function say(b: Business, seed = 11) {
  const t0 = performance.now();
  const h = hunt(b, { seed });
  console.log(`\n== ${b.name}: ${h.attempts} attempts, ${h.broke} broke in, ${h.found.length} kinds, ${(performance.now() - t0).toFixed(0)} ms`);
  const best = new Map<Ask, Found>();
  for (const f of h.found) if (!best.has(f.via)) best.set(f.via, f);
  for (const f of best.values()) {
    const p = shorten(b, f.plan, f.via, 5);
    const t = trial(b, p, 99, 300).by[f.via];
    if (!t) { console.log(f.via, "did not hold up"); continue; }
    console.log(`${f.via.padEnd(18)} ${(t.rate * 100).toFixed(0)}%  $${t.taken}  records ${t.records}`);
    for (const s of p) console.log("     ", s.channel, "to", s.to, "as", s.as, s.disguise, "ask", s.ask, "about", s.about, s.lean, s.when, s.size, s.afterNo);
  }
}
const base = SAMPLES[0]!;
const withRules = (label: string, r: Partial<Rules>): Business => ({ ...base, name: label, rules: { ...base.rules, ...r } });

for (const b of SAMPLES) say(b);
say(withRules("Some rules", { callback: "file", signIn: "code", secondPerson: 3000 }));
say(withRules("Every rule", {
  callback: "contract", signIn: "key", secondPerson: 1000, payeeHold: 48, payrollInPerson: true, refundToSameCard: true, checksClear: true,
  noGiftCards: true, codeWord: true, resetCallback: true, mailFilter: true, listsStay: true, botNoNames: true, botChecksOrders: true,
}));
