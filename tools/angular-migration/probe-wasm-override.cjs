// Manual release check. Resolve each manifest twice without reusing a lockfile or node_modules.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { npmCommand } = require('./npm-command.cjs');

const binding = '@oxc-parser/binding-wasm32-wasi';
const root = path.resolve(__dirname, '../..');
const directories = [root, path.join(root, 'examples/accordnik'), ...process.argv.slice(2)];

function resolveManifest(pkg) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-wasm-'));
  try {
    fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify(pkg));
    const args = [
      'install',
      '--strict-peer-deps',
      '--legacy-peer-deps=false',
      '--force=false',
      '--package-lock-only',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
    ];
    const result = spawnSync(...npmCommand(args), { cwd, encoding: 'utf8' });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(result.stderr || 'npm install failed');
    const lock = JSON.parse(fs.readFileSync(path.join(cwd, 'package-lock.json'), 'utf8'));
    const versions = Object.entries(lock.packages)
      .filter(([name]) => name === 'node_modules/' + binding || name.endsWith('/node_modules/' + binding))
      .map(([, info]) => info.version);
    if (!versions.length) throw new Error('WASM binding absent from lockfile. Check the toolchain manually.');
    return versions.join(', ');
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

for (const directory of directories) {
  const pkg = JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'));
  if (!pkg.overrides?.[binding]) throw new Error('Missing scoped override in ' + directory);
  for (const deps of [pkg.dependencies, pkg.devDependencies]) {
    for (const [name, spec] of Object.entries(deps ?? {})) {
      if (!spec.startsWith('file:')) continue;
      const file = path.resolve(directory, spec.slice(5));
      if (!fs.statSync(file).isFile()) throw new Error('Expected package archive ' + file);
      deps[name] = 'file:' + file;
    }
  }

  console.log(directory, 'with override', resolveManifest(pkg));
  delete pkg.overrides[binding];
  try {
    console.log(directory, 'without override', resolveManifest(pkg));
  } catch (error) {
    // Network failures and unrelated dependency conflicts must remain visible.
    const lines = error.message.split('\n');
    const peer = lines.find(
      line => line.includes('peer @emnapi/') && line.includes('@napi-rs/wasm-runtime@')
    );
    if (!peer || !error.message.includes('ERESOLVE') || !error.message.includes(binding)) throw error;
    console.error(directory, 'without override: ERESOLVE', peer);
    process.exitCode = 2;
  }
}
