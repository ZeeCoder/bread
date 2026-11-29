import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
// Point the suite at another server (e.g. a Vercel preview) with PW_BASE_URL.
const externalBaseURL = process.env.PW_BASE_URL;

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: externalBaseURL ?? `http://localhost:${PORT}`,
    locale: "en-US",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    // The app is for phones only (decision 022): a desktop only gets the "open on your phone" screen.
    { name: "mobile", use: { ...devices["Pixel 7"] }, testIgnore: /desktop\.spec\.ts/ },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
      testMatch: /(desktop|screenshots)\.spec\.ts/,
    },
  ],
  // Tests run against the production build, served by `vite preview`.
  webServer: externalBaseURL
    ? undefined
    : {
        command: `pnpm build && pnpm preview --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
