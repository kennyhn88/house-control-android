// The appliance GLB models are stored in the repo as base64 text
// (public/models/*.glb.b64) and decoded here before the Vite build copies
// public/ into dist/. The decoded .glb files are gitignored build artifacts.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const modelsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models');
for (const name of readdirSync(modelsDir)) {
  if (!name.endsWith('.glb.b64')) continue;
  const out = join(modelsDir, name.slice(0, -'.b64'.length));
  writeFileSync(out, Buffer.from(readFileSync(join(modelsDir, name), 'utf8'), 'base64'));
  console.log(`decoded ${name} -> ${out}`);
}
