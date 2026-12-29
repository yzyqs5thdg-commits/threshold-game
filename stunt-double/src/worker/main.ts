/** The night worker. Runs beside the website so a night never slows a page down. */
import { prisma } from "../lib/db";
import { queueDue, runNext } from "../lib/nights";

let stop = false;
for (const s of ["SIGINT", "SIGTERM"] as const) process.on(s, () => { stop = true; });
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
let checked = 0;
while (!stop) {
  try {
    if (Date.now() - checked > 60_000) { checked = Date.now(); await queueDue(prisma); }
    if (!(await runNext(prisma))) await wait(500);
  } catch (e) { console.error(`Worker: ${e instanceof Error ? e.message : String(e)}`); await wait(3000); }
}
await prisma.$disconnect();
