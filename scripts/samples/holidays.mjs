// Holidays through the year: New Year, Valentine's, Easter, St. Patrick's, Halloween, birthdays and more.
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, layer, lerp, line, outline, poly, rect, rng, set, shade, star, stars, terrain, text, vgrad } from './lib.mjs';
import { heart, sparkle } from './shapes.mjs';

const INK = '#1f2937';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['holiday', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['holiday', ...tags], draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const PARTY = ['#ff5fa8', '#facc15', '#22d3ee', '#a78bfa', '#4ade80', '#fb923c'];

function burst(c, cx, cy, k, col, n = 14, R = 16) {
  if (k <= 0 || k > 1) return;
  for (let i = 0; i < n; i++) { const a = (i * TAU) / n, r = R * Math.sqrt(k), y = cy + Math.sin(a) * r + k * k * 6; set(c, cx + Math.cos(a) * r, y, k < 0.75 ? col : shade(col, -0.4)); if (k < 0.5) set(c, cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7 + k * k * 4, shade(col, 0.5)); }
}
function pumpkin(c, cx, cy, r, face, glow = '#fde047') {
  inked(c, (l) => { for (const dx of [-0.5, 0.5, 0]) ellipse(l, cx + dx * r, cy, r * 0.62, r * 0.8, dx ? '#ea580c' : '#f97316'); rect(l, cx - 2, cy - r * 0.8 - 5, 4, 6, '#3f6212'); }, '#7c2d12');
  line(c, cx - r * 0.25, cy - r * 0.7, cx - r * 0.3, cy + r * 0.7, '#c2410c'); line(c, cx + r * 0.25, cy - r * 0.7, cx + r * 0.3, cy + r * 0.7, '#c2410c');
  if (!face) return;
  const s = r / 16;
  poly(c, [[cx - 10 * s, cy - 2 * s], [cx - 3 * s, cy - 2 * s], [cx - 6.5 * s, cy - 8 * s]], glow);
  poly(c, [[cx + 3 * s, cy - 2 * s], [cx + 10 * s, cy - 2 * s], [cx + 6.5 * s, cy - 8 * s]], glow);
  poly(c, [[cx - 1.5 * s, cy + 2 * s], [cx + 1.5 * s, cy + 2 * s], [cx, cy - 1 * s]], glow);
  for (let x = -11; x <= 11; x++) { const y = 5 + Math.round((x / 11) ** 2 * -3); rect(c, cx + x * s, cy + y * s, s + 0.5, 4 * s - (Math.abs(x) % 5 === 2 ? 2 * s : 0), glow); }
}
function ghost(c, cx, cy, s, t, col = '#f8fafc') {
  inked(c, (l) => {
    disc(l, cx, cy, s, col); rect(l, cx - s, cy, s * 2 + 1, s, col);
    for (let k = 0; k < 4; k++) disc(l, cx - s + s / 4 + (k * s) / 2, cy + s + ((k + t) % 2 ? 0 : 1), s / 4 + 0.5, col);
  }, '#475569');
  ellipse(c, cx - s * 0.35, cy - s * 0.1, s * 0.15 + 0.5, s * 0.25 + 0.5, INK); ellipse(c, cx + s * 0.35, cy - s * 0.1, s * 0.15 + 0.5, s * 0.25 + 0.5, INK);
  ellipse(c, cx, cy + s * 0.4, s * 0.18 + 0.5, s * 0.22 + 0.5, INK);
}
function bat(c, x, y, s, flap, col = '#0f172a') {
  ellipse(c, x, y, s * 0.4 + 0.5, s * 0.5 + 0.5, col); set(c, x - 1, y - s * 0.6, col); set(c, x + 1, y - s * 0.6, col);
  const wy = flap ? -s * 0.6 : s * 0.3;
  poly(c, [[x, y], [x - s * 2, y + wy], [x - s * 1.4, y + s * 0.4], [x - s * 0.8, y + s * 0.2]], col);
  poly(c, [[x, y], [x + s * 2, y + wy], [x + s * 1.4, y + s * 0.4], [x + s * 0.8, y + s * 0.2]], col);
}
function egg(c, cx, cy, rx, ry, cols, pattern = 'stripes') {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, w = v < 0 ? 1 + v * 0.25 : 1;
    if (u * u / (w * w) + v * v > 1) continue;
    const band = Math.floor((v + 1) * 3.5);
    let col = cols[0];
    if (pattern === 'stripes') col = cols[band % cols.length];
    if (pattern === 'zigzag') col = Math.abs(((x * 0.5) % 2) - 1) * 3 + (v + 1) * 6 > 6 && (v + 1) * 6 < 9 ? cols[1] : cols[0];
    if (pattern === 'dots') col = (x + y * 3) % 7 === 0 && Math.abs(v) < 0.8 ? cols[1] : cols[0];
    set(c, x, y, col);
  }
  blend(c, cx - rx * 0.4, cy - ry * 0.4, '#ffffff', 0.5);
}
function balloon(c, x, y, r, col, sway = 0) {
  inked(c, (l) => { ellipse(l, x, y, r, r * 1.2, col); poly(l, [[x - 1.5, y + r * 1.2 + 2], [x + 1.5, y + r * 1.2 + 2], [x, y + r * 1.2]], col); }, shade(col, -0.5));
  disc(c, x - r * 0.4, y - r * 0.5, r * 0.22, shade(col, 0.6));
  for (let i = 0; i < 16; i++) set(c, x + Math.sin(i * 0.5 + sway) * 1.2, y + r * 1.2 + 2 + i, '#475569');
}
function clover(c, cx, cy, s, col = '#16a34a', leaves = 4) {
  inked(c, (l) => line(l, cx, cy, cx + s * 0.5, cy + s * 2.2, shade(col, -0.15), Math.max(1, s / 4)), '#14532d');
  for (let k = 0; k < leaves; k++) {
    const a = (k * TAU) / leaves - Math.PI / 4, dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx;
    const ox = cx + dx * s * 0.95, oy = cy + dy * s * 0.95;
    inked(c, (l) => {
      disc(l, ox + px * s * 0.36, oy + py * s * 0.36, s * 0.46, col); disc(l, ox - px * s * 0.36, oy - py * s * 0.36, s * 0.46, col);
      poly(l, [[cx + dx * s * 0.15, cy + dy * s * 0.15], [ox + px * s * 0.78, oy + py * s * 0.78 + 0.01], [ox - px * s * 0.78, oy - py * s * 0.78]], col);
    }, '#14532d');
    if (s > 4) line(c, cx + dx * s * 0.3, cy + dy * s * 0.3, cx + dx * s * 1.1, cy + dy * s * 1.1, shade(col, 0.3));
  }
}
function candle(c, x, base, h, col, t, w = 4) {
  rect(c, x, base - h, w, h, col); rect(c, x, base - h, 1, h, shade(col, 0.35));
  const f = t % 3; disc(c, x + w / 2 - 0.5, base - h - 3, 2 + (f === 1 ? 0.5 : 0), '#fb923c'); rect(c, x + w / 2 - 1, base - h - 5 - (f === 2 ? 1 : 0), 2, 4, '#fde047'); set(c, x + w / 2 - 0.5, base - h - 6 - (f === 2 ? 1 : 0), '#fef9c3');
}

export default [
  // ---------- New Year ----------
  anim('happy-new-year-2027', 'Happy New Year 2027', ['new-year', 'fireworks', 'celebration', 'party', 'text'], 16, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#312e81'], 6)); stars(c, 40, 3, 40);
    for (const [x, y, ph, col] of [[14, 14, 0, '#ff5fa8'], [48, 12, 5, '#facc15'], [32, 22, 10, '#22d3ee'], [54, 28, 13, '#4ade80']]) { const k = ((t - ph + 16) % 16) / 10; burst(c, x, y, k, col, 20, 20); burst(c, x + 1, y, k, col, 20, 20); if (k > 0 && k < 0.2) sparkle(c, x, y, 2, '#ffffff'); }
    text(c, 'HAPPY', 'center', 36, '#f8fafc', 2, { shadow: '#7c3aed' });
    text(c, '2027', 'center', 50, t % 4 < 2 ? '#facc15' : '#fde68a', 2, { shadow: '#b45309' });
    return c;
  }),
  anim('champagne-toast', 'Champagne Toast', ['new-year', 'champagne', 'celebration', 'party'], 12, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e1b4b', '#581c87'], 6));
    const r = rng(1); for (let i = 0; i < 16; i++) { const x = r() * 64, y = (r() * 64 + t * 4) % 64; rect(c, x, y, 2, 1, PARTY[i % PARTY.length]); }
    const tilt = t < 6 ? t / 6 : (12 - t) / 6;
    for (const [cx, dir] of [[22, 1], [42, -1]]) {
      const x = cx + dir * tilt * 3, rim = 12;
      poly(c, [[x - 7, rim], [x + 7, rim], [x + 4, rim + 18], [x - 4, rim + 18]], '#e0f2fe');
      poly(c, [[x - 6, rim + 5], [x + 6, rim + 5], [x + 4, rim + 17], [x - 4, rim + 17]], '#fcd34d');
      rect(c, x - 1, rim + 18, 2, 14, '#e0f2fe'); rect(c, x - 6, rim + 32, 12, 2, '#e0f2fe');
      for (let i = 0; i < 4; i++) set(c, x - 3 + i * 2, rim + 16 - ((t * 2 + i * 5) % 11), '#fffbeb');
      line(c, x - 7, rim, x - 4, rim + 18, '#ffffff');
    }
    if (tilt > 0.8) { sparkle(c, 32, 9, 3, '#fef08a'); sparkle(c, 26, 5, 1, '#ffffff'); sparkle(c, 38, 4, 1, '#ffffff'); }
    return c;
  }),
  still('party-popper', 'Party Popper', ['new-year', 'birthday', 'party', 'celebration', 'confetti'], () => {
    const c = canvas('#fdf2f8');
    inked(c, (l) => poly(l, [[8, 58], [20, 30], [36, 46]], '#a855f7'));
    for (let i = 0; i < 4; i++) line(c, 11 + i * 4, 52 - i * 6, 17 + i * 5, 56 - i * 6, '#facc15', 2);
    const r = rng(5); for (let i = 0; i < 40; i++) { const a = -Math.PI / 4 + (r() - 0.5) * 1.6, d = 10 + r() * 30, x = 30 + Math.cos(a) * d, y = 36 + Math.sin(a) * d; if (i % 4 === 0) { line(c, x, y, x + 3, y - 2, PARTY[i % 6]); } else rect(c, x, y, 2, 2, PARTY[i % 6]); }
    for (const [x, y] of [[50, 10], [56, 24], [40, 6]]) sparkle(c, x, y, 2, '#f59e0b');
    return c;
  }),

  // ---------- Valentine's ----------
  anim('love-letter', 'Love Letter', ['valentines', 'love', 'heart', 'letter'], 16, 8, (t) => {
    const c = canvas('#ffe4e6'); for (let y = 0; y < S; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < S; x += 10) heart(c, x + 2, y + 2, 2, '#fecdd3', { hl: false });
    for (let i = 0; i < 4; i++) { const k = ((t + i * 4) % 16) / 16; heart(c, 32 + Math.sin(k * TAU + i) * 8 + (i - 1.5) * 4, 32 - k * 30, 3 + k * 2, PARTY[0], { hl: false }); }
    inked(c, (l) => { rect(l, 10, 30, 44, 26, '#fef2f2'); }, '#9f1239');
    line(c, 10, 30, 32, 44, '#fda4af'); line(c, 54, 30, 32, 44, '#fda4af'); line(c, 10, 56, 26, 42, '#fecdd3'); line(c, 54, 56, 38, 42, '#fecdd3');
    heart(c, 32, 44, 5, '#e11d48', { edge: '#9f1239' });
    return c;
  }),
  still('valentine-rose', 'Valentine Rose', ['valentines', 'love', 'rose', 'flower'], () => {
    const c = canvas('#fce7f3');
    line(c, 32, 60, 32, 30, '#15803d', 2); ellipse(c, 25, 46, 6, 2.5, '#16a34a'); ellipse(c, 39, 40, 6, 2.5, '#16a34a'); for (const y of [36, 50]) set(c, 33, y, '#166534');
    inked(c, (l) => { disc(l, 32, 22, 13, '#e11d48'); poly(l, [[20, 24], [32, 36], [44, 24]], '#be123c'); }, '#4c0519');
    arc(c, 32, 20, 3, 4.5, '#9f1239', 0, TAU * 0.85); arc(c, 32, 20, 7, 8.2, '#be123c', 1, TAU - 0.5); disc(c, 32, 20, 2, '#881337');
    line(c, 24, 26, 32, 34, '#9f1239'); line(c, 40, 26, 32, 34, '#9f1239'); disc(c, 26, 14, 1.5, '#fb7185');
    return c;
  }),
  still('cupid-heart', 'Cupid Arrow Heart', ['valentines', 'love', 'heart', 'cupid', 'arrow'], () => {
    const c = canvas('#831843'); for (let i = 0; i < 18; i++) heart(c, (i * 23) % 64, (i * 37) % 64, 2, '#9d174d', { hl: false });
    line(c, 6, 50, 58, 14, '#fbbf24', 2);
    heart(c, 32, 32, 17, '#ff5fa8', { edge: '#be185d' });
    line(c, 40, 26, 58, 14, '#fbbf24', 2); poly(c, [[58, 10], [62, 12], [56, 18]], '#e2e8f0');
    for (const dy of [0, 3]) { line(c, 6, 50 + dy, 2, 46 + dy, '#f8fafc'); line(c, 6, 50 + dy, 10, 54 + dy, '#f8fafc'); }
    return c;
  }),

  // ---------- Easter ----------
  anim('hatching-chick', 'Hatching Chick', ['easter', 'chick', 'egg', 'spring', 'cute'], 16, 9, (t) => {
    const c = canvas('#ecfccb'); rect(c, 0, 48, S, 16, '#84cc16'); for (let x = 0; x < S; x += 3) rect(c, x, 46 + (x % 2), 1, 3, '#65a30d');
    const pop = t >= 6 && t < 14, wob = t < 6 ? Math.round(Math.sin(t * 2.2) * 1.5) : 0;
    if (pop) { disc(c, 32, 26, 10, '#facc15'); disc(c, 28, 24, 1.5, INK); disc(c, 36, 24, 1.5, INK); poly(c, [[30, 28], [34, 28], [32, 31]], '#f97316'); ellipse(c, 25, 28, 2, 1, '#fb923c'); ellipse(c, 39, 28, 2, 1, '#fb923c'); if (t % 4 < 2) { line(c, 22, 30, 17, 25, '#facc15', 2); line(c, 42, 30, 47, 25, '#facc15', 2); } rect(c, 31, 14, 2, 3, '#facc15'); }
    inked(c, (l) => {
      for (let y = 22; y < 54; y++) for (let x = 14; x < 50; x++) { const u = (x + 0.5 - 32 - wob) / 15, v = (y + 0.5 - 38) / 16; if (u * u + v * v <= 1 && (!pop || y > 30 + Math.abs(((x * 0.6) % 3) - 1.5) * 2)) set(l, x, y, '#fef9c3'); }
    }, '#a16207');
    if (!pop) { line(c, 26 + wob, 30, 30 + wob, 34, '#a16207'); line(c, 30 + wob, 34, 34 + wob, 30, '#a16207'); if (t >= 3) line(c, 34 + wob, 30, 38 + wob, 34, '#a16207'); }
    if (t >= 14) { for (let y = 22; y < 31; y++) for (let x = 18; x < 47; x++) { const u = (x + 0.5 - 32) / 15, v = (y + 0.5 - 38) / 16; if (u * u + v * v <= 1) set(c, x, y, '#fef9c3'); } }
    if (pop) for (const [x, y] of [[12, 16], [52, 14]]) sparkle(c, x, y, 2, '#f59e0b');
    return c;
  }),
  still('easter-basket', 'Easter Basket', ['easter', 'eggs', 'basket', 'spring'], () => {
    const c = canvas('#e0f2fe'); rect(c, 0, 52, S, 12, '#86efac');
    arc(c, 32, 36, 18, 21, '#a16207', Math.PI, TAU);
    egg(c, 20, 34, 6, 8, ['#f472b6', '#fbcfe8'], 'stripes'); egg(c, 44, 34, 6, 8, ['#60a5fa', '#fde047'], 'dots'); egg(c, 32, 31, 6, 8, ['#a78bfa', '#facc15'], 'zigzag');
    inked(c, (l) => { poly(l, [[10, 38], [54, 38], [48, 58], [16, 58]], '#b45309'); }, '#451a03');
    for (let y = 40; y < 58; y += 4) rect(c, 12, y, 40, 1, '#92400e'); for (let x = 14; x < 52; x += 5) rect(c, x, 39, 1, 18, (px, py) => (py % 4 < 2 ? '#d97706' : null));
    for (let x = 10; x < 54; x += 2) rect(c, x, 37, 1, 2, '#4ade80');
    return c;
  }),
  still('painted-eggs', 'Painted Easter Eggs', ['easter', 'eggs', 'spring', 'pattern'], () => {
    const c = canvas('#fef9c3'); for (let x = 0; x < S; x += 3) rect(c, x, 50 + (x % 2), 2, 14, '#bef264');
    egg(c, 14, 40, 9, 12, ['#f472b6', '#fde047', '#38bdf8'], 'stripes'); egg(c, 34, 36, 10, 13, ['#a78bfa', '#f8fafc'], 'zigzag'); egg(c, 52, 42, 8, 11, ['#4ade80', '#f472b6'], 'dots');
    return c;
  }),

  // ---------- St. Patrick's ----------
  anim('pot-of-gold', 'Pot of Gold', ['st-patricks', 'rainbow', 'gold', 'luck', 'coins'], 12, 9, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#7dd3fc', '#e0f2fe'], 5));
    ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6'].forEach((col, i) => arc(c, 50, 54, 34 - i * 3, 37 - i * 3, col, Math.PI, 1.5 * Math.PI + 0.3));
    rect(c, 0, 52, S, 12, '#4ade80'); for (let x = 1; x < S; x += 4) rect(c, x, 50, 1, 3, '#22c55e');
    for (let i = 0; i < 6; i++) disc(c, 22 + (i % 3) * 5 + (i > 2 ? 2 : 0), 34 - (i > 2 ? 3 : 0), 3, '#facc15');
    inked(c, (l) => { ellipse(l, 30, 46, 15, 11, '#1f2937'); rect(l, 13, 34, 34, 4, '#374151'); }, '#030712');
    disc(c, 24, 42, 2, '#4b5563');
    for (let i = 0; i < 3; i++) { const k = (t + i * 4) % 12; if (k < 6) { disc(c, 30 + (i - 1) * 8, 30 - k * 3, 2.5, k % 2 ? '#fde047' : '#eab308'); } else if (k < 8) sparkle(c, 30 + (i - 1) * 8, 12, 2, '#fef08a'); }
    clover(c, 54, 46, 3, '#16a34a');
    return c;
  }),
  still('four-leaf-clover', 'Four-Leaf Clover', ['st-patricks', 'clover', 'luck', 'green'], () => {
    const c = canvas('#dcfce7'); for (let i = 0; i < 12; i++) clover(c, (i * 29) % 64, (i * 41) % 64, 2, '#bbf7d0', 3);
    clover(c, 30, 26, 11, '#22c55e');
    return c;
  }),

  // ---------- Halloween ----------
  anim('jack-o-lantern', "Jack-o'-Lantern", ['halloween', 'pumpkin', 'spooky', 'autumn'], 8, 9, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e1b4b', '#3b0764'], 6)); stars(c, 20, 13, 40);
    disc(c, 52, 12, 6, '#fef3c7'); rect(c, 0, 56, S, 8, '#1c1917');
    const glows = ['#fde047', '#facc15', '#fef08a', '#fbbf24', '#fde047', '#fef9c3', '#facc15', '#fbbf24'];
    pumpkin(c, 32, 38, 18, true, glows[t]);
    for (let y = 22; y < 56; y++) for (let x = 10; x < 54; x++) { const d = Math.hypot(x - 32, y - 40); if (d > 20 && d < 24 && t % 2) blend(c, x, y, '#f97316', 0.25); }
    return c;
  }),
  anim('spooky-ghost', 'Spooky Ghost', ['halloween', 'ghost', 'spooky', 'cute'], 16, 8, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#4c1d95'], 6)); stars(c, 25, 8, 40);
    terrain(c, (x) => 54 + Math.sin(x * 0.2) * 1.5, '#1c1917');
    for (const x of [8, 20, 46]) { rect(c, x, 46, 7, 9, '#57534e'); rect(c, x + 1, 45, 5, 1, '#57534e'); rect(c, x + 3, 48, 1, 4, '#292524'); rect(c, x + 2, 49, 3, 1, '#292524'); }
    ghost(c, 32 + Math.sin(p) * 8, 24 + Math.sin(p * 2) * 3, 11, t);
    return c;
  }),
  anim('bats-full-moon', 'Bats & Full Moon', ['halloween', 'bats', 'moon', 'night', 'spooky'], 8, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#3b0764', '#c2410c'], 7));
    disc(c, 32, 30, 18, '#fde68a'); disc(c, 26, 24, 3, '#fcd34d'); disc(c, 38, 36, 4, '#fcd34d');
    terrain(c, (x) => 56 - (x > 40 && x < 56 ? 14 : 0) - Math.sin(x * 0.3) * 1, '#0c0a09');
    rect(c, 44, 30, 3, 14, '#0c0a09'); rect(c, 52, 34, 3, 10, '#0c0a09'); poly(c, [[43, 30], [45.5, 24], [48, 30]], '#0c0a09'); poly(c, [[51, 34], [53.5, 28], [56, 34]], '#0c0a09');
    for (const [x0, y0, s, ph] of [[10, 14, 4, 0], [36, 18, 3, 1], [22, 34, 3, 0], [50, 10, 2.5, 1], [18, 22, 2, 1]]) { const x = (x0 + t * 8) % 72 - 4; bat(c, x, y0 + ((t + ph) % 2), s, (t + ph) % 2 === 0); }
    return c;
  }),
  still('halloween-pumpkin', 'Halloween Pumpkin', ['halloween', 'pumpkin', 'autumn'], () => {
    const c = canvas('#fed7aa'); for (let i = 0; i < 6; i++) { const x = (i * 23) % 60 + 2, y = (i * 17) % 60 + 2; bat(c, x, y, 2, i % 2, '#fdba74'); }
    pumpkin(c, 32, 36, 22, false);
    line(c, 34, 12, 42, 8, '#3f6212'); ellipse(c, 44, 10, 4, 2, '#4d7c0f');
    return c;
  }),
  still('witch-hat', 'Witch Hat', ['halloween', 'witch', 'magic', 'spooky'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#4c1d95', '#7c3aed'], 6)); stars(c, 25, 21, 64);
    inked(c, (l) => { poly(l, [[20, 44], [44, 44], [38, 14], [46, 4], [30, 12]], '#1e1b4b'); ellipse(l, 32, 46, 26, 5, '#1e1b4b'); }, '#0f172a');
    rect(c, 21, 38, 23, 5, '#f97316'); rect(c, 30, 37, 6, 7, '#facc15'); rect(c, 32, 39, 2, 3, '#1e1b4b');
    for (const [x, y] of [[10, 12], [54, 22], [14, 30]]) sparkle(c, x, y, 2, '#fde68a');
    return c;
  }),
  still('candy-corn', 'Candy Corn', ['halloween', 'candy', 'sweets', 'autumn'], () => {
    const c = canvas('#3b0764'); for (let i = 0; i < 20; i++) set(c, (i * 31) % 64, (i * 13) % 64, '#6b21a8');
    const corn = (cx, cy, s) => inked(c, (l) => { for (let y = 0; y < 26 * s; y++) { const w = (4 + (y / (26 * s)) * 18) * s * 0.55 + 1; const v = y / (26 * s); rect(l, cx - w, cy - 13 * s + y, w * 2, 1, v < 0.3 ? '#f8fafc' : v < 0.65 ? '#f97316' : '#facc15'); } }, '#1e1b4b');
    corn(18, 40, 0.8); corn(46, 38, 0.9); corn(32, 30, 1.1);
    return c;
  }),

  // ---------- birthday ----------
  anim('birthday-cake', 'Birthday Cake', ['birthday', 'cake', 'candles', 'party', 'celebration'], 9, 9, (t) => {
    const c = canvas('#fdf2f8'); const r = rng(3); for (let i = 0; i < 30; i++) rect(c, r() * 64, (r() * 64 + t * 3) % 64, 2, 1, PARTY[i % 6]);
    inked(c, (l) => { rect(l, 10, 40, 44, 16, '#f9a8d4'); rect(l, 16, 28, 32, 12, '#fbcfe8'); rect(l, 6, 56, 52, 3, '#e2e8f0'); }, '#9d174d');
    for (let x = 10; x < 54; x += 4) disc(c, x + 2, 41, 2, '#f8fafc'); for (let x = 16; x < 48; x += 4) disc(c, x + 2, 29, 2, '#f8fafc');
    rect(c, 10, 48, 44, 2, '#ec4899'); for (let x = 18; x < 48; x += 6) set(c, x, 35, PARTY[(x / 6) % 6 | 0]);
    for (let i = 0; i < 3; i++) candle(c, 22 + i * 9, 28, 9, ['#60a5fa', '#facc15', '#4ade80'][i], t + i, 3);
    return c;
  }),
  anim('confetti-party', 'Confetti Party', ['birthday', 'new-year', 'confetti', 'party', 'celebration'], 16, 6, (t) => {
    const c = canvas('#1e1b4b');
    const r = rng(77);
    for (let i = 0; i < 70; i++) { const x0 = r() * 64, y0 = r() * 64, sp = 2 + Math.floor(r() * 3), ph = r() * TAU, col = PARTY[i % 6];
      const y = (y0 + t * sp * 4) % 64, x = x0 + Math.sin((t / 16) * TAU * 2 + ph) * 2, f = (t + i) % 4;
      if (f === 0) rect(c, x, y, 3, 2, col); else if (f === 1) rect(c, x, y, 2, 2, col); else if (f === 2) rect(c, x + 1, y, 1, 3, col); else rect(c, x, y, 2, 2, shade(col, -0.3)); }
    text(c, 'PARTY', 'center', 26, '#f8fafc', 2, { shadow: '#ff5fa8' });
    return c;
  }),
  still('party-balloons', 'Party Balloons', ['birthday', 'balloons', 'party', 'celebration'], () => {
    const c = canvas('#e0f2fe'); for (let i = 0; i < 20; i++) rect(c, (i * 29) % 64, (i * 19) % 64, 2, 1, PARTY[i % 6]);
    balloon(c, 18, 20, 9, '#ff5fa8', 0); balloon(c, 44, 18, 9, '#22d3ee', 1); balloon(c, 31, 30, 9, '#facc15', 2);
    poly(c, [[26, 60], [38, 60], [32, 54]], '#a78bfa');
    return c;
  }),

  // ---------- more holidays ----------
  still('thanksgiving-turkey', 'Thanksgiving Turkey', ['thanksgiving', 'turkey', 'autumn', 'harvest'], () => {
    const c = canvas('#fef3c7'); rect(c, 0, 54, S, 10, '#d97706');
    const fan = ['#dc2626', '#f97316', '#facc15', '#a16207', '#dc2626', '#f97316', '#facc15'];
    fan.forEach((col, i) => { const a = Math.PI + 0.25 + (i * (Math.PI - 0.5)) / (fan.length - 1); const l = layer(); ellipse(l, 32 + Math.cos(a) * 15, 30 + Math.sin(a) * 15, 6, 6, col); outline(l, '#7c2d12'); compose(c, l); });
    inked(c, (l) => { ellipse(l, 32, 38, 13, 13, '#92400e'); disc(l, 32, 22, 7, '#a16207'); }, '#451a03');
    disc(c, 29, 21, 1.5, INK); disc(c, 35, 21, 1.5, INK); poly(c, [[30, 24], [34, 24], [32, 28]], '#f59e0b'); rect(c, 33, 26, 2, 5, '#dc2626');
    for (const x of [27, 36]) { rect(c, x, 50, 2, 5, '#f59e0b'); rect(c, x - 2, 54, 6, 1, '#f59e0b'); }
    ellipse(c, 32, 42, 7, 6, '#b45309');
    return c;
  }),
  anim('waving-flag', 'Waving Stars & Stripes', ['independence-day', 'usa', 'flag', '4th-of-july'], 12, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e3a8a', '#60a5fa'], 6));
    rect(c, 6, 6, 2, 58, '#d4d4d8'); disc(c, 7, 6, 2, '#facc15');
    for (let x = 0; x < 50; x++) {
      const wave = Math.sin((x / 50) * TAU * 1.2 - (t / 12) * TAU) * (1 + x * 0.06), light = Math.cos((x / 50) * TAU * 1.2 - (t / 12) * TAU) * 0.18;
      for (let y = 0; y < 30; y++) {
        let col = Math.floor(y / (30 / 13)) % 2 ? '#f8fafc' : '#dc2626';
        if (x < 22 && y < 16) col = (x % 4 === 2 && y % 4 === 2) || (x % 4 === 0 && y % 4 === 0 && x > 0 && y > 0) ? '#f8fafc' : '#1e3a8a';
        set(c, 8 + x, 10 + y + wave, light > 0 ? shade(col, light) : shade(col, light));
      }
    }
    return c;
  }),
  anim('diwali-lamps', 'Diwali Lamps', ['diwali', 'lamp', 'diya', 'festival-of-lights'], 6, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#4a044e', '#9d174d'], 6));
    for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; disc(c, 32 + Math.cos(a) * 26, 14 + Math.sin(a) * 10, 1.5, ['#facc15', '#f472b6', '#fb923c'][i % 3]); }
    rect(c, 0, 52, S, 12, '#3b0764'); for (let x = 0; x < S; x += 8) { poly(c, [[x, 52], [x + 4, 56], [x + 8, 52]], '#f59e0b'); }
    for (const [cx, s, ph] of [[13, 0.9, 1], [32, 1.3, 0], [51, 0.9, 2]]) {
      const base = 48;
      inked(c, (l) => { for (let y = 0; y < 9 * s; y++) { const w = (12 - y * 0.9 / s) * s; rect(l, cx - w, base - 9 * s + y, w * 2, 1, '#c2410c'); } poly(l, [[cx + 10 * s, base - 9 * s], [cx + 15 * s, base - 11 * s], [cx + 11 * s, base - 7 * s]], '#c2410c'); }, '#431407');
      for (let x = -8; x <= 8; x += 4) set(c, cx + x * s, base - 5 * s, '#facc15');
      const f = (t + ph) % 3, fx = cx + 11 * s, fy = base - 12 * s;
      for (let y = 0; y < 10; y++) blend(c, fx + Math.round(Math.sin(y * 0.8 + t) * 0.6), fy - y, '#fde047', 0.4);
      ellipse(c, fx, fy - 2, 2 * s + 0.5, (4 + f) * s, '#fb923c'); ellipse(c, fx, fy - 1, 1, (2 + f * 0.5) * s, '#fef9c3');
    }
    return c;
  }),
  anim('menorah-candles', 'Hanukkah Menorah', ['hanukkah', 'menorah', 'candles', 'festival-of-lights'], 9, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0c4a6e', '#1e3a8a'], 6)); stars(c, 20, 5, 28);
    const gold = '#eab308';
    rect(c, 30, 30, 4, 26, gold); rect(c, 22, 56, 20, 3, gold); rect(c, 26, 54, 12, 2, gold);
    for (let i = 1; i <= 4; i++) { arc(c, 32, 30, i * 6.5 - 1, i * 6.5, gold, 0, Math.PI); }
    for (let i = -4; i <= 4; i++) { const x = 32 + i * 6.5, top = i === 0 ? 20 : 26; rect(c, x - 1.5, top + 2, 3, 2, gold); candle(c, x - 1, top + 2, 8, i === 0 ? '#f8fafc' : '#93c5fd', t + i * 2, 2); }
    return c;
  }),
  anim('red-lanterns', 'Lunar New Year Lanterns', ['lunar-new-year', 'chinese-new-year', 'lantern', 'red', 'festival'], 16, 9, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#450a0a', '#7f1d1d'], 6));
    for (let i = 0; i < 6; i++) { const k = ((t * 4 + i * 11) % 64); set(c, (i * 13) % 64, 64 - k, '#fbbf24'); }
    line(c, 0, 4, 64, 6, '#a16207');
    for (const [x0, len, s, ph] of [[14, 10, 1, 0], [34, 16, 1.2, 1.5], [54, 8, 0.9, 3]]) {
      const sw = Math.sin(p + ph) * 0.12, bx = x0 + Math.sin(sw) * (len + 10 * s), by = 5 + len + 10 * s;
      line(c, x0, 5, bx, by - 10 * s, '#a16207');
      inked(c, (l) => { ellipse(l, bx, by, 10 * s, 9 * s, '#dc2626'); rect(l, bx - 6 * s, by - 10 * s, 12 * s, 2, '#facc15'); rect(l, bx - 6 * s, by + 8 * s, 12 * s, 2, '#facc15'); }, '#450a0a');
      for (const dx of [-5, 0, 5]) line(c, bx + dx * s, by - 8 * s, bx + dx * s * 1.1, by + 8 * s, '#b91c1c');
      blend(c, bx - 3 * s, by - 3 * s, '#fca5a5', 0.6);
      for (let k = 0; k < 6 * s; k++) set(c, bx + Math.round(Math.sin(p + k * 0.4) * 0.6), by + 10 * s + 2 + k, '#facc15');
    }
    return c;
  }),
  still('sugar-skull', 'Sugar Skull', ['day-of-the-dead', 'dia-de-muertos', 'skull', 'calavera', 'flowers'], () => {
    const c = canvas('#7e22ce'); for (let i = 0; i < 16; i++) { const x = (i * 29) % 64, y = (i * 19) % 64; for (let k = 0; k < 5; k++) disc(c, x + Math.cos(k * 1.26) * 2, y + Math.sin(k * 1.26) * 2, 1.2, '#9333ea'); }
    inked(c, (l) => { disc(l, 32, 26, 20, '#f8fafc'); rect(l, 20, 36, 24, 14, '#f8fafc'); }, '#3b0764');
    for (const x of [24, 40]) { disc(c, x, 27, 6, '#22d3ee'); disc(c, x, 27, 4, INK); for (let k = 0; k < 8; k++) set(c, x + Math.cos(k * 0.785) * 6.5, 27 + Math.sin(k * 0.785) * 6.5, '#ff5fa8'); }
    poly(c, [[30, 38], [34, 38], [32, 34]], INK);
    rect(c, 22, 43, 20, 1, INK); for (let x = 22; x <= 42; x += 4) rect(c, x, 41, 1, 5, INK);
    for (let k = 0; k < 5; k++) disc(c, 32 + Math.cos(k * 1.26 - 1.57) * 3, 13 + Math.sin(k * 1.26 - 1.57) * 3, 2, '#f97316'); disc(c, 32, 13, 1.5, '#facc15');
    for (const [x, y] of [[18, 16], [46, 16]]) { disc(c, x, y, 2, '#ff5fa8'); set(c, x, y, '#facc15'); }
    for (let x = 20; x < 45; x += 3) set(c, x, 49, '#4ade80');
    return c;
  }),
];
