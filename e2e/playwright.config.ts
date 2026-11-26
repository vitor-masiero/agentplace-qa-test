import { defineConfig, devices } from '@playwright/test';

/**
 * Agentplace QA — E2E suite config
 *
 * Design rules (docs/test-plan.md §7.3):
 *  - deterministic assertions only (DOM presence, codes, rents) — never model prose
 *  - LLM responses are awaited with generous timeouts (non-deterministic latency)
 *  - the suite NEVER consents to an email handoff: no email is sent by automation
 */
const BASE_URL = process.env.AGENT_URL ?? 'https://gctod7jss2rk.run.agentplace.io/';

export default defineConfig({
  testDir: './tests',
  timeout: 150_000,
  expect: { timeout: 30_000 },
  fullyParallel: true,
  workers: 2,
  retries: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // cross-browser pass (role requirement: "across browsers and devices")
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // mobile viewport
    { name: 'mobile', use: { ...devices['iPhone 14'] } },
  ],
});
