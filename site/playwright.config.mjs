import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:18062";

export default defineConfig({
  testDir: "./tests",
  outputDir: ".cache/playwright-results",
  workers: 1,
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    } : {}
  },
  webServer: {
    command: "npm run develop -- --host 127.0.0.1 --port 18062",
    url: baseURL,
    timeout: 180000,
    reuseExistingServer: false
  }
});
