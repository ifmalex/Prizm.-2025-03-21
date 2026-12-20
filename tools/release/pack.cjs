const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { checkTree, checkArchives } = require('./check.cjs');

async function main() {
  const args = process.argv.slice(2);
  const option = name => args.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  const root = path.resolve(__dirname, '../..');
  const version = option('version');
  if (!version) throw Error('Usage: release:pack -- --version=X [--output=PATH]');
  const names = checkTree(root, version);
  const output = path.resolve(option('output') || path.join(root, 'dist/release', version));
  if (fs.existsSync(output) && fs.readdirSync(output).length) throw Error('Release output must be empty');
  fs.mkdirSync(output, { recursive: true });
  const packed = spawnSync(process.execPath, ['tools/angular-migration/consumer/pack.cjs', output], {
    cwd: root,
    stdio: 'inherit',
  });
  if (packed.error) throw packed.error;
  if (packed.status !== 0) throw Error('Packing failed');
  const manifestFile = path.join(output, 'manifest.json');
  const rows = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  for (const row of rows) row.filename = path.basename(row.filename);
  rows.sort((a, b) => a.name.localeCompare(b.name, 'en'));
  fs.writeFileSync(manifestFile, JSON.stringify(rows, null, 2) + '\n');
  fs.writeFileSync(path.join(output, 'SHA256SUMS'), await checkArchives(manifestFile, version, names));
  console.log(`Release archives checked: ${output}`);
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
