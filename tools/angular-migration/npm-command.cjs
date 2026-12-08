const fs = require('node:fs');
const path = require('node:path');

// Run npm's JavaScript entry with Node on every OS; spawning npm.cmd directly fails on Windows.
function npmCommand(args, env = process.env) {
  const candidates = [
    env.npm_execpath,
    path.join(path.dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
  ];
  for (const dir of (env.PATH || env.Path || '').split(path.delimiter)) {
    candidates.push(path.join(dir, 'node_modules/npm/bin/npm-cli.js'), path.join(dir, 'npm'));
  }
  for (const candidate of candidates.filter(Boolean)) {
    try {
      const resolved = fs.realpathSync(candidate);
      if (path.basename(resolved) === 'npm-cli.js' && fs.statSync(resolved).isFile())
        return [process.execPath, [resolved, ...args]];
    } catch {
      /* Continue with the next installed npm location. */
    }
  }
  throw Error('Cannot locate npm-cli.js. Run this check through npm run with the pinned npm version.');
}
module.exports = { npmCommand };
