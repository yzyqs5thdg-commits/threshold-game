// Builds the website and the night worker, side by side.
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const worker = build({ entryPoints: { worker: "src/worker/main.ts", lock: "src/worker/lock.ts" }, outdir: "dist", outExtension: { ".js": ".mjs" }, bundle: true, platform: "node", format: "esm", target: "node22", packages: "external", logLevel: "warning" });
const site = new Promise((ok, no) => spawn("npx", ["next", "build"], { stdio: "inherit", cwd: root }).on("exit", (code) => (code === 0 ? ok() : no(new Error("The website did not build.")))));
await Promise.all([worker, site]);
