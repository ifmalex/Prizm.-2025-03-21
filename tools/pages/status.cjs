const fs = require('node:fs');

async function pagesEnabled(repository, request) {
  if (!/^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(repository || ''))
    throw Error('Invalid repository');
  const response = await request(`https://api.github.com/repos/${repository}`);
  if (!response.ok) throw Error(`Repository metadata request failed: HTTP ${response.status}`);
  const data = await response.json();
  if (data.full_name !== repository || typeof data.has_pages !== 'boolean')
    throw Error('Unexpected repository metadata');
  return data.has_pages;
}

async function main() {
  const enabled = await pagesEnabled(process.env.GITHUB_REPOSITORY, url =>
    fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        'X-GitHub-Api-Version': '2026-03-10',
      },
    })
  );
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `enabled=${enabled}\n`);
  if (!enabled)
    fs.appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      'Pages artifact verified; deployment deferred because Pages is disabled.\n\n' +
        'Enable Settings → Pages → Source: GitHub Actions, then re-run this build job and its dependent deployment.\n'
    );
  console.log(`Pages enabled: ${enabled}`);
}

module.exports = { pagesEnabled };
if (require.main === module)
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
