import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

// Tests read MOCKATOO_TEST_EMAIL / MOCKATOO_TEST_PASSWORD and POSTGRES_URL from
// the environment or .env files, like `next dev` does.
loadEnvConfig(process.cwd());

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? "list" : "html",
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // The mock provider runs only when NODE_ENV isn't production, so the tests
    // use the dev server.
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // The sign-in redirect never queries the database, so a placeholder lets
    // the app start without one.
    env: {
      POSTGRES_URL:
        process.env.POSTGRES_URL ||
        "postgres://placeholder:placeholder@localhost:5432/placeholder",
    },
  },
});
