const fs = require('node:fs');
const path = require('node:path');
const directory = path.resolve(__dirname, '../../dist/apps/doc');
const filename = ['browser-stats.json', 'stats.json']
  .map(name => path.join(directory, name))
  .find(file => fs.existsSync(file));
if (!filename) throw Error('Run npm run build:stats first');
const stats = JSON.parse(fs.readFileSync(filename, 'utf8'));
const files = stats.outputs
  ? Object.entries(stats.outputs).map(([name, value]) => ({ name, bytes: value.bytes }))
  : (stats.assets || []).map(asset => ({ name: asset.name, bytes: asset.size }));
files.sort((a, b) => b.bytes - a.bytes);
console.log(`Build statistics: ${filename}`);
console.table(files.slice(0, 20));
console.log(
  `Total emitted files: ${files.length}; bytes: ${files.reduce((sum, item) => sum + item.bytes, 0)}`
);
