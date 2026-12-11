import { defineConfig, devices } from '@playwright/test';

// Locally we use the installed Google Chrome; in CI run `npx playwright install chromium` first.
const channel = process.env.CI ? undefined : 'chrome';

// Existing tests run as a returning visitor who already chose (so the cookie banner does not cover the page);
// tests/consent.spec.ts starts from a fresh browser instead.
const returning = { cookies: [], origins: [{ origin: 'http://localhost:4600', localStorage: [{ name: 'nf-consent-v1', value: JSON.stringify({ v: '1.0', id: 'a'.repeat(32), ts: '2026-01-01T00:00:00.000Z', analytics: false, functional: false, marketing: false }) }] }] };

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  expect: { timeout: 12000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: 'http://localhost:4600', channel, launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } },
  webServer: { command: 'node tests/serve.mjs', url: 'http://localhost:4600', reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, storageState: returning } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel, storageState: returning } },
  ],
});
