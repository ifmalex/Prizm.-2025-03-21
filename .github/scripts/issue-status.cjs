const fs = require('node:fs');

// Only GitHub API metadata is used. Never download or execute PR code/artifacts.
function linkedIssues(body = '') {
  const prose = body.replace(/```[\s\S]*?```|`[^`]*`|<!--[\s\S]*?-->/g, '');
  return [
    ...new Set(
      [...prose.matchAll(/\b(?:fix(?:es|ed)?|clos(?:e|es|ed)|resolv(?:e|es|ed))\s+#([1-9]\d*)\b/gi)].map(m =>
        Number(m[1])
      )
    ),
  ].slice(0, 50);
}

async function synchronize(event, api) {
  const repo = event.repository?.full_name;
  const id = event.workflow_run?.id;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '') || !Number.isSafeInteger(id)) return;
  const run = await api('GET', `/actions/runs/${id}`);
  if (run.repository?.full_name !== repo || run.path !== '.github/workflows/angular22.yml') return;
  const defaultBranch = event.repository.default_branch;
  const merged = run.event === 'push' && run.head_branch === defaultBranch;
  if ((run.event !== 'pull_request' && !merged) || (merged && run.conclusion !== 'success')) return;
  const associated = await api('GET', `/commits/${encodeURIComponent(run.head_sha)}/pulls`);
  for (const summary of associated) {
    const pr = await api('GET', `/pulls/${summary.number}`);
    if (pr.base?.repo?.full_name !== repo || pr.base?.ref !== defaultBranch) continue;
    if (
      merged
        ? !pr.merged_at || pr.merge_commit_sha !== run.head_sha
        : pr.state !== 'open' ||
          pr.head?.sha !== run.head_sha ||
          pr.head?.repo?.full_name !== run.head_repository?.full_name
    )
      continue;
    if (!merged && run.pull_requests?.length && !run.pull_requests.some(item => item.number === pr.number))
      continue;
    for (const issueNumber of linkedIssues(pr.body)) {
      const issue = await api('GET', `/issues/${issueNumber}`, undefined, true);
      if (!issue || issue.pull_request) continue;
      const passed = run.conclusion === 'success';
      const state = merged ? 'merged' : passed ? 'ready' : null;
      const existing = new Set(
        (issue.labels || []).map(label => (typeof label === 'string' ? label : label.name))
      );
      if (state && !existing.has(state)) {
        const label = await api('GET', `/labels/${state}`, undefined, true);
        if (!label)
          await api(
            'POST',
            '/labels',
            {
              name: state,
              color: merged ? '8250df' : '1a7f37',
              description: 'Prizm verified pull request status',
            },
            false,
            true
          );
        await api('POST', `/issues/${issueNumber}/labels`, { labels: [state] });
      }
      for (const name of merged
        ? ['ready', 'in_progress', 'released']
        : passed
          ? ['in_progress']
          : ['ready']) {
        if (existing.has(name))
          await api('DELETE', `/issues/${issueNumber}/labels/${encodeURIComponent(name)}`, undefined, true);
      }
      const marker = `<!-- prizm-ci-status:pr-${pr.number} -->`;
      const body = `${marker}\n${merged ? 'Merged' : passed ? 'CI passed' : 'CI did not pass'}: [PR #${pr.number}](https://github.com/${repo}/pull/${pr.number}) · [Angular 22 checks](https://github.com/${repo}/actions/runs/${id}).`;
      const comments = await api('GET', `/issues/${issueNumber}/comments`);
      const comment = comments.find(
        item => item.user?.login === 'github-actions[bot]' && item.body?.startsWith(marker)
      );
      if (comment) {
        if (comment.body !== body) await api('PATCH', `/issues/comments/${comment.id}`, { body });
      } else if (passed) await api('POST', `/issues/${issueNumber}/comments`, { body });
    }
  }
}

function githubApi(repo, token, fetcher = fetch) {
  async function request(method, path, body, allowMissing = false, allowConflict = false) {
    const response = await fetcher(`https://api.github.com/repos/${repo}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if ((response.status === 404 && allowMissing) || (response.status === 422 && allowConflict)) return null;
    if (!response.ok) throw Error(`GitHub API ${method} ${path}: HTTP ${response.status}`);
    if (response.status === 204) return null;
    const value = await response.json();
    const next = response.headers.get('link')?.match(/<([^>]+)>; rel="next"/);
    if (method === 'GET' && Array.isArray(value) && next) {
      const url = new URL(next[1]);
      const prefix = `/repos/${repo}`;
      if (url.origin !== 'https://api.github.com' || !url.pathname.startsWith(prefix + '/'))
        throw Error('Unexpected API pagination');
      return value.concat(await request('GET', url.pathname.slice(prefix.length) + url.search));
    }
    return value;
  }
  return request;
}

if (require.main === module) {
  const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  if (!process.env.GITHUB_TOKEN) throw Error('GITHUB_TOKEN is required');
  synchronize(event, githubApi(event.repository.full_name, process.env.GITHUB_TOKEN)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
module.exports = { linkedIssues, synchronize, githubApi };
