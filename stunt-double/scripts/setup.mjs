// Installs packages, creates .env and the database if they are missing. Safe to run again.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const run = (cmd) => execSync(cmd, { stdio: "inherit", cwd: root });

if (!fs.existsSync("node_modules")) {
  console.log("Installing packages...");
  run(fs.existsSync("package-lock.json") ? "npm ci" : "npm install");
}
if (!fs.existsSync(".env")) {
  const example = fs.readFileSync(".env.example", "utf8");
  fs.writeFileSync(".env", example.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${randomBytes(32).toString("hex")}`), { mode: 0o600 });
  console.log("Created .env with a new session secret.");
}
fs.mkdirSync("data", { recursive: true });
run("npx prisma generate");
run("npx prisma db push --skip-generate");
