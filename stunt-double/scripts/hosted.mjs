// Builds dist/hosted: the front page and the builder as static files that need no server.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const out = "dist/hosted", common = { bundle: true, minify: true, target: "es2022", logLevel: "warning", define: { "process.env.NODE_ENV": '"production"' } };
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en-US"><head><meta charset="utf-8"><title>Stunt Double</title>
<meta name="claude:search" content="Stunt Double builds a simulated copy of a small business and lets a simulated crew try to rob it overnight. You watch each robbery on a 3D model, see which changes would have stopped it, and can build a double of your own business and rob it in the browser. A security practice simulator.">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="app.css"></head>
<body><div id="app"></div><noscript>This page needs JavaScript to run the night.</noscript><script type="module" src="app.js"></script></body></html>
`);
const swap = { name: "worker-file", setup(b) { b.onResolve({ filter: /\/make-worker$/ }, () => ({ path: path.join(root, "src/hosted/make-worker.ts") })); } };
await Promise.all([
  build({ ...common, entryPoints: { app: "src/hosted/main.tsx" }, outdir: out, format: "esm", splitting: true, chunkNames: "part-[hash]", jsx: "automatic", plugins: [swap] }),
  build({ ...common, entryPoints: { night: "src/ui/night.worker.ts" }, outdir: out, format: "iife" }),
  build({ ...common, stdin: { contents: '@import "@fontsource-variable/bricolage-grotesque";@import "@fontsource-variable/instrument-sans";@import "./src/app/globals.css";', loader: "css", resolveDir: root }, outfile: `${out}/app.css`, loader: { ".woff2": "dataurl" } }),
]);
console.log(fs.readdirSync(out).map((f) => `${f} ${Math.round(fs.statSync(`${out}/${f}`).size / 1024)} KB`).join("\n"));
