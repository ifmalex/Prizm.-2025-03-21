const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = fs.realpathSync(process.argv[2]);
const manifest = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const repository = fs.realpathSync(path.resolve(__dirname, '../../..'));
assert(!root.startsWith(repository + path.sep));
const read = name => JSON.parse(fs.readFileSync(path.join(root, name), 'utf8'));
const config = ts.parseConfigFileTextToJson(
  'tsconfig.json',
  fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8')
).config;
assert.equal(config.compilerOptions.strict, true);
assert.equal(config.compilerOptions.skipLibCheck, false);
assert.equal(config.angularCompilerOptions.strictTemplates, true);
assert(!config.compilerOptions.paths);
assert(!config.compilerOptions.baseUrl);
const lock = read('package-lock.json');
let installed = 0;
for (const pkg of manifest) {
  const entry = lock.packages[`node_modules/${pkg.name}`];
  if (pkg.name === '@prizm-ui/install') {
    assert(!entry, 'Temporary installer must be removed after ng add');
    continue;
  }
  assert(entry, `Missing ${pkg.name}`);
  assert.equal(entry.integrity, pkg.integrity, `${pkg.name} is not the tested tarball`);
  assert(entry.resolved.startsWith('file:'), `${pkg.name} resolved from registry`);
  const dir = path.join(root, 'node_modules', pkg.name);
  assert(!fs.lstatSync(dir).isSymbolicLink());
  assert(fs.realpathSync(dir).startsWith(path.join(root, 'node_modules') + path.sep));
  installed++;
}
const builds = [];
for (const mode of ['zoneless', 'zone']) {
  const stats = read(`dist/${mode}/browser-stats.json`);
  const inputs = Object.keys(stats.inputs);
  assert(inputs.some(file => file.includes('node_modules/@prizm-ui/components/')));
  assert(inputs.every(file => !file.includes(repository + '/libs/')));
  const zoneIncluded = inputs.some(file => file.includes('node_modules/zone.js/'));
  assert.equal(zoneIncluded, mode === 'zone');
  builds.push({
    mode,
    installedPackageInputs: inputs.filter(file => file.includes('node_modules/@prizm-ui/')).length,
    zoneIncluded,
  });
}
console.log(
  JSON.stringify(
    {
      installedTarballPackages: installed,
      temporaryInstallerRemoved: true,
      noSourceAliases: true,
      noSourceSymlinks: true,
      strictTemplates: true,
      skipLibCheck: false,
      allTarballIntegritiesMatch: true,
      builds,
    },
    null,
    2
  )
);
