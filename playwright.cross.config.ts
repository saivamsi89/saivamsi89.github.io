import { defineConfig, devices } from '@playwright/test';
const returning = { cookies: [], origins: [{ origin: 'http://localhost:4600', localStorage: [{ name: 'nf-consent-v1', value: JSON.stringify({ v: '1.0', id: 'a'.repeat(32), ts: '2026-01-01T00:00:00.000Z', analytics: false, functional: false, marketing: false }) }] }] };
export default defineConfig({
  testDir: 'tests', testIgnore: /visual/, fullyParallel: true, workers: 3, expect: { timeout: 15000 }, timeout: 60000, reporter: 'line',
  use: { baseURL: 'http://localhost:4600' },
  webServer: { command: 'node tests/serve.mjs', url: 'http://localhost:4600', reuseExistingServer: true },
  projects: [
    { name: 'firefox', use: { ...devices['Desktop Firefox'], storageState: returning } },
    { name: 'safari', use: { ...devices['Desktop Safari'], storageState: returning } },
    { name: 'iphone', use: { ...devices['iPhone 14'], storageState: returning } },
    { name: 'ipad', use: { ...devices['iPad (gen 7)'], storageState: returning } },
    { name: 'android-tablet', use: { ...devices['Galaxy Tab S4'], channel: 'chrome', storageState: returning } },
  ],
});
