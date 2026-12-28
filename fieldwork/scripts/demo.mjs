// One command from a fresh clone: install, set up, seed, build and start.
import { execSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

execSync("node scripts/setup.mjs", { stdio: "inherit", cwd: root });
execSync("npx next build", { stdio: "inherit", cwd: root });

const env = fs.readFileSync(".env", "utf8");
const hasKey = /^ANTHROPIC_API_KEY=\S+/m.test(env) || Boolean(process.env.ANTHROPIC_API_KEY);
const hasData = fs.existsSync("fieldwork-data.json");

console.log("\nFieldwork is starting at http://localhost:3000");
console.log("Sign in with demo@fieldwork.test / fieldwork-demo");
console.log("Demo site: http://localhost:3000/demo/juniper");
if (!hasKey) console.log("No ANTHROPIC_API_KEY found: running in practice mode (built-in stand-in instead of the model).");
if (!hasData) console.log("fieldwork-data.json is missing: laws and controls will not be shown until it is added.");
console.log("");

const server = spawn("npx", ["next", "start"], { stdio: "inherit", cwd: root });
server.on("exit", (code) => process.exit(code ?? 0));
