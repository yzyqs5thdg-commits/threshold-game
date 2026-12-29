// Rebuilds docs/sample-letter.pdf.
//
// It starts the app on a spare port with its own throwaway database, runs the Juniper
// Bakehouse demo audit in a browser the way a person would, and prints the letter page.
// The model is the offline stand-in, so the letter is marked "Practice run".
// If fieldwork-data.json is in this folder it is used. If not, the letter says that laws
// were not checked. No legal content is made up either way.
import { execSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const PORT = 3200;
const ORIGIN = `http://localhost:${PORT}`;
const env = {
  ...process.env,
  DATABASE_URL: "file:../data/sample-letter.db",
  FIELDWORK_DATA_DIR: "data/sample-letter-files",
  FIELDWORK_MODEL: "offline",
  APP_ORIGIN: ORIGIN,
  SESSION_SECRET: randomBytes(32).toString("hex"),
};
delete env.FIELDWORK_DATA_FILE;

fs.mkdirSync("data", { recursive: true });
fs.mkdirSync("docs", { recursive: true });
for (const f of ["data/sample-letter.db", "data/sample-letter.db-journal"]) fs.rmSync(f, { force: true });
fs.rmSync("data/sample-letter-files", { recursive: true, force: true });

const run = (cmd) => execSync(cmd, { stdio: "inherit", env });
run("npx prisma generate");
run("npx prisma db push --skip-generate");
run("npx tsx prisma/seed.ts");
run("npx next build");

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { env, stdio: "ignore", detached: true });
const stop = () => {
  try {
    process.kill(-server.pid);
  } catch {
    // already gone
  }
};

async function waitForServer() {
  for (let i = 0; i < 120; i++) {
    try {
      const res = await fetch(`${ORIGIN}/sign-in`);
      if (res.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("The app did not start.");
}

let browser;
try {
  await waitForServer();
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });

  await page.request.post(`${ORIGIN}/api/demo/juniper/mode`, { data: { mode: "flawed" } });
  await page.goto(`${ORIGIN}/sign-in`);
  await page.getByLabel("Email").fill("demo@fieldwork.test");
  await page.getByLabel("Password").fill("fieldwork-demo");
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/clients");

  await page.goto(`${ORIGIN}/clients/demo-client-juniper`);
  await page.getByRole("button", { name: "Start an audit" }).click();
  await page.waitForURL("**/permission");
  await page.locator('input[name="granted"][value="yes"]').check();
  await page.locator('input[name="name"]').fill("Rosa Juniper");
  await page.locator('input[name="role"]').fill("Owner");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.waitForURL("**/rules");

  await page.getByRole("button", { name: /read the site/i }).click();
  await page.getByTestId("rule-list").waitFor({ timeout: 120_000 });
  await page.getByRole("button", { name: /confirm all/i }).click();
  await page.getByRole("link", { name: /continue to step 3/i }).click();
  await page.waitForURL("**/scope");

  await page.getByRole("button", { name: "Test this one" }).click();
  await page.getByText("Will be tested").waitFor();
  const noLaws = page.getByRole("button", { name: "Continue without laws" });
  if (await noLaws.count()) await noLaws.click();
  else await page.getByRole("button", { name: /confirm scope/i }).click();
  await page.waitForURL("**/test**");

  await page.getByRole("button", { name: "Write the questions" }).click();
  await page.getByTestId("plan-summary").waitFor({ timeout: 120_000 });
  await page.getByRole("button", { name: "Start the run" }).click();
  // The page keeps asking the server for the next few questions until none are left.
  await page.getByTestId("run-results").waitFor({ timeout: 300_000 });
  await page.getByTestId("run-progress").waitFor({ state: "detached", timeout: 300_000 });

  const auditId = page.url().split("/audits/")[1].split("/")[0];
  await page.goto(`${ORIGIN}/audits/${auditId}/letter`);
  await page.getByRole("button", { name: "Issue the letter" }).click();
  await page.getByTestId("letter").waitFor();

  await page.emulateMedia({ media: "print" });
  await page.pdf({ path: "docs/sample-letter.pdf", format: "Letter", preferCSSPageSize: true, printBackground: true });
  console.log(`\nWrote docs/sample-letter.pdf (verdict: ${await page.getByTestId("letter-verdict").innerText()})`);
} finally {
  if (browser) await browser.close();
  stop();
}
