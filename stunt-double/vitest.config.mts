import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    environment: "node", include: ["tests/unit/**/*.test.ts"], testTimeout: 40_000, hookTimeout: 60_000, globalSetup: ["tests/unit/global-setup.ts"],
    env: { DATABASE_URL: "file:../data/vitest.db?connection_limit=1&socket_timeout=20", SESSION_SECRET: "vitest-session-secret-vitest-session-secret", DATA_KEY: "0f1e".repeat(16), APP_ORIGIN: "http://localhost:3000", NIGHT_HOUR: "2" },
  },
});
