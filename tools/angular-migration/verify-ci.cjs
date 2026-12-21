const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const root = resolve(__dirname, '../..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
if (process.versions.node !== pkg.volta.node) throw new Error(`Use Node ${pkg.volta.node}`);
const nx = ['node_modules/nx/dist/bin/nx.js'];
const checks = [
  ['tools/angular-migration/check-parser.mjs', 'native'],
  ['tools/angular-migration/check-parser.mjs', 'wasm32-wasi'],
  ['--test', '.github/scripts/issue-status.test.cjs'],
  [
    '--test',
    'tools/release/check.test.cjs',
    'tools/release/publish.test.cjs',
    'tools/pages/prepare.test.cjs',
    'tools/pages/status.test.cjs',
  ],
  ['node_modules/typescript/bin/tsc', '--project', 'tools/pages/tsconfig.json', '--noEmit'],
  [
    '--test',
    'tools/angular-migration/doc-generators.test.cjs',
    'tools/angular-migration/npm-command.test.cjs',
  ],
  ['tools/angular-migration/audit-templates.cjs'],
  [
    ...nx,
    'run-many',
    '--target=build',
    '--all',
    '--parallel=2',
    '--skip-nx-cache',
    '--outputStyle=stream-without-prefixes',
  ],
  ['tools/angular-migration/audit-packages.cjs'],
  [
    ...nx,
    'run-many',
    '--target=test',
    '--all',
    '--parallel=1',
    '--runInBand',
    '--skip-nx-cache',
    '--outputStyle=stream-without-prefixes',
  ],
  [
    ...nx,
    'run-many',
    '--target=lint',
    '--all',
    '--parallel=2',
    '--skip-nx-cache',
    '--outputStyle=stream-without-prefixes',
  ],
  [...nx, 'ts-check', 'doc-pw-e2e', '--skip-nx-cache', '--outputStyle=stream-without-prefixes'],
];
for (const args of checks) {
  console.log(`\nChecking: node ${args.join(' ')}`);
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, NX_DAEMON: 'false', NX_NO_CLOUD: 'true', HUSKY: '0' },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
