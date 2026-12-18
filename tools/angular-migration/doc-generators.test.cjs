const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ts = require('typescript');
const { collect, isWithin } = require('./generate-doc-metadata.cjs');
const { imports, rawContent } = require('./generate-raw-sources.cjs');

const prelude = `
function Directive(_value: unknown) { return (_type: unknown) => {}; }
function NgModule(_value: unknown) { return (_type: unknown) => {}; }
function Input(_value?: unknown) { return (..._args: unknown[]) => {}; }
function Output(_value?: unknown) { return (..._args: unknown[]) => {}; }
function input(_value: unknown, _options?: unknown) { return () => _value; }
namespace input { export function required(_options?: unknown) { return () => ''; } }
function output(_options?: unknown) { return { emit: () => {} }; }
`;
function fixture(code, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prizm-doc-metadata-'));
  try {
    const filename = path.join(dir, 'fixture.ts');
    fs.writeFileSync(filename, prelude + code);
    const program = ts.createProgram([filename], { experimentalDecorators: true, noLib: true });
    return run(collect(program, [['fixture', filename]]));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('source metadata preserves inherited, aliased, required signal and forwarded host bindings', () => {
  fixture(
    `
@Directive({ selector: '[base]' }) export class Base { @Input('inherited') baseValue = ''; }
@Directive({ selector: '[host]' }) export class Host {
  @Input('value') hostValue = '';
  @Output('changed') hostChanged = {};
}
@Directive({ selector: '[example]', hostDirectives: [{ directive: Host,
  inputs: ['value: forwarded'], outputs: ['changed: forwardedChange'] }] })
export class Example extends Base {
  @Input({ alias: 'renamed' }) set text(_value: string) {}
  state = input.required({ alias: 'publicState' });
  event = output({ alias: 'publicEvent' });
}
@NgModule({ imports: [Example], exports: [Example] }) export class ExampleModule {}
`,
    ({ records, exported, expand }) => {
      const example = records.find(r => r.selector === '[example]');
      assert.deepEqual(
        example.inputs.map(({ propName, templateName }) => [propName, templateName]),
        [
          ['baseValue', 'inherited'],
          ['hostValue', 'forwarded'],
          ['text', 'renamed'],
          ['state', 'publicState'],
        ]
      );
      assert.equal(example.inputs.find(b => b.templateName === 'forwarded').owner.name.text, 'Host');
      assert.deepEqual(
        example.outputs.map(({ propName, templateName }) => [propName, templateName]),
        [
          ['hostChanged', 'forwardedChange'],
          ['event', 'publicEvent'],
        ]
      );
      const module = [...exported].find(([, e]) => e.name === 'ExampleModule')[0];
      assert.deepEqual(
        expand(module).map(r => r.selector),
        ['[example]']
      );
    }
  );
});

test('unknown forwarded host bindings fail generation instead of inventing metadata', () => {
  assert.throws(
    () =>
      fixture(
        `
@Directive({ selector: '[host]' }) export class Host {}
@Directive({ selector: '[broken]', hostDirectives: [{ directive: Host, outputs: ['missing'] }] })
export class Broken {}
`,
        () => {}
      ),
    /Unknown host outputs/
  );
});

test('copyable raw source removes only documentation instrumentation', () => {
  const source =
    "import './example.doc-metadata.generated';\nimport { Component } from '@angular/core';\nconst text = '<p>\\n✓</p>';\n";
  assert.equal(
    rawContent(source, 'example.ts'),
    "import { Component } from '@angular/core';\nconst text = '<p>\\n✓</p>';\n"
  );
  assert.equal(rawContent(source, 'example.md'), source);
  const attributed = rawContent('// Source attribution\n' + source, 'example.ts');
  assert(attributed.startsWith('// Source attribution\n'));
  assert(!attributed.includes('.doc-metadata.generated'));
  assert(attributed.includes('import { Component }'));
  assert.equal(
    imports("const text = import('./example.html.raw.generated');", 'source.ts')[0].value,
    './example.html.raw.generated'
  );
});

test('source paths recognize TypeScript Windows separators and reject sibling directories', () => {
  assert.equal(isWithin('D:\\work\\libs', 'D:/work/libs/doc/base/src/index.ts', path.win32), true);
  assert.equal(isWithin('D:\\work\\libs', 'D:/work/libs-other/index.ts', path.win32), false);
  assert.equal(isWithin('D:\\work\\libs', 'D:/work/apps/doc/index.ts', path.win32), false);
  assert.equal(isWithin('/work/libs', '/work/libs/doc/base/src/index.ts', path.posix), true);
  assert.equal(isWithin('/work/libs', '/work/libs-other/index.ts', path.posix), false);
});
