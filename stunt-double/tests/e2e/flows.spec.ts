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
/** The report is on screen. */
const done = (p: Page) => expect(p.getByRole("heading", { name: "How they got in" })).toBeVisible({ timeout: 60_000 });

test("build a double, rob it, keep it, change something, and send the crew back in", async ({ page }, info) => {
  const errors = errorsOf(page);
  await page.goto("/"); await page.getByRole("link", { name: "Rob my business" }).click(); await expect(page).toHaveURL(/\/make$/); await build(page, "Hartwell Electric");
  await done(page);
  await page.getByRole("button", { name: "Keep it and run it every night" }).click();
  await expect(page.getByRole("heading", { name: "Keep your double" })).toBeVisible();
  await page.getByLabel("Email").fill(email(info.workerIndex)); await page.getByLabel("Password").fill("a long password");
  await page.getByRole("button", { name: "Make my account" }).click();

  // The draft is saved without asking again, and the worker runs its first night.
  await page.waitForURL(/\/doubles\/[a-z0-9]+$/); const url = page.url();
  await done(page);
  await expect(page.locator(".nights tbody tr")).toHaveCount(1);
  await page.locator(".todo").getByRole("button", { name: "We did this" }).first().click();
  await expect(page.locator(".todo").getByRole("button", { name: "Done" })).toHaveCount(1);
  await expect(page.locator(".made li")).toHaveCount(1);

  await page.getByRole("button", { name: "Run it again" }).click();
  await expect(page.locator(".nights tbody tr")).toHaveCount(2, { timeout: 45_000 });
  await expect(page.locator(".nights tbody tr").first()).toContainText("After:");

  // What was saved is still there, and can be taken back.
  await page.goto(url); await expect(page.locator(".made li")).toHaveCount(1);
  await page.locator(".made").getByRole("button", { name: "Undo" }).click(); await expect(page.locator(".made li")).toHaveCount(0);
  await page.locator(".nights tbody a").last().click(); await page.waitForURL(/\/nights\//);
  await expect(page.getByRole("button", { name: /Run it again|Try to rob/ })).toHaveCount(0);
  await page.goto(`${url}/sheet`); await expect(page.getByText("I will call you back")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the website says what this is, moves through every way in, and fits a phone", async ({ page }) => {
  const errors = errorsOf(page), missing: string[] = []; page.on("response", (r) => { if (r.url().includes("/films/") && r.status() >= 400) missing.push(r.url()); });
  await page.goto("/"); await expect(page.getByRole("heading", { level: 1 })).toContainText("We rob a copy of your business");
  await expect(page.getByRole("list", { name: "Ways in" }).getByRole("button")).toHaveCount(8);
  await page.getByRole("button", { name: /The bank details switch/ }).click();
  await expect(page.locator(".words article[data-on=true] h2")).toHaveText("The bank details switch");
  await page.getByRole("button", { name: "Pause" }).click(); await expect(page.getByRole("button", { name: "Play" })).toBeVisible();
  // The month ends on the fix that held.
  await page.locator(".dial").evaluate((el) => scrollTo({ top: (el as HTMLElement).offsetTop + (el as HTMLElement).offsetHeight - innerHeight, behavior: "instant" }));
  await expect(page.locator(".steps li[data-on=true]")).toContainText("This one held");
  await page.setViewportSize({ width: 390, height: 844 }); await noSideways(page, "website at 390");
  await page.getByRole("link", { name: "Make my copy" }).click(); await expect(page).toHaveURL(/\/make$/);
  expect(missing).toEqual([]); expect(errors).toEqual([]);
});

test("the example opens in one click and reads as a full exchange", async ({ page }) => {
  await page.goto("/make"); await page.getByRole("button", { name: /made-up bakery/ }).click(); await done(page);
  const first = page.locator(".robberies details").first();
  await expect(first.locator(".them").first()).toBeVisible(); await expect(first.locator(".us").first()).toBeVisible();
  await first.getByRole("button", { name: "Read how they got round it" }).first().click(); await expect(first.locator(".fixes .script")).toBeVisible();
  // An example is never saved as the owner's own business.
  await expect(page.getByRole("button", { name: /Keep/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Now try your business" }).click(); await expect(page.getByLabel("What is it called?")).toHaveValue("Your business");
});

test("one owner cannot open, run or read another owner's double", async ({ browser }, info) => {
  const a = await browser.newPage(), b = await browser.newPage();
  await signUp(a, info.workerIndex); await a.waitForURL(/\/doubles/); await a.goto("/make"); await build(a, "Private Plumbing");
  await done(a); await a.getByRole("button", { name: "Keep this double" }).click(); await a.waitForURL(/\/doubles\/[a-z0-9]+$/);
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

test("everything works on a phone, from start to finish", async ({ browser }, info) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(), errors = errorsOf(p);
  await p.goto("/"); await noSideways(p, "start");
  await signUp(p, info.workerIndex); await p.waitForURL(/\/doubles/); await noSideways(p, "no doubles");
  await p.goto("/make"); await noSideways(p, "build"); await build(p, "Pocket Plumbing");
  await done(p); await noSideways(p, "results");
  for (const s of await p.locator(".robberies summary").all()) if (!(await s.evaluate((e) => (e.parentElement as HTMLDetailsElement).open))) await s.click();
  await noSideways(p, "every robbery open");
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
