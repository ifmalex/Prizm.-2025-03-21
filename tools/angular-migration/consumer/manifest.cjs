const fs = require('node:fs');
const path = require('node:path');

function readManifest(file) {
  const directory = path.dirname(path.resolve(file));
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(rows) || rows.length !== 14 || new Set(rows.map(row => row.name)).size !== 14)
    throw Error('Expected fourteen distinct package archives');
  return rows.map(row => ({ ...row, filename: path.resolve(directory, row.filename) }));
}
module.exports = { readManifest };
