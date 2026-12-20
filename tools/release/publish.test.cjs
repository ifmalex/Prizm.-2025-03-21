const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { verifyTrigger, publishRelease } = require('./publish.cjs');
const { loadConfig } = require('./config.cjs');
const repository = 'ifmalex/Prizm.-2025-03-21';
const sha = 'a'.repeat(40);
const run = {
  id: 123,
  name: 'Angular 22 checks',
  path: '.github/workflows/angular22.yml',
  event: 'push',
  head_branch: 'main',
  head_repository: { full_name: repository },
  head_sha: sha,
  status: 'completed',
  conclusion: 'success',
};
test('only the successful push matrix of this fork and its exact checked-out commit can publish', () => {
  const event = { repository: { full_name: repository }, workflow_run: run };
  assert.equal(verifyTrigger(event, repository, sha), run);
  for (const change of [
    { event: 'pull_request' },
    { head_branch: 'codex/other' },
    { head_repository: { full_name: 'zyfra/Prizm' } },
    { head_sha: 'b'.repeat(40) },
    { conclusion: 'failure' },
    { path: '.github/workflows/other.yml' },
    { status: 'in_progress' },
  ])
    assert.throws(() => verifyTrigger({ ...event, workflow_run: { ...run, ...change } }, repository, sha));
  assert.throws(() => verifyTrigger(event, 'zyfra/Prizm', sha));
});

test('release config admits the selected prerelease, rejects stale versions and mismatched flags', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-config-'));
  try {
    fs.mkdirSync(path.join(root, 'tools/release'), { recursive: true });
    fs.mkdirSync(path.join(root, 'docs/releases'), { recursive: true });
    const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value));
    write('package.json', { version: '6.0.0-forge.0' });
    fs.writeFileSync(path.join(root, 'docs/releases/6.0.0-forge.0.md'), 'Release notes');
    write('tools/release/config.json', { version: '6.0.0-forge.0', prerelease: true });
    assert.equal(loadConfig(root).tag, 'v6.0.0-forge.0');
    for (const config of [
      { version: '5.8.0', prerelease: false },
      { version: '6.0.0-forge.0', prerelease: false },
      { version: '6.0.0', prerelease: true },
      { version: 'v6.0.0-forge.0', prerelease: true },
      { version: '6.0.0-forge.0+build', prerelease: true },
      { version: '6.0.0-forge.1', prerelease: true },
    ]) {
      write('tools/release/config.json', config);
      assert.throws(() => loadConfig(root));
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

async function fixture(options, check) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'forge-publish-'));
  const notesFile = path.join(root, 'notes.md');
  fs.writeFileSync(notesFile, 'Prizm Forge notes');
  const release = { tag: 'v6.0.0-forge.0', name: 'Prizm Forge', prerelease: true, notesFile };
  const files = new Map([
    ['package.tgz', Buffer.from('archive')],
    ['SHA256SUMS', Buffer.from('checksum')],
  ]);
  const base = `/repos/${repository}`;
  const calls = [];
  const assets = options.existingAssets || [];
  let published = options.existingRelease || null;
  let tag = options.tag || null;
  const request = async (endpoint, config = {}) => {
    calls.push({ endpoint, ...config });
    const method = config.method || 'GET';
    if (endpoint === `${base}/releases/tags/${release.tag}`) return published;
    if (endpoint === `${base}/git/ref/tags/${release.tag}`) return tag;
    if (method === 'POST' && endpoint === `${base}/git/refs`) {
      assert.equal(config.body.sha, sha);
      tag = { object: { type: 'commit', sha } };
      return tag;
    }
    if (method === 'POST' && endpoint === `${base}/releases`) {
      assert.equal(config.body.draft, true);
      assert.equal(config.body.target_commitish, sha);
      assert.match(config.body.body, /actions\/runs\/123/);
      published = {
        id: 9,
        draft: true,
        target_commitish: sha,
        tag_name: release.tag,
        upload_url: `https://uploads.github.com${base}/releases/9/assets{?name,label}`,
      };
      return published;
    }
    if (endpoint === `${base}/releases/9/assets?per_page=100`) return assets;
    if (method === 'POST' && endpoint.startsWith('https://uploads.github.com')) {
      const name = new URL(endpoint).searchParams.get('name');
      assets.push({ id: assets.length + 1, name, size: config.body.length });
      return assets.at(-1);
    }
    if (config.binary) {
      const asset = assets.find(asset => endpoint.endsWith('/' + asset.id));
      return options.corrupt ? Buffer.from('corrupt') : files.get(asset.name);
    }
    if (method === 'PATCH') {
      assert.equal(calls.filter(call => call.binary).length, files.size);
      return {
        draft: false,
        tag_name: release.tag,
        prerelease: config.body.prerelease,
        html_url: 'https://github.com/release',
      };
    }
    throw Error('Unexpected request: ' + endpoint);
  };
  try {
    await check({ request, args: { repository, sha, release, files, run }, calls });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('creates a draft, uploads every asset and reads back its bytes before making it public', async () => {
  await fixture({}, async ({ request, args, calls }) => {
    assert.equal((await publishRelease(request, args)).result, 'published');
    assert.equal(calls.at(-1).method, 'PATCH');
    assert.equal(calls.at(-1).body.make_latest, 'false');
    assert.equal(calls.filter(call => call.method === 'POST').length, 4);
  });
});

test('only the verified stable release becomes Latest', async () => {
  await fixture({}, async ({ request, args, calls }) => {
    Object.assign(args.release, { tag: 'v6.0.0', prerelease: false });
    assert.equal((await publishRelease(request, args)).result, 'published');
    assert.equal(calls.find(call => call.body?.draft)?.body.make_latest, 'false');
    assert.deepEqual(calls.at(-1).body, { draft: false, prerelease: false, make_latest: 'true' });
  });
});

test('corrupt uploaded bytes leave the release as an unpublished draft', async () => {
  await fixture({ corrupt: true }, async ({ request, args, calls }) => {
    await assert.rejects(publishRelease(request, args), /bytes differ/);
    assert.equal(
      calls.some(call => call.method === 'PATCH'),
      false
    );
  });
});

test('a tag collision fails before uploading or modifying the existing tag', async () => {
  await fixture(
    { tag: { object: { type: 'commit', sha: 'b'.repeat(40) } } },
    async ({ request, args, calls }) => {
      await assert.rejects(publishRelease(request, args), /different commit/);
      assert.equal(
        calls.some(call => call.method),
        false
      );
    }
  );
});

test('an already public version is left unchanged on later main runs', async () => {
  await fixture(
    { existingRelease: { draft: false, html_url: 'https://github.com/release' } },
    async ({ request, args, calls }) => {
      assert.equal((await publishRelease(request, args)).result, 'already-published');
      assert.equal(calls.length, 1);
    }
  );
});

test('a draft from another source commit is never reused', async () => {
  await fixture(
    { existingRelease: { draft: true, target_commitish: 'b'.repeat(40) } },
    async ({ request, args, calls }) => {
      await assert.rejects(publishRelease(request, args), /different source/);
      assert.equal(calls.length, 1);
    }
  );
});

test('a partial same-source draft resumes without replacing existing assets', async () => {
  await fixture(
    {
      existingRelease: {
        id: 9,
        draft: true,
        target_commitish: sha,
        tag_name: 'v6.0.0-forge.0',
        upload_url: `https://uploads.github.com/repos/${repository}/releases/9/assets{?name,label}`,
      },
      tag: { object: { type: 'commit', sha } },
      existingAssets: [{ id: 1, name: 'package.tgz', size: 7 }],
    },
    async ({ request, args, calls }) => {
      assert.equal((await publishRelease(request, args)).result, 'published');
      assert.equal(calls.filter(call => call.endpoint.startsWith('https://uploads.github.com')).length, 1);
    }
  );
});

test('unexpected draft attachments are rejected without deleting or replacing them', async () => {
  await fixture(
    { existingAssets: [{ id: 1, name: 'foreign.tgz', size: 7 }] },
    async ({ request, args, calls }) => {
      await assert.rejects(publishRelease(request, args), /Unexpected asset/);
      assert.equal(
        calls.some(call => call.method === 'PATCH' || call.method === 'DELETE'),
        false
      );
    }
  );
});
