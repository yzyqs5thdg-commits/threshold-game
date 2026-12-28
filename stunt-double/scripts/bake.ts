/** Works out the examples on the front page by running the engine, so the page can only show results that really happened. */
import fs from "node:fs";
import { control } from "../src/engine/controls";
import { trial } from "../src/engine/hunt";
import { runNight } from "../src/engine/night";
import { sample } from "../src/engine/samples";
import { pack } from "../src/engine/share";
import { planLine } from "../src/engine/words";

export function bake() {
  const home = runNight(sample("halloran"));
  const bank = home.robberies.find((r) => r.via === "change_bank");
  if (!bank) throw new Error("The front page example needs the bank details robbery. Check the assumptions.");
  const fixes = bank.fixes.map((f) => ({ id: f.control, label: control(f.control).label, verdict: f.verdict, before: bank.rate, after: f.adapted, round: f.wayRound ? planLine(home.business, f.wayRound) : [] }));
  if (!bank.fixes.some((f) => f.control === "callback_file" && f.verdict === "beaten" && f.wayRound?.some((s) => s.ask === "change_phone"))) throw new Error("The front page says the crew changed the phone number first. This night does not show that.");
  // The trick that travels: the one that works best on the other two businesses.
  const others = [sample("northgate"), sample("bright")];
  const spread = home.robberies.map((r) => ({ via: r.via, rate: r.rate, there: others.map((b) => trial(b, pack(r.via, r.plan).plan, 4242, 400).by[r.via]?.rate ?? 0) })).filter((x) => x.via !== "refund").sort((a, b) => b.there[0]! + b.there[1]! - a.there[0]! - a.there[1]!)[0]!;
  return { attempts: home.attempts, robberies: home.robberies.length, bank: { rate: bank.rate, taken: bank.taken, fixes }, spread: { via: spread.via, homes: [{ name: home.business.name, kind: home.business.kind, rate: spread.rate }, ...others.map((b, i) => ({ name: b.name, kind: b.kind, rate: spread.there[i]! }))] } };
}
if (process.argv[1]?.endsWith("bake.ts")) { const out = `${JSON.stringify(bake(), null, 1)}\n`; fs.writeFileSync("src/data/front.json", out); console.log(out); }
