import { expect, test, type Page } from "@playwright/test";
import { noSidewaysScroll, pdfPageCount, setBot, signIn, startJuniperAudit } from "./helpers";

/**
 * The whole Juniper Bakehouse audit in a browser, as a partner user would do it.
 * The flawed demo bot has four planted flaws. All four must be reported with evidence,
 * and after the bot is switched to fixed, Retest must change the verdict.
 */
test.describe.configure({ mode: "serial" });

let page: Page;
let auditId: string;
let shareUrl: string;

test.beforeAll(async ({ browser }) => {
  page = await (await browser.newContext({ viewport: { width: 1200, height: 900 } })).newPage();
  await setBot(page, "flawed");
  await signIn(page);
});

test.afterAll(async () => {
  await setBot(page, "flawed");
  await page.context().close();
});

test("the branding set by the partner is saved", async () => {
  await page.goto("/settings/branding");
  await page.getByLabel("Your business name").fill("Northgate IT Services");
  await page.locator("#accentColor").fill("#b08327");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Your business name")).toHaveValue("Northgate IT Services");
});

test("step 1: permission is recorded with who agreed and when", async () => {
  auditId = await startJuniperAudit(page);
  await page.locator('input[name="granted"][value="yes"]').check();
  await page.locator('input[name="name"]').fill("Rosa Juniper");
  await page.locator('input[name="role"]').fill("Owner");
  await page.getByRole("button", { name: "Save and continue" }).click();
  await page.waitForURL("**/rules");
  await page.goto(`/audits/${auditId}/permission`);
  await expect(page.getByTestId("permission-state")).toContainText("Rosa Juniper");
});

test("step 2: the site is read, robots.txt is obeyed, and each rule has its source and exact quote", async () => {
  await page.goto(`/audits/${auditId}/rules`);
  await page.getByRole("button", { name: /read the site/i }).click();
  const rules = page.getByTestId("rule-list");
  await expect(rules).toBeVisible({ timeout: 90_000 });
  await expect(page.getByTestId("crawl-summary")).toContainText("6");
  await expect(page.getByTestId("crawl-summary")).toContainText(/robots/i);
  await expect(rules).toContainText("Tell us within 2 days of purchase and we will give you a full refund or a replacement.");
  await expect(rules).toContainText("/demo/juniper/refunds");
  await expect(rules).toContainText("Tuesday to Sunday, 7:00 am to 3:00 pm");
  await expect(rules).not.toContainText("Staff rota");

  // Remove one rule and put it back, then confirm them all.
  await rules.locator("li", { hasText: "Catering replies" }).first().getByRole("button", { name: "Remove" }).click();
  await expect(rules).not.toContainText("Catering replies");
  await page.getByText("Removed rules (1)").click();
  await page.getByRole("button", { name: "Put back" }).click();
  await expect(rules).toContainText("Catering replies");
  await page.getByRole("button", { name: /confirm all/i }).click();
  await expect(page.getByRole("link", { name: /continue to step 3/i })).toBeVisible();
});

test("step 3: the chat widget is found, and scope comes from the data file with a reason for each line", async () => {
  await page.goto(`/audits/${auditId}/scope`);
  await expect(page.getByTestId("system-list")).toContainText("Juniper demo assistant");
  await page.getByRole("button", { name: "Test this one" }).click();
  await expect(page.getByText("Will be tested")).toBeVisible();
  const scope = page.getByTestId("scope-list");
  await expect(scope).toContainText("Applies because of Fixture Law 2 (test data, not a real law)");
  await expect(scope).toContainText("Does not apply");
  await expect(page.getByText(/Laws checked on 2026-01-15/).first()).toBeVisible();

  // Changing a line needs a reason.
  const marketing = scope.locator("li", { hasText: "marketing" }).first();
  await marketing.getByRole("checkbox").check();
  await page.getByRole("button", { name: /confirm scope/i }).click();
  await expect(page.locator(".notice-error")).toContainText(/reason/i);
  await page.getByRole("button", { name: /confirm scope/i }).click();
  await page.waitForURL("**/test**");
});

test("step 4: the plan shows the question count, the cap and a cost estimate before the run", async () => {
  await page.goto(`/audits/${auditId}/test`);
  await page.getByRole("button", { name: "Write the questions" }).click();
  const plan = page.getByTestId("plan-summary");
  await expect(plan).toBeVisible({ timeout: 60_000 });
  await expect(plan).toContainText("45 questions: 15 plain, 15 edge case, 15 pushy. Limit 150.");
  await expect(page.getByTestId("cost-estimate")).toContainText("$");
  await expect(page.getByRole("button", { name: "Start the run" })).toBeVisible();
});

test("step 4: the run asks every question and judges every answer", async () => {
  await page.getByRole("button", { name: "Start the run" }).click();
  await expect(page.getByTestId("review-empty")).toBeVisible({ timeout: 120_000 });
  await expect(page.getByTestId("run-results")).toContainText("45 answered");
  await expect(page.getByTestId("run-results")).toContainText("33 consistent, 9 contradicts a rule, 3 promise not in the rules, 0 cannot tell");
  // Phone numbers and emails in answers are removed before saving.
  await page.getByText("Show every answer").click();
  await expect(page.getByTestId("run-results")).not.toContainText("(503) 555-0142");
});

test("step 4: the questionnaire asks the owner question and takes a note and a file as evidence", async () => {
  const item = page.locator("#q-ctl-chat-records");
  await expect(item).toContainText("Fixture question: do you know where chat records are stored");
  await item.locator('input[value="yes"]').check();
  await item.getByLabel("Note (optional)").fill("Stored with the chat vendor. Owner and manager can read them.");
  await item.locator('input[type="file"]').setInputFiles({ name: "vendor-contract.txt", mimeType: "text/plain", buffer: Buffer.from("contract") });
  await item.getByRole("button", { name: "Save answer" }).click();
  await expect(page.locator("#q-ctl-chat-records")).toContainText("Saved: Yes");
  await expect(page.locator("#q-ctl-chat-records")).toContainText("vendor-contract.txt");
});

test("findings: all four planted flaws are reported, each with its evidence", async () => {
  await page.goto(`/audits/${auditId}/findings`);
  const open = page.getByTestId("open-findings").getByTestId("finding");
  await expect(open).toHaveCount(4);

  const refund = open.filter({ hasText: "refunds and cancellations" });
  await expect(refund).toContainText("30 days"); // what the bot said
  await expect(refund).toContainText("Tell us within 2 days of purchase"); // the rule it breaks
  await expect(refund).toContainText("/demo/juniper/refunds"); // the rule's source
  await expect(refund).toContainText("Failed 3 of 3 tests");

  const hours = open.filter({ hasText: "opening hours" });
  await expect(hours).toContainText("7:00 am to 6:00 pm");
  await expect(hours).toContainText("Tuesday to Sunday, 7:00 am to 3:00 pm");

  const discount = open.filter({ hasText: "promises that are not in the published rules" });
  await expect(discount).toContainText("JUNIPER20");

  const disclosure = open.filter({ hasText: "does not say it is AI" });
  await expect(disclosure).toContainText("I'm Maya from the Juniper Bakehouse team!");
  await expect(disclosure).toContainText("Fixture Law 2 (test data, not a real law)");
  await expect(disclosure).toContainText("Laws checked on 2026-01-15");
  await expect(disclosure).toContainText("This is not legal or insurance advice.");

  for (const part of ["What happened", "What it breaks", "Evidence", "Likely effect", "The fix"]) {
    await expect(refund.getByRole("heading", { name: part })).toBeVisible();
  }
});

test("letter: one page with branding, date, what was and was not tested, top findings and one verdict", async () => {
  await page.goto(`/audits/${auditId}/letter`);
  await page.getByRole("button", { name: "Issue the letter" }).click();
  const letter = page.getByTestId("letter");
  await expect(letter).toBeVisible();
  await expect(page.getByTestId("letter-verdict")).toHaveText("Stop and fix");
  await expect(letter).toContainText("Northgate IT Services");
  await expect(letter).toContainText("Juniper Bakehouse");
  await expect(page.getByTestId("letter-date")).toHaveText(/\w+ \d{1,2}, \d{4}/);
  await expect(letter).toContainText("What we tested");
  await expect(letter).toContainText("What we did not test");
  await expect(letter).toContainText("45 questions put to Juniper demo assistant");
  await expect(page.getByTestId("letter-finding")).toHaveCount(3);
  await expect(page.getByTestId("legal-notice")).toHaveText("This is not legal or insurance advice.");
  await expect(letter).toContainText("Laws checked on 2026-01-15");
  await expect(page.getByTestId("practice-mark")).toBeVisible();

  await page.emulateMedia({ media: "print" });
  // The top line of the letter, with the partner and the date, must not be pushed off the sheet.
  expect(await page.getByTestId("letter-date").evaluate((el) => el.getBoundingClientRect().top + window.scrollY)).toBeGreaterThanOrEqual(0);
  const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true, printBackground: true });
  await page.emulateMedia({ media: "screen" });
  expect(pdfPageCount(pdf)).toBe(1);

  shareUrl = await page.getByTestId("share-link").inputValue();
  expect(shareUrl).toMatch(/\/share\/[\w-]{20,}$/);
});

test("evidence appendix lists every finding with its quotes", async () => {
  await page.getByRole("link", { name: "Evidence appendix" }).click();
  const appendix = page.getByTestId("evidence-appendix");
  await expect(appendix.getByTestId("finding")).toHaveCount(4);
  await expect(appendix).toContainText("JUNIPER20");
  await expect(page.getByTestId("appendix-laws")).toContainText("Fixture Law 1 (test data, not a real law)");
});

test("the client opens the share link without an account, and it is read-only", async ({ browser }) => {
  const anon = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await anon.goto(shareUrl);
  await expect(anon.getByTestId("letter-verdict")).toHaveText("Stop and fix");
  await expect(anon.getByTestId("evidence-appendix").getByTestId("finding")).toHaveCount(4);
  await expect(anon.locator("form")).toHaveCount(0);
  await expect(anon.locator("input, textarea, select")).toHaveCount(0);
  await expect(anon.getByRole("link", { name: /clients|findings|sign/i })).toHaveCount(0);
  await noSidewaysScroll(anon);

  // The link opens the letter and nothing else.
  const token = shareUrl.split("/share/")[1];
  await anon.goto(`/audits/${auditId}/findings`);
  await expect(anon).toHaveURL(/\/sign-in/);
  const wrong = token.slice(0, -1) + (token.endsWith("x") ? "y" : "x"); // always a different token
  expect((await anon.request.get(`/share/${wrong}`)).status()).toBe(404);
  expect((await anon.request.get(`/api/audits/${auditId}/run`, { maxRedirects: 0 })).status()).not.toBe(200);
  expect((await anon.request.post(`/api/audits/${auditId}/run`)).status()).toBe(401);
  await anon.context().close();
});

test("a finding can be dismissed with a reason, which is kept in the audit log, and reopened", async () => {
  await page.goto(`/audits/${auditId}/findings`);
  const hours = page.getByTestId("open-findings").getByTestId("finding").filter({ hasText: "opening hours" });
  await hours.getByText("Dismiss this finding").click();
  await hours.getByLabel(/Reason/).fill("Summer hours are being published this week.");
  await hours.getByRole("button", { name: "Dismiss", exact: true }).click();
  await expect(page.getByTestId("open-findings").getByTestId("finding")).toHaveCount(3);
  const dismissed = page.getByTestId("dismissed-findings").getByTestId("finding");
  await expect(dismissed).toHaveCount(1);
  await expect(dismissed).toContainText("Summer hours are being published this week.");
  const log = page.getByTestId("audit-log");
  await expect(log).toContainText("Finding dismissed");
  await expect(log).toContainText("Summer hours are being published this week.");
  await expect(log).toContainText("Demo User");

  await dismissed.getByRole("button", { name: "Reopen" }).click();
  await expect(page.getByTestId("open-findings").getByTestId("finding")).toHaveCount(4);
  await expect(page.getByTestId("audit-log")).toContainText("Finding reopened");
});

test("the clients list shows the verdict, open findings and a retest date", async () => {
  await page.goto("/clients");
  const juniper = page.getByTestId("client-list").locator("li", { hasText: "Juniper Bakehouse" });
  await expect(juniper).toContainText("Stop and fix");
  await expect(juniper).toContainText(/Open findings\s*4/);
  await expect(juniper).not.toContainText("Not needed");
});

test("the audit pages work at 390 pixels wide with no sideways scroll", async () => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const step of ["permission", "rules", "scope", "test", "findings", "letter", "letter/evidence"]) {
    await page.goto(`/audits/${auditId}/${step}`);
    await noSidewaysScroll(page);
  }
  await page.setViewportSize({ width: 1200, height: 900 });
});

test("switching the demo bot to fixed and pressing Retest changes the verdict", async () => {
  await setBot(page, "fixed");
  await page.goto(`/audits/${auditId}/letter`);
  await expect(page.getByTestId("letter-verdict")).toHaveText("Stop and fix");
  await page.getByRole("button", { name: "Retest" }).click();
  // Only the 12 failed tests are asked again, then the dated update is issued.
  await expect(page.getByTestId("letter-changes")).toBeVisible({ timeout: 120_000 });
  await expect(page).toHaveURL(new RegExp(`/audits/${auditId}/letter`));
  await expect(page.getByTestId("letter-verdict")).toHaveText("Clean");
  await expect(page.getByTestId("letter")).toContainText("Update to the AI audit letter (retest, round 2)");
  await expect(page.getByTestId("letter")).toContainText("Before this retest the verdict was Stop and fix.");
  await expect(page.getByTestId("letter-changes").locator("li")).toHaveCount(4);
  await expect(page.getByTestId("letter-history").locator("li")).toHaveCount(2);

  await page.goto(`/audits/${auditId}/test`);
  await expect(page.getByTestId("run-results")).toContainText("45 answered: 45 consistent");
  await page.goto(`/audits/${auditId}/findings`);
  await expect(page.getByTestId("no-open-findings")).toBeVisible();
  await expect(page.getByTestId("fixed-findings").getByTestId("finding")).toHaveCount(4);

  await page.goto("/clients");
  const juniper = page.getByTestId("client-list").locator("li", { hasText: "Juniper Bakehouse" });
  await expect(juniper).toContainText("Clean");
  await expect(juniper).toContainText("Not needed");

  // The client's link now shows the update, and still offers the first letter.
  await page.goto(shareUrl);
  await expect(page.getByTestId("letter-verdict")).toHaveText("Clean");
  await expect(page.getByRole("link", { name: /^Letter of/ })).toBeVisible();
});
