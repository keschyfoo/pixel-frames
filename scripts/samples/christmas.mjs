// Christmas.
import { S, TAU, blend, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, rng, set, shade, star, stars, vgrad } from './lib.mjs';
import { pine, snowflake, sparkle } from './shapes.mjs';

const INK = '#1f2937';
const TAGS = ['christmas', 'winter', 'holiday'];
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: [...TAGS, ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: [...TAGS, ...tags], draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const LIGHTS = ['#ef4444', '#facc15', '#3b82f6', '#22c55e', '#ff5fa8'];

function snowfall(c, t, frames, n, seed, maxY = S) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x0 = r() * S, y0 = r() * S, sp = 1 + Math.floor(r() * 2), sz = r() < 0.25 ? 2 : 1;
    const y = (y0 + (t * sp * S) / frames) % S, x = (x0 + Math.sin((y / S) * TAU * 2 + i) * 2 + S) % S;
    if (y < maxY) rect(c, Math.floor(x), Math.floor(y), sz, sz, sz === 2 ? '#ffffff' : '#e0f2fe');
  }
}
function snowGround(c, y) {
  for (let x = 0; x < S; x++) { const h = y + Math.round(Math.sin(x * 0.18) * 1.5 + Math.sin(x * 0.07 + 1) * 1.5); rect(c, x, h, 1, S - h, '#f8fafc'); set(c, x, h + 2, '#e2e8f0'); }
}
function xmasTree(c, cx, base, h) {
  inked(c, (l) => {
    rect(l, cx - 3, base - 6, 6, 6, '#78350f');
    for (let k = 0; k < 4; k++) { const top = base - 6 - h + k * (h / 5), w = 8 + k * 6; poly(l, [[cx, top], [cx + w, top + h / 3.2 + 3], [cx - w, top + h / 3.2 + 3]], k % 2 ? '#15803d' : '#16a34a'); }
  }, '#052e16');
}
function gift(c, x, y, w, h, col, rib) {
  inked(c, (l) => { rect(l, x, y, w, h, col); rect(l, x - 1, y, w + 2, 3, shade(col, 0.15)); });
  rect(c, x + w / 2 - 1, y, 3, h, rib); rect(c, x, y + h / 2, w, 2, rib);
  disc(c, x + w / 2 - 3, y - 2, 2.5, rib); disc(c, x + w / 2 + 4, y - 2, 2.5, rib); disc(c, x + w / 2 + 0.5, y - 1, 1.5, shade(rib, -0.2));
}
function stocking(c, x, y, col) {
  inked(c, (l) => { rect(l, x, y, 8, 14, col); poly(l, [[x, y + 10], [x + 8, y + 10], [x + 8, y + 18], [x - 5, y + 18], [x - 6, y + 14]], col); rect(l, x - 1, y - 3, 10, 4, '#f8fafc'); });
}

export default [
  anim('twinkling-christmas-tree', 'Twinkling Christmas Tree', ['tree', 'lights', 'xmas'], 12, 14, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#1e3a8a'], 6)); stars(c, 30, 5, 40);
    snowGround(c, 54); xmasTree(c, 32, 56, 44);
    const r = rng(9), pts = [];
    for (let k = 0; k < 4; k++) { const top = 50 - 44 + k * 8.8, w = 8 + k * 6; for (let j = 0; j < 4 + k; j++) pts.push([32 - w + 3 + ((2 * w - 6) * (j + 0.5)) / (4 + k) + (r() - 0.5) * 2, top + 10 + r() * 3]); }
    pts.forEach(([x, y], i) => { const on = (i + t) % 3 !== 0; const col = LIGHTS[(i + Math.floor(t / 3)) % LIGHTS.length]; rect(c, Math.round(x), Math.round(y), 2, 2, on ? col : shade(col, -0.55)); if (on && (i + t) % 4 === 0) blend(c, Math.round(x) - 1, Math.round(y) - 1, col, 0.25); });
    star(c, 32, 7, 6, 2.6, 5, 0, t % 6 < 3 ? '#fde047' : '#fef9c3'); if (t % 6 < 3) sparkle(c, 32, 7, 8, '#fef08a');
    gift(c, 10, 49, 9, 7, '#ef4444', '#facc15'); gift(c, 46, 50, 9, 6, '#3b82f6', '#f8fafc');
    return c;
  }),
  anim('snowy-village', 'Snowy Village', ['snow', 'village', 'night', 'cozy'], 16, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e1b4b', '#4338ca'], 6)); disc(c, 52, 10, 5, '#fef9c3'); disc(c, 54, 9, 4, '#3730a3');
    for (const [x, w, h, col] of [[2, 18, 14, '#b91c1c'], [22, 20, 18, '#a16207'], [44, 18, 12, '#1d4ed8']]) {
      const base = 52;
      inked(c, (l) => { rect(l, x, base - h, w, h, col); poly(l, [[x - 2, base - h], [x + w / 2, base - h - 9], [x + w + 2, base - h]], '#f8fafc'); });
      const lit = (x + t) % 5 !== 0 ? '#fde68a' : '#fbbf24';
      rect(c, x + 3, base - h + 4, 4, 4, lit); rect(c, x + w - 7, base - h + 4, 4, 4, lit); rect(c, x + w / 2 - 2, base - 7, 4, 7, '#451a03');
    }
    rect(c, 34, 22, 3, 5, '#57534e');
    pine(c, 12, 58, 12, '#166534', '#f8fafc'); pine(c, 58, 60, 12, '#166534', '#f8fafc');
    snowGround(c, 52); snowfall(c, t, 16, 45, 21);
    return c;
  }),
  anim('cozy-fireplace', 'Cozy Fireplace', ['fireplace', 'fire', 'stocking', 'cozy'], 12, 8, (t) => {
    const c = canvas('#7f1d1d'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? -6 : 0; x < S; x += 12) rect(c, x, y, 11, 7, '#991b1b');
    rect(c, 6, 18, 52, 46, '#78716c'); rect(c, 2, 16, 60, 5, '#a8a29e'); rect(c, 16, 30, 32, 34, '#1c1917');
    for (let y = 22; y < S; y += 6) for (let x = (y / 6) % 2 ? 6 : 10; x < 58; x += 8) { if (x > 13 && x < 48 && y > 27) continue; rect(c, x, y, 7, 5, '#a8a29e'); }
    const r = rng(5 + t);
    for (let x = 18; x < 46; x++) { const h = 8 + Math.sin(x * 0.6 + t * 1.7) * 4 + Math.sin(x * 1.3 - t) * 2 + r() * 2; for (let y = 0; y < h; y++) set(c, x, 58 - y, y > h - 3 ? '#fde047' : y > h * 0.5 ? '#fb923c' : '#ef4444'); }
    for (let y = 0; y < 8; y++) { const k = (y + t) % 8; set(c, 22 + ((y * 7) % 20), 50 - k * 2, '#fdba74'); }
    rect(c, 18, 58, 28, 4, '#78350f'); rect(c, 20, 56, 10, 3, '#92400e'); rect(c, 34, 56, 10, 3, '#92400e');
    stocking(c, 12, 21, '#dc2626'); stocking(c, 30, 21, '#16a34a'); stocking(c, 48, 21, '#dc2626');
    for (let x = 4; x < 60; x++) { const y = 17 + Math.round(Math.sin(x * 0.5) * 0.8); set(c, x, y, '#15803d'); }
    for (let x = 6; x < 60; x += 5) set(c, x, 17, LIGHTS[(x + t) % LIGHTS.length]);
    return c;
  }),
  anim('santa-sleigh', 'Santa Sleigh', ['santa', 'sleigh', 'reindeer', 'moon', 'night'], 16, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#1e3a8a'], 6)); stars(c, 40, 8, 64);
    disc(c, 32, 28, 18, '#fef9c3'); disc(c, 26, 22, 3, '#fef08a'); disc(c, 38, 34, 4, '#fef08a'); disc(c, 36, 20, 2, '#fef08a');
    pine(c, 8, 64, 16, '#0f172a'); pine(c, 20, 64, 11, '#0f172a'); pine(c, 56, 64, 18, '#0f172a'); rect(c, 0, 58, S, 6, '#0f172a');
    const x0 = 80 - ((t * 7) % 112), y0 = 34 - (t % 16) * 0.6 + Math.sin(t) * 0.8;
    const sil = '#111827';
    for (let k = 0; k < 2; k++) { const rx = x0 - 18 + k * 9, ry = y0 + (k + t) % 2; rect(c, rx, ry, 7, 3, sil); rect(c, rx + 6, ry - 3, 2, 3, sil); rect(c, rx + 7, ry - 4, 3, 2, sil); set(c, rx + 6, ry - 5, sil); set(c, rx + 8, ry - 6, sil); rect(c, rx, ry + 3, 1, 2, sil); rect(c, rx + 5, ry + 3, 1, 2, sil); }
    set(c, x0 - 18 + 9 + 9, y0 - 4, t % 2 ? '#ef4444' : '#f87171');
    line(c, x0 - 4, y0 + 2, x0 - 17, y0 + 1, sil);
    rect(c, x0 - 4, y0, 10, 5, sil); rect(c, x0 - 5, y0 + 5, 13, 1, sil); rect(c, x0 + 6, y0 - 2, 2, 4, sil);
    rect(c, x0, y0 - 4, 4, 4, sil); disc(c, x0 + 2, y0 - 5, 1.5, sil); rect(c, x0 - 3, y0 - 3, 3, 3, sil);
    for (let k = 1; k < 5; k++) if ((t + k) % 2) set(c, x0 + 8 + k * 3, y0 + 4 - k, '#fde68a');
    return c;
  }),
  anim('sparkling-snowflake', 'Sparkling Snowflake', ['snowflake', 'snow', 'ice'], 12, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0c4a6e', '#1e3a8a'], 6));
    snowfall(c, t, 12, 20, 3);
    const p = (t / 12) * (Math.PI / 3);
    snowflake(c, 32, 32, 22, '#e0f2fe', p);
    snowflake(c, 32, 32, 21, '#7dd3fc', p);
    snowflake(c, 32, 32, 20, '#ffffff', p);
    disc(c, 32, 32, 3, '#ffffff');
    const r = rng(7); for (let i = 0; i < 6; i++) { const a = p + (i * TAU) / 6, rr = 10 + r() * 10, q = (t + i * 2) % 12; if (q < 3) sparkle(c, 32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr, q === 1 ? 3 : 2, '#fef9c3'); }
    return c;
  }),

  still('snowman', 'Snowman', ['snowman', 'snow'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#60a5fa', '#dbeafe'], 6)); snowGround(c, 54);
    inked(c, (l) => { disc(l, 32, 46, 13, '#f8fafc'); disc(l, 32, 27, 10, '#f8fafc'); }, '#94a3b8');
    inked(c, (l) => { rect(l, 23, 15, 18, 3, INK); rect(l, 26, 3, 12, 13, INK); }, '#0f172a'); rect(c, 26, 12, 12, 2, '#dc2626');
    rect(c, 28, 24, 2, 2, INK); rect(c, 35, 24, 2, 2, INK); poly(c, [[32, 28], [40, 29], [32, 30]], '#f97316');
    for (const x of [28, 30, 32, 34, 36]) set(c, x, 32 - Math.round(Math.abs(x - 32) * 0.3) + 1, INK);
    rect(c, 23, 34, 19, 4, '#dc2626'); rect(c, 36, 36, 4, 8, '#dc2626'); for (let y = 37; y < 44; y += 2) rect(c, 36, y, 4, 1, '#f8fafc');
    for (const y of [42, 47, 52]) disc(c, 32, y, 1.4, INK);
    line(c, 20, 42, 9, 34, '#78350f', 2); line(c, 12, 36, 9, 31, '#78350f'); line(c, 44, 42, 55, 34, '#78350f', 2); line(c, 52, 36, 56, 32, '#78350f');
    return c;
  }),
  still('christmas-gift', 'Christmas Gift', ['gift', 'present'], () => {
    const c = canvas('#14532d'); for (let i = 0; i < 40; i++) { const r = rng(i + 1); const x = Math.floor(r() * 64), y = Math.floor(r() * 64); set(c, x, y, '#166534'); }
    inked(c, (l) => { rect(l, 12, 26, 40, 30, '#dc2626'); rect(l, 9, 20, 46, 9, '#ef4444'); });
    rect(c, 28, 20, 8, 36, '#facc15'); rect(c, 30, 20, 2, 36, '#fde68a');
    inked(c, (l) => { ellipse(l, 24, 15, 8, 5, '#facc15'); ellipse(l, 40, 15, 8, 5, '#facc15'); }, '#a16207');
    ellipse(c, 24, 15, 4, 2, '#a16207'); ellipse(c, 40, 15, 4, 2, '#a16207'); rect(c, 29, 13, 6, 7, '#eab308');
    for (let x = 14; x < 52; x += 8) for (let y = 32; y < 54; y += 8) if (x < 26 || x > 36) disc(c, x, y, 1.2, '#fecaca');
    return c;
  }),
  still('candy-cane', 'Candy Cane', ['candy', 'sweets'], () => {
    const c = canvas('#ecfeff'); for (let i = 0; i < 30; i++) { const r = rng(i * 3 + 2); snowflake(c, r() * 64, r() * 64, 2, '#cffafe', 0); }
    const pts = []; for (let k = 0; k <= 30; k++) { const a = Math.PI + (k / 30) * Math.PI; pts.push([30 + Math.cos(a) * 10, 18 + Math.sin(a) * 10]); }
    for (let k = 0; k <= 34; k++) pts.push([40, 18 + k]);
    const l = layer(); pts.forEach(([x, y], i) => disc(l, x, y, 4.2, Math.floor(i / 4) % 2 ? '#f8fafc' : '#dc2626')); outline(l, '#7f1d1d'); compose(c, l);
    for (let k = 4; k < pts.length; k += 3) { const [x, y] = pts[k]; set(c, x - 2, y - 2, '#ffffff'); }
    return c;
  }),
  still('gingerbread-man', 'Gingerbread Man', ['gingerbread', 'cookie', 'baking'], () => {
    const c = canvas('#fef3c7'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#fde68a');
    const body = '#b45309';
    inked(c, (l) => { disc(l, 32, 15, 10, body); ellipse(l, 32, 37, 11, 13, body); line(l, 22, 30, 10, 38, body, 7); line(l, 42, 30, 54, 38, body, 7); line(l, 27, 46, 20, 59, body, 8); line(l, 37, 46, 44, 59, body, 8); }, '#451a03');
    const ic = '#f8fafc';
    rect(c, 28, 12, 2, 2, INK); rect(c, 35, 12, 2, 2, INK); for (const x of [28, 30, 32, 34, 36]) set(c, x, 18 + (x === 28 || x === 36 ? 0 : 1), ic);
    for (const [x, y] of [[9, 36], [11, 38], [53, 36], [55, 38], [19, 57], [21, 59], [43, 57], [45, 59]]) set(c, x, y, ic);
    disc(c, 32, 31, 1.6, '#dc2626'); disc(c, 32, 37, 1.6, '#16a34a'); disc(c, 32, 43, 1.6, '#dc2626');
    rect(c, 27, 27, 10, 1, ic);
    return c;
  }),
  still('christmas-ornament', 'Christmas Ornament', ['ornament', 'bauble', 'decoration'], () => {
    const c = canvas('#1e3a8a'); for (let i = 0; i < 10; i++) { const r = rng(i + 50); snowflake(c, r() * 64, r() * 64, 3, '#3b82f6', r()); }
    line(c, 32, 0, 32, 12, '#fde68a');
    inked(c, (l) => { rect(l, 28, 10, 9, 6, '#eab308'); disc(l, 32, 37, 21, '#dc2626'); }, '#450a0a');
    for (let y = 16; y < 59; y++) for (let x = 11; x < 54; x++) { const dx = x + 0.5 - 32, dy = y + 0.5 - 37, d = Math.hypot(dx, dy); if (d > 21) continue;
      if (Math.abs(dy - 2) < 2.5) set(c, x, y, '#facc15');
      else if (Math.abs(dy + 9) < 1.2 || Math.abs(dy - 13) < 1.2) set(c, x, y, '#fde68a');
      if (d > 15 && dx > 5 && dy > 5) blend(c, x, y, '#000000', 0.25);
    }
    for (let x = 16; x < 50; x += 6) disc(c, x, 39, 1.3, '#16a34a');
    ellipse(c, 24, 26, 4, 3, '#fca5a5'); set(c, 22, 25, '#ffffff');
    rect(c, 28, 10, 9, 1, '#fef08a');
    return c;
  }),
];
