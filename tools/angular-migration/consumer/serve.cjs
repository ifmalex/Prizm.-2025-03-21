const { createServer } = require('node:http');
const { createReadStream, statSync } = require('node:fs');
const { resolve, extname, sep } = require('node:path');
const mode = process.argv[2];
if (!['zoneless', 'zone'].includes(mode)) throw Error('Unknown consumer mode');
if (!process.env.PRIZM_CONSUMER_ROOT) throw Error('PRIZM_CONSUMER_ROOT is required');
const root = resolve(process.env.PRIZM_CONSUMER_ROOT, 'dist', mode, 'browser');
const types = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};
createServer((request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    let file = resolve(root, '.' + pathname);
    if (!file.startsWith(root + sep) && file !== root) {
      response.writeHead(403).end();
      return;
    }
    if (!extname(file)) file = resolve(root, 'index.html');
    if (!statSync(file).isFile()) throw Error('Not a file');
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(mode === 'zoneless' ? 4322 : 4323, '127.0.0.1');
