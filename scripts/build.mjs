// Builds the static site + JSON API into /dist.
//  - validates every image (exists, exact size, metadata complete, no orphans)
//  - renders all pages server-side (good for SEO + AI crawlers)
//  - writes the static API under /api/v1, previews, sitemap, robots.txt, llms.txt
// Run: npm run build            → production URLs (site.config.json "url")
//      npm run build -- --local → URLs for http://localhost:4173
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decodePng, encodePng, upscale } from './lib/png.mjs';
import { decodeGif } from './lib/gif.mjs';
import { artPage, card, esc, layout, tagChip } from './lib/templates.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const IMAGES = join(ROOT, 'images');
const API = join(DIST, 'api', 'v1');

const config = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
// Every data/*.json file is a list of image entries (images.json = hand-made, generated.json = scripts/samples).
const DATA_FILES = readdirSync(join(ROOT, 'data')).filter((f) => f.endsWith('.json')).sort();
const meta = DATA_FILES.flatMap((f) => JSON.parse(readFileSync(join(ROOT, 'data', f), 'utf8')).map((m, i) => ({ ...m, _src: `data/${f}[${i}]` })));
const local = process.argv.includes('--local');
const site = { ...config, url: (process.env.SITE_URL || (local ? config.localUrl : config.url)).replace(/\/+$/, '') };
const SIZE = config.size;
const ANIM = config.animatedTag;
const licenseUrl = site.url + config.license.path;

// ---------- validation ----------
const errors = [];
const warnings = [];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function decode(file) {
  const buf = readFileSync(file);
  if (buf.toString('ascii', 1, 4) === 'PNG') return { format: 'png', frames: 1, ...decodePng(buf) };
  if (buf.toString('ascii', 0, 3) === 'GIF') return { format: 'gif', ...decodeGif(buf) };
  return null;
}

const ids = new Set();
const used = new Set();
for (const [i, img] of meta.entries()) {
  const where = `${img._src} (${img.id ?? '?'})`;
  for (const key of ['id', 'file', 'title', 'tags', 'author', 'added'])
    if (img[key] === undefined || img[key] === '') errors.push(`${where}: missing "${key}"`);
  if (img.id && !SLUG.test(img.id)) errors.push(`${where}: id must be lowercase-kebab-case`);
  if (ids.has(img.id)) errors.push(`${where}: duplicate id`);
  ids.add(img.id);
  if (!Array.isArray(img.tags) || img.tags.length === 0) { errors.push(`${where}: needs at least one tag`); img.tags = []; }
  img.tags = [...new Set(img.tags.map((t) => String(t).trim().toLowerCase()))];
  for (const t of img.tags) if (!SLUG.test(t)) errors.push(`${where}: tag "${t}" must be lowercase-kebab-case`);
  if (img.added && !/^\d{4}-\d{2}-\d{2}$/.test(img.added)) errors.push(`${where}: "added" must be YYYY-MM-DD`);

  const path = join(IMAGES, img.file ?? '');
  if (!img.file || !existsSync(path)) { errors.push(`${where}: file images/${img.file} not found`); continue; }
  used.add(img.file);
  let d;
  try { d = decode(path); } catch (e) { errors.push(`${where}: cannot read image (${e.message})`); continue; }
  if (!d) { errors.push(`${where}: only PNG and GIF are supported`); continue; }
  if (d.w !== SIZE || d.h !== SIZE) { errors.push(`${where}: is ${d.w}×${d.h}, expected ${SIZE}×${SIZE}`); continue; }

  // The "animated" tag is derived from the file — add it automatically, reject it on still images.
  if (d.animated && !img.tags.includes(ANIM)) { img.tags.push(ANIM); warnings.push(`${where}: added missing "${ANIM}" tag`); }
  if (!d.animated && img.tags.includes(ANIM)) errors.push(`${where}: has the "${ANIM}" tag but is not an animated GIF`);
  img._d = d;
}
for (const f of readdirSync(IMAGES))
  if (['.png', '.gif'].includes(extname(f).toLowerCase()) && !used.has(f)) errors.push(`images/${f}: has no entry in data/*.json`);

for (const w of warnings) console.warn(`! ${w}`);
if (errors.length) {
  console.error(`✗ Build failed with ${errors.length} error(s):\n  - ` + errors.join('\n  - '));
  process.exit(1);
}

// ---------- data ----------
const tagSort = (a, b) => (a === ANIM ? -1 : b === ANIM ? 1 : a.localeCompare(b));
const images = meta
  .map((m) => ({
    id: m.id,
    title: m.title,
    tags: [...m.tags].sort(tagSort),
    author: m.author,
    added: m.added,
    width: m._d.w,
    height: m._d.h,
    format: m._d.format,
    animated: m._d.animated,
    frames: m._d.frames,
    url: `${site.url}/images/${m.file}`,
    preview: `${site.url}/previews/${m.id}.png`,
    page: `${site.url}/art/${m.id}/`,
    api: `${site.url}/api/v1/images/${m.id}.json`,
    license: config.license.summary,
    // internal (not part of the API)
    _src: `/images/${m.file}`,
    _rgba: m._d.rgba,
  }))
  .sort((a, b) => b.added.localeCompare(a.added) || a.title.localeCompare(b.title));

const pub = ({ _src, _rgba, ...img }) => img;
const view = (img) => ({ ...img, src: img._src, path: `/art/${img.id}/` });

const tagMap = new Map();
for (const img of images) for (const t of img.tags) tagMap.set(t, [...(tagMap.get(t) ?? []), img]);
const tags = [...tagMap.entries()].sort((a, b) =>
  a[0] === ANIM ? -1 : b[0] === ANIM ? 1 : b[1].length - a[1].length || a[0].localeCompare(b[0]));

// ---------- output: static files ----------
rmSync(DIST, { recursive: true, force: true });
cpSync(join(ROOT, 'site', 'public'), DIST, { recursive: true });
cpSync(IMAGES, join(DIST, 'images'), { recursive: true });
writeFileSync(join(DIST, '.nojekyll'), '');
if (!local && !process.env.SITE_URL) writeFileSync(join(DIST, 'CNAME'), new URL(site.url).hostname + '\n');

const out = (rel, data) => {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
};

// 512 px previews (first frame for GIFs) — used for social cards, Google Images, downloads
for (const img of images) out(`previews/${img.id}.png`, encodePng(upscale(img._rgba, SIZE, SIZE, 8), SIZE * 8, SIZE * 8));

// Social card (1200×630): mosaic of images
{
  const W = 1200, H = 630, T = 192, GAP = 24, COLS = 5, ROWS = 2;
  const px = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) px.set([13, 13, 16, 255], i * 4);
  const ox = (W - (COLS * T + (COLS - 1) * GAP)) / 2, oy = (H - (ROWS * T + (ROWS - 1) * GAP)) / 2 - 8;
  const pick = [...images].sort((a, b) => a.id.localeCompare(b.id)).slice(0, COLS * ROWS);
  pick.forEach((img, n) => {
    const big = upscale(img._rgba, SIZE, SIZE, 3);
    const x0 = ox + (n % COLS) * (T + GAP), y0 = oy + Math.floor(n / COLS) * (T + GAP);
    for (let y = 0; y < T; y++)
      for (let x = 0; x < T; x++) {
        const s = (y * T + x) * 4, d = ((y0 + y) * W + x0 + x) * 4, a = big[s + 3] / 255;
        for (let c = 0; c < 3; c++) px[d + c] = big[s + c] * a + px[d + c] * (1 - a);
      }
  });
  for (let y = H - 10; y < H; y++) for (let x = 0; x < W; x++) px.set([255, 95, 168, 255], (y * W + x) * 4);
  out('og.png', encodePng(px, W, H));
}

// ---------- output: pages ----------
const page = (name) => readFileSync(join(ROOT, 'site', 'pages', name), 'utf8');
const fill = (html, vars) => html.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in vars ? vars[k] : `{{${k}}}`));
const vars = {
  SITE: site.url,
  NAME: esc(site.name),
  COUNT: images.length,
  ANIMATED_COUNT: tagMap.get(ANIM)?.length ?? 0,
  LICENSE: esc(config.license.summary),
  GRID: images.map((i) => card(view(i), ANIM)).join('\n'),
  TAGS: tags.map(([t, list]) => tagChip(t, list.length, ANIM)).join('\n'),
};
const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: site.name,
  url: `${site.url}/`,
  description: site.description,
  potentialAction: { '@type': 'SearchAction', target: `${site.url}/?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
};
const galleryLd = {
  '@context': 'https://schema.org',
  '@type': 'ImageGallery',
  name: `${site.name}: ${site.tagline}`,
  url: `${site.url}/`,
  description: site.description,
  license: licenseUrl,
  numberOfItems: images.length,
  hasPart: images.map((i) => ({ '@type': 'ImageObject', name: i.title, contentUrl: i.url, url: i.page, license: licenseUrl, acquireLicensePage: licenseUrl, creditText: `${i.author} / ${site.name}`, creator: { '@type': 'Person', name: i.author } })),
};

out('index.html', layout({
  site, path: '/', active: 'gallery', bodyClass: 'led',
  description: site.description,
  body: fill(page('index.html'), vars),
  jsonLd: [websiteLd, galleryLd],
  scripts: `  <script src="/app.js" type="module"></script>`,
}));
out('api.html', layout({
  site, path: '/api.html', active: 'api', title: 'Free JSON API for 64×64 pixel art',
  description: 'Free, read-only JSON API for 64×64 pixel art and animated GIFs: list images, filter by tag, or get a random image. No API key required, CORS enabled.',
  body: fill(page('api.html'), vars),
}));
out('license.html', layout({
  site, path: '/license.html', active: 'license', title: 'License',
  description: 'All Pixel Frames images are free for personal use. Commercial use is allowed with attribution.',
  body: fill(page('license.html'), vars),
}));
out('404.html', layout({
  site, path: '/404.html', title: 'Not found', description: 'Page not found.',
  body: `  <main class="wrap"><article class="prose"><p class="eyebrow">404</p><h1>Nothing here.</h1><p>This page doesn't exist. Have a look at the <a href="/">gallery</a> instead.</p></article></main>`,
}).replace('content="index, follow, max-image-preview:large"', 'content="noindex"'));

for (const img of images) {
  const related = images
    .filter((o) => o.id !== img.id)
    .map((o) => ({ o, score: o.tags.filter((t) => img.tags.includes(t) && t !== ANIM).length + (o.animated === img.animated ? 0.5 : 0) }))
    .filter((x) => x.score >= 1)
    .sort((a, b) => b.score - a.score || a.o.id.localeCompare(b.o.id))
    .slice(0, 4)
    .map((x) => view(x.o));
  out(`art/${img.id}/index.html`, artPage({ site, img: view(img), related, animatedTag: ANIM, licenseUrl }));
}

// ---------- output: API ----------
const license = { ...config.license, url: licenseUrl };
const json = (rel, data) => out(`api/v1/${rel}`, JSON.stringify(data, null, 2));
const generated = new Date().toISOString();
const list = images.map(pub);

json('index.json', {
  name: site.name, version: 1, generated, count: list.length, license,
  endpoints: {
    images: `${site.url}/api/v1/images.json`,
    image: `${site.url}/api/v1/images/{id}.json`,
    tags: `${site.url}/api/v1/tags.json`,
    tag: `${site.url}/api/v1/tags/{tag}.json`,
    random: `${site.url}/api/v1/random`,
    randomAnimated: `${site.url}/api/v1/random-animated`,
    daily: `${site.url}/api/v1/daily.json`,
  },
});
json('images.json', { generated, count: list.length, license, images: list });
for (const img of list) json(`images/${img.id}.json`, img);
json('tags.json', { generated, count: tags.length, tags: tags.map(([tag, l]) => ({ tag, count: l.length, api: `${site.url}/api/v1/tags/${tag}.json` })) });
for (const [tag, l] of tags) json(`tags/${tag}.json`, { tag, count: l.length, license, images: l.map(pub) });

// "Image of the day": deterministic per UTC date, refreshed by the daily scheduled build.
const day = generated.slice(0, 10);
let h = 0;
for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
json('daily.json', { date: day, image: list[h % list.length] });

// ---------- output: crawler files ----------
const xml = (s) => esc(s);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${site.url}/</loc><lastmod>${images[0]?.added ?? day}</lastmod></url>
  <url><loc>${site.url}/api.html</loc></url>
  <url><loc>${site.url}/license.html</loc></url>
${images.map((i) => `  <url><loc>${xml(i.page)}</loc><lastmod>${i.added}</lastmod><image:image><image:loc>${xml(i.url)}</image:loc></image:image><image:image><image:loc>${xml(i.preview)}</image:loc></image:image></url>`).join('\n')}
</urlset>
`);

out('robots.txt', `# ${site.name}: search engines and AI crawlers are welcome.
User-agent: *
Allow: /

Sitemap: ${site.url}/sitemap.xml
`);

out('llms.txt', `# ${site.name}

> ${site.description} ${config.license.summary}

All images are exactly ${SIZE}×${SIZE} pixels, either PNG (still) or GIF (animated, tagged "${ANIM}"). They are made for 64×64 LED matrix displays such as iDotMatrix, Divoom-style pixel frames, or HUB75 panels.

## API (free, no key, CORS enabled)

- [API documentation](${site.url}/api.html): all endpoints with examples
- [All images](${site.url}/api/v1/images.json): JSON list with title, tags, format and download URL
- [Tags](${site.url}/api/v1/tags.json): all tags with counts; images per tag at /api/v1/tags/{tag}.json
- [Random image](${site.url}/api/v1/random): one random image as JSON; filter with ?tag=a,b and ?animated=true|false; add ?redirect=1 to get the file directly
- [Random animated image](${site.url}/api/v1/random-animated): same, only animated GIFs

## License

- [License](${licenseUrl}): ${config.license.summary} Attribution format: “Title” by Author (${site.url})

## Images

${images.map((i) => `- [${i.title}](${i.page}): ${i.animated ? 'animated GIF' : 'PNG'}, tags: ${i.tags.join(', ')}`).join('\n')}
`);

console.log(`✓ Built ${images.length} images (${vars.ANIMATED_COUNT} animated), ${tags.length} tags → dist/  (${site.url})`);
