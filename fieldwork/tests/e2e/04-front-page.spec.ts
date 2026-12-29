import { expect, test } from "@playwright/test";

test.describe("front page", () => {
  test("shows the real result of the demo run and lets a visitor fix the bot", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Is your client's chatbot telling the truth?");
    // A stranger must be told what this is and who it is for before anything else.
    await expect(page.getByText("Fieldwork is for IT companies that look after small businesses.")).toBeInViewport();

    await page.getByRole("button", { name: "Hours" }).click();
    await expect(page.getByText("We're open every day from 7:00 am to 6:00 pm").first()).toBeVisible();
    await expect(page.getByText("But the bakery's own website says")).toBeVisible();
    await expect(page.getByText("Tuesday to Sunday, 7:00 am to 3:00 pm. Closed on Mondays.").first()).toBeVisible();

    // Scrolling past the list marks every question, 33 good and 12 bad.
    const letter = page.getByRole("region", { name: "The letter" });
    await expect(page.locator("[data-row]")).toHaveCount(45);
    await letter.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
    await expect(page.locator('[data-row][data-done="yes"]')).toHaveCount(45);
    await expect(page.locator('[data-row][data-bad="yes"]')).toHaveCount(12);
    await expect(page.getByText("33 right")).toBeAttached();

    await expect(letter.getByText("Stop and fix")).toBeVisible();
    await expect(letter.getByText("This is not legal or insurance advice.")).toBeVisible();
    await page.getByRole("button", { name: "Fix the chatbot and test again" }).click();
    await expect(letter.getByText("Clean", { exact: true })).toBeVisible();
    await expect(letter.getByText("All 12 answers now match the published rules.")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("works at 390 pixels wide, with less motion, and leads to sign-in", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html[data-glass]")).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.getByRole("link", { name: "Partner sign in" }).click();
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await context.close();
  });
});
