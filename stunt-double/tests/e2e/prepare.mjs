// A clean database for the browser tests. Only ever touches data/e2e.db.
import { execSync } from "node:child_process";
import fs from "node:fs";
fs.mkdirSync("data", { recursive: true });
for (const f of ["data/e2e.db", "data/e2e.db-journal"]) fs.rmSync(f, { force: true });
execSync("npx prisma generate && npx prisma db push --skip-generate", { stdio: "ignore" });
