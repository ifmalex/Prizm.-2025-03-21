const { spawnSync } = require('node:child_process');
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
