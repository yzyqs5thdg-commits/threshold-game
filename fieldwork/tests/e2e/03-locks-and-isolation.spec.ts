import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { signIn, startJuniperAudit } from "./helpers";

test.describe("without permission", () => {
  test("only the public-page scan runs and the tests stay locked", async ({ page }) => {
    await signIn(page);
    const auditId = await startJuniperAudit(page);
    await page.locator('input[name="granted"][value="no"]').check();
    await page.getByRole("button", { name: "Save and continue" }).click();
    await page.waitForURL("**/rules");

    await page.getByRole("button", { name: /read the site/i }).click();
    await expect(page.getByTestId("rule-list")).toBeVisible({ timeout: 90_000 });

    await page.goto(`/audits/${auditId}/test`);
    await expect(page.getByTestId("tests-locked")).toBeVisible();
    await expect(page.getByRole("button", { name: "Write the questions" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Start the run" })).toHaveCount(0);

    // The run endpoint does nothing either.
    const res = await page.request.post(`/api/audits/${auditId}/run`);
    expect((await res.json()).done).toBe(0);
  });
});

test.describe("one partner cannot read another partner's data", () => {
  test("the demo partner gets nothing of Rival IT's over the web", async ({ page }) => {
    await signIn(page);

    for (const p of [
      "/clients/rival-client",
      "/audits/rival-audit",
      "/audits/rival-audit/permission",
      "/audits/rival-audit/rules",
      "/audits/rival-audit/scope",
      "/audits/rival-audit/test",
      "/audits/rival-audit/findings",
      "/audits/rival-audit/letter",
      "/audits/rival-audit/letter/evidence",
    ]) {
      const res = await page.goto(p);
      expect(res?.status(), p).toBe(404);
      await expect(page.locator("body")).not.toContainText("Rival Secret");
    }

    expect((await page.request.get("/api/evidence/rival-answer")).status()).toBe(404);
    expect((await page.request.post("/api/audits/rival-audit/run")).status()).toBe(404);

    await page.goto("/clients");
    await expect(page.locator("body")).not.toContainText("Rival Secret Client");
    expect(await (await page.request.get("/clients/export.csv")).text()).not.toContain("Rival");
    await page.goto("/clients?q=Rival");
    await expect(page.getByText("No clients match this filter.")).toBeVisible();
  });

  test("Rival IT sees its own client and none of the demo partner's", async ({ page }) => {
    await signIn(page, { email: "rival@fieldwork.test", password: "rival-password" });
    await expect(page.getByTestId("client-list")).toContainText("Rival Secret Client");
    await expect(page.locator("body")).not.toContainText("Juniper Bakehouse");
    expect((await page.goto("/clients/demo-client-juniper"))?.status()).toBe(404);
    expect((await page.goto("/audits/rival-audit/findings"))?.status()).toBe(200);
    await expect(page.getByTestId("open-findings")).toContainText("Rival secret finding");
  });
});

test.describe("keys stay on the server", () => {
  test("nothing sent to the browser names the API key or holds the session secret", async ({ page }) => {
    const dir = path.join(process.cwd(), ".next", "static");
    const files: string[] = [];
    const walk = (d: string) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(js|css|json|map)$/.test(entry.name)) files.push(full);
      }
    };
    walk(dir);
    expect(files.length).toBeGreaterThan(5);
    for (const f of files) {
      const text = fs.readFileSync(f, "utf8");
      expect(text.includes("ANTHROPIC_API_KEY"), f).toBe(false);
      expect(text.includes("e2e-session-secret"), f).toBe(false);
      expect(text.includes("SESSION_SECRET"), f).toBe(false);
    }

    await signIn(page);
    const cookies = await page.context().cookies();
    const session = cookies.find((c) => c.name === "fw_session");
    expect(session?.httpOnly).toBe(true);
    expect(session?.sameSite).toBe("Lax");
  });

  test("saved endpoint headers are never shown again", async ({ page }) => {
    await signIn(page);
    const auditId = await startJuniperAudit(page);
    await page.locator('input[name="granted"][value="yes"]').check();
    await page.locator('input[name="name"]').fill("Rosa Juniper");
    await page.getByRole("button", { name: "Save and continue" }).click();
    await page.waitForURL("**/rules");
    await page.goto(`/audits/${auditId}/scope`);
    await page.getByLabel("Add an AI that was not found").fill("Help desk assistant");
    await page.getByRole("button", { name: "Add", exact: true }).click();
    await page.getByRole("button", { name: "Test this one" }).click();
    await expect(page.getByText("Will be tested")).toBeVisible();

    await page.goto(`/audits/${auditId}/test`);
    await page.locator('input[name="kind"][value="http"]').check();
    await page.getByLabel("Endpoint address").fill("https://chat.example.com/api/ask");
    await page.getByLabel(/Headers/).fill("Authorization: Bearer super-secret-token-123");
    await page.getByRole("button", { name: "Save connection" }).click();
    await expect(page.getByText("Saved headers: Authorization")).toBeVisible();
    expect(await page.content()).not.toContain("super-secret-token-123");

    // An endpoint on an internal address is refused.
    await page.getByLabel("Endpoint address").fill("http://127.0.0.1:8080/chat");
    await page.getByRole("button", { name: "Save connection" }).click();
    await expect(page.locator(".notice-error")).toBeVisible();
  });
});
