const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { npmCommand } = require('./npm-command.cjs');

test('npm CLI invocation preserves paths and arguments without a command shell', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm npm cli '));
  try {
    const cli = path.join(dir, 'npm-cli.js');
    fs.writeFileSync(cli, 'process.stdout.write(JSON.stringify(process.argv.slice(2)));');
    const args = ['pack', 'file:package with spaces.tgz', '--tag=next;literal', 'quote"value'];
    const [executable, parameters] = npmCommand(args, { npm_execpath: cli, PATH: '' });
    assert.equal(executable, process.execPath);
    assert.equal(parameters[0], fs.realpathSync(cli));
    const result = spawnSync(executable, parameters, { encoding: 'utf8' });
    assert.equal(result.status, 0);
    assert.deepEqual(JSON.parse(result.stdout), args);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
