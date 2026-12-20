const fs = require('node:fs');
const path = require('node:path');
const semver = require('semver');

function loadConfig(root) {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'tools/release/config.json'), 'utf8'));
  if (
    semver.valid(config.version) !== config.version ||
    !semver.gt(config.version, '5.8.0') ||
    config.version.includes('+') ||
    typeof config.prerelease !== 'boolean' ||
    config.prerelease !== !!semver.prerelease(config.version)
  )
    throw Error('Release config must select a canonical new version and matching prerelease flag');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  if (pkg.version !== config.version) throw Error('Release config and root version differ');
  const notesFile = path.join(root, 'docs/releases', config.version + '.md');
  if (!fs.statSync(notesFile).isFile()) throw Error('Missing release notes');
  return {
    ...config,
    tag: 'v' + config.version,
    name: 'Prizm Forge ' + config.version,
    notesFile,
  };
}

module.exports = { loadConfig };
