const fs = require('node:fs');
const path = require('node:path');
const { builtinModules } = require('node:module');
const semver = require('semver');
const root = path.resolve(__dirname, '../..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function files(dir) {
  return fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? files(full) : [full];
      })
    : [];
}
const sources = files(path.join(root, 'libs'))
  .filter(f => path.basename(f) === 'package.json')
  .map(file => ({ file, pkg: read(file) }))
  .filter(({ pkg }) => pkg.name?.startsWith('@prizm-ui/'));
const built = new Map(
  files(path.join(root, 'dist/libs'))
    .filter(f => path.basename(f) === 'package.json')
    .map(file => ({ file, pkg: read(file) }))
    .filter(({ pkg }) => pkg.name?.startsWith('@prizm-ui/'))
    .map(item => [item.pkg.name, item])
);
const errors = [];
const results = [];
const fail = message => errors.push(message);
function checkTarget(dir, target, label) {
  if (typeof target === 'string') {
    if (!target.includes('*') && !fs.existsSync(path.resolve(dir, target)))
      fail(`${label}: missing ${target}`);
  } else if (target && typeof target === 'object')
    Object.values(target).forEach(v => checkTarget(dir, v, label));
}
for (const { file, pkg } of sources) {
  const output = built.get(pkg.name);
  if (!output) {
    fail(`${pkg.name}: build missing`);
    continue;
  }
  const dir = path.dirname(output.file);
  for (const field of [
    'main',
    'module',
    'typings',
    'types',
    'exports',
    'schematics',
    'generators',
    'executors',
  ])
    checkTarget(dir, output.pkg[field], `${pkg.name} ${field}`);
  const declared = { ...pkg.dependencies, ...pkg.peerDependencies };
  const external = new Set();
  for (const source of files(path.dirname(file)).filter(
    f => f.endsWith('.ts') && !/\.(spec|test)\.ts$/.test(f) && !f.endsWith('test-setup.ts')
  )) {
    const text = fs.readFileSync(source, 'utf8');
    for (const match of text.matchAll(/(?:from\s+|import\s*\(|require\s*\()\s*['"]([^'"]+)/g)) {
      const spec = match[1];
      if (spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('node:')) continue;
      const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
      if (builtinModules.includes(name) || name === pkg.name) continue;
      external.add(name);
      if (!declared[name]) fail(`${pkg.name}: undeclared ${name}`);
      const internal = built.get(name);
      if (internal && spec !== name && !internal.pkg.exports?.['.' + spec.slice(name.length)])
        fail(`${pkg.name}: missing internal export ${spec}`);
    }
  }
  for (const [name, range] of Object.entries(declared)) {
    let version = built.get(name)?.pkg.version;
    if (!version) {
      const manifest = path.join(root, 'node_modules', name, 'package.json');
      if (fs.existsSync(manifest)) version = read(manifest).version;
    }
    if (!version || !semver.satisfies(version, range))
      fail(`${pkg.name}: ${name}@${version} outside ${range}`);
  }
  for (const field of ['schematics', 'generators', 'executors'])
    if (pkg[field]) {
      const collection = path.resolve(dir, pkg[field]);
      if (fs.existsSync(collection))
        for (const entry of Object.values(read(collection)[field] ?? {})) {
          for (const key of ['factory', 'implementation', 'schema'])
            if (entry[key]) {
              const target = entry[key].split('#')[0];
              if (
                !['', '.js', '.json'].some(ext =>
                  fs.existsSync(path.resolve(path.dirname(collection), target + ext))
                )
              )
                fail(`${pkg.name}: missing ${field} ${target}`);
            }
        }
    }
  results.push({
    name: pkg.name,
    externalDependencies: [...external].sort(),
    exports: Object.keys(output.pkg.exports ?? {}).length,
  });
}
for (const [name, rel] of [
  ['@prizm-ui/theme', 'src/styles/styles.less'],
  ['@prizm-ui/theme', 'src/styles/fonts/Inter-Regular.woff2'],
  ['@prizm-ui/components', 'src/styles/styles.less'],
  ['@prizm-ui/components', 'src/styles/icons/icons.less'],
  ['@prizm-ui/icons', 'src/styles/icons-base/prizm-base-icons.css'],
  ['@prizm-ui/icons', 'src/styles/icons-full/prizm-full-icons.woff2'],
]) {
  const item = built.get(name);
  if (!item || !fs.existsSync(path.join(path.dirname(item.file), rel))) fail(`${name}: missing asset ${rel}`);
}
console.log(JSON.stringify({ packages: results.length, results, errors }, null, 2));
if (errors.length) process.exitCode = 1;
