const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { loadConfig } = require('./config.cjs');
const { checkSources, checkArchives } = require('./check.cjs');

function verifyTrigger(event, repository, sha) {
  const run = event.workflow_run;
  if (
    repository !== 'ifmalex/Prizm.-2025-03-21' ||
    event.repository?.full_name !== repository ||
    run?.head_repository?.full_name !== repository ||
    run.name !== 'Angular 22 checks' ||
    run.path !== '.github/workflows/angular22.yml' ||
    run.event !== 'push' ||
    run.head_branch !== 'main' ||
    run.status !== 'completed' ||
    run.conclusion !== 'success' ||
    !Number.isSafeInteger(run.id) ||
    !/^[a-f0-9]{40}$/.test(sha) ||
    run.head_sha !== sha
  )
    throw Error('Only the successful main push matrix of this fork can publish');
  return run;
}

function githubClient(token) {
  async function request(endpoint, { method = 'GET', body, binary = false, missing = false } = {}) {
    const url = new URL(endpoint, 'https://api.github.com');
    if (!['https://api.github.com', 'https://uploads.github.com'].includes(url.origin))
      throw Error('Unexpected GitHub API origin');
    const buffer = Buffer.isBuffer(body);
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: binary ? 'application/octet-stream' : 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': buffer ? 'application/octet-stream' : 'application/json' } : {}),
      },
      body: body ? (buffer ? body : JSON.stringify(body)) : undefined,
      signal: AbortSignal.timeout(120000),
    });
    if (missing && response.status === 404) return null;
    if (!response.ok) throw Error(`GitHub ${method} ${url.pathname}: HTTP ${response.status}`);
    return binary ? Buffer.from(await response.arrayBuffer()) : response.json();
  }
  return request;
}

async function publishRelease(request, { repository, sha, release, files, run }) {
  const base = `/repos/${repository}`;
  const endpoint = `${base}/releases/tags/${release.tag}`;
  let published = await request(endpoint, { missing: true });
  if (published && !published.draft) return { result: 'already-published', url: published.html_url };
  if (published && published.target_commitish !== sha)
    throw Error('Existing draft belongs to a different source commit');
  const tagEndpoint = `${base}/git/ref/tags/${release.tag}`;
  const tag = await request(tagEndpoint, { missing: true });
  if (tag && (tag.object.type !== 'commit' || tag.object.sha !== sha))
    throw Error('Release tag already points to a different commit');
  if (!tag)
    await request(`${base}/git/refs`, {
      method: 'POST',
      body: { ref: 'refs/tags/' + release.tag, sha },
    });
  if (!published)
    published = await request(`${base}/releases`, {
      method: 'POST',
      body: {
        tag_name: release.tag,
        target_commitish: sha,
        name: release.name,
        body:
          fs.readFileSync(release.notesFile, 'utf8') +
          `\n\nVerified source: ${sha}\n\nChecks: https://github.com/${repository}/actions/runs/${run.id}\n`,
        draft: true,
        prerelease: release.prerelease,
        make_latest: 'false',
      },
    });
  if (!Number.isSafeInteger(published.id)) throw Error('Invalid release ID');
  const assetsEndpoint = `${base}/releases/${published.id}/assets?per_page=100`;
  let assets = await request(assetsEndpoint);
  if (assets.some(asset => !files.has(asset.name))) throw Error('Unexpected asset in existing draft');
  const upload = new URL(published.upload_url.replace(/\{.*$/, ''));
  if (
    upload.origin !== 'https://uploads.github.com' ||
    upload.pathname !== `${base}/releases/${published.id}/assets`
  )
    throw Error('Unexpected release upload URL');
  for (const [name, bytes] of files) {
    if (assets.some(asset => asset.name === name)) continue;
    upload.searchParams.set('name', name);
    await request(upload.href, { method: 'POST', body: bytes });
  }
  assets = await request(assetsEndpoint);
  if (assets.length !== files.size || new Set(assets.map(asset => asset.name)).size !== files.size)
    throw Error('Incomplete or duplicate release assets');
  for (const asset of assets) {
    if (!Number.isSafeInteger(asset.id)) throw Error('Invalid asset ID');
    const expected = files.get(asset.name);
    if (!expected || asset.size !== expected.length) throw Error(`Release asset size: ${asset.name}`);
    const bytes = await request(`${base}/releases/assets/${asset.id}`, { binary: true });
    if (!bytes.equals(expected)) throw Error(`Release asset bytes differ: ${asset.name}`);
  }
  const finalTag = await request(tagEndpoint);
  if (finalTag.object.type !== 'commit' || finalTag.object.sha !== sha)
    throw Error('Release tag changed before publication');
  const result = await request(`${base}/releases/${published.id}`, {
    method: 'PATCH',
    body: { draft: false, prerelease: release.prerelease, make_latest: release.prerelease ? 'false' : 'true' },
  });
  if (result.draft || result.tag_name !== release.tag || result.prerelease !== release.prerelease)
    throw Error('Published release metadata mismatch');
  return { result: 'published', url: result.html_url, assets: files.size, sha };
}

async function main() {
  const root = path.resolve(__dirname, '../..');
  const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  const repository = process.env.GITHUB_REPOSITORY;
  const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const run = verifyTrigger(event, repository, sha);
  if (!process.env.GITHUB_TOKEN) throw Error('GITHUB_TOKEN is required');
  const request = githubClient(process.env.GITHUB_TOKEN);
  const verified = await request(`/repos/${repository}/actions/runs/${run.id}`);
  verifyTrigger({ ...event, workflow_run: verified }, repository, sha);
  const release = loadConfig(root);
  const names = checkSources(root, release.version);
  const directory = path.resolve(process.argv[2] || path.join(root, 'dist/release', release.version));
  const manifestFile = path.join(directory, 'manifest.json');
  const sums = await checkArchives(manifestFile, release.version, names);
  if (fs.readFileSync(path.join(directory, 'SHA256SUMS'), 'utf8') !== sums)
    throw Error('SHA256SUMS does not match the downloaded archives');
  const rows = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
  const filenames = [...rows.map(row => row.filename), 'manifest.json', 'SHA256SUMS'];
  if (fs.readdirSync(directory).length !== filenames.length) throw Error('Unexpected artifact files');
  const files = new Map(filenames.map(name => [name, fs.readFileSync(path.join(directory, name))]));
  const result = await publishRelease(request, { repository, sha, release, files, run });
  console.log(JSON.stringify(result));
  if (process.env.GITHUB_STEP_SUMMARY)
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `## Prizm Forge release\n\n${result.result}: ${result.url}\n`
    );
}

module.exports = { verifyTrigger, publishRelease };
if (require.main === module)
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
