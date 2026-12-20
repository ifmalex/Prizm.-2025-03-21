const { test } = require('node:test');
const assert = require('node:assert/strict');
const { pagesEnabled } = require('./status.cjs');
const repository = 'ifmalex/Prizm.-2025-03-21';

test('only enabled Pages metadata admits deployment; disabled is an explicit deferred result', async () => {
  for (const enabled of [false, true]) {
    assert.equal(
      await pagesEnabled(repository, async url => {
        assert.equal(url, `https://api.github.com/repos/${repository}`);
        return { ok: true, json: async () => ({ full_name: repository, has_pages: enabled }) };
      }),
      enabled
    );
  }
});

test('API errors are failures rather than silently skipped deployments', async () => {
  await assert.rejects(
    pagesEnabled(repository, async () => ({ ok: false, status: 403 })),
    /HTTP 403/
  );
});

test('wrong repository or malformed metadata cannot enable deployment', async () => {
  for (const data of [{ full_name: 'foreign/repository', has_pages: true }, { full_name: repository }])
    await assert.rejects(
      pagesEnabled(repository, async () => ({ ok: true, json: async () => data })),
      /Unexpected/
    );
  await assert.rejects(
    pagesEnabled('../foreign', async () => {
      throw Error('must not fetch');
    }),
    /Invalid repository/
  );
});
