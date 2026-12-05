const fs = require('node:fs');
const cp = require('node:child_process');
const ts = require('typescript');
const { HtmlParser } = require('@angular/compiler');

const parser = new HtmlParser();
const result = {
  htmlTemplates: 0,
  inlineTemplates: 0,
  legacyTemplateBindings: [],
  legacyCommonImports: [],
  legacyComponentAnimations: [],
  animationCompatibilityFiles: [],
  privateAngularApiFiles: [],
};
const files = cp
  .execFileSync(
    'git',
    [
      'ls-files',
      '--cached',
      '--others',
      '--exclude-standard',
      '--',
      'apps/**/*.html',
      'libs/**/*.html',
      'apps/**/*.ts',
      'libs/**/*.ts',
    ],
    { encoding: 'utf8' }
  )
  .trim()
  .split('\n');

function template(text, file) {
  const tree = parser.parse(text, file, { tokenizeBlocks: true });
  function visit(nodes) {
    for (const node of nodes) {
      for (const attr of node.attrs || []) {
        if (/^(\*ng(If|For|SwitchCase|SwitchDefault)|\[ng(If\w*|For\w*|Switch\w*)\])$/.test(attr.name)) {
          result.legacyTemplateBindings.push({
            file,
            attribute: attr.name,
            line: attr.sourceSpan.start.line + 1,
          });
        }
        if (attr.name.startsWith('[@')) result.legacyComponentAnimations.push({ file, attribute: attr.name });
      }
      visit(node.children || []);
    }
  }
  visit(tree.rootNodes);
}

for (const file of new Set(files)) {
  if (!file || !fs.existsSync(file) || file.endsWith('.icon.ts')) continue;
  const text = fs.readFileSync(file, 'utf8');
  if (file.endsWith('.html')) {
    result.htmlTemplates++;
    template(text, file);
    continue;
  }
  if (text.includes('ɵ')) result.privateAngularApiFiles.push(file);
  if (text.includes("from '@angular/animations'")) result.animationCompatibilityFiles.push(file);
  if (!text.includes('@angular/')) continue;
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const components = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    for (const entry of statement.importClause?.namedBindings?.elements || []) {
      const name = entry.propertyName?.text || entry.name.text;
      if (statement.moduleSpecifier.text === '@angular/core' && name === 'Component')
        components.add(entry.name.text);
      if (
        statement.moduleSpecifier.text === '@angular/common' &&
        /^(NgIf|NgIfContext|NgFor|NgForOf|NgSwitch\w*)$/.test(name)
      ) {
        result.legacyCommonImports.push({ file, name });
      }
    }
  }
  function visit(node) {
    if (ts.isClassDeclaration(node)) {
      for (const decorator of ts.getDecorators(node) || []) {
        const call = decorator.expression;
        if (!ts.isCallExpression(call) || !components.has(call.expression.getText(source))) continue;
        const metadata = call.arguments[0];
        if (!metadata || !ts.isObjectLiteralExpression(metadata)) continue;
        for (const property of metadata.properties) {
          if (!ts.isPropertyAssignment(property)) continue;
          if (property.name.getText(source) === 'animations')
            result.legacyComponentAnimations.push({ file, metadata: 'animations' });
          if (property.name.getText(source) === 'template' && ts.isStringLiteralLike(property.initializer)) {
            result.inlineTemplates++;
            template(property.initializer.text, file + ':inline');
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
console.log(JSON.stringify(result, null, 2));
if (
  result.legacyTemplateBindings.length ||
  result.legacyCommonImports.length ||
  result.legacyComponentAnimations.length
)
  process.exitCode = 1;
