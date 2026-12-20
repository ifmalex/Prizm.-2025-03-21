const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createGunzip } = require('node:zlib');
const { pipeline } = require('node:stream/promises');
const tar = require('tar-stream');
const semver = require('semver');

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function manifests(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? manifests(file) : entry.name === 'package.json' ? [file] : [];
  });
}

function checkPackage(pkg, version, names) {
  if (pkg.version !== version) throw Error(`${pkg.name}: expected ${version}, got ${pkg.version}`);
  if (pkg.private) throw Error(`${pkg.name}: release package is private`);
  if (pkg.license !== 'MIT') throw Error(`${pkg.name}: expected MIT license metadata`);
  for (const field of ['dependencies', 'peerDependencies', 'optionalDependencies']) {
    for (const [name, range] of Object.entries(pkg[field] || {})) {
      if (!names.has(name)) continue;
      // Prereleases must be explicitly admitted; ^5.8.0 must never fetch the legacy line.
      if (!semver.satisfies(version, range) || semver.minVersion(range)?.version !== version)
        throw Error(`${pkg.name}: ${field}.${name}=${range} does not start at ${version}`);
    }
  }
}

function checkSources(root, version) {
  if (!semver.valid(version) || !semver.gt(version, '5.8.0'))
    throw Error('Choose an explicit release version newer than legacy 5.8.0');
  if (read(path.join(root, 'package.json')).version !== version)
    throw Error(`Root version must be ${version}`);
  const lock = read(path.join(root, 'package-lock.json'));
  if (lock.version !== version || lock.packages?.['']?.version !== version)
    throw Error('Root package-lock version is stale');
  const sources = manifests(path.join(root, 'libs'))
    .map(read)
    .filter(p => p.name?.startsWith('@prizm-ui/'));
  if (sources.length !== 14 || new Set(sources.map(p => p.name)).size !== 14)
    throw Error('Expected exactly 14 distinct source packages');
  const names = new Set(sources.map(p => p.name));
  for (const pkg of sources) checkPackage(pkg, version, names);
  return names;
}

function checkTree(root, version) {
  const names = checkSources(root, version);
  const built = manifests(path.join(root, 'dist/libs'))
    .map(read)
    .filter(p => names.has(p.name));
  if (built.length !== names.size || new Set(built.map(p => p.name)).size !== names.size)
    throw Error('Missing or duplicate built packages');
  for (const pkg of built) checkPackage(pkg, version, names);
  return names;
}

async function archivePackage(file) {
  const extract = tar.extract();
  const files = new Set();
  let pkg;
  let license;
  extract.on('entry', (header, stream, next) => {
    if (header.type === 'file') files.add(header.name);
    const chunks = [];
    let size = 0;
    stream.on('data', chunk => {
      if (!['package/package.json', 'package/LICENSE'].includes(header.name)) return;
      size += chunk.length;
      if (size > 2 * 1024 * 1024) extract.destroy(Error('Oversized package notice or manifest'));
      else chunks.push(chunk);
    });
    stream.on('end', () => {
      try {
        if (header.name === 'package/package.json') {
          if (pkg || header.type !== 'file') throw Error('Invalid or duplicate package manifest');
          pkg = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        }
        if (header.name === 'package/LICENSE') {
          if (license !== undefined || header.type !== 'file') throw Error('Invalid or duplicate LICENSE');
          license = Buffer.concat(chunks).toString('utf8');
        }
        next();
      } catch (error) {
        extract.destroy(error);
      }
    });
  });
  await pipeline(fs.createReadStream(file), createGunzip(), extract);
  if (!pkg) throw Error(`No package/package.json in ${file}`);
  return { pkg, files, license };
}

function checkTargets(pkg, files) {
  function visit(value) {
    if (typeof value === 'string') {
      const target = path.posix.normalize('package/' + value);
      if (!target.startsWith('package/')) throw Error(`${pkg.name}: escaping archive target ${value}`);
      const pattern = new RegExp(
        '^' +
          target
            .split('*')
            .map(part =>
              [...part]
                .map(character => ('\\^$.*+?()[]{}|'.includes(character) ? '\\' + character : character))
                .join('')
            )
            .join('.*') +
          '$'
      );
      if (![...files].some(file => pattern.test(file)))
        throw Error(`${pkg.name}: archive target missing ${value}`);
    } else if (value && typeof value === 'object') Object.values(value).forEach(visit);
  }
  for (const field of [
    'main',
    'module',
    'types',
    'typings',
    'exports',
    'schematics',
    'generators',
    'executors',
  ])
    visit(pkg[field]);
}

async function checkArchives(manifestFile, version, names) {
  const rows = read(manifestFile);
  if (!Array.isArray(rows) || rows.length !== names.size) throw Error('Incomplete release manifest');
  const seen = new Set();
  const filenames = new Set();
  const checksums = [];
  for (const row of rows) {
    if (!names.has(row.name) || seen.has(row.name)) throw Error(`Unexpected or duplicate ${row.name}`);
    seen.add(row.name);
    if (
      typeof row.filename !== 'string' ||
      !/^[a-z0-9][a-z0-9._-]*\.tgz$/.test(row.filename) ||
      path.basename(row.filename) !== row.filename ||
      path.win32.basename(row.filename) !== row.filename ||
      filenames.has(row.filename)
    )
      throw Error('Release filenames must be distinct portable basenames');
    filenames.add(row.filename);
    const file = path.join(path.dirname(manifestFile), row.filename);
    if (!fs.lstatSync(file).isFile()) throw Error(`Not a regular archive: ${row.filename}`);
    const bytes = fs.readFileSync(file);
    const digest = algorithm => crypto.createHash(algorithm).update(bytes).digest();
    if (row.integrity !== 'sha512-' + digest('sha512').toString('base64'))
      throw Error(`Integrity mismatch: ${row.filename}`);
    if (row.shasum !== digest('sha1').toString('hex')) throw Error(`Shasum mismatch: ${row.filename}`);
    if (row.version !== version) throw Error(`Release manifest version mismatch: ${row.name}`);
    const { pkg, files, license } = await archivePackage(file);
    if (pkg.name !== row.name) throw Error(`Archive identity mismatch: ${row.name}`);
    checkPackage(pkg, version, names);
    if (license !== fs.readFileSync(path.resolve(__dirname, '../../LICENSE'), 'utf8'))
      throw Error(`${pkg.name}: archive LICENSE must preserve the repository notice`);
    checkTargets(pkg, files);
    checksums.push(`${digest('sha256').toString('hex')}  ${row.filename}`);
  }
  return checksums.join('\n') + '\n';
}

async function main() {
  const args = process.argv.slice(2);
  const option = name => args.find(arg => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  const version = option('version');
  const manifest = option('manifest');
  if (!version || !manifest) throw Error('Usage: release:check -- --version=X --manifest=PATH/manifest.json');
  const names = checkTree(path.resolve(__dirname, '../..'), version);
  const checksums = await checkArchives(path.resolve(manifest), version, names);
  const expected = fs.readFileSync(path.join(path.dirname(path.resolve(manifest)), 'SHA256SUMS'), 'utf8');
  if (expected !== checksums) throw Error('SHA256SUMS does not match the release archives');
  console.log(JSON.stringify({ version, packages: names.size, result: 'success' }));
}

module.exports = { checkPackage, checkSources, checkTree, checkArchives, archivePackage, checkTargets };
if (require.main === module)
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
