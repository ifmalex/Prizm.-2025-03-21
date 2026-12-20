const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const repo = path.resolve(__dirname, '../../..');
const { npmCommand } = require('../npm-command.cjs');
const { readManifest } = require('./manifest.cjs');
const npm = 'npm';
const stateFile = path.join(repo, 'dist/consumer-state.json');
const phase = process.argv.find(arg => arg.startsWith('--phase='))?.split('=')[1] || 'all';
const manifestArgument = process.argv.find(arg => arg.startsWith('--manifest='))?.slice('--manifest='.length);
const checks = [];
function run(command, args, cwd, extra = {}) {
  if (command === npm) [command, args] = npmCommand(args);
  console.log(`\nConsumer check: ${command} ${args.join(' ')}`);
  const start = Date.now();
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: {
      ...process.env,
      HUSKY: '0',
      CI: 'true',
      NX_DAEMON: 'false',
      NX_NO_CLOUD: 'true',
      NX_ISOLATE_PLUGINS: 'false',
      npm_config_strict_peer_deps: 'true',
      npm_config_legacy_peer_deps: 'false',
      ...extra,
    },
  });
  checks.push({
    command: [command, ...args],
    cwd,
    exitCode: result.status,
    seconds: Math.round((Date.now() - start) / 10) / 100,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(`Consumer command failed: ${command} ${args.join(' ')}`);
}
let state;
try {
  run(
    process.execPath,
    [
      'node_modules/typescript/bin/tsc',
      '--project',
      'tools/angular-migration/consumer/tsconfig.json',
      '--noEmit',
    ],
    repo
  );
  if (phase === 'all' || phase === 'prepare') {
    const work = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-consumer-'));
    const consumer = path.join(work, 'app');
    const manifestFile = manifestArgument
      ? path.resolve(manifestArgument)
      : path.join(work, 'packages/manifest.json');
    const packages = path.dirname(manifestFile);
    if (manifestArgument)
      run(
        process.execPath,
        [
          path.join(repo, 'tools/release/check.cjs'),
          `--version=${JSON.parse(fs.readFileSync(path.join(repo, 'package.json'), 'utf8')).version}`,
          `--manifest=${manifestFile}`,
        ],
        repo
      );
    else run(process.execPath, [path.join(__dirname, 'pack.cjs'), packages], repo);
    run(
      process.execPath,
      [
        path.join(repo, 'node_modules/@angular/cli/bin/ng.js'),
        'new',
        'prizm-consumer',
        '--directory=app',
        '--skip-install',
        '--skip-git',
        '--defaults',
        '--style=less',
        '--routing',
        '--package-manager=npm',
        '--standalone',
        '--zoneless=true',
        '--ssr=false',
      ],
      work
    );
    run(process.execPath, [path.join(__dirname, 'configure.cjs'), consumer, manifestFile], repo);
    run(npm, ['install', '--strict-peer-deps', '--no-audit', '--no-fund'], consumer);
    state = { root: consumer, packages, manifestFile, checks };
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2));
  } else state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  if (phase === 'prepare') process.exit(0);
  const consumer = state.root;
  const ng = ['node_modules/@angular/cli/bin/ng.js'];
  const build = label =>
    run(process.execPath, [...ng, 'build', `--configuration=${label}`, '--stats-json'], consumer);
  const browser = (setup = 'manual') =>
    run(
      process.execPath,
      [
        'node_modules/@playwright/test/cli.js',
        'test',
        '--config',
        'tools/angular-migration/consumer/playwright.config.cjs',
      ],
      repo,
      { PRIZM_CONSUMER_ROOT: consumer, PRIZM_CONSUMER_SETUP: setup }
    );
  run(process.execPath, ['tooling-smoke.cjs'], consumer);
  build('zoneless');
  build('zone');
  build('ssr');
  run(process.execPath, [...ng, 'test', '--watch=false'], consumer);
  browser();
  // The manual setup has already been tested. Verify that ng add supplies the styles itself.
  const styles = path.join(consumer, 'src/styles.less');
  fs.writeFileSync(
    styles,
    fs
      .readFileSync(styles, 'utf8')
      .split('\n')
      .filter(line => !line.startsWith('@import'))
      .join('\n')
  );
  run(
    process.execPath,
    [
      ...ng,
      'add',
      '@prizm-ui/install',
      '--skip-confirmation',
      '--project=prizm-consumer',
      '--install-icons=true',
    ],
    consumer
  );
  const manifest = readManifest(state.manifestFile || path.join(state.packages, 'manifest.json'));
  const installer = manifest.find(pkg => pkg.name === '@prizm-ui/install').filename;
  run(npm, ['install', installer, '--strict-peer-deps', '--no-audit', '--no-fund'], consumer);
  const angularFile = path.join(consumer, 'angular.json');
  let angular = JSON.parse(fs.readFileSync(angularFile, 'utf8'));
  angular.projects['prizm-consumer'].architect.build.options.browser = 'src/main.zone.ts';
  fs.writeFileSync(angularFile, JSON.stringify(angular, null, 2));
  run(
    process.execPath,
    [
      ...ng,
      'add',
      '@prizm-ui/install',
      '--skip-confirmation',
      '--project=prizm-consumer',
      '--install-icons=true',
    ],
    consumer
  );
  angular = JSON.parse(fs.readFileSync(angularFile, 'utf8'));
  angular.projects['prizm-consumer'].architect.build.options.browser = 'src/main.ts';
  fs.writeFileSync(angularFile, JSON.stringify(angular, null, 2));
  run(npm, ['ci', '--strict-peer-deps', '--no-audit', '--no-fund'], consumer);
  run(process.execPath, ['tooling-smoke.cjs', '--after-ng-add'], consumer);
  build('zoneless');
  build('zone');
  build('ssr');
  run(
    process.execPath,
    [
      path.join(__dirname, 'audit.cjs'),
      consumer,
      state.manifestFile || path.join(state.packages, 'manifest.json'),
    ],
    repo
  );
  browser('ng-add');
  state.result = 'success';
} catch (error) {
  console.error(error);
  if (state) state.result = 'failed';
  process.exitCode = 1;
} finally {
  if (state) {
    state.checks = [...(state.checks === checks ? [] : state.checks), ...checks];
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n');
  }
}
