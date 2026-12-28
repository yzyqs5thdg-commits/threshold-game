/** Runs once before the website and the worker start. Stops them from starting if the key is wrong. */
import { prisma } from "../lib/db";
import { lockOld } from "../lib/lock-old";

try { const n = await lockOld(prisma); if (n) console.log(`Locked ${n} saved ${n === 1 ? "row" : "rows"} from before.`); }
catch (e) { console.error(`Not starting: ${e instanceof Error ? e.message : String(e)}`); process.exitCode = 1; }
await prisma.$disconnect();
