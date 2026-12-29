import { execSync } from "node:child_process";
import fs from "node:fs";

/** Creates a fresh SQLite database for the unit tests. */
export default function setup() {
  fs.mkdirSync("data", { recursive: true });
  for (const f of ["data/vitest.db", "data/vitest.db-journal"]) fs.rmSync(f, { force: true });
  execSync("npx prisma db push --skip-generate", {
    stdio: "pipe",
    env: { ...process.env, DATABASE_URL: "file:../data/vitest.db" },
  });
}
