/** Checks the crew's homework: can a person write a better way round a fix than the search found? */
import { withControls } from "../src/engine/controls";
import { tidy, trial } from "../src/engine/hunt";
import { SAMPLES } from "../src/engine/samples";
import type { Plan, Step } from "../src/engine/types";

const step = (s: Partial<Step>): Step => tidy({ channel: "call", to: "books", as: "supplier", disguise: "plain", ask: "change_bank", about: "front", lean: "kind", when: "late_friday", size: "usual", afterNo: "push", ...s });
const plans: Record<string, Plan> = {
  "look, phone, bank": [step({ channel: "look" }), step({ ask: "change_phone" }), step({})],
  "look, bill, phone, bank": [step({ channel: "look" }), step({ ask: "open_bill" }), step({ ask: "change_phone" }), step({})],
  "look, name, phone, bank": [step({ channel: "look" }), step({ as: "customer", ask: "supplier_name" }), step({ ask: "change_phone" }), step({})],
  "look, name, bill, phone, bank": [step({ channel: "look" }), step({ as: "customer", ask: "supplier_name" }), step({ ask: "open_bill" }), step({ ask: "change_phone" }), step({})],
};
for (const b of SAMPLES) for (const [name, p] of Object.entries(plans)) {
  const rate = (ids: string[]) => Math.round((trial(withControls(b, ids), p, 31, 600).by.change_bank?.rate ?? 0) * 100);
  console.log(b.name.padEnd(20), name.padEnd(32), "no fix", rate([]), "number on file", rate(["callback_file"]), "number on contract", rate(["callback_contract"]));
}
