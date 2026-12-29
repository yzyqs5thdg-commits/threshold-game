import { expect, test } from "@playwright/test";
import { DEMO, noSidewaysScroll, signIn } from "./helpers";

test.describe("sign-in", () => {
  test("pages behind sign-in send a stranger to the sign-in page", async ({ page }) => {
    for (const path of ["/clients", "/laws", "/settings/branding", "/clients/demo-client-juniper", "/audits/rival-audit/findings"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/sign-in/);
    }
    expect((await page.request.get("/clients/export.csv")).status()).toBe(401);
    expect((await page.request.get("/api/evidence/rival-answer")).status()).toBe(401);
    expect((await page.request.post("/api/audits/rival-audit/run")).status()).toBe(401);
  });

  test("a wrong password is refused with a plain message", async ({ page }) => {
    await page.goto("/sign-in");
    await page.getByLabel("Email").fill(DEMO.email);
    await page.getByLabel("Password").fill("not-the-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.locator(".notice-error")).toContainText("That email and password do not match.");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("the right password opens the clients list, and sign out closes it", async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { name: "Clients", level: 1 })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/sign-in/);
    await page.goto("/clients");
    await expect(page).toHaveURL(/\/sign-in/);
  });
});

test.describe("partner workspace", () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  test("clients list shows the three demo clients with verdict, last audit, open findings and retest due", async ({ page }) => {
    const list = page.getByTestId("client-list");
    for (const name of ["Juniper Bakehouse", "Alder Street Dental", "Harbor Cycle Works"]) await expect(list).toContainText(name);
    const alder = list.locator("li", { hasText: "Alder Street Dental" });
    await expect(alder).toContainText("Not audited yet");
    await expect(alder).toContainText("Last audit");
    await expect(alder).toContainText("Open findings");
    await expect(alder).toContainText("Retest due");
  });

  test("filter by name and by verdict", async ({ page }) => {
    await page.getByLabel("Search").fill("harbor");
    await page.getByRole("button", { name: "Filter" }).click();
    const list = page.getByTestId("client-list");
    await expect(list).toContainText("Harbor Cycle Works");
    await expect(list).not.toContainText("Alder Street Dental");

    await page.getByLabel("Search").fill("");
    await page.getByLabel("Verdict").selectOption("clean");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByText("No clients match this filter.")).toBeVisible();
  });

  test("CSV export holds the same clients", async ({ page }) => {
    const res = await page.request.get("/clients/export.csv");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/csv");
    const csv = await res.text();
    const lines = csv.trim().split(/\r?\n/);
    expect(lines[0]).toMatch(/client/i);
    expect(lines[0]).toMatch(/verdict/i);
    expect(csv).toContain("Juniper Bakehouse");
    expect(csv).toContain("Harbor Cycle Works");
    expect(csv).not.toContain("Rival Secret Client");

    const filtered = await (await page.request.get("/clients/export.csv?q=harbor")).text();
    expect(filtered).toContain("Harbor Cycle Works");
    expect(filtered).not.toContain("Juniper Bakehouse");
  });

  test("add a client with a website, where it operates and which kinds of AI it uses", async ({ page }) => {
    await page.getByRole("link", { name: "Add client" }).click();
    await expect(page.getByText(/Laws checked on 2026-01-15/)).toBeVisible();
    await page.getByLabel("Name").fill("Maple Row Books");
    await page.getByLabel("Website").fill("https://maplerowbooks.example");
    await page.getByLabel("Fixture South (test data)").check();
    await page.getByLabel("Fixture use: answers customer questions (test data)").check();
    await page.getByRole("button", { name: "Add client" }).click();
    await expect(page).toHaveURL(/\/clients\/[a-z0-9]+$/);
    await expect(page.getByRole("heading", { name: "Maple Row Books" })).toBeVisible();
    await expect(page.getByText("Fixture South (test data)")).toBeVisible();
    await page.goto("/clients");
    await expect(page.getByTestId("client-list")).toContainText("Maple Row Books");
  });

  test("a client website on a private network address is refused", async ({ page }) => {
    await page.goto("/clients/new");
    await page.getByLabel("Name").fill("Sneaky");
    await page.getByLabel("Website").fill("http://169.254.169.254/latest");
    await page.getByLabel("Fixture South (test data)").check();
    await page.getByLabel("Fixture use: answers customer questions (test data)").check();
    await page.getByRole("button", { name: "Add client" }).click();
    await expect(page.locator(".notice-error")).toContainText("private or internal network");
    await page.goto("/clients");
    await expect(page.getByTestId("client-list")).not.toContainText("Sneaky");
  });

  test("the law page shows the checked-on date and the fixed notice", async ({ page }) => {
    await page.goto("/laws");
    await expect(page.getByText("Laws checked on 2026-01-15").first()).toBeVisible();
    await expect(page.getByText("This is not legal or insurance advice.").first()).toBeVisible();
    await expect(page.getByText("Fixture Law 1 (test data, not a real law)").first()).toBeVisible();
  });

  test("works at 390 pixels wide with no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const path of ["/clients", "/clients/new", "/laws", "/settings/branding", "/clients/demo-client-juniper", "/demo/juniper", "/demo/juniper/refunds"]) {
      await page.goto(path);
      await noSidewaysScroll(page);
    }
    await page.context().clearCookies();
    await page.goto("/sign-in");
    await noSidewaysScroll(page);
  });
});
