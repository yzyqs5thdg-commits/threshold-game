import { execSync } from "node:child_process";
import fs from "node:fs";
export const TEST_DB = "file:../data/vitest.db?connection_limit=1&socket_timeout=20";
export default function setup() {
  fs.mkdirSync("data", { recursive: true });
  for (const f of ["data/vitest.db", "data/vitest.db-journal"]) fs.rmSync(f, { force: true });
  execSync("npx prisma db push --skip-generate", { stdio: "pipe", env: { ...process.env, DATABASE_URL: TEST_DB } });
}
