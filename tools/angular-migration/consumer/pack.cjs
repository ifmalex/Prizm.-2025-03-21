const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { npmCommand } = require('../npm-command.cjs');
const repo = path.resolve(__dirname, '../../..');
const destination = path.resolve(process.argv[2] || path.join(repo, 'dist/consumer-packages'));
fs.mkdirSync(destination, { recursive: true });
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap(e => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}
const packages = [];
for (const file of walk(path.join(repo, 'dist/libs')).filter(f => path.basename(f) === 'package.json')) {
  const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!pkg.name?.startsWith('@prizm-ui/')) continue;
  // npm packs from dist, so the repository-level notice is otherwise omitted.
  fs.copyFileSync(path.join(repo, 'LICENSE'), path.join(path.dirname(file), 'LICENSE'));
  const result = spawnSync(
    ...npmCommand(['pack', '--json', '--ignore-scripts', '--pack-destination', destination]),
    { cwd: path.dirname(file), encoding: 'utf8' }
  );
  if (result.status !== 0) throw Error(result.stderr || result.stdout);
  const packed = JSON.parse(result.stdout)[0];
  packages.push({
    name: pkg.name,
    version: pkg.version,
    filename: path.join(destination, packed.filename),
    integrity: packed.integrity,
    shasum: packed.shasum,
    unpackedSize: packed.unpackedSize,
  });
}
if (packages.length !== 14) throw Error(`Expected 14 packages, found ${packages.length}`);
fs.writeFileSync(path.join(destination, 'manifest.json'), JSON.stringify(packages, null, 2) + '\n');
console.log(
  JSON.stringify({ packages: packages.length, manifest: path.join(destination, 'manifest.json') }, null, 2)
);
