const { spawnSync, execFileSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
// Repository-owned config, also used by the static hosting smoke tests.
const repository = require(path.join(root, 'package.json')).repository.url.match(/\/([^/]+)\.git$/)?.[1];
if (!repository || !/^[A-Za-z0-9._-]+$/.test(repository)) throw Error('Invalid repository name');
const basePath = `/${repository}/`;
for (const args of [
  [
    'node_modules/nx/dist/bin/nx.js',
    'build',
    'doc',
    '--configuration=production',
    `--base-href=${basePath}`,
    '--skip-nx-cache',
  ],
  ['tools/pages/prepare.cjs', basePath],
]) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Keep the pilot on its own Angular CLI and released packages, outside the SDK dependency graph.
const { npmCommand } = require('../angular-migration/npm-command.cjs');
const pilot = path.join(root, 'examples/accordnik');
for (const args of [
  ['run', 'vendor:fetch'],
  ['ci', '--strict-peer-deps', '--no-audit', '--no-fund'],
  ['run', 'verify:packages'],
  ['run', 'build', '--', '--base-href=' + basePath + 'accordnik/'],
]) {
  const result = spawnSync(...npmCommand(args), { cwd: pilot, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const { cpSync } = require('node:fs');
cpSync(path.join(pilot, 'dist/accordnik/browser'), path.join(root, 'dist/apps/doc/accordnik'), {
  recursive: true,
  force: false,
  errorOnExist: true,
});

execFileSync(process.execPath, [path.join(__dirname, 'examples/build.cjs'), basePath], { stdio: 'inherit' });
