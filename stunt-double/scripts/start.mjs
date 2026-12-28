// One command from a fresh clone: node scripts/start.mjs (or npm start). Sets up, builds and runs everything.
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
execSync("node scripts/setup.mjs", { stdio: "inherit" });
execSync("node scripts/build.mjs", { stdio: "inherit" });
console.log(`\nStunt Double is starting at http://localhost:${process.env.PORT ?? 3000}\n`);
await import("./serve.mjs");
