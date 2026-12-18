const { defineConfig, devices } = require('@playwright/test');
const { resolve } = require('node:path');
module.exports = defineConfig({
  testDir: './tests',
  outputDir: '../../../dist/test-results/consumer',
  workers: 1,
  retries: 0,
  forbidOnly: true,
  reporter: 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    ['chromium', 'Desktop Chrome'],
    ['firefox', 'Desktop Firefox'],
    ['webkit', 'Desktop Safari'],
  ]
    .flatMap(([browser, device]) =>
      ['zoneless', 'zone-ngmodule'].map((mode, index) => ({
        testIgnore: '**/ssr.spec.ts',
        name: browser === 'chromium' ? mode : `${browser}-${mode}`,
        use: { ...devices[device], baseURL: `http://127.0.0.1:${4322 + index}` },
      }))
    )
    .concat(
      [
        ['chromium', 'Desktop Chrome'],
        ['firefox', 'Desktop Firefox'],
        ['webkit', 'Desktop Safari'],
      ].map(([browser, device]) => ({
        name: `${browser}-ssr`,
        use: { ...devices[device], baseURL: 'http://127.0.0.1:4324' },
      }))
    ),
  webServer: ['zoneless', 'zone']
    .map((mode, index) => ({
      command: `node tools/angular-migration/consumer/serve.cjs ${mode}`,
      cwd: resolve(__dirname, '../../..'),
      url: `http://127.0.0.1:${4322 + index}`,
      reuseExistingServer: false,
      timeout: 30000,
    }))
    .concat([
      {
        command: 'node dist/ssr/server/server.mjs',
        cwd: process.env.PRIZM_CONSUMER_ROOT,
        url: 'http://127.0.0.1:4324',
        env: { PORT: '4324' },
        reuseExistingServer: false,
        timeout: 30000,
      },
    ]),
});
