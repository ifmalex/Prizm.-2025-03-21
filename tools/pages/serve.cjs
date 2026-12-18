const { createServer } = require('node:http');
const { createReadStream, statSync } = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../dist/apps/doc');
const { basePath } = require(path.join(root, 'pages-routes.json'));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};
// Intentionally no SPA fallback: this catches deep-link problems hidden by the usual dev server.
createServer((request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (!pathname.startsWith(basePath)) return response.writeHead(404).end();
    let file = path.resolve(root, pathname.slice(basePath.length));
    if (file !== root && !file.startsWith(root + path.sep)) return response.writeHead(403).end();
    if (statSync(file).isDirectory()) {
      if (!pathname.endsWith('/'))
        return response.writeHead(301, { Location: url.pathname + '/' + url.search }).end();
      file = path.join(file, 'index.html');
    }
    if (!statSync(file).isFile()) return response.writeHead(404).end();
    response.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
    createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(4320, '127.0.0.1');
