import assert from 'node:assert/strict';

const target = process.argv[2];
assert.ok(target === 'native' || target === 'wasm32-wasi', 'Expected native or wasm32-wasi');

// OXC selects and caches its binding on first import. CI starts a separate process for each target.
process.env.NAPI_RS_FORCE_WASI = target === 'native' ? 'false' : 'error';
const { parseSync } = await import('oxc-parser');
const { __napiBindingTarget } = await import('../../node_modules/oxc-parser/src-js/bindings.js');
assert.equal(__napiBindingTarget, target);

const result = parseSync('sample.ts', 'const value: number = 42;');
assert.deepEqual(result.errors, []);
assert.equal(result.program.body[0]?.type, 'VariableDeclaration');
assert.equal(result.program.body[0].declarations[0].init.value, 42);
assert.ok(parseSync('invalid.ts', 'const value: = ;').errors.length > 0);
console.log('OXC parser verified', target);
