import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    globalSetup: ["tests/unit/global-setup.ts"],
    fileParallelism: false,
    env: {
      DATABASE_URL: "file:../data/vitest.db",
      FIELDWORK_DATA_FILE: "tests/fixtures/fieldwork-data.fixture.json",
      FIELDWORK_DATA_DIR: "data/vitest-files",
      FIELDWORK_MODEL: "offline",
      APP_ORIGIN: "http://localhost:3000",
      SESSION_SECRET: "vitest-session-secret-vitest-session-secret",
    },
  },
});
