import { defineConfig, devices } from '@playwright/test';
import { resolve } from 'node:path';

const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:4319';

export default defineConfig({
  testDir: './src',
  outputDir: '../../dist/test-results/doc',
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: { baseURL, trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'node tools/serve-doc-e2e.cjs',
        cwd: resolve(__dirname, '../..'),
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 30000,
      },
});
