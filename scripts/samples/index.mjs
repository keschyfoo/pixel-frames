// Generates the procedural sample library → images/*.png|gif + data/generated.json
// Run: npm run samples          (all)
//      npm run samples -- plasma (only ids containing "plasma"; metadata is not rewritten)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodePng } from '../lib/png.mjs';
import { encodeGif } from '../lib/gif.mjs';
import { S } from './lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MODULES = process.env.MODULES?.split(',') ?? ['effects', 'weather', 'emoji', 'animals', 'food', 'nature', 'space', 'icons', 'transport', 'sports', 'christmas', 'seasons', 'holidays', 'retro', 'games', 'cozy', 'notifications'];
const ADDED = '2026-12-17';

const defs = [];
for (const m of MODULES) {
  const list = (await import(`./${m}.mjs`)).default;
  for (const d of list) defs.push({ ...d, module: m });
}

// ids must be unique, also against hand-made entries in data/images.json
const manual = new Set(JSON.parse(readFileSync(join(ROOT, 'data', 'images.json'), 'utf8')).map((i) => i.id));
const seen = new Set();
for (const d of defs) {
  if (seen.has(d.id) || manual.has(d.id)) throw new Error(`duplicate id: ${d.id}`);
  seen.add(d.id);
}

const filter = process.argv[2];
mkdirSync(join(ROOT, 'images'), { recursive: true });
const meta = [];
for (const d of defs) {
  const animated = (d.frames ?? 1) > 1;
  const file = `${d.id}.${animated ? 'gif' : 'png'}`;
  if (!filter || d.id.includes(filter)) {
    const buf = animated
      ? encodeGif(Array.from({ length: d.frames }, (_, t) => d.draw(t).d), S, S, d.delay ?? 8)
      : encodePng(d.draw(0).d, S, S);
    writeFileSync(join(ROOT, 'images', file), buf);
  }
  meta.push({
    id: d.id, file, title: d.title,
    tags: [...new Set([...(animated ? ['animated'] : []), ...d.tags])],
    author: 'Pixel Frames', added: ADDED,
  });
}

const anim = meta.filter((m) => m.tags.includes('animated')).length;
const xmas = meta.filter((m) => m.tags.includes('christmas'));
console.log(`${meta.length} images (${anim} animated) · christmas: ${xmas.length} (${xmas.filter((m) => m.tags.includes('animated')).length} animated)`);
const byModule = {};
for (const d of defs) byModule[d.module] = (byModule[d.module] ?? 0) + 1;
console.log(Object.entries(byModule).map(([k, v]) => `${k}:${v}`).join('  '));

if (!filter) {
  writeFileSync(join(ROOT, 'data', 'generated.json'), '[\n' + meta.map((m) => '  ' + JSON.stringify(m)).join(',\n') + '\n]\n');
  console.log('✓ wrote data/generated.json');
}
