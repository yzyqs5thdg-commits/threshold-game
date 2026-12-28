// Draws the seal pictures in public/seals with the same code as the drop on the front page.
// Run it again only if src/components/front/drop.ts changes: npm run seals
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "esbuild";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(root, "public/seals");
fs.mkdirSync(out, { recursive: true });

const { outputFiles } = await build({ entryPoints: [path.join(root, "src/components/front/drop.ts")], bundle: true, write: false, format: "iife", globalName: "Drop" });
const fonts = path.join(root, "node_modules/@fontsource-variable/newsreader/files");
const font = fs.readFileSync(path.join(fonts, "newsreader-latin-opsz-italic.woff2")).toString("base64");

const SEALS = {
  glass: { morph: 0, wax: "#c03b2d", paper: "#f4f7f6" },
  ink: { morph: 0, wax: "#c03b2d", paper: "#f4f7f6", ink: 0.72 },
  red: { morph: 1, wax: "#c03b2d", paper: "#ffffff" },
  gold: { morph: 1, wax: "#b08327", paper: "#ffffff" },
  pine: { morph: 1, wax: "#0f5d4d", paper: "#ffffff" },
};

const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
await page.setContent(`<style>@font-face{font-family:"Newsreader Variable";font-style:italic;src:url(data:font/woff2;base64,${font})}</style><p style="font:italic 500 40px 'Newsreader Variable'">F</p>`);
await page.evaluate(() => document.fonts.load("italic 500 40px 'Newsreader Variable'"));
await page.addScriptTag({ content: outputFiles[0].text });
for (const [name, look] of Object.entries(SEALS)) {
  const url = await page.evaluate((look) => {
    const c = document.createElement("canvas");
    c.width = c.height = 440;
    const drop = window.Drop.createDrop(c);
    drop.mark();
    drop.draw({ r: 164, t: 2.4, stir: 0, dx: 1, dy: 0, morph: look.morph, flash: 0, ink: look.ink ?? 0, paper: window.Drop.rgb(look.paper), wax: window.Drop.rgb(look.wax), sx: 0, sy: 0 }, 1, null);
    return c.toDataURL("image/png");
  }, look);
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(url.split(",")[1], "base64"));
  console.log(`Wrote public/seals/${name}.png`);
}
await browser.close();
