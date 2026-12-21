import fs from 'node:fs';
import assert from 'node:assert/strict';
const stats = JSON.parse(fs.readFileSync('dist/accordnik/browser-stats.json', 'utf8'));
const inputs = Object.keys(stats.inputs);
assert(inputs.every((file) => !file.includes('node_modules/zone.js/')));
const prizm = inputs.filter((file) => file.includes('node_modules/@prizm-ui/'));
assert(prizm.some((file) => file.includes('node_modules/@prizm-ui/components/')));
assert(inputs.every((file) => !/(^|\/)libs\/(components|core|helpers|theme)\//.test(file)));
const angular = JSON.parse(fs.readFileSync('angular.json', 'utf8'));
const budget = angular.projects.accordnik.architect.build.configurations.production.budgets.find(
  (item) => item.type === 'initial',
);
assert.equal(budget.maximumWarning, '500kB');
assert.equal(budget.maximumError, '1MB');
const result = {
  packagedPrizmInputs: prizm.length,
  noSdkSourceInputs: true,
  zoneJsBundled: false,
  originalInitialBudget: budget,
  result: 'success',
};
fs.mkdirSync('artifacts', { recursive: true });
fs.writeFileSync('artifacts/build-audit.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result));
