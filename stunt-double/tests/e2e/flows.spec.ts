import { expect, test, type Page } from "@playwright/test";

let n = 0;
const email = (w: number) => `owner-${w}-${Date.now()}-${n++}@example.test`;
const noSideways = async (p: Page, where: string) => expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
const errorsOf = (p: Page) => { const said: string[] = []; p.on("pageerror", (e) => said.push(e.message)); return said; };

async function signUp(p: Page, w: number, next = "") {
  await p.goto(`/sign-up${next}`);
  await p.getByLabel("Email").fill(email(w)); await p.getByLabel("Password").fill("a long password");
  await p.getByRole("button", { name: "Make my account" }).click();
}
/** Builds the shortest double there is: a kind, a name, and guesses for the rest. */
async function build(p: Page, name: string) {
  await p.getByLabel("Plumber, electrician or builder").check(); await p.getByLabel("What is it called?").fill(name);
  await p.getByRole("button", { name: /Guess the rest/ }).click();
}
const morning = (p: Page) => p.getByRole("button", { name: /7 am/ });

test("build a double, rob it, keep it, change something, and send the crew back in", async ({ page }, info) => {
  const errors = errorsOf(page);
  await page.goto("/"); await page.getByRole("link", { name: /double/i }).first().waitFor();
  await page.goto("/make"); await build(page, "Hartwell Electric");
  await morning(page).click({ timeout: 45_000 });
  await page.getByRole("button", { name: "Keep it and run it every night" }).click();
  await expect(page.getByRole("heading", { name: "Keep your double" })).toBeVisible();
  await page.getByLabel("Email").fill(email(info.workerIndex)); await page.getByLabel("Password").fill("a long password");
  await page.getByRole("button", { name: "Make my account" }).click();

  // The draft is saved without asking again, and the worker runs its first night.
  await page.waitForURL(/\/doubles\/[a-z0-9]+$/); const url = page.url();
  await morning(page).click({ timeout: 45_000 });
  await expect(page.locator(".nights tbody tr")).toHaveCount(1);
  await page.locator(".todo").getByRole("button", { name: "We did this" }).first().click();
  await expect(page.locator(".todo").getByRole("button", { name: "Done" })).toHaveCount(1);
  await expect(page.locator(".made li")).toHaveCount(1);

  await page.getByRole("button", { name: "Send the crew back in" }).click();
  await expect(page.locator(".nights tbody tr")).toHaveCount(2, { timeout: 45_000 });
  await expect(page.locator(".nights tbody tr").first()).toContainText("After:");

  // What was saved is still there, and can be taken back.
  await page.goto(url); await expect(page.locator(".made li")).toHaveCount(1);
  await page.locator(".made").getByRole("button", { name: "Undo" }).click(); await expect(page.locator(".made li")).toHaveCount(0);
  await page.locator(".nights tbody a").last().click(); await page.waitForURL(/\/nights\//);
  await expect(page.getByRole("button", { name: /Send the crew|Run another/ })).toHaveCount(0);
  await page.goto(`${url}/sheet`); await expect(page.getByText("I will call you back")).toBeVisible();
  expect(errors).toEqual([]);
});

test("one owner cannot open, run or read another owner's double", async ({ browser }, info) => {
  const a = await browser.newPage(), b = await browser.newPage();
  await signUp(a, info.workerIndex); await a.waitForURL(/\/doubles/); await a.goto("/make"); await build(a, "Private Plumbing");
  await morning(a).click({ timeout: 45_000 }); await a.getByRole("button", { name: "Keep this double" }).click(); await a.waitForURL(/\/doubles\/[a-z0-9]+$/);
  await expect(a.locator(".nights tbody tr")).toHaveCount(1, { timeout: 60_000 });
  const url = a.url(), night = (await a.locator(".nights tbody a").first().getAttribute("href"))!, nightId = night.split("/").pop()!;
  expect((await a.request.get(`/api/nights/${nightId}`)).status()).toBe(200);

  await signUp(b, info.workerIndex); await b.waitForURL(/\/doubles/);
  for (const path of [url, `${url}/edit`, `${url}/sheet`, night]) {
    const r = await b.goto(path); expect(r!.status(), path).toBe(404); await expect(b.getByText("Private Plumbing")).toHaveCount(0);
  }
  expect((await b.request.get(`/api/nights/${nightId}`)).status()).toBe(404);
  await b.goto("/doubles"); await expect(b.getByRole("heading", { name: "You have no double yet" })).toBeVisible();

  const out = await browser.newContext(), c = await out.newPage();
  await c.goto(url); await expect(c).toHaveURL(/\/sign-in/);
  expect((await c.request.get(`/api/nights/${nightId}`)).status()).toBe(401);
  await out.close(); await a.close(); await b.close();
});

test("everything works on a phone, with motion turned down and no 3D", async ({ browser }, info) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", hasTouch: true, isMobile: true });
  await ctx.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) { return kind.startsWith("webgl") ? null : (get as (...x: unknown[]) => unknown).call(this, kind, ...rest); } as never; });
  const p = await ctx.newPage(), errors = errorsOf(p);
  await p.goto("/"); await noSideways(p, "front");
  await signUp(p, info.workerIndex); await p.waitForURL(/\/doubles/); await noSideways(p, "no doubles");
  await p.goto("/make"); await noSideways(p, "build"); await build(p, "Pocket Plumbing");
  await expect(p.getByText(/Robbery 1 of/)).toBeVisible({ timeout: 45_000 }); await noSideways(p, "robbery");
  await p.getByRole("button", { name: "What happened next" }).click();
  await morning(p).click(); await noSideways(p, "morning");
  await p.getByRole("button", { name: "Keep this double" }).click(); await p.waitForURL(/\/doubles\/[a-z0-9]+$/);
  await expect(p.locator(".nights tbody tr")).toHaveCount(1, { timeout: 60_000 }); await noSideways(p, "double");
  const url = p.url();
  for (const path of ["/edit", "/sheet"]) { await p.goto(url + path); await noSideways(p, path); }
  await p.goto("/doubles?list=1"); await noSideways(p, "list");
  expect(errors).toEqual([]); await ctx.close();
});

test("signing in: wrong passwords are refused, then slowed down, and deleting the account removes it", async ({ page }, info) => {
  const mine = email(info.workerIndex);
  await page.goto("/sign-up"); await page.getByLabel("Email").fill(mine); await page.getByLabel("Password").fill("a long password"); await page.getByRole("button", { name: "Make my account" }).click(); await page.waitForURL(/\/doubles/);
  await page.getByRole("button", { name: "Sign out" }).click(); await page.waitForURL((u) => u.pathname === "/");
  await page.goto("/doubles"); await expect(page).toHaveURL(/\/sign-in/);
  const enter = async (pw: string) => { await page.getByLabel("Email").fill(mine); await page.getByLabel("Password").fill(pw); await page.getByRole("button", { name: "Sign in", exact: true }).click(); };
  await enter("wrong password"); await expect(page.getByText("do not match an account")).toBeVisible();
  await enter("a long password"); await page.waitForURL(/\/doubles/);
  await page.getByText("Delete my account").click(); await page.getByLabel("I am sure").check(); await page.getByRole("button", { name: "Delete everything" }).click(); await page.waitForURL((u) => u.pathname === "/");
  await page.goto("/sign-in");
  for (let i = 0; i < 6; i++) { await enter("a long password"); await expect(page.getByRole("button", { name: "Sign in", exact: true })).toBeEnabled(); await expect(page.getByText("do not match an account")).toBeVisible(); }
  await enter("a long password"); await expect(page.getByText("Wait 15 minutes")).toBeVisible();
});
