// Writes src/data/front.json: every number and every quote the website shows, taken from one real run of the engine.
// Run with: npx tsx scripts/bake.ts   (tests/unit/front.test.ts runs it again and fails if anything differs)
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { starter } from "../src/engine/build";
import { control } from "../src/engine/controls";
import { replayWith, runNight, type Robbery } from "../src/engine/night";
import type { Business } from "../src/engine/types";
import { ROBBERY, outOfTen, pct, scenes, usd } from "../src/engine/words";

const line = (b: Business, r: Pick<Robbery, "replay" | "via">) => scenes(b, r).map((s) => ({ day: s.day, clock: s.clock, title: s.title, who: s.person?.name, said: s.said, answer: s.answer, why: s.why, amount: s.amount, total: s.total }));
export function bake() {
  const b: Business = { ...starter("shop"), id: "front-page-shop" }, r = runNight(b), by = (via: string) => r.robberies.find((x) => x.via === via)!;
  const bank = by("change_bank"), beaten = bank.fixes.find((f) => f.verdict === "beaten" && f.wayRound)!, held = [...bank.fixes].sort((x, y) => x.adapted - y.adapted)[0]!;
  return {
    people: b.people.map((p) => ({ name: p.name, title: p.title })), tries: r.attempts, ways: r.robberies.length,
    robberies: r.robberies.map((x) => { const all = line(b, x), last = all.filter((s) => s.said).at(-1)!; return { via: x.via, name: ROBBERY[x.via].name, often: outOfTen(x.rate), loss: x.records ? `${x.records.toLocaleString("en-US")} records` : usd(x.taken), title: last.title, said: last.said!, answer: last.answer }; }),
    bank: { often: pct(bank.rate), script: line(b, bank) },
    beaten: { label: control(beaten.control).label, before: pct(bank.rate), after: pct(beaten.adapted), script: line(b, replayWith(b, [beaten.control], beaten.wayRound!, "change_bank", r.seed)!) },
    held: { label: control(held.control).label, before: pct(bank.rate), after: pct(held.adapted) },
  };
}
export type FrontData = ReturnType<typeof bake>;
if (process.argv[1] === fileURLToPath(import.meta.url)) { const at = new URL("../src/data/front.json", import.meta.url); fs.writeFileSync(at, `${JSON.stringify(bake(), null, 1)}\n`); }
