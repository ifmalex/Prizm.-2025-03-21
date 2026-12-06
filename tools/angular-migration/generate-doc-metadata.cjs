const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '../..');
let sourceInputs = [];

// TypeScript uses slash-separated source paths on Windows too. Compare with
// path.relative rather than a native-separator prefix or substring.
function isWithin(directory, filename, paths = path) {
  const relative = paths.relative(directory, filename);
  return (
    relative !== '' &&
    relative !== '..' &&
    !relative.startsWith('..' + paths.sep) &&
    !paths.isAbsolute(relative)
  );
}

/** Read only TypeScript source syntax and its public checker, never Angular's runtime definitions. */
function collect(program, packages) {
  const checker = program.getTypeChecker();
  const exported = new Map();
  const resolve = node => {
    let symbol = checker.getSymbolAtLocation(node);
    if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    return symbol?.declarations?.find(ts.isClassDeclaration);
  };
  for (const [pkg, filename] of packages) {
    const source = program.getSourceFile(filename);
    if (!source) throw Error(`Missing public entry point: ${filename}`);
    const symbol = checker.getSymbolAtLocation(source);
    if (!symbol) continue;
    for (let item of checker.getExportsOfModule(symbol)) {
      const name = item.name;
      if (item.flags & ts.SymbolFlags.Alias) item = checker.getAliasedSymbol(item);
      const node = item.declarations?.find(ts.isClassDeclaration);
      if (node && !exported.has(node)) exported.set(node, { pkg, name });
    }
  }
  const unwrap = node => {
    while (
      node &&
      (ts.isAsExpression(node) || ts.isParenthesizedExpression(node) || ts.isNonNullExpression(node))
    )
      node = node.expression;
    if (node && ts.isIdentifier(node)) {
      let sym = checker.getSymbolAtLocation(node);
      if (sym?.flags & ts.SymbolFlags.Alias) sym = checker.getAliasedSymbol(sym);
      const declaration = sym?.declarations?.find(ts.isVariableDeclaration);
      if (declaration?.initializer) return unwrap(declaration.initializer);
    }
    return node;
  };
  const properties = node => {
    node = unwrap(node);
    return node && ts.isObjectLiteralExpression(node)
      ? Object.fromEntries(
          node.properties
            .filter(ts.isPropertyAssignment)
            .map(p => [p.name.getText().replace(/^['"]|['"]$/g, ''), p.initializer])
        )
      : {};
  };
  const string = node => {
    node = unwrap(node);
    return node && ts.isStringLiteralLike(node) ? node.text : undefined;
  };
  const array = (node, allowExternal = false) => {
    node = unwrap(node);
    if (!node) return [];
    if (!ts.isArrayLiteralExpression(node)) {
      if (allowExternal) {
        let symbol = checker.getSymbolAtLocation(node);
        if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
        if (symbol?.declarations?.every(d => !isWithin(path.join(root, 'libs'), d.getSourceFile().fileName)))
          return [];
      }
      throw Error('Expected static array: ' + node.getText());
    }
    return node.elements.flatMap(e =>
      ts.isSpreadElement(e) ? array(e.expression, allowExternal) : [unwrap(e)]
    );
  };
  const deco = node => (ts.getDecorators(node) || []).map(d => d.expression).filter(ts.isCallExpression);
  const name = expr => {
    let symbol = checker.getSymbolAtLocation(expr);
    if (symbol?.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    return symbol?.name || expr.getText();
  };
  const cache = new Map();
  const read = node => {
    if (cache.has(node)) return cache.get(node);
    const decorator = deco(node).find(d => ['Component', 'Directive'].includes(name(d.expression)));
    if (!decorator) return null;
    const meta = properties(decorator.arguments[0]);
    const result = { selector: string(meta.selector) || '', inputs: [], outputs: [] };
    cache.set(node, result);
    const put = (mode, binding) => {
      result[mode] = result[mode].filter(b => b.templateName !== binding.templateName);
      result[mode].push(binding);
    };
    const parentExpression = node.heritageClauses?.find(h => h.token === ts.SyntaxKind.ExtendsKeyword)
      ?.types[0]?.expression;
    const parent = parentExpression && resolve(parentExpression);
    const inherited = parent && read(parent);
    if (inherited) for (const mode of ['inputs', 'outputs']) result[mode].push(...inherited[mode]);
    // Host forwarding changes both the public alias and the owning instance.
    for (const host of array(meta.hostDirectives)) {
      const config = properties(host);
      const expression = config.directive || host;
      const type = resolve(expression);
      if (!type) throw Error('Cannot resolve host directive: ' + expression.getText());
      const source = read(type);
      for (const mode of ['inputs', 'outputs']) {
        for (const exposed of array(config[mode])) {
          const text = string(exposed);
          if (!text) throw Error('Expected static host binding');
          const [original, alias = original] = text.split(':').map(s => s.trim());
          const binding = source?.[mode].find(b => b.templateName === original);
          if (!binding) throw Error(`Unknown host ${mode}: ${node.name.text}.${original}`);
          put(mode, { ...binding, templateName: alias, owner: binding.owner || type });
        }
      }
    }
    for (const mode of ['inputs', 'outputs']) {
      for (const item of array(meta[mode])) {
        const text = string(item),
          config = properties(item);
        const [propName, templateName = propName] = text
          ? text.split(':').map(s => s.trim())
          : [string(config.name), string(config.alias) || string(config.name)];
        if (!propName) throw Error('Expected static binding: ' + item.getText());
        put(mode, { propName, templateName });
      }
    }
    for (const member of node.members) {
      if (!member.name || ts.isComputedPropertyName(member.name)) continue;
      const propName = member.name.getText().replace(/^['"]|['"]$/g, '');
      for (const d of deco(member)) {
        const kind = name(d.expression);
        if (!['Input', 'Output'].includes(kind)) continue;
        const templateName = string(d.arguments[0]) || string(properties(d.arguments[0]).alias) || propName;
        put(kind === 'Input' ? 'inputs' : 'outputs', { propName, templateName });
      }
      if (member.initializer && ts.isCallExpression(member.initializer)) {
        const call = member.initializer;
        const required =
          ts.isPropertyAccessExpression(call.expression) && call.expression.name.text === 'required';
        const kind = name(required ? call.expression.expression : call.expression);
        if (!['input', 'output', 'model'].includes(kind)) continue;
        const options = call.arguments.map(properties).find(o => o.alias);
        const alias = string(options?.alias) || propName;
        put(kind === 'output' ? 'outputs' : 'inputs', { propName, templateName: alias });
        if (kind === 'model') put('outputs', { propName, templateName: alias + 'Change' });
      }
    }
    return result;
  };
  const records = [];
  for (const [type] of exported) {
    const data = read(type);
    if (data?.selector) records.push({ type, ...data });
  }
  const expand = (type, seen = new Set()) => {
    if (!type || seen.has(type)) return [];
    seen.add(type);
    const record = records.find(r => r.type === type);
    if (record) return [record];
    const module = deco(type).find(d => name(d.expression) === 'NgModule');
    if (!module) return [];
    const meta = properties(module.arguments[0]);
    return ['imports', 'exports', 'declarations'].flatMap(key =>
      array(meta[key], true).flatMap(expr => {
        if (ts.isCallExpression(expr) && ts.isPropertyAccessExpression(expr.expression))
          expr = expr.expression.expression;
        return expand(resolve(expr), seen);
      })
    );
  };
  return { exported, records, expand };
}

function generate() {
  const json = ts.readConfigFile(path.join(root, 'tsconfig.base.json'), ts.sys.readFile).config;
  const config = ts.parseJsonConfigFileContent(json, ts.sys, root);
  const packages = Object.entries(json.compilerOptions.paths)
    .filter(([name]) => name.startsWith('@prizm-ui/') && !name.slice('@prizm-ui/'.length).includes('/'))
    .map(([name, paths]) => [name, path.resolve(root, paths[0])]);
  const program = ts.createProgram(
    packages.map(([, file]) => file),
    config.options
  );
  sourceInputs = program
    .getSourceFiles()
    .map(source => source.fileName)
    .filter(
      file =>
        isWithin(path.join(root, 'libs'), file) && !file.endsWith('.generated.ts') && !file.endsWith('.d.ts')
    );
  const { exported, records, expand } = collect(program, packages);
  const byExport = new Map([...exported].map(([type, entry]) => [entry.pkg + ':' + entry.name, type]));
  const sources = ['apps/doc/src', 'libs/doc/base/src'].flatMap(dir =>
    ts.sys.readDirectory(
      path.join(root, dir),
      ['.ts'],
      ['**/*.generated.ts', '**/*.spec.ts', '**/*.d.ts'],
      ['**/*.ts']
    )
  );
  let files = 0;
  for (const filename of sources) {
    const text = fs.readFileSync(filename, 'utf8');
    const source = ts.createSourceFile(filename, text, ts.ScriptTarget.Latest, true);
    const selected = new Set();
    for (const statement of source.statements) {
      if (
        !ts.isImportDeclaration(statement) ||
        !ts.isStringLiteralLike(statement.moduleSpecifier) ||
        statement.importClause?.isTypeOnly
      )
        continue;
      const bindings = statement.importClause?.namedBindings;
      if (!bindings || !ts.isNamedImports(bindings)) continue;
      for (const binding of bindings.elements) {
        if (binding.isTypeOnly) continue;
        const type = byExport.get(
          statement.moduleSpecifier.text + ':' + (binding.propertyName || binding.name).text
        );
        if (type) for (const record of expand(type)) selected.add(record);
      }
    }
    if (!selected.size) continue;
    const imports = new Map();
    const identifier = type => {
      if (imports.has(type)) return imports.get(type).id;
      const entry = exported.get(type);
      if (!entry) throw Error(`Host directive ${type.name.text} must be exported by a public package`);
      const id = 'DocType' + imports.size;
      imports.set(type, { ...entry, id });
      return id;
    };
    const binding = value =>
      `{ propName: ${JSON.stringify(value.propName)}, templateName: ${JSON.stringify(value.templateName)}${value.owner ? ', owner: ' + identifier(value.owner) : ''} }`;
    const calls = [...selected].map(record => {
      const type = identifier(record.type);
      return `prizmRegisterDocDirectiveMetadata(${type}, { selector: ${JSON.stringify(record.selector)}, inputs: [${record.inputs.map(binding)}], outputs: [${record.outputs.map(binding)}] });`;
    });
    const registration = isWithin(path.join(root, 'libs/doc/base/src'), filename)
      ? './' +
        path
          .relative(
            path.dirname(filename),
            path.join(root, 'libs/doc/base/src/lib/components/host/directive-metadata')
          )
          .split(path.sep)
          .join('/')
      : '@prizm-ui/doc';
    const content =
      '// Generated from public TypeScript source metadata; do not edit.\n' +
      `import { prizmRegisterDocDirectiveMetadata } from '${registration}';\n` +
      [...imports.values()]
        .map(({ name, pkg, id }) => `import { ${name} as ${id} } from '${pkg}';`)
        .join('\n') +
      '\n' +
      calls.join('\n') +
      '\n';
    const output = filename.slice(0, -3) + '.doc-metadata.generated.ts';
    const sideEffect = "import './" + path.basename(output, '.ts') + "';";
    if (!text.includes(sideEffect)) {
      if (process.argv.includes('--wire')) fs.writeFileSync(filename, sideEffect + '\n' + text);
      else throw Error(`Register lazy directive metadata in ${path.relative(root, filename)}: ${sideEffect}`);
    }
    if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== content)
      fs.writeFileSync(output, content);
    files++;
  }
  console.log(`Prepared lazy source metadata for ${records.length} public Angular types in ${files} modules`);
  return records.length;
}

if (require.main === module) {
  generate();
  if (process.argv.includes('--watch')) {
    const snapshot = () => {
      const docs = ['apps/doc/src', 'libs/doc/base/src'].flatMap(dir =>
        ts.sys.readDirectory(path.join(root, dir), ['.ts'], ['**/*.generated.ts', '**/*.d.ts'], ['**/*.ts'])
      );
      return new Map(
        [...sourceInputs, ...docs].map(file => {
          const stat = fs.statSync(file, { throwIfNoEntry: false });
          return [file, stat ? `${stat.mtimeMs}:${stat.size}` : 'missing'];
        })
      );
    };
    let previous = snapshot();
    const timer = setInterval(() => {
      const next = snapshot();
      if (next.size === previous.size && [...next].every(([file, value]) => previous.get(file) === value))
        return;
      previous = next;
      try {
        generate();
      } catch (error) {
        console.error(error.message);
      }
    }, 750);
    console.log('Watching source directive metadata');
    for (const signal of ['SIGINT', 'SIGTERM'])
      process.on(signal, () => {
        clearInterval(timer);
        process.exit(0);
      });
  }
}
module.exports = { collect, generate, isWithin };
