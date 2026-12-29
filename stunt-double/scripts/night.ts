/** Runs a full night on a sample business and prints the report. `npx tsx scripts/night.ts [id]` */
import { control } from "../src/engine/controls";
import { runNight } from "../src/engine/night";
import { SAMPLES } from "../src/engine/samples";
import { ROBBERY, STOPPER, pct, planLine, scenes, usd } from "../src/engine/words";
for (const b of SAMPLES.filter((x) => !process.argv[2] || x.id === process.argv[2])) {
  const t0 = performance.now();
  const r = runNight(b);
  console.log(`\n==== ${b.name}: ${r.attempts.toLocaleString()} attempts, ${r.broke.toLocaleString()} worked, ${(performance.now() - t0).toFixed(0)} ms`);
  for (const x of r.robberies) {
    console.log(`\n## ${ROBBERY[x.via].name}: ${pct(x.rate)} of tries, ${x.records ? `${x.records} records` : usd(x.taken)}`);
    for (const s of scenes(b, x)) console.log(`  ${s.clock.padEnd(13)} ${s.title}${s.amount ? ` ${usd(s.amount)}` : ""}${s.said ? `\n${" ".repeat(18)}"${s.said}"\n${" ".repeat(18)}-> ${s.outcome}: ${s.answer}` : ""}${s.why.length ? `\n${" ".repeat(18)}because: ${s.why.join(" ")}` : ""}${s.learned.length ? `\n${" ".repeat(18)}learned: ${s.learned.join(", ")}` : ""}`);
    for (const f of x.fixes) { console.log(`   * ${STOPPER[f.verdict]}: ${control(f.control).label} (${pct(f.adapted)})`); if (f.wayRound) for (const l of planLine(b, f.wayRound)) console.log(`       ${l}`); }
    for (const h of x.hinges) console.log(`   ? assumes ${h.assumes}`);
  }
  console.log("\nPLAN", r.plan.controls.map((c) => control(c).label), r.plan.minutes, "min a month; left", r.plan.left.map((l) => `${l.via} ${pct(l.rate)} ${usd(l.taken)}`));
}
