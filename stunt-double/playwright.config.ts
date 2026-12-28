import { defineConfig } from "@playwright/test";

/** Runs against a production build with the real night worker, on its own port and its own database. */
export const PORT = 3190;
const ORIGIN = `http://localhost:${PORT}`;
export const E2E_ENV = { DATABASE_URL: "file:../data/e2e.db?connection_limit=1&socket_timeout=20", APP_ORIGIN: ORIGIN, SESSION_SECRET: "e2e-session-secret-e2e-session-secret-e2e", NIGHT_HOUR: "2" };

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 110_000,
  expect: { timeout: 15_000 },
  workers: 2,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: ORIGIN, trace: "off", viewport: { width: 1280, height: 860 }, launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } },
  webServer: { command: `node tests/e2e/prepare.mjs && node scripts/build.mjs && node scripts/serve.mjs ${PORT}`, url: `${ORIGIN}/sign-in`, timeout: 240_000, reuseExistingServer: false, env: E2E_ENV, stdout: "ignore", stderr: "pipe" },
});
