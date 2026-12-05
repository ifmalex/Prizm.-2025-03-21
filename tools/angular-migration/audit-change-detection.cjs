const fs = require('fs');
const cp = require('child_process');
const ts = require('typescript');
const base = process.argv[2];
if (!base) throw new Error('Pass the Angular 21 checkpoint commit as the first argument.');
function components(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const aliases = new Set();
  for (const n of source.statements)
    if (ts.isImportDeclaration(n) && n.moduleSpecifier.text === '@angular/core')
      for (const e of n.importClause?.namedBindings?.elements || [])
        if ((e.propertyName?.text || e.name.text) === 'Component') aliases.add(e.name.text);
  const found = [];
  function visit(n) {
    if (ts.isClassDeclaration(n))
      for (const d of ts.getDecorators(n) || []) {
        const e = d.expression;
        if (
          ts.isCallExpression(e) &&
          aliases.has(e.expression.text) &&
          ts.isObjectLiteralExpression(e.arguments[0])
        ) {
          const prop = e.arguments[0].properties.find(p => p.name?.getText(source) === 'changeDetection');
          found.push({
            name: n.name?.text || '<anonymous>',
            strategy: prop?.initializer?.getText(source) || 'implicit',
          });
        }
      }
    ts.forEachChild(n, visit);
  }
  visit(source);
  return found;
}
const files = cp
  .execFileSync('git', ['ls-tree', '-r', '--name-only', base], { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter(p => p.endsWith('.ts') && fs.existsSync(p));
const missed = [];
let total = 0;
for (const p of files) {
  const now = components(p, fs.readFileSync(p, 'utf8'));
  if (!now.length) continue;
  const old = components(p, cp.execFileSync('git', ['show', base + ':' + p], { encoding: 'utf8' }));
  for (const c of now) {
    const before = old.find(x => x.name === c.name);
    if (!before) continue;
    total++;
    const eagerBefore = before.strategy === 'implicit' || /\.(Default|Eager)$/.test(before.strategy);
    const eagerNow = /\.(Default|Eager)$/.test(c.strategy);
    const onPushBefore = /\.OnPush$/.test(before.strategy);
    const onPushNow = /\.OnPush$/.test(c.strategy);
    if ((!eagerBefore && !onPushBefore) || (eagerBefore && !eagerNow) || (onPushBefore && !onPushNow))
      missed.push({ path: p, name: c.name, before: before.strategy, after: c.strategy });
  }
}
console.log(JSON.stringify({ base, total, missed }, null, 2));
if (missed.length) process.exitCode = 1;
