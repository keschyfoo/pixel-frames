// Seasons: spring, summer, autumn, winter.
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, layer, lerp, line, outline, poly, rect, rng, set, shade, stars, terrain, vgrad } from './lib.mjs';
import { cloud, roundTree, sparkle, snowflake, sun } from './shapes.mjs';

const INK = '#1f2937';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['seasons', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['seasons', ...tags], draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const SPRING = ['spring'], SUMMER = ['summer'], AUTUMN = ['autumn', 'fall'], WINTER = ['winter'];
const LEAF = ['#ea580c', '#f59e0b', '#dc2626', '#b45309', '#facc15'];

function flower(c, x, y, r, petal, center = '#facc15') {
  for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5 - Math.PI / 2; disc(c, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, petal); }
  disc(c, x, y, Math.max(1, r * 0.6), center);
}
function tulip(c, x, base, h, col, sway = 0) {
  line(c, x, base, x + sway, base - h, '#15803d'); ellipse(c, x - 3, base - 4, 3, 1.5, '#16a34a');
  const tx = x + sway, ty = base - h;
  rect(c, tx - 2, ty - 4, 5, 5, col); set(c, tx - 2, ty - 5, col); set(c, tx, ty - 5, col); set(c, tx + 2, ty - 5, col); rect(c, tx - 1, ty - 3, 1, 3, shade(col, 0.35));
}
function mapleLeaf(c, cx, cy, s, col, rot = 0) {
  const pts = [];
  const R = [1, 0.45, 0.85, 0.4, 0.95, 0.35, 0.7, 0.3, 0.7, 0.35, 0.95, 0.4, 0.85, 0.45];
  R.forEach((r, i) => { const a = rot - Math.PI / 2 + (i * TAU) / R.length; pts.push([cx + Math.cos(a) * r * s, cy + Math.sin(a) * r * s]); });
  poly(c, pts, col);
  line(c, cx, cy, cx - Math.cos(rot - Math.PI / 2) * s * 0.9, cy - Math.sin(rot - Math.PI / 2) * s * 0.9, shade(col, -0.3));
}
function snowLand(c, y) { terrain(c, (x) => y + Math.sin(x * 0.12) * 2, '#f8fafc'); for (let x = 0; x < S; x++) set(c, x, Math.round(y + Math.sin(x * 0.12) * 2) + 2, '#e2e8f0'); }
function snowfall(c, t, frames, n, seed, test = () => true) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x0 = r() * S, y0 = r() * S, sp = 1 + Math.floor(r() * 2);
    const y = (y0 + (t * sp * S) / frames) % S, x = (x0 + Math.sin((y / S) * TAU * 2 + i) * 2 + S) % S;
    if (test(x, y)) set(c, x, y, '#ffffff');
  }
}

export default [
  anim('four-seasons-tree', 'Four Seasons Tree', ['tree', 'spring', 'summer', 'autumn', 'winter', 'nature'], 16, 30, (t) => {
    const s = Math.floor(t / 4), k = t % 4;
    const skies = [['#7dd3fc', '#e0f2fe'], ['#38bdf8', '#bae6fd'], ['#fdba74', '#fef3c7'], ['#94a3b8', '#e2e8f0']];
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, skies[s], 6));
    const ground = ['#86efac', '#4ade80', '#d97706', '#f8fafc'][s];
    terrain(c, (x) => 52 + Math.sin(x * 0.1) * 1.5, ground);
    rect(c, 29, 30, 6, 24, '#78350f'); line(c, 32, 36, 20, 26, '#78350f', 2); line(c, 32, 34, 45, 24, '#78350f', 2);
    const r = rng(4);
    const crown = [['#4ade80', '#f9a8d4'], ['#16a34a', '#22c55e'], ['#ea580c', '#f59e0b'], null][s];
    if (crown) { for (const [x, y, rr] of [[32, 22, 13], [20, 26, 9], [44, 26, 9], [26, 16, 8], [39, 16, 8]]) disc(c, x, y, rr, crown[0]); for (let i = 0; i < 40; i++) { const x = 14 + r() * 36, y = 8 + r() * 26; if (s !== 1 || i % 3 === 0) rect(c, x, y, 2, 2, crown[1]); } }
    if (s === 0) for (let i = 0; i < 4; i++) set(c, 10 + i * 14, 50, ['#f472b6', '#facc15', '#a78bfa', '#fb7185'][i]);
    if (s === 1) sun(c, 54, 10, 4, { len: 3, rot: t * 0.2 });
    if (s === 2) for (let i = 0; i < 6; i++) { const y = ((i * 11 + k * 6) % 30) + 22; rect(c, 8 + i * 9 + Math.sin(y) * 2, y, 2, 2, LEAF[i % 5]); }
    if (s === 3) { for (const [x, y] of [[32, 30], [21, 25], [44, 23]]) rect(c, x - 4, y - 1, 8, 2, '#f8fafc'); snowfall(c, t, 4, 30, 9); }
    return c;
  }),
  anim('spring-meadow', 'Spring Meadow', [...SPRING, 'flowers', 'butterfly', 'meadow'], 16, 9, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, 40, vgrad(0, 40, ['#7dd3fc', '#f0f9ff'], 5)); cloud(c, 16, 12, 5); cloud(c, 48, 8, 4);
    terrain(c, (x) => 38 + Math.sin(x * 0.08) * 2, '#86efac'); rect(c, 0, 48, S, 16, '#4ade80');
    const r = rng(12);
    for (let i = 0; i < 14; i++) { const x = 3 + r() * 58, base = 50 + r() * 12, h = 6 + r() * 6, sway = Math.round(Math.sin(p + x * 0.2) * 1.2); line(c, x, base, x + sway, base - h, '#15803d'); flower(c, x + sway, base - h, 1.6, ['#f472b6', '#facc15', '#ffffff', '#a78bfa', '#fb7185'][i % 5]); }
    for (const [ox, oy, col, ph] of [[20, 24, '#f472b6', 0], [44, 30, '#facc15', 2]]) {
      const x = ox + Math.sin(p + ph) * 10, y = oy + Math.sin(p * 2 + ph) * 4, open = t % 2 === 0;
      const w = open ? 1 : 0.45;
      ellipse(c, x - 2.5 * w - 0.5, y - 1, 2.6 * w + 0.4, 2.4, col); ellipse(c, x + 2.5 * w + 1.5, y - 1, 2.6 * w + 0.4, 2.4, col);
      ellipse(c, x - 1.5 * w, y + 2, 1.6 * w + 0.4, 1.5, shade(col, -0.25)); ellipse(c, x + 1.5 * w + 1, y + 2, 1.6 * w + 0.4, 1.5, shade(col, -0.25));
      rect(c, x, y - 2, 1, 6, INK); set(c, x - 1, y - 4, INK); set(c, x + 1, y - 4, INK);
    }
    return c;
  }),
  anim('blooming-flower', 'Blooming Flower', [...SPRING, 'flower', 'bloom', 'growth'], 16, 10, (t) => {
    const k = (1 - Math.cos((t / 16) * TAU)) / 2;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#fce7f3', '#fbcfe8'], 6)); rect(c, 0, 54, S, 10, '#a16207'); rect(c, 0, 54, S, 2, '#854d0e');
    line(c, 32, 56, 32, 30, '#16a34a', 2); ellipse(c, 25, 44, 6, 2.5, '#22c55e'); ellipse(c, 39, 40, 6, 2.5, '#22c55e');
    const n = 8, R = 3 + k * 9;
    for (let i = 0; i < n; i++) { const a = (i * TAU) / n + k * 0.4; ellipse(c, 32 + Math.cos(a) * R, 26 + Math.sin(a) * R * 0.9, 3 + k * 3, 3 + k * 3, i % 2 ? '#ec4899' : '#f472b6'); }
    disc(c, 32, 26, 3 + k * 3, '#facc15'); disc(c, 31, 25, 1 + k, '#fef08a');
    if (k > 0.85) { sparkle(c, 14, 12, 2, '#ffffff'); sparkle(c, 50, 14, 2, '#ffffff'); }
    return c;
  }),
  anim('beach-waves', 'Beach Waves', [...SUMMER, 'beach', 'ocean', 'holiday', 'vacation'], 16, 9, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, 30, vgrad(0, 30, ['#0ea5e9', '#bae6fd'], 5)); sun(c, 50, 10, 5, { len: 3, rot: p / 4 });
    rect(c, 0, 26, S, 14, vgrad(26, 40, ['#0284c7', '#38bdf8'], 3));
    const shore = (x) => 40 + Math.sin(p) * 2 + Math.sin(x * 0.2 + p) * 1;
    terrain(c, (x) => shore(x) + 2, '#fde68a'); for (let x = 0; x < S; x++) { const y = Math.round(shore(x)); set(c, x, y, '#ffffff'); set(c, x, y + 1, '#e0f2fe'); }
    line(c, 18, 58, 22, 32, '#78350f', 1); poly(c, [[6, 36], [22, 28], [36, 34]], '#ef4444'); poly(c, [[14, 33], [22, 28], [28, 32]], '#f8fafc');
    rect(c, 36, 52, 16, 3, '#f472b6'); rect(c, 36, 52, 16, 1, '#f9a8d4');
    disc(c, 52, 46, 3, '#facc15'); rect(c, 49, 46, 7, 1, '#ef4444');
    for (let i = 0; i < 3; i++) rect(c, ((i * 22 + t * 4) % 64), 30 + i * 3, 4, 1, '#e0f2fe');
    return c;
  }),
  anim('summer-sunset', 'Summer Sunset', [...SUMMER, 'sunset', 'palm', 'tropical', 'ocean'], 16, 10, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, 40, vgrad(0, 40, ['#7c3aed', '#f472b6', '#fb923c', '#fde047'], 8));
    disc(c, 32, 40, 12, '#fef08a');
    rect(c, 0, 40, S, 24, vgrad(40, 64, ['#9d174d', '#1e1b4b'], 6));
    for (let y = 42; y < 62; y += 2) { const w = 12 - (y - 42) * 0.4 + Math.sin(p + y) * 2; rect(c, 32 - w / 2 + Math.sin(p * 2 + y * 0.7) * 2, y, w, 1, '#fde047'); }
    const palm = (x, h, d) => { for (let i = 0; i < h; i++) rect(c, x + Math.sin(i / h * 1.5) * d * 4, 64 - i, 2, 1, '#1e1b4b'); const tx = x + Math.sin(1.5) * d * 4, ty = 64 - h; for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.7 + Math.sin(p + k) * 0.08; for (let j = 0; j < 12; j++) rect(c, tx + Math.cos(a) * j, ty + Math.sin(a) * j + (j * j) / 14, 2, 1, '#1e1b4b'); } };
    palm(6, 36, 1); palm(56, 28, -1);
    for (let i = 0; i < 2; i++) { const x = ((i * 30 + t * 2) % 80) - 8, y = 12 + i * 6; set(c, x, y, '#1e1b4b'); set(c, x + 1, y + 1, '#1e1b4b'); set(c, x + 2, y, '#1e1b4b'); }
    return c;
  }),
  anim('autumn-wind', 'Autumn Wind', [...AUTUMN, 'leaves', 'wind', 'tree'], 16, 7, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#fdba74', '#fef3c7'], 6));
    terrain(c, (x) => 52 + Math.sin(x * 0.1) * 2, '#b45309'); terrain(c, (x) => 56 + Math.sin(x * 0.2) * 1, '#92400e');
    rect(c, 12, 26, 5, 28, '#57534e'); line(c, 14, 34, 4, 24, '#57534e', 2); line(c, 15, 30, 26, 20, '#57534e', 2);
    const sw = Math.sin(p) * 1.5;
    for (const [x, y, r, col] of [[14, 18, 12, '#ea580c'], [6, 22, 7, '#f59e0b'], [24, 16, 8, '#dc2626'], [14, 8, 7, '#f59e0b']]) disc(c, x + sw, y, r, col);
    const r = rng(6); for (let i = 0; i < 20; i++) rect(c, 4 + r() * 28 + sw, 4 + r() * 26, 2, 2, LEAF[i % 5]);
    for (let i = 0; i < 9; i++) { const k = ((t * 4 + i * 64 / 9) % 64) / 64, x = 20 + k * 52 - 4, y = 14 + i * 4 + Math.sin(k * TAU * 2 + i) * 4 + k * 10; mapleLeaf(c, x % 70, y, 2.2, LEAF[i % 5], k * TAU * 2); }
    for (let i = 0; i < 3; i++) { const y = 30 + i * 9, x0 = ((t * 8 + i * 20) % 96) - 32; line(c, x0, y, x0 + 10, y, '#ffffff'); }
    return c;
  }),
  anim('autumn-rain', 'Autumn Rain', [...AUTUMN, 'rain', 'umbrella', 'cozy'], 8, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#475569', '#94a3b8'], 6));
    rect(c, 0, 52, S, 12, '#57534e'); for (let i = 0; i < 4; i++) ellipse(c, 8 + i * 16, 58, 5, 1.2, '#78716c');
    const r = rng(2);
    for (let i = 0; i < 40; i++) { const x = r() * 64, y = (r() * 64 + t * 8) % 64; if (!(x > 14 && x < 50 && y > 16)) line(c, x, y, x - 1, y + 3, '#cbd5e1'); }
    inked(c, (l) => { for (let x = 12; x < 52; x++) { const top = 26 - Math.sqrt(Math.max(0, 400 - (x - 32) ** 2)) * 0.6; rect(l, x, top, 1, 26 - top, Math.floor((x - 12) / 8) % 2 ? '#fbbf24' : '#ea580c'); } }, '#7c2d12');
    for (let x = 12; x < 52; x += 8) poly(c, [[x, 26], [x + 8, 26], [x + 4, 28]], '#64748b');
    line(c, 32, 14, 32, 52, INK); rect(c, 32, 50, 3, 1, INK); set(c, 34, 49, INK);
    for (let i = 0; i < 5; i++) { const k = (t + i * 3) % 8; mapleLeaf(c, 6 + i * 13, 54 - (k < 2 ? k : 0), 2.5, LEAF[i % 5], i); }
    for (let i = 0; i < 3; i++) { const k = (t + i * 3) % 8; if (k < 3) ellipse(c, 10 + i * 20, 58, 1 + k * 1.5, 0.6 + k * 0.4, '#a8a29e'); }
    return c;
  }),
  anim('snow-globe', 'Snow Globe', [...WINTER, 'snow', 'globe', 'cozy'], 16, 8, (t) => {
    const c = canvas('#312e81'); for (let i = 0; i < 20; i++) set(c, (i * 37) % 64, (i * 23) % 64, '#4338ca');
    inked(c, (l) => { poly(l, [[14, 54], [50, 54], [46, 62], [18, 62]], '#b45309'); rect(l, 16, 50, 32, 5, '#92400e'); });
    rect(c, 18, 57, 28, 2, '#f59e0b');
    disc(c, 32, 28, 22, INK); disc(c, 32, 28, 21, '#93c5fd'); for (let y = 6; y < 50; y++) for (let x = 10; x < 54; x++) if ((x - 32) ** 2 + (y - 28) ** 2 <= 441) blend(c, x, y, '#1e3a8a', y / 120);
    rect(c, 12, 40, 40, 10, (x, y) => ((x + 0.5 - 32) ** 2 + (y + 0.5 - 28) ** 2 <= 441 ? '#f8fafc' : null));
    inked(c, (l) => { rect(l, 25, 30, 14, 10, '#dc2626'); poly(l, [[23, 31], [32, 23], [41, 31]], '#f8fafc'); });
    rect(c, 30, 35, 4, 5, '#451a03'); rect(c, 27, 32, 3, 3, '#fde68a'); rect(c, 35, 32, 3, 3, '#fde68a');
    for (const [x, h] of [[18, 10], [46, 12]]) { for (let i = 0; i < h; i++) rect(c, x - i / 3, 40 - h + i, (i / 3) * 2 + 1, 1, '#15803d'); }
    snowfall(c, t, 16, 40, 5, (x, y) => (x - 32) ** 2 + (y - 28) ** 2 < 400 && y < 42);
    disc(c, 21, 15, 3, '#dbeafe'); set(c, 19, 13, '#ffffff');
    return c;
  }),
  anim('winter-cabin', 'Winter Cabin', [...WINTER, 'snow', 'cabin', 'cozy', 'night'], 16, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#334155'], 6)); stars(c, 35, 11, 34);
    snowLand(c, 48);
    inked(c, (l) => { rect(l, 16, 34, 32, 16, '#78350f'); poly(l, [[12, 35], [32, 20], [52, 35]], '#f8fafc'); rect(l, 40, 18, 5, 10, '#57534e'); });
    for (let y = 36; y < 50; y += 3) rect(c, 16, y, 32, 1, '#5c2a0d');
    const glow = t % 8 < 4 ? '#fde68a' : '#fcd34d';
    rect(c, 20, 38, 7, 6, glow); rect(c, 37, 38, 7, 6, glow); rect(c, 23, 38, 1, 6, '#5c2a0d'); rect(c, 40, 38, 1, 6, '#5c2a0d'); rect(c, 30, 40, 5, 10, '#451a03');
    blend(c, 21, 45, '#fde68a', 0.5);
    for (let i = 0; i < 5; i++) { const k = (t + i * 3.2) % 16; disc(c, 42 + Math.sin(k * 0.5 + i) * 2 + k * 0.4, 16 - k * 1.1, 1.5 + k * 0.15, lerp('#e2e8f0', '#475569', k / 16)); }
    for (const x of [6, 58]) for (let i = 0; i < 16; i++) rect(c, x - i / 3, 34 + i, (i / 3) * 2 + 1, 1, i % 5 === 0 ? '#f8fafc' : '#14532d');
    snowfall(c, t, 16, 20, 31);
    return c;
  }),

  still('spring-tulips', 'Spring Tulips', [...SPRING, 'tulips', 'flowers', 'garden'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#bae6fd', '#f0f9ff'], 6)); rect(c, 0, 50, S, 14, '#65a30d'); rect(c, 0, 50, S, 1, '#84cc16');
    [['#ef4444', 8, 26], ['#f472b6', 16, 32], ['#facc15', 24, 28], ['#a855f7', 32, 34], ['#f97316', 40, 27], ['#ef4444', 48, 31], ['#f472b6', 56, 25]].forEach(([col, x, h]) => tulip(c, x, 56, h, col));
    return c;
  }),
  still('cherry-branch', 'Cherry Blossom Branch', [...SPRING, 'blossom', 'sakura', 'flowers'], () => {
    const c = canvas('#e0f2fe');
    line(c, 0, 50, 40, 30, '#57534e', 3); line(c, 20, 41, 34, 14, '#57534e', 2); line(c, 38, 31, 62, 24, '#57534e', 2); line(c, 30, 24, 44, 8, '#57534e');
    for (const [x, y] of [[10, 44], [22, 36], [28, 22], [36, 14], [44, 8], [40, 28], [52, 26], [60, 22], [16, 48], [32, 32], [48, 20]]) flower(c, x, y, 2.4, '#f9a8d4', '#be185d');
    for (const [x, y] of [[20, 56], [44, 50], [56, 40], [8, 30]]) rect(c, x, y, 2, 1, '#fbcfe8');
    return c;
  }),
  still('beach-umbrella', 'Beach Day', [...SUMMER, 'beach', 'umbrella', 'vacation'], () => {
    const c = canvas(); rect(c, 0, 0, S, 26, vgrad(0, 26, ['#38bdf8', '#bae6fd'], 4)); rect(c, 0, 26, S, 10, '#0284c7'); rect(c, 0, 36, S, 28, '#fde68a');
    for (let x = 0; x < S; x++) set(c, x, 36 + (x % 6 < 3 ? 0 : 1), '#ffffff');
    line(c, 34, 60, 30, 20, '#78350f', 2);
    for (let x = 8; x < 54; x++) { const top = 22 - Math.sqrt(Math.max(0, 23 * 23 - (x - 31) ** 2)) * 0.5; rect(c, x, top, 1, 22 - top, Math.floor((x - 8) / 6) % 2 ? '#f8fafc' : '#ef4444'); }
    rect(c, 10, 50, 18, 4, '#3b82f6'); rect(c, 10, 50, 18, 1, '#60a5fa');
    disc(c, 48, 52, 4, '#f8fafc'); rect(c, 44, 52, 9, 1, '#ef4444'); rect(c, 48, 48, 1, 9, '#3b82f6');
    poly(c, [[52, 40], [58, 40], [55, 46]], '#f97316');
    return c;
  }),
  still('cool-sunglasses', 'Summer Sunglasses', [...SUMMER, 'sunglasses', 'cool', 'sun'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#fde047', '#fb923c'], 6));
    sun(c, 32, 32, 22, { col: '#facc15', ray: '#f59e0b', n: 12, len: 6, gap: 2 });
    rect(c, 10, 24, 44, 3, INK); rect(c, 12, 26, 17, 10, INK); rect(c, 35, 26, 17, 10, INK); rect(c, 14, 27, 13, 7, '#ec4899'); rect(c, 37, 27, 13, 7, '#ec4899');
    rect(c, 15, 28, 4, 1, '#fbcfe8'); rect(c, 38, 28, 4, 1, '#fbcfe8');
    for (let x = 24; x < 41; x++) set(c, x, 44 + Math.round(((x - 32) / 8) ** 2 * -3 + 3), INK);
    return c;
  }),
  still('maple-leaf', 'Maple Leaf', [...AUTUMN, 'leaf', 'maple'], () => {
    const c = canvas('#fef3c7'); const r = rng(8); for (let i = 0; i < 12; i++) mapleLeaf(c, r() * 64, r() * 64, 3, '#fde68a', r() * 6);
    const l = layer(); mapleLeaf(l, 32, 30, 24, '#ea580c'); outline(l, '#7c2d12'); compose(c, l);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (l.d[(y * S + x) * 4 + 3] && x + y > 70) blend(c, x, y, '#dc2626', 0.5);
    line(c, 32, 30, 32, 60, '#7c2d12', 2); line(c, 32, 34, 18, 22, '#9a3412'); line(c, 32, 34, 46, 22, '#9a3412');
    return c;
  }),
  still('forest-mushrooms', 'Forest Mushrooms', [...AUTUMN, 'mushrooms', 'forest'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#14532d', '#166534'], 5)); rect(c, 0, 50, S, 14, '#78350f'); for (let x = 0; x < S; x += 5) rect(c, x, 50, 3, 2, '#65a30d');
    const shroom = (x, base, w, h, cap) => inked(c, (l) => { rect(l, x - w / 4, base - h, w / 2, h, '#fef3c7'); for (let y = 0; y < w / 2; y++) { const ww = Math.sqrt(1 - (1 - y / (w / 2)) ** 2) * w; rect(l, x - ww / 2, base - h - w / 2 + y, ww, 1, cap); } });
    shroom(22, 56, 30, 16, '#dc2626'); shroom(46, 58, 18, 10, '#ea580c'); shroom(54, 56, 10, 6, '#dc2626');
    for (const [x, y] of [[14, 30], [22, 27], [30, 31], [18, 34], [27, 35], [43, 40], [49, 41]]) disc(c, x, y, 1.6, '#fef3c7');
    mapleLeaf(c, 8, 54, 3, '#f59e0b', 1); mapleLeaf(c, 38, 58, 3, '#dc2626', 2);
    return c;
  }),
  still('warm-mittens', 'Warm Mittens', [...WINTER, 'mittens', 'knitting', 'cozy'], () => {
    const c = canvas('#bfdbfe'); for (let i = 0; i < 14; i++) snowflake(c, (i * 29) % 64, (i * 17 + 5) % 64, 2, '#e0f2fe', 0);
    const mit = (ox, col, flip) => inked(c, (l) => { ellipse(l, ox, 30, 10, 14, col); ellipse(l, ox + flip * 10, 30, 4, 6, col); rect(l, ox - 10, 42, 20, 10, '#f8fafc'); });
    mit(20, '#dc2626', -1); mit(44, '#dc2626', 1);
    for (const ox of [20, 44]) { for (let x = ox - 8; x < ox + 9; x += 4) { set(c, x, 26, '#f8fafc'); set(c, x + 1, 27, '#f8fafc'); set(c, x + 2, 26, '#f8fafc'); } rect(c, ox - 8, 32, 17, 1, '#16a34a'); for (let x = ox - 9; x < ox + 10; x += 2) rect(c, x, 43, 1, 8, '#e2e8f0'); }
    line(c, 20, 52, 32, 60, '#f8fafc'); line(c, 44, 52, 32, 60, '#f8fafc');
    return c;
  }),
  still('hot-cocoa', 'Hot Cocoa', [...WINTER, 'cocoa', 'drink', 'cozy', 'marshmallow'], () => {
    const c = canvas('#7c2d12'); for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 8) if ((x + y) % 16 === 0) rect(c, x, y, 8, 8, '#9a3412');
    inked(c, (l) => { rect(l, 14, 24, 28, 30, '#f8fafc'); arc(l, 44, 38, 5, 9, '#f8fafc', -Math.PI / 2, Math.PI / 2); });
    rect(c, 15, 25, 26, 4, '#78350f'); for (const [x, y] of [[18, 22], [25, 21], [32, 22]]) rect(c, x, y, 5, 4, '#fdf2f8');
    rect(c, 14, 36, 28, 4, '#dc2626'); for (let x = 16; x < 42; x += 4) set(c, x, 37, '#f8fafc');
    for (let i = 0; i < 3; i++) for (let y = 4; y < 18; y++) set(c, 20 + i * 7 + Math.round(Math.sin(y * 0.6 + i) * 1.5), y, '#fecaca');
    rect(c, 8, 56, 40, 3, '#451a03');
    return c;
  }),
];

