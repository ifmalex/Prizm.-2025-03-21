const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lazyRoutes, prepare } = require('./prepare.cjs');

function fixture(run) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-pages-'));
  try {
    fs.writeFileSync(
      path.join(directory, 'index.html'),
      '<base href="/fork/"><prizm-doc-root></prizm-doc-root>'
    );
    return run(directory);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

test('collects actual lazy routes with nested prefixes without executing Angular imports', () => {
  fixture(directory => {
    const file = path.join(directory, 'routes.ts');
    fs.writeFileSync(
      file,
      `const routes = [{path: 'group', children: [
      {path: 'child', loadChildren: () => import('unavailable-module')},
      {path: 'redirect', redirectTo: 'child'}]},
      {path: 'other/deep', loadChildren: () => import('another-unavailable-module')}];`
    );
    assert.deepEqual(lazyRoutes(file), ['/group/child', '/other/deep']);
  });
});

test('writes real deep entries with the original base href and a separate 404 document', () => {
  fixture(directory => {
    assert.deepEqual(prepare(directory, '/fork/', ['/group/child', '/group/child', '/other']), [
      '/group/child',
      '/other',
    ]);
    const html = fs.readFileSync(path.join(directory, 'index.html'), 'utf8');
    assert.equal(fs.readFileSync(path.join(directory, 'group/child/index.html'), 'utf8'), html);
    assert.equal(fs.readFileSync(path.join(directory, '404.html'), 'utf8'), html);
    assert.equal(JSON.parse(fs.readFileSync(path.join(directory, 'pages-routes.json'))).basePath, '/fork/');
  });
});

test('rejects a root deployment pretending to be a repository deployment', () => {
  fixture(directory => assert.throws(() => prepare(directory, '/different/', ['/page']), /base href/));
});

test('rejects route traversal and output collisions', () => {
  fixture(directory => {
    assert.throws(() => prepare(directory, '/fork/', ['/../outside']), /Unsafe static route/);
    fs.mkdirSync(path.join(directory, 'assets'));
    assert.throws(() => prepare(directory, '/fork/', ['/assets']), /already exists/);
  });
});

test('does not deploy the upstream analytics counter with the fork', () => {
  fixture(directory => {
    fs.appendFileSync(
      path.join(directory, 'index.html'),
      '<script src="https://mc.yandex.ru/metrika/tag.js"></script>'
    );
    assert.throws(() => prepare(directory, '/fork/', []), /Upstream analytics/);
  });
});
