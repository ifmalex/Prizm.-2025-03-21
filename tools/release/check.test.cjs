const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const tar = require('tar-stream');
const { createGzip } = require('node:zlib');
const { pipeline } = require('node:stream/promises');
const { checkPackage, checkTree, checkArchives, checkTargets } = require('./check.cjs');
const { readManifest } = require('../angular-migration/consumer/manifest.cjs');
const version = '6.0.0-next.0';
const names = new Set(['@prizm-ui/core', '@prizm-ui/components']);
const license = fs.readFileSync(path.resolve(__dirname, '../../LICENSE'), 'utf8');

async function fixture(run) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-release-test-'));
  try {
    await run(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}
const write = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value));
};
async function archives(root, change = row => row, notice = license) {
  const rows = [];
  for (const name of names) {
    const pkg = { name, version, license: 'MIT', peerDependencies: { '@prizm-ui/core': version } };
    const filename = name.slice(1).replace('/', '-') + '.tgz';
    const stream = tar.pack();
    stream.entry({ name: 'package/package.json' }, JSON.stringify(change(pkg)));
    if (notice !== null) stream.entry({ name: 'package/LICENSE' }, notice);
    stream.finalize();
    await pipeline(stream, createGzip(), fs.createWriteStream(path.join(root, filename)));
    const bytes = fs.readFileSync(path.join(root, filename));
    rows.push({
      name,
      version,
      filename,
      integrity: 'sha512-' + crypto.createHash('sha512').update(bytes).digest('base64'),
      shasum: crypto.createHash('sha1').update(bytes).digest('hex'),
    });
  }
  write(path.join(root, 'manifest.json'), rows);
  return rows;
}

test('release packages explicitly admit the same prerelease and reject legacy or mismatched peers', () => {
  assert.doesNotThrow(() =>
    checkPackage(
      { name: 'consumer', version, license: 'MIT', peerDependencies: { '@prizm-ui/core': version } },
      version,
      names
    )
  );
  for (const range of ['^5.8.0', '^6.0.0', '*', '^5.8.0 || ^6.0.0-next.0'])
    assert.throws(
      () =>
        checkPackage(
          { name: 'consumer', version, license: 'MIT', peerDependencies: { '@prizm-ui/core': range } },
          version,
          names
        ),
      /does not start/
    );
  assert.throws(() => checkPackage({ name: 'consumer', version: '5.8.0' }, version, names), /expected/);
});

test('optional internal dependencies and private package flags are release gates too', () => {
  assert.throws(
    () =>
      checkPackage(
        { name: 'consumer', version, license: 'MIT', optionalDependencies: { '@prizm-ui/core': '^5.8.0' } },
        version,
        names
      ),
    /optionalDependencies/
  );
  assert.throws(() => checkPackage({ name: 'consumer', version, private: true }, version, names), /private/);
});

test('source, lockfile and all fourteen outputs must agree; missing outputs and stale locks fail', async () => {
  await fixture(async root => {
    write(path.join(root, 'package.json'), { version });
    write(path.join(root, 'package-lock.json'), { version, packages: { '': { version } } });
    for (let i = 0; i < 14; i++) {
      const pkg = { name: `@prizm-ui/package-${i}`, version, license: 'MIT' };
      write(path.join(root, 'libs', String(i), 'package.json'), pkg);
      write(path.join(root, 'dist/libs', String(i), 'package.json'), pkg);
    }
    assert.equal(checkTree(root, version).size, 14);
    fs.unlinkSync(path.join(root, 'dist/libs/0/package.json'));
    assert.throws(() => checkTree(root, version), /Missing or duplicate/);
    write(path.join(root, 'package-lock.json'), { version: '5.8.0' });
    assert.throws(() => checkTree(root, version), /lock/);
    assert.throws(() => checkTree(root, '5.8.0'), /newer than legacy/);
  });
});

test('checks actual gzip tar contents and produces portable SHA256 checksums', async () => {
  await fixture(async root => {
    await archives(root);
    const sums = await checkArchives(path.join(root, 'manifest.json'), version, names);
    assert.equal(sums.trim().split('\n').length, 2);
    assert.match(sums, /^[a-f0-9]{64}  prizm-ui-core.tgz\n/);
  });
});

test('rejects altered archive bytes even when metadata versions match', async () => {
  await fixture(async root => {
    const rows = await archives(root);
    fs.appendFileSync(path.join(root, rows[0].filename), 'changed');
    await assert.rejects(
      checkArchives(path.join(root, 'manifest.json'), version, names),
      /Integrity mismatch/
    );
  });
});

test('rejects missing license metadata and missing or changed notices despite valid archive hashes', async () => {
  await fixture(async root => {
    await archives(root, pkg => ({ ...pkg, license: undefined }));
    await assert.rejects(checkArchives(path.join(root, 'manifest.json'), version, names), /MIT license/);
    for (const notice of [null, 'MIT', license.replace('Zyfra LLC', 'Someone else')]) {
      await archives(root, pkg => pkg, notice);
      await assert.rejects(
        checkArchives(path.join(root, 'manifest.json'), version, names),
        /LICENSE must preserve/
      );
    }
  });
});

test('rejects stale manifests inside an archive even with valid checksums', async () => {
  await fixture(async root => {
    await archives(root, pkg => ({ ...pkg, version: '5.8.0' }));
    await assert.rejects(checkArchives(path.join(root, 'manifest.json'), version, names), /expected/);
  });
});

test('rejects duplicate packages, incomplete releases, nonportable and escaping archive paths', async () => {
  await fixture(async root => {
    const rows = await archives(root);
    const file = path.join(root, 'manifest.json');
    write(file, [rows[0], rows[0]]);
    await assert.rejects(checkArchives(file, version, names), /duplicate/);
    write(file, [rows[0]]);
    await assert.rejects(checkArchives(file, version, names), /Incomplete/);
    for (const filename of ['/absolute/pkg.tgz', '../pkg.tgz', 'C:\\pkg.tgz']) {
      write(file, [{ ...rows[0], filename }, rows[1]]);
      await assert.rejects(checkArchives(file, version, names), /portable/);
    }
  });
});

test('rejects a correctly hashed archive with the wrong package identity', async () => {
  await fixture(async root => {
    await archives(root, pkg => ({ ...pkg, name: '@foreign/package' }));
    await assert.rejects(
      checkArchives(path.join(root, 'manifest.json'), version, names),
      /identity mismatch/
    );
  });
});

test('consumer resolves downloaded relative archives beside the manifest, not against its cwd', async () => {
  await fixture(async root => {
    const file = path.join(root, 'manifest.json');
    const rows = Array.from({ length: 14 }, (_, i) => ({ name: `@prizm-ui/${i}`, filename: `${i}.tgz` }));
    rows[1].filename = path.join(root, 'absolute.tgz');
    write(file, rows);
    const resolved = readManifest(file);
    assert.equal(resolved[0].filename, path.join(root, '0.tgz'));
    assert.equal(resolved[1].filename, rows[1].filename);
    write(file, [rows[0], rows[0]]);
    assert.throws(() => readManifest(file), /fourteen distinct/);
  });
});

test('rejects package exports removed by npm pack even when built manifests and digests look valid', async () => {
  await fixture(async root => {
    await archives(root, pkg => ({
      ...pkg,
      exports: { '.': { types: './missing.d.ts', default: './missing.js' } },
    }));
    await assert.rejects(
      checkArchives(path.join(root, 'manifest.json'), version, names),
      /archive target missing/
    );
  });
});

test('archive target matching preserves literal dots and supports style wildcard exports', () => {
  const pkg = { name: '@prizm-ui/core', types: './index.d.ts', exports: { './styles/*': './styles/*' } };
  assert.doesNotThrow(() => checkTargets(pkg, new Set(['package/index.d.ts', 'package/styles/main.less'])));
  assert.throws(
    () => checkTargets(pkg, new Set(['package/indexXdXts', 'package/styles/main.less'])),
    /target missing/
  );
  assert.throws(() => checkTargets({ name: pkg.name, types: '../outside.d.ts' }, new Set()), /escaping/);
});
