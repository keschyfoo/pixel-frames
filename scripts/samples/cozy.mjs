// Cozy: warm, calm, slow loops (all animated).
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, layer, lerp, line, outline, poly, rect, rng, rotate, set, shade, stars, text, vgrad } from './lib.mjs';
import { heart, sparkle, snowflake } from './shapes.mjs';

const INK = '#2b1d16';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['cozy', ...tags], frames, delay, draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const WOOD = '#8b5a3c', WOOD2 = '#6f4630', WALL = '#f3e2c7', WALL2 = '#ead3b0';

/** Looping steam wisps rising from (x, y). */
function steam(c, x, y, t, frames, { n = 3, h = 16, col = '#cdb8a3', spread = 5 } = {}) {
  for (let i = 0; i < n; i++) for (let k = 0; k < h; k++) {
    const ph = (t / frames) * TAU, yy = y - k, xx = x + (i - (n - 1) / 2) * spread + Math.sin(k * 0.45 - ph + i * 2) * 2;
    if (((k + i * 3 + Math.floor((t / frames) * 8)) % 8) < 5) { set(c, xx, yy, col); if (k < h * 0.6) set(c, xx + 1, yy, col); }
  }
}
function wallpaper(c, a = WALL, b = WALL2) { rect(c, 0, 0, S, S, a); for (let x = 2; x < S; x += 8) rect(c, x, 0, 2, S, b); }
function floor(c, y, col = WOOD) { rect(c, 0, y, S, S - y, col); for (let yy = y + 3; yy < S; yy += 4) rect(c, 0, yy, S, 1, shade(col, -0.15)); }
function win(c, x, y, w, h, sky, frame = '#f8fafc') {
  rect(c, x - 2, y - 2, w + 4, h + 4, frame); rect(c, x, y, w, h, sky);
  rect(c, x + w / 2 - 1, y, 2, h, frame); rect(c, x, y + h / 2 - 1, w, 2, frame); rect(c, x - 3, y + h + 2, w + 6, 2, shade(frame, -0.2));
}
function mug(c, x, y, w, h, col, drink = '#7c4a2d') {
  inked(c, (l) => { rect(l, x, y, w, h, col); arc(l, x + w, y + h / 2, h / 4, h / 4 + 3, col, -Math.PI / 2, Math.PI / 2); });
  rect(c, x + 1, y + 1, w - 2, 2, drink); rect(c, x + 2, y + 4, 1, h - 6, shade(col, 0.35));
}
function lamp(c, x, y, on = true) {
  inked(c, (l) => { poly(l, [[x - 7, y + 8], [x + 7, y + 8], [x + 4, y], [x - 4, y]], '#f59e0b'); rect(l, x - 1, y + 8, 2, 10, '#78350f'); rect(l, x - 5, y + 18, 10, 2, '#78350f'); });
  if (on) for (let yy = y + 9; yy < y + 30; yy++) { const w = (yy - y - 8) * 0.7 + 5; for (let xx = x - w; xx < x + w; xx++) blend(c, xx, yy, '#fde68a', 0.25); }
}
function glow(c, x, y, r, col = '#fbbf24', a = 0.3) { for (let yy = y - r; yy < y + r; yy++) for (let xx = x - r; xx < x + r; xx++) { const d = Math.hypot(xx - x, yy - y) / r; if (d < 1) blend(c, xx, yy, col, a * (1 - d)); } }
function cat(c, cx, cy, breath, col = '#f59e0b', stripe = '#c2410c') {
  inked(c, (l) => {
    ellipse(l, cx, cy, 14 + breath * 0.5, 8 + breath, col); disc(l, cx - 10, cy - 3, 6.5, col);
    poly(l, [[cx - 15, cy - 7], [cx - 14, cy - 13], [cx - 10, cy - 8]], col); poly(l, [[cx - 9, cy - 8], [cx - 6, cy - 13], [cx - 5, cy - 6]], col);
    for (let k = 0; k < 14; k++) disc(l, cx + 12 - k * 1.4, cy + 6 - Math.sin(k * 0.25) * 2, 2, col);
  }, '#4a2511');
  for (let k = -1; k <= 1; k++) line(c, cx + k * 5, cy - 6 - breath, cx + k * 5 + 2, cy - 2, stripe);
  line(c, cx - 13, cy - 3, cx - 11, cy - 2, INK); line(c, cx - 8, cy - 2, cx - 6, cy - 3, INK); set(c, cx - 9.5, cy, '#f472b6');
}
function book(c, x, y, w, h, page) {
  inked(c, (l) => { rect(l, x, y, w, h, '#b91c1c'); });
  rect(c, x + 2, y - 2, w / 2 - 2, h, '#fdf6e3'); rect(c, x + w / 2, y - 2, w / 2 - 2, h, '#fef9ec'); rect(c, x + w / 2 - 1, y - 2, 1, h, '#d6c7a1');
  for (let k = 0; k < 5; k++) { rect(c, x + 4, y + 1 + k * 3, w / 2 - 7, 1, '#cbb994'); rect(c, x + w / 2 + 2, y + 1 + k * 3, w / 2 - 7, 1, '#cbb994'); }
  if (page !== null) { const px = x + w / 2 + Math.cos(page * Math.PI) * (w / 2 - 3), lift = Math.sin(page * Math.PI) * 5; poly(c, [[x + w / 2, y - 2], [px, y - 2 - lift], [px, y + h - 3 - lift], [x + w / 2, y + h - 2]], '#ffffff'); line(c, px, y - 2 - lift, px, y + h - 3 - lift, '#d6c7a1'); }
}
const Z = (c, x, y, t, frames, col = '#c4b5fd') => { for (let i = 0; i < 3; i++) { const k = ((t / frames) * 3 + i) % 3; text(c, 'Z', x + k * 3, y - k * 6, k < 2 ? col : shade(col, -0.3), k < 1 ? 1 : 2); } };

export default [
  anim('steaming-tea', 'Steaming Tea', ['tea', 'drink', 'warm', 'steam'], 12, 12, (t) => {
    const c = canvas(); wallpaper(c, '#fde7d8', '#f9d6c2'); rect(c, 0, 48, S, 16, '#b07a57'); rect(c, 0, 48, S, 2, '#c99470');
    inked(c, (l) => { ellipse(l, 30, 52, 20, 4, '#f8fafc'); rect(l, 14, 30, 32, 20, '#f8fafc'); ellipse(l, 30, 30, 16, 3, '#f8fafc'); arc(l, 46, 40, 4, 7, '#f8fafc', -Math.PI / 2, Math.PI / 2); });
    ellipse(c, 30, 30, 14, 2, '#c2410c'); for (const x of [20, 30, 40]) heart(c, x, 41, 2.2, '#f472b6', { hl: false });
    line(c, 34, 30, 40, 14, '#a8a29e'); rect(c, 38, 12, 6, 6, '#fbbf24'); rect(c, 39, 13, 4, 1, '#fde68a');
    steam(c, 26, 26, t, 12, { n: 2, h: 20, spread: 8 });
    return c;
  }),
  anim('sleeping-cat', 'Sleeping Cat', ['cat', 'sleep', 'pet', 'cute'], 16, 14, (t) => {
    const c = canvas(); wallpaper(c, '#fef3c7', '#fde68a'); floor(c, 50, '#a16207');
    ellipse(c, 32, 50, 26, 8, '#be185d'); ellipse(c, 32, 48, 24, 6, '#f472b6'); for (let x = 10; x < 56; x += 4) set(c, x, 48 + (x % 8 ? 1 : 0), '#f9a8d4');
    const b = Math.sin((t / 16) * TAU) * 1;
    cat(c, 34, 42, b);
    Z(c, 18, 22, t, 16);
    return c;
  }),
  anim('rainy-window', 'Rainy Window', ['rain', 'window', 'plant', 'calm'], 12, 9, (t) => {
    const c = canvas(); wallpaper(c, '#e7d5c0', '#dcc6ad');
    win(c, 10, 6, 44, 36, vgrad(6, 42, ['#475569', '#64748b'], 4), '#f5ede0');
    const r = rng(3);
    for (let i = 0; i < 22; i++) { const x = 10 + r() * 44, sp = 2 + r() * 2, y = (r() * 36 + t * sp * 3) % 36; if (Math.abs(x - 32) > 1) line(c, x, 6 + y, x, 6 + y + 2, '#cbd5e1'); }
    for (let i = 0; i < 6; i++) { const x = 12 + ((i * 17) % 40), y = 8 + ((i * 11 + t * (1 + (i % 2))) % 32); if (Math.abs(x - 32) > 1 && Math.abs(y - 24) > 1) { disc(c, x, y, 1.2, '#e2e8f0'); set(c, x, y - 1, '#ffffff'); } }
    rect(c, 6, 44, 52, 4, '#d9c3a5');
    inked(c, (l) => { poly(l, [[14, 50], [26, 50], [24, 60], [16, 60]], '#c2410c'); }); for (const [a, h] of [[-0.6, 10], [0, 13], [0.6, 10], [-0.3, 8]]) ellipse(c, 20 + Math.sin(a) * h * 0.6, 48 - Math.cos(a) * h * 0.6, 2.5, 5, '#16a34a');
    mug(c, 40, 50, 9, 9, '#f472b6'); steam(c, 44, 48, t, 12, { n: 2, h: 8, spread: 3 });
    floor(c, 60, '#9a6b4a');
    return c;
  }),
  anim('reading-nook', 'Reading Nook', ['book', 'reading', 'lamp', 'evening'], 16, 12, (t) => {
    const c = canvas(); wallpaper(c, '#3f2d4a', '#463352'); floor(c, 56, '#5b3a29');
    for (let i = 0; i < 6; i++) rect(c, 4 + i * 4, 6, 3, 14 + (i % 3) * 2, ['#b91c1c', '#0f766e', '#ca8a04', '#1d4ed8', '#be185d', '#15803d'][i]); rect(c, 2, 22, 28, 2, WOOD);
    lamp(c, 50, 8);
    glow(c, 34, 44, 22, '#fbbf24', 0.25);
    inked(c, (l) => { rect(l, 10, 40, 44, 16, '#9f1239'); rect(l, 6, 36, 8, 20, '#881337'); rect(l, 50, 36, 8, 20, '#881337'); });
    const k = t / 16, page = k < 0.5 ? k * 2 : null;
    book(c, 18, 32, 28, 16, page);
    return c;
  }),
  anim('knitting-yarn', 'Knitting Yarn', ['knitting', 'yarn', 'craft', 'handmade'], 8, 12, (t) => {
    const c = canvas(); wallpaper(c, '#fce7f3', '#fbcfe8'); rect(c, 0, 50, S, 14, '#c4a484');
    const p = (t / 8) * TAU;
    inked(c, (l) => disc(l, 20, 40, 13, '#ec4899'), '#831843');
    for (let k = -2; k <= 2; k++) arc(c, 20 + k * 2, 40 + k, 6 + Math.abs(k) * 2, 7 + Math.abs(k) * 2, '#f9a8d4', 0.5 + k * 0.3, 2.6 + k * 0.3);
    for (let x = 32; x < 44; x++) set(c, x, 44 + Math.sin(x * 0.5) * 1.5, '#ec4899');
    inked(c, (l) => { rect(l, 38, 30, 20, 14, '#a78bfa'); }, '#4c1d95');
    for (let y = 31; y < 44; y += 2) for (let x = 39; x < 58; x += 3) { set(c, x, y, '#c4b5fd'); set(c, x + 1, y + 1, '#c4b5fd'); }
    const a = Math.sin(p) * 2;
    line(c, 36, 24 + a, 58, 34 - a, '#d4d4d8', 2); line(c, 40, 34 - a, 62, 22 + a, '#e5e7eb', 2); disc(c, 36, 24 + a, 1.5, '#fde047'); disc(c, 62, 22 + a, 1.5, '#fde047');
    return c;
  }),
  anim('morning-coffee', 'Morning Coffee', ['coffee', 'morning', 'sunrise', 'drink'], 12, 12, (t) => {
    const c = canvas(); wallpaper(c, '#f5e6d3', '#ecd8c0');
    win(c, 8, 6, 48, 30, vgrad(6, 36, ['#fdba74', '#fde68a', '#fef3c7'], 6), '#fffaf0');
    disc(c, 46, 18, 6, '#fde047'); for (const [x, y] of [[16, 14], [30, 10]]) ellipse(c, x, y, 5, 1.5, '#fff7ed');
    rect(c, 0, 42, S, 22, '#8b5a3c'); rect(c, 0, 42, S, 2, '#a7714d');
    mug(c, 20, 40, 18, 16, '#0f766e', '#3b2416'); disc(c, 29, 41, 2, '#e7c9a9');
    steam(c, 29, 38, t, 12, { n: 3, h: 16, spread: 5 });
    rect(c, 46, 50, 12, 4, '#fbbf24'); rect(c, 47, 49, 10, 1, '#fcd34d'); for (const x of [48, 52, 56]) set(c, x, 51, '#b45309');
    return c;
  }),
  anim('baking-cookies', 'Baking Cookies', ['baking', 'cookies', 'oven', 'kitchen'], 8, 12, (t) => {
    const c = canvas(); wallpaper(c, '#ecfeff', '#cffafe');
    inked(c, (l) => { rect(l, 8, 14, 48, 44, '#e5e7eb'); });
    for (let k = 0; k < 4; k++) disc(c, 15 + k * 7, 18, 2, '#6b7280');
    rect(c, 12, 24, 40, 28, '#292524'); rect(c, 14, 26, 36, 24, lerp('#7c2d12', '#c2410c', 0.5 + Math.sin((t / 8) * TAU) * 0.2));
    rect(c, 14, 42, 36, 2, '#a8a29e');
    const rise = [0, 0.3, 0.6, 1, 1, 0.6, 0.3, 0][t] * 0.5;
    for (let k = 0; k < 4; k++) { ellipse(c, 19 + k * 9, 39, 3.5 + rise, 2.5 + rise, '#d97706'); set(c, 18 + k * 9, 38, '#451a03'); set(c, 20 + k * 9, 39, '#451a03'); }
    rect(c, 18, 21, 28, 2, '#a8a29e');
    steam(c, 32, 12, t, 8, { n: 3, h: 10, spread: 10, col: '#a5f3fc' });
    return c;
  }),
  anim('cozy-bed-night', 'Cozy Bed at Night', ['bed', 'sleep', 'night', 'moon', 'stars'], 16, 14, (t) => {
    const c = canvas(); wallpaper(c, '#1e1b4b', '#24215a');
    win(c, 34, 6, 24, 20, '#0f172a', '#c7d2fe'); disc(c, 50, 12, 4, '#fef9c3'); disc(c, 52, 11, 3, '#0f172a');
    for (let i = 0; i < 5; i++) { const x = 36 + ((i * 7) % 20), y = 8 + ((i * 5) % 16); if ((t + i * 3) % 8 < 5 && Math.abs(x - 46) > 1 && Math.abs(y - 16) > 1) set(c, x, y, '#ffffff'); }
    floor(c, 54, '#3b2f5a');
    inked(c, (l) => { rect(l, 4, 30, 6, 26, WOOD); rect(l, 8, 40, 50, 12, '#f8fafc'); }, '#1e1b4b');
    const b = Math.sin((t / 16) * TAU);
    ellipse(c, 16, 38, 7, 4, '#e0e7ff');
    rect(c, 20, 38 - b * 0.6, 38, 14 + b * 0.6, '#ec4899'); for (let x = 22; x < 58; x += 6) for (let y = 40; y < 52; y += 6) heart(c, x + 2, y + 1, 1.5, '#f9a8d4', { hl: false });
    disc(c, 16, 35, 4.5, '#fcd5b5'); rect(c, 12, 30, 9, 3, '#7c2d12');
    Z(c, 22, 26, t, 16);
    return c;
  }),
  anim('snowy-lantern', 'Snowy Lantern', ['lantern', 'snow', 'winter', 'night', 'candle'], 12, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#1e3a8a'], 6));
    rect(c, 0, 54, S, 10, '#f8fafc'); rect(c, 0, 54, S, 1, '#e2e8f0');
    const fl = [0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 0, 2][t];
    glow(c, 32, 34, 22 + fl, '#fbbf24', 0.35);
    inked(c, (l) => { rect(l, 22, 22, 20, 28, '#1f2937'); poly(l, [[20, 22], [44, 22], [32, 12]], '#1f2937'); rect(l, 20, 50, 24, 4, '#1f2937'); arc(l, 32, 10, 3, 4.5, '#1f2937', Math.PI, TAU); }, '#020617');
    rect(c, 25, 25, 14, 22, '#fde68a'); rect(c, 31, 25, 2, 22, '#1f2937');
    rect(c, 29, 38, 6, 9, '#fef3c7'); ellipse(c, 32, 35 - fl * 0.3, 2, 3 + fl * 0.4, '#f97316'); ellipse(c, 32, 36, 1, 1.5, '#fef9c3');
    poly(c, [[20, 22], [44, 22], [38, 19], [26, 19]], '#f8fafc'); rect(c, 20, 53, 24, 1, '#f8fafc');
    const r = rng(9); for (let i = 0; i < 26; i++) { const x0 = r() * 64, y = (r() * 64 + t * (1 + (i % 2)) * (64 / 12 / 2)) % 64; set(c, x0 + Math.sin(y * 0.2 + i), y, '#ffffff'); }
    return c;
  }),
  anim('bubbling-soup', 'Bubbling Soup', ['soup', 'cooking', 'kitchen', 'warm'], 8, 10, (t) => {
    const c = canvas(); wallpaper(c, '#fef9c3', '#fef08a'); for (let y = 0; y < 30; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#fde68a');
    rect(c, 0, 50, S, 14, '#57534e'); for (const x of [14, 50]) ellipse(c, x, 54, 8, 2, '#292524');
    for (let k = 0; k < 3; k++) { const f = (t + k) % 3; ellipse(c, 24 + k * 8, 50, 2, 1 + f * 0.5, f ? '#f97316' : '#3b82f6'); }
    inked(c, (l) => { rect(l, 12, 28, 40, 20, '#dc2626'); rect(l, 6, 30, 6, 3, '#dc2626'); rect(l, 52, 30, 6, 3, '#dc2626'); ellipse(l, 32, 28, 20, 4, '#dc2626'); }, '#450a0a');
    ellipse(c, 32, 28, 18, 3, '#ea580c'); for (const [x, y, col] of [[24, 28, '#facc15'], [36, 27, '#16a34a'], [41, 29, '#facc15']]) rect(c, x, y, 2, 1, col);
    for (let k = 0; k < 3; k++) { const q = (t + k * 3) % 8; if (q < 3) disc(c, 22 + k * 9, 28 - q * 0.3, q, '#fdba74'); }
    rect(c, 14, 36, 36, 2, '#f8fafc');
    steam(c, 32, 23, t, 8, { n: 4, h: 18, spread: 7 });
    return c;
  }),
  anim('fairy-lights', 'Fairy Lights', ['lights', 'string-lights', 'bedroom', 'night'], 12, 14, (t) => {
    const c = canvas(); wallpaper(c, '#2e1f3e', '#352545');
    const cols = ['#fde68a', '#fbbf24', '#fef3c7'];
    for (let row = 0; row < 3; row++) {
      const y0 = 8 + row * 18;
      for (let x = 0; x < S; x++) set(c, x, y0 + Math.sin((x / 64) * Math.PI) * 8, '#1c1917');
      for (let k = 0; k < 8; k++) {
        const x = 4 + k * 8 + (row % 2) * 4, y = y0 + Math.sin((x / 64) * Math.PI) * 8 + 2, on = (k + row * 3 + Math.floor(t / 2)) % 4 !== 0;
        if (on) glow(c, x, y, 5, '#fbbf24', 0.35);
        ellipse(c, x, y, 1.3, 2, on ? cols[(k + row) % 3] : '#78716c'); set(c, x, y - 2, '#1c1917');
      }
    }
    rect(c, 0, 58, S, 6, '#4c3a5e'); heart(c, 50, 61, 2, '#f472b6', { hl: false });
    return c;
  }),
  anim('sleeping-puppy', 'Sleeping Puppy', ['dog', 'puppy', 'sleep', 'pet', 'cute'], 16, 14, (t) => {
    const c = canvas(); wallpaper(c, '#e0f2fe', '#bae6fd'); floor(c, 48, '#c08457');
    inked(c, (l) => { ellipse(l, 32, 50, 26, 10, '#7c2d12'); }, '#431407'); ellipse(c, 32, 48, 22, 6, '#fca5a5');
    const b = Math.sin((t / 16) * TAU);
    inked(c, (l) => { ellipse(l, 38, 43, 14 + b * 0.4, 7 + b * 0.6, '#f5d0a9'); for (let k = 0; k < 6; k++) disc(l, 52 + k, 44 - k * 0.6, 1.6, '#f5d0a9'); }, '#78350f');
    disc(c, 42, 40 - b * 0.5, 4, '#d6a574');
    inked(c, (l) => { disc(l, 22, 40, 8, '#f5d0a9'); ellipse(l, 15, 44, 5, 3.5, '#fde7cf'); }, '#78350f');
    inked(c, (l) => ellipse(l, 26, 42, 3, 6, '#92400e'), '#431407');
    disc(c, 11, 43, 1.6, INK); line(c, 17, 39, 20, 40, INK); set(c, 13, 46, '#f472b6');
    Z(c, 12, 26, t, 16, '#60a5fa');
    return c;
  }),
  anim('bubble-bath', 'Bubble Bath', ['bath', 'bubbles', 'relax', 'rubber-duck'], 12, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, '#cffafe'); for (let y = 0; y < 40; y += 8) for (let x = 0; x < S; x += 8) rect(c, x, y, 7, 7, '#a5f3fc');
    inked(c, (l) => { rect(l, 4, 36, 56, 18, '#f8fafc'); disc(l, 6, 40, 4, '#f8fafc'); disc(l, 58, 40, 4, '#f8fafc'); rect(l, 10, 54, 4, 6, '#fbbf24'); rect(l, 50, 54, 4, 6, '#fbbf24'); }, '#64748b');
    const r = rng(4);
    for (let i = 0; i < 18; i++) { const x = 6 + r() * 52, s = 2 + r() * 3; disc(c, x, 36 + Math.sin((t / 12) * TAU + i) * 0.8, s, '#ffffff'); disc(c, x - s * 0.3, 35, s * 0.3, '#e0f2fe'); }
    const bob = Math.round(Math.sin((t / 12) * TAU) * 1.5);
    inked(c, (l) => { ellipse(l, 40, 30 + bob, 7, 4, '#facc15'); disc(l, 36, 24 + bob, 4, '#facc15'); });
    poly(c, [[31, 24 + bob], [33, 23 + bob], [33, 26 + bob]], '#f97316'); set(c, 35, 23 + bob, INK);
    for (let i = 0; i < 4; i++) { const k = (t + i * 3) % 12; const x = 14 + i * 9 + Math.sin(k * 0.6) * 2, y = 30 - k * 2.2; if (k < 11) { disc(c, x, y, 2, '#67e8f9'); disc(c, x, y, 1, '#ecfeff'); } }
    return c;
  }),
  anim('sunny-houseplant', 'Sunny Houseplant', ['plant', 'monstera', 'sunlight', 'calm'], 16, 12, (t) => {
    const c = canvas(); wallpaper(c, '#fff7ed', '#ffedd5');
    for (let k = 0; k < 4; k++) poly(c, [[6 + k * 12, 0], [12 + k * 12, 0], [36 + k * 12, 64], [30 + k * 12, 64]], (x, y) => (Math.floor((x + y) / 2) % 2 ? '#fef3c7' : '#fde68a'));
    floor(c, 56, '#b45309');
    const sw = Math.sin((t / 16) * TAU);
    for (const [a, len, col] of [[-1.0, 18, '#15803d'], [-0.35, 22, '#16a34a'], [0.3, 20, '#15803d'], [0.9, 16, '#16a34a']]) {
      const ang = a + sw * 0.06 - Math.PI / 2, ex = 32 + Math.cos(ang) * len, ey = 40 + Math.sin(ang) * len;
      line(c, 32, 40, ex, ey, '#166534'); ellipse(c, ex, ey, 6, 4.5, col);
      line(c, ex - Math.cos(ang) * 5, ey - Math.sin(ang) * 5, ex + Math.cos(ang) * 4, ey + Math.sin(ang) * 4, '#14532d');
    }
    inked(c, (l) => poly(l, [[22, 40], [42, 40], [39, 56], [25, 56]], '#e2e8f0'), '#64748b'); rect(c, 23, 43, 18, 2, '#ff5fa8');
    const r = rng(2); for (let i = 0; i < 8; i++) { const y = (r() * 50 + t * 1.5) % 50, x = 8 + r() * 48; if ((i + t) % 3) set(c, x + Math.sin(y * 0.2) * 2, y, '#fffbeb'); }
    return c;
  }),
  anim('camping-tent', 'Glowing Tent', ['camping', 'tent', 'night', 'stars', 'outdoors'], 12, 12, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#1e1b4b', '#312e81'], 6)); stars(c, 40, 4, 40);
    for (let i = 0; i < 6; i++) { const x = (i * 23) % 60 + 2, y = (i * 13) % 30 + 2; if ((t + i * 2) % 6 < 2) sparkle(c, x, y, 1, '#ffffff'); }
    poly(c, [[0, 44], [12, 30], [24, 44]], '#0f172a'); poly(c, [[44, 44], [56, 28], [64, 40], [64, 44]], '#0f172a');
    rect(c, 0, 44, S, 20, '#14532d'); for (let x = 0; x < S; x += 3) rect(c, x, 43 + (x % 2), 1, 2, '#166534');
    const fl = [0, 1, 2, 1, 0, 1, 2, 0, 1, 2, 1, 0][t];
    glow(c, 30, 46, 26 + fl, '#f59e0b', 0.25);
    poly(c, [[8, 54], [30, 22], [52, 54]], '#fbbf24'); poly(c, [[30, 22], [52, 54], [38, 54]], '#f59e0b'); poly(c, [[24, 54], [30, 36], [36, 54]], '#fde68a');
    line(c, 8, 54, 30, 22, '#78350f'); line(c, 30, 22, 52, 54, '#78350f'); line(c, 30, 20, 30, 24, '#78350f');
    ellipse(c, 30, 47, 2, 3, '#b45309');
    return c;
  }),
  anim('rocking-chair', 'Rocking Chair', ['chair', 'blanket', 'window', 'autumn', 'calm'], 16, 10, (t) => {
    const c = canvas(); wallpaper(c, '#fde68a', '#fcd34d');
    win(c, 6, 6, 24, 24, vgrad(6, 30, ['#fb923c', '#fde68a'], 4), '#fef3c7'); for (const [x, y] of [[10, 14], [22, 20], [14, 24]]) rect(c, x, y, 2, 2, '#c2410c');
    floor(c, 52, '#92400e'); ellipse(c, 40, 58, 18, 3, '#7c2d12');
    const a = Math.sin((t / 16) * TAU) * 0.1;
    const l = layer();
    arc(l, 40, 20, 34, 36, WOOD2, Math.PI * 0.36, Math.PI * 0.64);
    rect(l, 31, 38, 2, 17, WOOD2); rect(l, 47, 38, 2, 17, WOOD2);
    rect(l, 28, 36, 22, 3, WOOD); rect(l, 46, 12, 3, 26, WOOD); rect(l, 46, 10, 4, 3, WOOD2);
    rect(l, 28, 26, 2, 12, WOOD); rect(l, 28, 26, 20, 2, WOOD);
    poly(l, [[40, 12], [50, 12], [50, 40], [36, 42]], '#dc2626'); for (let k = 0; k < 3; k++) rect(l, 41 + k * 3, 13, 1, 27, '#fca5a5');
    for (let k = 0; k < 5; k++) rect(l, 37 + k * 3, 42, 1, 2, '#fca5a5');
    const rl = rotate(l, a, 40, 55); outline(rl, '#3b2416'); compose(c, rl);
    mug(c, 8, 46, 8, 8, '#0f766e'); steam(c, 11, 44, t, 16, { n: 2, h: 8, spread: 3 });
    return c;
  }),
  anim('cinnamon-rolls', 'Warm Cinnamon Rolls', ['baking', 'cinnamon', 'pastry', 'kitchen'], 12, 12, (t) => {
    const c = canvas(); wallpaper(c, '#fef3c7', '#fde68a'); rect(c, 0, 44, S, 20, '#a16207'); rect(c, 0, 44, S, 2, '#ca8a04');
    ellipse(c, 32, 50, 28, 8, '#e5e7eb'); ellipse(c, 32, 49, 26, 6, '#f8fafc');
    for (const [x, y] of [[20, 44], [44, 44], [32, 38]]) {
      inked(c, (l) => disc(l, x, y, 9, '#d97706'), '#78350f');
      for (let r = 2; r < 9; r += 2.5) arc(c, x, y, r, r + 0.8, '#92400e', 0, TAU * 0.85);
      for (let k = 0; k < 5; k++) line(c, x - 6 + k * 3, y - 5 + (k % 2) * 2, x - 4 + k * 3, y + 3 - (k % 2) * 2, '#fef9c3');
    }
    steam(c, 32, 26, t, 12, { n: 3, h: 16, spread: 10 });
    return c;
  }),
  anim('teapot-pour', 'Teapot Pour', ['tea', 'teapot', 'drink', 'afternoon'], 12, 9, (t) => {
    const c = canvas(); wallpaper(c, '#ecfccb', '#d9f99d'); rect(c, 0, 50, S, 14, '#f8fafc'); for (let x = 0; x < S; x += 8) rect(c, x, 50, 4, 14, '#fecaca');
    inked(c, (l) => { ellipse(l, 22, 26, 13, 10, '#60a5fa'); poly(l, [[33, 26], [46, 30], [46, 33], [32, 32]], '#60a5fa'); arc(l, 9, 26, 4, 7, '#60a5fa', Math.PI / 2, 1.5 * Math.PI); rect(l, 18, 14, 8, 3, '#60a5fa'); disc(l, 22, 13, 2, '#60a5fa'); }, '#1e3a8a');
    for (const x of [16, 22, 28]) disc(c, x, 27, 1.8, '#f8fafc');
    const r = rng(t);
    for (let y = 33; y < 46; y++) set(c, 46 + Math.sin(y * 0.8 + t) * 0.5, y, '#b45309');
    for (let k = 0; k < 3; k++) set(c, 45 + r() * 4, 44 - r() * 2, '#d97706');
    inked(c, (l) => { rect(l, 38, 44, 16, 10, '#f8fafc'); ellipse(l, 46, 54, 12, 2.5, '#f8fafc'); }, '#64748b');
    ellipse(c, 46, 45, 7, 1, '#b45309');
    steam(c, 46, 42, t, 12, { n: 2, h: 8, spread: 6 });
    return c;
  }),
  anim('lofi-desk', 'Lo-fi Desk', ['desk', 'study', 'rain', 'night', 'lofi', 'cat'], 16, 10, (t) => {
    const c = canvas(); wallpaper(c, '#312e81', '#3730a3');
    win(c, 6, 4, 28, 22, '#1e1b4b', '#c7d2fe');
    const r = rng(8); for (let i = 0; i < 12; i++) { const x = 6 + r() * 28, y = (r() * 22 + t * 3) % 22; if (Math.abs(x - 20) > 1) line(c, x, 4 + y, x, 5 + y, '#818cf8'); }
    for (const [x, y] of [[10, 8], [28, 20]]) if (t % 8 < 4) set(c, x, y, '#fef9c3');
    rect(c, 0, 40, S, 4, '#a16207'); rect(c, 0, 44, S, 20, '#1e1b4b'); rect(c, 4, 44, 3, 20, '#78350f'); rect(c, 57, 44, 3, 20, '#78350f');
    lamp(c, 50, 14);
    inked(c, (l) => { rect(l, 22, 26, 22, 14, '#d4d4d8'); poly(l, [[18, 40], [48, 40], [46, 42], [20, 42]], '#a1a1aa'); }, '#18181b');
    rect(c, 24, 28, 18, 10, '#0f172a'); for (let k = 0; k < 4; k++) rect(c, 26, 30 + k * 2, 4 + ((k * 5 + t) % 9), 1, ['#f472b6', '#a78bfa', '#67e8f9', '#86efac'][k]);
    mug(c, 8, 32, 8, 8, '#f472b6'); steam(c, 11, 30, t, 16, { n: 2, h: 10, spread: 3, col: '#a5b4fc' });
    const tail = Math.sin((t / 16) * TAU) * 4;
    for (let k = 0; k < 10; k++) disc(c, 58 - k * 0.3 + Math.sin(k * 0.35) * tail * (k / 10), 42 + k * 1.6, 1.4, '#f59e0b');
    return c;
  }),
  anim('pancake-syrup', 'Pancakes & Syrup', ['pancakes', 'breakfast', 'sweet', 'weekend'], 12, 10, (t) => {
    const c = canvas(); wallpaper(c, '#e0f2fe', '#bae6fd'); rect(c, 0, 50, S, 14, '#fde68a'); for (let x = 0; x < S; x += 8) rect(c, x, 50, 4, 14, '#fcd34d');
    ellipse(c, 32, 54, 28, 6, '#cbd5e1'); ellipse(c, 32, 53, 26, 5, '#f8fafc');
    for (let k = 0; k < 5; k++) { const y = 48 - k * 5; inked(c, (l) => ellipse(l, 32, y, 18, 4, '#f59e0b'), '#92400e'); rect(c, 15, y + 1, 34, 1, '#fcd34d'); }
    ellipse(c, 32, 26, 15, 3, '#b45309'); rect(c, 29, 22, 6, 4, '#fef9c3'); rect(c, 29, 22, 6, 1, '#ffffff');
    const k = t / 12;
    for (const [x, ph] of [[18, 0], [44, 0.5], [26, 0.25]]) { const len = 4 + tri(k + ph) * 14; rect(c, x, 27, 2, len, '#b45309'); disc(c, x + 1, 27 + len, 1.5, '#92400e'); }
    for (const [x, y] of [[10, 10], [54, 14]]) if (t % 6 < 3) sparkle(c, x, y, 2, '#fbbf24');
    return c;
  }),
];

function tri(u) { return 1 - Math.abs(2 * (((u % 1) + 1) % 1) - 1); }
