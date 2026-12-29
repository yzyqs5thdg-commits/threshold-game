import { expect, type Page } from "@playwright/test";

export const DEMO = { email: "demo@fieldwork.test", password: "fieldwork-demo" };

export async function signIn(page: Page, who = DEMO) {
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(who.email);
  await page.getByLabel("Password").fill(who.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/clients");
}

export async function setBot(page: Page, mode: "flawed" | "fixed") {
  const label = mode === "flawed" ? "Flawed" : "Fixed";
  await page.goto("/demo/juniper");
  if ((await page.getByTestId("bot-mode").innerText()) !== label) {
    await page.getByRole("button", { name: mode === "flawed" ? "Use flawed bot" : "Use fixed bot" }).click();
  }
  await expect(page.getByTestId("bot-mode")).toHaveText(label);
}

export async function noSidewaysScroll(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(scroll, `sideways scroll on ${page.url()}`).toBeLessThanOrEqual(client);
}

export function pdfPageCount(pdf: Buffer): number {
  return (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
}

/** Starts an audit of Juniper Bakehouse and returns its id. */
export async function startJuniperAudit(page: Page): Promise<string> {
  await page.goto("/clients/demo-client-juniper");
  await page.getByRole("button", { name: "Start an audit" }).click();
  await page.waitForURL("**/permission");
  return page.url().split("/audits/")[1].split("/")[0];
}
