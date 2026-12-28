// Runs the built website and the night worker together. If the worker stops, it is started again.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const port = process.argv[2] ?? process.env.PORT ?? "3000";
const env = fs.existsSync(".env") ? ["--env-file=.env"] : []; // values already set in the shell win over the file
// Locks anything saved before locking existed, and refuses to start with the wrong key.
if (spawnSync(process.execPath, [...env, "dist/lock.mjs"], { stdio: "inherit", cwd: root }).status !== 0) process.exit(1);
let closing = false, worker;

const work = () => {
  worker = spawn(process.execPath, [...env, "dist/worker.mjs"], { stdio: "inherit", cwd: root });
  worker.on("exit", () => { if (!closing) setTimeout(work, 2000); });
};
work();
const site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", port], { stdio: "inherit", cwd: root });
const close = (code = 0) => { if (closing) return; closing = true; worker.kill("SIGTERM"); site.kill("SIGTERM"); setTimeout(() => process.exit(code), 500); };
site.on("exit", (code) => close(code ?? 0));
for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => close());
