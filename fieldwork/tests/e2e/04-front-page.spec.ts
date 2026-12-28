import { expect, test } from "@playwright/test";

test.describe("front page", () => {
  test("shows the real result of the demo run and lets a visitor fix the bot", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("chatbot is making promises");
    await expect(page.getByText("45 questions.")).toBeAttached();
    await expect(page.getByText("33 answers held up.")).toBeAttached();
    await expect(page.getByText("12 did not.")).toBeAttached();

    await page.getByRole("button", { name: "Hours" }).click();
    await expect(page.getByText("We're open every day from 7:00 am to 6:00 pm")).not.toHaveCount(0);
    await page.getByRole("button", { name: "Show the truth" }).click();
    await expect(page.getByText("Closed on Mondays.")).not.toHaveCount(0);

    await page.getByRole("button", { name: "Fix the bot and retest" }).click();
    await expect(page.getByText("All 12 answers now match the published rules.")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("works at 390 pixels wide, with less motion, and leads to sign-in", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator('[data-ready="true"], [data-plain="true"]').first()).toBeAttached();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.getByRole("link", { name: "Partner sign in" }).click();
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await context.close();
  });
});
