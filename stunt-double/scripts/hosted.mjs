// Builds dist/hosted/index.html: the website and the tool as one page that needs no server, with its films next to it in dist/hosted/films.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const out = "dist/hosted", common = { bundle: true, minify: true, write: false, target: "es2022", logLevel: "warning" }, define = { "process.env.NODE_ENV": '"production"' };
const text = (r) => r.outputFiles[0].text;
const swap = { name: "worker-inside", setup(b) { b.onResolve({ filter: /\/make-worker$/ }, () => ({ path: path.join(root, "src/hosted/make-worker.ts") })); } };
const [night, css] = await Promise.all([
  build({ ...common, define, entryPoints: ["src/ui/night.worker.ts"], format: "iife" }).then(text),
  build({ ...common, stdin: { contents: '@import "@fontsource-variable/instrument-sans";@import "@fontsource-variable/martian-mono";@import "./src/app/globals.css";@import "./src/ui/front.css";', loader: "css", resolveDir: root }, outfile: "app.css", loader: { ".woff2": "dataurl" } }).then(text),
]);
const js = await build({ ...common, define: { ...define, NIGHT_CODE: JSON.stringify(night) }, entryPoints: ["src/hosted/main.tsx"], format: "iife", jsx: "automatic", plugins: [swap] }).then(text);
// Text inside the code must not be able to end the tag it sits in.
const safe = (s, tag) => s.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1").replace(/<!--/g, "<\\!--");
const all = fs.readdirSync("public/films"), stills = Object.fromEntries(all.filter((f) => f.endsWith(".jpg")).map((f) => [f.slice(0, -4), `data:image/jpeg;base64,${fs.readFileSync(`public/films/${f}`).toString("base64")}`]));
fs.mkdirSync(`${out}/films`, { recursive: true });
for (const f of all) if (f.endsWith(".mp4")) fs.copyFileSync(`public/films/${f}`, `${out}/films/${f}`);
fs.writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="en-US"><head><meta charset="utf-8"><title>Stunt Double</title>
<meta name="claude:search" content="Stunt Double builds a simulated copy of a small business and lets a simulated crew try to rob it overnight. You answer questions about a business, read each robbery word for word, and see which changes stop it. A website with eight films, then a plain form and report. A security practice simulator.">
<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css.replace(/<\/style/gi, "<\\/style")}</style></head>
<body><div id="app"></div><noscript>This page needs JavaScript to run the night.</noscript><script>window.STILLS=${JSON.stringify(stills)}</script><script>${safe(js, "script")}</script></body></html>
`);
console.log(`index.html ${Math.round(fs.statSync(`${out}/index.html`).size / 1024)} KB`);
