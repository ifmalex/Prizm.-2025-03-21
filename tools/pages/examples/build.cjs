const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { npmCommand } = require('../../angular-migration/npm-command.cjs');
const root = path.resolve(__dirname, '../../..');
const pilot = path.join(root, 'examples/accordnik');
const demos = path.join(root, 'apps/doc/src/app/components');
const base = process.argv[2];
if (!/^\/[A-Za-z0-9._-]+\/$/.test(base)) throw Error('Invalid Pages path');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-examples-'));
const project = path.join(temp, 'examples');
const archive = path.join(temp, 'examples.tar.gz');
const write = (file, value) => fs.writeFileSync(path.join(project, file), value);
const json = (file, value) => write(file, JSON.stringify(value, null, 2) + '\n');
const copy = (from, to) => fs.copyFileSync(from, path.join(project, to));
try {
  for (const dir of ['src', 'tools']) fs.mkdirSync(path.join(project, dir), { recursive: true });
  for (const file of [
    'package-lock.json',
    'release-lock.json',
    '.npmrc',
    'tsconfig.app.json',
    'tools/vendor.mjs',
    'tools/audit-packages.mjs',
  ]) {
    copy(path.join(pilot, file), file);
  }
  const pkg = require(path.join(pilot, 'package.json'));
  pkg.name = 'prizm-forge-examples';
  pkg.description = 'Prizm Forge Angular 22 examples';
  pkg.scripts = Object.fromEntries(
    ['start', 'build', 'vendor:fetch', 'verify:packages'].map(k => [k, pkg.scripts[k]])
  );
  json('package.json', pkg);
  const lock = require(path.join(pilot, 'package-lock.json'));
  lock.name = lock.packages[''].name = pkg.name;
  json('package-lock.json', lock);
  const ts = require('typescript');
  const config = ts.readConfigFile(path.join(pilot, 'tsconfig.json'), ts.sys.readFile).config;
  config.references = [{ path: './tsconfig.app.json' }];
  json('tsconfig.json', config);
  const angular = require(path.join(pilot, 'angular.json'));
  const app = angular.projects.accordnik;
  delete app.architect.test;
  app.architect.build.options.assets = app.architect.build.options.assets.filter(
    asset => asset.input !== 'public'
  );
  for (const [mode, options] of Object.entries(app.architect.serve.configurations))
    options.buildTarget = 'examples:build:' + mode;
  angular.projects = { examples: app };
  json('angular.json', angular);
  for (const file of ['main.ts', 'accordion-preview.ts', 'cron-preview.ts', 'styles.less'])
    copy(path.join(__dirname, file + '.template'), 'src/' + file);
  copy(path.join(__dirname, 'README.md'), 'README.md');
  write(
    'src/index.html',
    '<!doctype html><html lang="ru"><head><meta charset="utf-8"><base href="/"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Prizm Forge · Angular 22</title></head><body><app-root></app-root></body></html>'
  );
  for (const source of [
    'cron/examples/base/cron-base-example',
    'accordion/examples/accordion-basic-example/accordion-basic-example',
  ]) {
    for (const ext of ['ts', 'html', 'less']) {
      const file = source + '.component.' + ext;
      if (ext !== 'less' || fs.existsSync(path.join(demos, file)))
        copy(path.join(demos, file), 'src/' + path.basename(file));
    }
  }
  execFileSync('tar', ['-czf', archive, 'examples'], { cwd: temp });
  // Build the downloadable sources outside the workspace with the verified release archives.
  fs.cpSync(path.join(pilot, 'vendor/prizm-forge'), path.join(project, 'vendor/prizm-forge'), {
    recursive: true,
  });
  for (const args of [
    ['ci', '--strict-peer-deps', '--no-audit', '--no-fund'],
    ['run', 'verify:packages'],
    ['run', 'build', '--', '--base-href=' + base + 'examples/'],
  ]) {
    execFileSync(...npmCommand(args), { cwd: project, stdio: 'inherit' });
  }
  const target = path.join(root, 'dist/apps/doc/examples');
  fs.cpSync(path.join(project, 'dist/examples/browser'), target, {
    recursive: true,
    force: false,
    errorOnExist: true,
  });
  fs.copyFileSync(archive, path.join(target, 'examples.tar.gz'));
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
