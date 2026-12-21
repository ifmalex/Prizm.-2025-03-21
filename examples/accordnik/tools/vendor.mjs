import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const lock = JSON.parse(await fs.readFile(new URL('release-lock.json', root), 'utf8'));
const directory = new URL('vendor/prizm-forge/', root);
await fs.mkdir(directory, { recursive: true });
for (const asset of lock.assets) {
  if (path.basename(asset.name) !== asset.name) throw Error('Invalid asset filename');
  const file = new URL(asset.name, directory);
  let bytes = await fs.readFile(file).catch(() => null);
  const valid = (value) =>
    value &&
    value.length === asset.size &&
    createHash('sha256').update(value).digest('hex') === asset.sha256;
  if (!valid(bytes)) {
    const url = `https://github.com/ifmalex/Prizm.-2025-03-21/releases/download/${lock.tag}/${asset.name}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!response.ok) throw Error(`${asset.name}: HTTP ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
    if (!valid(bytes)) throw Error(`${asset.name}: release checksum mismatch`);
    await fs.writeFile(file, bytes);
  }
  console.log(`Verified ${asset.name}`);
}
