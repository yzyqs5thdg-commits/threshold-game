import { execSync } from "node:child_process";
import fs from "node:fs";
import { E2E_ENV } from "../../playwright.config";

/**
 * Fresh database for every run: the demo partner from the normal seed, plus a
 * second partner ("Rival IT") whose data the demo user must never be able to read.
 */
export default function setup() {
  fs.mkdirSync("data", { recursive: true });
  for (const f of ["data/e2e.db", "data/e2e.db-journal"]) fs.rmSync(f, { force: true });
  fs.rmSync("data/e2e-files", { recursive: true, force: true });
  const env = { ...process.env, ...E2E_ENV };
  execSync("npx prisma db push --skip-generate", { stdio: "pipe", env });
  execSync("npx tsx prisma/seed.ts", { stdio: "pipe", env });
  execSync("npx tsx tests/e2e/seed-rival.ts", { stdio: "pipe", env });
}
