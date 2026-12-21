import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import ts from 'typescript';
const root = fs.realpathSync(process.cwd());
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const manifest = read('vendor/prizm-forge/manifest.json');
const release = read('release-lock.json');
const pkg = read('package.json');
const lock = read('package-lock.json');
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile).config;
assert.equal(config.compilerOptions.strict, true);
assert.equal(config.compilerOptions.skipLibCheck, false);
assert.equal(config.angularCompilerOptions.strictTemplates, true);
assert(!config.compilerOptions.paths && !config.compilerOptions.baseUrl);
for (const asset of release.assets) {
  const bytes = fs.readFileSync(path.join(root, 'vendor/prizm-forge', asset.name));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'), asset.sha256, asset.name);
}
const installed = [];
for (const [name, specifier] of Object.entries(pkg.dependencies)) {
  if (!name.startsWith('@prizm-ui/')) continue;
  const archive = manifest.find((row) => row.name === name);
  assert(archive, name);
  const file = 'vendor/prizm-forge/' + archive.filename;
  assert.equal(specifier, 'file:' + file);
  const entry = lock.packages['node_modules/' + name];
  assert.equal(entry.resolved, specifier);
  const integrity =
    'sha512-' + crypto.createHash('sha512').update(fs.readFileSync(file)).digest('base64');
  assert.equal(entry.integrity, integrity, name);
  assert.equal(entry.integrity, archive.integrity, name);
  assert(entry.resolved.startsWith('file:'), name);
  const directory = path.join(root, 'node_modules', name);
  assert(!fs.lstatSync(directory).isSymbolicLink(), name);
  assert(fs.realpathSync(directory).startsWith(path.join(root, 'node_modules') + path.sep));
  assert.equal(read('node_modules/' + name + '/package.json').version, release.version);
  installed.push(name);
}
assert.equal(installed.length, 7);
const result = {
  version: release.version,
  releaseSourceCommit: release.sourceCommit,
  installedPackages: installed,
  archiveIntegrity: 'success',
  sourceAliases: false,
  sourceSymlinks: false,
  strictTemplates: true,
  skipLibCheck: false,
  result: 'success',
};
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/package-audit.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
