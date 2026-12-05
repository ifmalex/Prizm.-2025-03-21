import { nxE2EPreset } from '@nx/cypress/plugins/cypress-preset';
import { defineConfig } from 'cypress';

// Keep the legacy Cypress suite behavior until its separate runner review.
export default defineConfig({
  fileServerFolder: '.',
  fixturesFolder: './src/fixtures',
  modifyObstructiveCode: false,
  video: true,
  videosFolder: '../../dist/cypress/apps/doc-e2e/videos',
  screenshotsFolder: '../../dist/cypress/apps/doc-e2e/screenshots',
  chromeWebSecurity: false,
  e2e: {
    ...nxE2EPreset(__filename, {
      cypressDir: 'src',
      webServerCommands: { default: 'nx run doc:serve:development' },
    }),
    baseUrl: 'http://localhost:4200',
    specPattern: 'src/integration/**/*.spec.ts',
    supportFile: './src/support/index.ts',
    testIsolation: false,
  },
});
