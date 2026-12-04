import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3417);

/**
 * Smoke tests against a production build. The build gets a stand-in key and stand-in loader/API hosts
 * (e2e/fixtures.ts intercepts both), so nothing here talks to a real Showbug.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop-chrome",
      use: {
        ...devices["Desktop Chrome"],
        // Headless Chromium says "HeadlessChrome", which the demo's browser check (rightly) doesn't count as Chrome.
        userAgent:
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
    },
  ],
  webServer: {
    command: `bun run build && bun run start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_SHOWBUG_KEY: "pk_e2e_demo",
      NEXT_PUBLIC_SHOWBUG_API: "https://api.e2e.test",
      NEXT_PUBLIC_SHOWBUG_LOADER: "https://app.e2e.test/sdk/loader.js",
      NEXT_PUBLIC_ISSUES_URL:
        "https://github.com/PriyabrataMo/showbug-demo/issues",
    },
  },
});
