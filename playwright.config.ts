import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

// Tests run against the production build, so run `npm run build` first.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  // CI machines draw the 3D world on a small processor, so they run one page at a time.
  workers: process.env.CI ? 1 : 3,
  timeout: process.env.CI ? 60_000 : 30_000,
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    // Local runs use the installed Chrome; CI installs Playwright's Chromium.
    channel: process.env.CI ? undefined : 'chrome',
  },
  webServer: { command: 'node scripts/serve.mjs', url: baseURL, reuseExistingServer: false },
});
