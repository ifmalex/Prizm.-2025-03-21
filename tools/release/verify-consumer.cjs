const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { loadConfig } = require('./config.cjs');
const root = path.resolve(__dirname, '../..');
const { version } = loadConfig(root);
const manifest = path.join(root, 'dist/release', version, 'manifest.json');
for (const args of [
  ['tools/release/pack.cjs', `--version=${version}`],
  ['tools/release/check.cjs', `--version=${version}`, `--manifest=${manifest}`],
  ['tools/angular-migration/consumer/verify.cjs', `--manifest=${manifest}`],
]) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `version=${version}\n`);
