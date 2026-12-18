const { test } = require('node:test');
const assert = require('node:assert/strict');
const { linkedIssues, synchronize, githubApi } = require('./issue-status.cjs');
const repo = 'ifmalex/Prizm.-2025-03-21';
const event = { repository: { full_name: repo, default_branch: 'main' }, workflow_run: { id: 12 } };
function fixture(overrides = {}, prOverrides = {}, issueOverrides = {}, comments = []) {
  const writes = [];
  const run = {
    repository: { full_name: repo },
    path: '.github/workflows/angular22.yml',
    conclusion: 'success',
    event: 'pull_request',
    head_sha: 'abc',
    head_repository: { full_name: 'contributor/fork' },
    ...overrides,
  };
  const pr = {
    number: 3,
    state: 'open',
    body: 'Fixes #8',
    base: { ref: 'main', repo: { full_name: repo } },
    head: { sha: 'abc', repo: { full_name: 'contributor/fork' } },
    ...prOverrides,
  };
  const api = async (method, path, body) => {
    if (method !== 'GET') {
      writes.push({ method, path, body });
      return {};
    }
    if (path === '/actions/runs/12') return run;
    if (path === '/commits/abc/pulls') return [{ number: 3 }];
    if (path === '/pulls/3') return pr;
    if (path === '/issues/8') return { labels: [], ...issueOverrides };
    if (path === '/labels/ready' || path === '/labels/merged') return null;
    if (path === '/issues/8/comments') return comments;
    throw Error('Unexpected request: ' + path);
  };
  return { writes, api };
}
test('only explicit local closing references, never fenced code or foreign references', () => {
  assert.deepEqual(
    linkedIssues('Fixes #8. Closes #8. Resolves other/repo#9. `#7`\n```\nFixes #10\n```\n<!-- Fixes #11 -->'),
    [8]
  );
});
test('successful fork PR can receive metadata-only ready status', async () => {
  const f = fixture();
  await synchronize(event, f.api);
  assert(f.writes.some(x => x.path === '/issues/8/labels' && x.body.labels[0] === 'ready'));
  const comment = f.writes.find(x => x.path === '/issues/8/comments');
  assert.match(comment.body.body, /pull\/3/);
  assert.match(comment.body.body, /runs\/12/);
});
for (const [name, run, pr, issue] of [
  ['failed CI', { conclusion: 'failure' }],
  ['foreign repository', { repository: { full_name: 'other/repo' } }],
  ['different workflow', { path: '.github/workflows/other.yml' }],
  ['stale PR head', {}, { head: { sha: 'newer' } }],
  ['another fork using the same commit', {}, { head: { sha: 'abc', repo: { full_name: 'different/fork' } } }],
  ['another PR association', { pull_requests: [{ number: 9 }] }],
  ['no issue', {}, { body: 'Documentation only' }],
  ['cross-repo issue reference', {}, { body: 'Fixes other/repo#8' }],
  ['issue number belongs to PR', {}, {}, { pull_request: {} }],
  ['unmerged main association', { event: 'push', head_branch: 'main' }],
])
  test('no writes for ' + name, async () => {
    const f = fixture(run, pr, issue);
    await synchronize(event, f.api);
    assert.deepEqual(f.writes, []);
  });
test('main merge uses actual merged PR metadata and removes only existing labels', async () => {
  const f = fixture(
    { event: 'push', head_branch: 'main' },
    { state: 'closed', merged_at: '2026-12-05', merge_commit_sha: 'abc' },
    { labels: [{ name: 'ready' }] }
  );
  await synchronize(event, f.api);
  assert(f.writes.some(x => x.path === '/issues/8/labels' && x.body.labels[0] === 'merged'));
  assert(f.writes.some(x => x.method === 'DELETE' && x.path.endsWith('/ready')));
});
test('a repeated run does not duplicate or rewrite an unchanged bot comment', async () => {
  const f = fixture();
  await synchronize(event, f.api);
  const body = f.writes.find(x => x.path === '/issues/8/comments').body.body;
  const second = fixture({}, {}, { labels: [{ name: 'ready' }] }, [
    { id: 5, user: { login: 'github-actions[bot]' }, body },
  ]);
  await synchronize(event, second.api);
  assert.deepEqual(second.writes, []);
});
test('API pagination stays in the same repository and token is not used for foreign URLs', async () => {
  let calls = 0;
  const api = githubApi(repo, 'test-token', async () => ({
    status: 200,
    ok: true,
    json: async () => [],
    headers: {
      get: () => {
        calls++;
        return '<https://attacker.example/repos/x/issues>; rel="next"';
      },
    },
  }));
  await assert.rejects(api('GET', '/issues'), /Unexpected API pagination/);
  assert.equal(calls, 1);
});

test('current failing CI revokes stale readiness without posting a new failure comment', async () => {
  const f = fixture({ conclusion: 'failure' }, {}, { labels: [{ name: 'ready' }] });
  await synchronize(event, f.api);
  assert.deepEqual(f.writes, [{ method: 'DELETE', path: '/issues/8/labels/ready', body: undefined }]);
});
