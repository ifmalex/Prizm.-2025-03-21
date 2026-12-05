const { defineConfig, devices } = require('@playwright/test');
const { resolve } = require('node:path');
module.exports = defineConfig({
  testDir: './tests',
  outputDir: '../../../dist/test-results/consumer',
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: 'list',
  use: { ...devices['Desktop Chrome'], trace: 'retain-on-failure' },
  projects: [
    { name: 'zoneless', use: { baseURL: 'http://127.0.0.1:4322' } },
    { name: 'zone-ngmodule', use: { baseURL: 'http://127.0.0.1:4323' } },
  ],
  webServer: ['zoneless', 'zone'].map((mode, index) => ({
    command: `node tools/angular-migration/consumer/serve.cjs ${mode}`,
    cwd: resolve(__dirname, '../../..'),
    url: `http://127.0.0.1:${4322 + index}`,
    reuseExistingServer: false,
    timeout: 30000,
  })),
});
