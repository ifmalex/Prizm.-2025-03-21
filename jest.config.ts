const { getJestProjectsAsync } = require('@nx/jest');

module.exports = async () => ({
  projects: await getJestProjectsAsync(),
  transformIgnorePatterns: ['node_modules/(?!.*.mjs$)'],
});
