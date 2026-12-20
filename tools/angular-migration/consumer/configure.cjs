const fs = require('node:fs');
const path = require('node:path');
const consumer = path.resolve(process.argv[2]);
const manifest = require('./manifest.cjs').readManifest(process.argv[3]);
const root = path.resolve(__dirname, '../../..');
if (consumer.startsWith(root + path.sep)) throw Error('Consumer must be outside the monorepo');
const read = name => JSON.parse(fs.readFileSync(path.join(consumer, name), 'utf8'));
const write = (name, value) =>
  fs.writeFileSync(path.join(consumer, name), JSON.stringify(value, null, 2) + '\n');
const pkg = read('package.json');
// The pinned Angular build dependency has an incompatible optional WASM peer; retain the verified scoped fix.
pkg.overrides = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).overrides;
for (const key of Object.keys(pkg.dependencies))
  if (key.startsWith('@angular/')) pkg.dependencies[key] = '22.3.2';
pkg.dependencies['@angular/platform-server'] = '22.3.2';
pkg.dependencies['@angular/ssr'] = '22.3.0';
pkg.dependencies['@angular/cdk'] = '22.3.2';
pkg.dependencies['@angular/animations'] = '22.3.2';
pkg.dependencies['zone.js'] = '0.15.1';
pkg.dependencies.rxjs = '7.8.1';
Object.assign(pkg.devDependencies, {
  '@angular/cli': '22.3.0',
  '@angular/build': '22.3.0',
  '@angular/compiler-cli': '22.3.2',
  typescript: '6.0.3',
  '@types/node': '22.20.7',
  '@nx/devkit': '24.1.1',
  nx: '24.1.1',
});
for (const item of manifest) pkg.dependencies[item.name] = 'file:' + item.filename;
write('package.json', pkg);
function copy(dir, relative = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.join(relative, entry.name);
    if (entry.isDirectory()) copy(path.join(dir, entry.name), rel);
    else {
      const dest = path.join(consumer, rel.replace(/\.template$/, ''));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(dir, entry.name), dest);
    }
  }
}
copy(path.join(__dirname, 'fixture'));
// Strengthen the generated compiler settings; keep the default Angular 22 bootstrap and strategy.
const ts = require('typescript').parseConfigFileTextToJson(
  'tsconfig.json',
  fs.readFileSync(path.join(consumer, 'tsconfig.json'), 'utf8')
).config;
ts.compilerOptions.strict = true;
ts.compilerOptions.skipLibCheck = false;
ts.angularCompilerOptions.strictTemplates = true;
write('tsconfig.json', ts);
const appTs = require('typescript').parseConfigFileTextToJson(
  'tsconfig.app.json',
  fs.readFileSync(path.join(consumer, 'tsconfig.app.json'), 'utf8')
).config;
appTs.exclude = [...(appTs.exclude || []), 'src/main.server.ts', 'src/main.ssr.ts', 'src/server.ts'];
write('tsconfig.app.json', appTs);
write('tsconfig.ssr.json', {
  extends: './tsconfig.app.json',
  compilerOptions: { types: ['node'] },
  exclude: ['src/**/*.spec.ts'],
});
const angular = read('angular.json');
angular.cli.cache = { enabled: false };
const build = angular.projects['prizm-consumer'].architect.build;
build.configurations.zoneless = { ...build.configurations.production, outputPath: 'dist/zoneless' };
build.configurations.zone = {
  ...build.configurations.production,
  browser: 'src/main.zone.ts',
  index: { input: 'src/index.zone.html', output: 'index.html' },
  outputPath: 'dist/zone',
};
build.configurations.ssr = {
  ...build.configurations.production,
  browser: 'src/main.ssr.ts',
  tsConfig: 'tsconfig.ssr.json',
  server: 'src/main.server.ts',
  ssr: { entry: 'src/server.ts' },
  outputMode: 'server',
  outputPath: 'dist/ssr',
  security: { allowedHosts: ['127.0.0.1', 'localhost'] },
};
write('angular.json', angular);
fs.writeFileSync(
  path.join(consumer, '.prizm-consumer-fixture'),
  JSON.stringify(
    { repository: root, packages: manifest.map(p => ({ name: p.name, integrity: p.integrity })) },
    null,
    2
  )
);
console.log('Configured independent Angular 22 consumer:', consumer);
