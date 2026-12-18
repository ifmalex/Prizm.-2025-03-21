const { defineConfig, devices } = require('@playwright/test');
const path = require('node:path');
module.exports = defineConfig({
  testDir: __dirname,
  testMatch: 'hosting.spec.ts',
  outputDir: '../../dist/test-results/pages',
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4320', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: devices['Desktop Chrome'] },
    { name: 'firefox', use: devices['Desktop Firefox'] },
    { name: 'webkit', use: devices['Desktop Safari'] },
  ],
  webServer: {
    command: 'node tools/pages/serve.cjs',
    cwd: path.resolve(__dirname, '../..'),
    url: 'http://127.0.0.1:4320/Prizm.-2025-03-21/',
    reuseExistingServer: false,
  },
});
