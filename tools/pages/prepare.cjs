const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function lazyRoutes(file) {
  const source = ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const result = [];
  function visit(node, prefix = '') {
    if (ts.isObjectLiteralExpression(node)) {
      const props = node.properties.filter(ts.isPropertyAssignment);
      const prop = name => props.find(p => p.name.getText(source) === name)?.initializer;
      const route = prop('path');
      if (route && ts.isStringLiteral(route)) {
        const full = `${prefix}/${route.text}`;
        if (prop('loadChildren')) result.push(full);
        const children = prop('children');
        if (children) visit(children, full);
        return;
      }
    }
    ts.forEachChild(node, child => visit(child, prefix));
  }
  visit(source);
  return result;
}

function prepare(directory, basePath, routes) {
  if (!/^\/[A-Za-z0-9._-]+\/$/.test(basePath)) throw Error('Expected a repository base path /NAME/');
  const html = fs.readFileSync(path.join(directory, 'index.html'), 'utf8');
  if (!html.includes(`<base href="${basePath}">`) && !html.includes(`<base href="${basePath}" />`))
    throw Error('Build base href does not match the Pages repository path');
  if (html.includes('95362272') || html.includes('mc.yandex.ru'))
    throw Error('Upstream analytics in fork build');
  const unique = [...new Set(routes)].sort();
  for (const route of unique) {
    if (!/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+$/.test(route)) throw Error(`Unsafe static route: ${route}`);
    const target = path.join(directory, route.slice(1));
    if (fs.existsSync(target)) throw Error(`Route output already exists: ${route}`);
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'index.html'), html);
  }
  // Known routes receive real index files/HTTP 200; unknown URLs retain the Pages 404 status.
  fs.writeFileSync(path.join(directory, '404.html'), html);
  fs.writeFileSync(
    path.join(directory, 'pages-routes.json'),
    JSON.stringify({ basePath, routes: unique }, null, 2) + '\n'
  );
  return unique;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '../..');
  const routes = [
    ...lazyRoutes(path.join(root, 'apps/doc/src/app/app.routes.ts')),
    ...lazyRoutes(path.join(root, 'apps/doc/src/app/addons/routes.ts')),
  ];
  const basePath = process.argv[2];
  const prepared = prepare(path.join(root, 'dist/apps/doc'), basePath, routes);
  console.log(`Prepared ${prepared.length} static routes for ${basePath}`);
}
module.exports = { lazyRoutes, prepare };
