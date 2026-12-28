import { defineConfig } from "@playwright/test";

/**
 * End-to-end tests run against a production build on its own port, with its own
 * database, the fixture legal file (clearly fake data) and the offline stand-in
 * for the model, so they need no API key and never touch real data.
 */
const PORT = 3100;
const ORIGIN = `http://localhost:${PORT}`;

export const E2E_ENV = {
  DATABASE_URL: "file:../data/e2e.db",
  FIELDWORK_DATA_DIR: "data/e2e-files",
  FIELDWORK_DATA_FILE: "tests/fixtures/fieldwork-data.fixture.json",
  FIELDWORK_MODEL: "offline",
  APP_ORIGIN: ORIGIN,
  SESSION_SECRET: "e2e-session-secret-e2e-session-secret-e2e",
  ANTHROPIC_API_KEY: "",
};

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  globalSetup: "./tests/e2e/global-setup.ts",
  use: { baseURL: ORIGIN, trace: "off", viewport: { width: 1200, height: 900 } },
  webServer: {
    command: `npx next build && npx next start -p ${PORT}`,
    url: `${ORIGIN}/sign-in`,
    timeout: 300_000,
    reuseExistingServer: false,
    env: E2E_ENV,
    stdout: "ignore",
    stderr: "pipe",
  },
});
