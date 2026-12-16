// Sports.
import { S, TAU, arc, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, rng, set, shade, star, vgrad } from './lib.mjs';
import { sparkle } from './shapes.mjs';

const INK = '#1f2937';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['sports', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['sports', ...tags], draw });

function soccerBall(c, x, y, r, rot = 0) {
  disc(c, x, y, r + 1, INK); disc(c, x, y, r, '#f8fafc');
  const pent = (px, py, s) => { const pts = []; for (let i = 0; i < 5; i++) { const a = rot + (i * TAU) / 5 - Math.PI / 2; pts.push([px + Math.cos(a) * s, py + Math.sin(a) * s]); } return pts; };
  const inside = (px, py) => (px - x) ** 2 + (py - y) ** 2 < r * r;
  const l = layer();
  poly(l, pent(x, y, r * 0.32), INK);
  for (let i = 0; i < 5; i++) { const a = rot + (i * TAU) / 5 - Math.PI / 2; poly(l, pent(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.3), INK); line(l, x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, INK); }
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) if (l.d[(yy * S + xx) * 4 + 3] && inside(xx + 0.5, yy + 0.5)) set(c, xx, yy, INK);
  disc(c, x - r * 0.45, y - r * 0.5, r * 0.15, '#ffffff');
}
function basketball(c, x, y, r, rot = 0) {
  disc(c, x, y, r + 1, '#431407'); disc(c, x, y, r, '#f97316');
  const s = Math.sin(rot) * r * 0.5;
  for (let yy = 0; yy < S; yy++) for (let xx = 0; xx < S; xx++) {
    const dx = xx + 0.5 - x, dy = yy + 0.5 - y; if (dx * dx + dy * dy >= r * r) continue;
    const onV = Math.abs(dx - s * (1 - (dy / r) ** 2)) < 0.8, onH = Math.abs(dy) < 0.8;
    const onC = Math.abs(Math.hypot(dx - r * 1.25, dy) - r * 0.85) < 0.8 || Math.abs(Math.hypot(dx + r * 1.25, dy) - r * 0.85) < 0.8;
    if (onV || onH || onC) set(c, xx, yy, '#431407');
  }
  disc(c, x - r * 0.45, y - r * 0.5, r * 0.15, '#fdba74');
}
function trophy(c) {
  const l = layer();
  arc(l, 16, 22, 4, 7, '#f59e0b', 0.5 * Math.PI, 1.5 * Math.PI); arc(l, 48, 22, 4, 7, '#f59e0b', 1.5 * Math.PI, 0.5 * Math.PI);
  for (let y = 10; y < 34; y++) { const w = 16 - ((y - 10) / 24) ** 2 * 10; rect(l, 32 - w, y, w * 2, 1, '#fbbf24'); }
  rect(l, 29, 34, 6, 8, '#f59e0b'); rect(l, 22, 42, 20, 4, '#fbbf24'); rect(l, 18, 46, 28, 8, '#92400e');
  outline(l, '#451a03'); compose(c, l);
  rect(c, 22, 48, 20, 4, '#fde68a'); rect(c, 20, 12, 3, 14, '#fef3c7'); star(c, 32, 21, 6, 2.6, 5, 0, '#fff7ae');
}

export default [
  anim('bouncing-soccer-ball', 'Bouncing Soccer Ball', ['soccer', 'football', 'ball', 'game'], 12, 5, (t) => {
    const k = t / 12, h = Math.abs(Math.sin(k * Math.PI)) * 26;
    const c = canvas(); rect(c, 0, 0, S, 46, vgrad(0, 46, ['#38bdf8', '#bae6fd'], 5));
    rect(c, 0, 46, S, 18, '#16a34a'); for (let x = 0; x < S; x += 8) rect(c, x, 46, 4, 18, '#15803d'); rect(c, 0, 52, S, 1, '#f0fdf4');
    ellipse(c, 32, 56, 10 - h / 4, 2, '#14532d');
    soccerBall(c, 32, 44 - h, 11, k * TAU * 0.6); return c;
  }),
  anim('basketball-hoop', 'Basketball Shot', ['basketball', 'ball', 'game', 'nba'], 16, 6, (t) => {
    const c = canvas('#1e293b'); for (let y = 0; y < S; y += 6) rect(c, 0, y, S, 1, '#273449');
    rect(c, 0, 56, S, 8, '#b45309'); for (let x = 0; x < S; x += 10) rect(c, x, 56, 1, 8, '#92400e');
    rect(c, 38, 6, 22, 16, '#f8fafc'); rect(c, 44, 12, 10, 7, '#f8fafc'); rect(c, 38, 6, 22, 16, (x, y) => (x === 38 || x === 59 || y === 6 || y === 21 || ((x === 44 || x === 53) && y > 11) || (y === 12 && x > 43 && x < 54) ? '#ef4444' : null));
    const k = t / 16;
    const bx = 8 + k * 40, by = 44 - Math.sin(k * Math.PI) * 38 + (k > 0.8 ? (k - 0.8) * 60 : 0);
    if (k < 0.85) basketball(c, Math.min(bx, 48), by, 6, k * 8);
    rect(c, 40, 22, 16, 2, '#ef4444');
    for (let i = 0; i < 5; i++) line(c, 41 + i * 3.5, 24, 43 + i * 2.5, 32, '#f8fafc');
    if (k >= 0.85) basketball(c, 48, 30 + (k - 0.85) * 160, 6, k * 8);
    return c;
  }),
  anim('shiny-trophy', 'Shiny Trophy', ['trophy', 'winner', 'gold', 'award', 'champion'], 16, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#4c1d95', '#1e1b4b'], 6));
    trophy(c);
    const k = t * 5 - 12;
    for (let y = 8; y < 56; y++) for (let x = 10; x < 54; x++) { const d = x + y * 0.6 - k - 20; if (d >= 0 && d < 3) { const i = (y * S + x) * 4; if (c.d[i] > 200 && c.d[i + 1] > 150 && c.d[i + 2] < 120) set(c, x, y, '#fffbeb'); } }
    const r = rng(3); for (let i = 0; i < 5; i++) { const x = 8 + r() * 48, y = 4 + r() * 50, ph = Math.floor(r() * 16), q = (t + ph) % 16; if (q < 4) sparkle(c, x, y, q === 1 ? 2 : 1, '#fde68a'); }
    return c;
  }),

  still('soccer-ball', 'Soccer Ball', ['soccer', 'football', 'ball'], () => { const c = canvas('#16a34a'); for (let x = 0; x < S; x += 8) rect(c, x, 0, 4, S, '#15803d'); soccerBall(c, 32, 32, 22, 0); return c; }),
  still('basketball', 'Basketball', ['basketball', 'ball'], () => { const c = canvas('#fde68a'); for (let x = 0; x < S; x += 6) rect(c, x, 0, 1, S, '#fcd34d'); basketball(c, 32, 32, 22, 0.6); return c; }),
  still('tennis-ball', 'Tennis Ball', ['tennis', 'ball'], () => {
    const c = canvas('#2563eb'); rect(c, 0, 40, S, 2, '#f8fafc'); rect(c, 31, 40, 2, 24, '#f8fafc');
    disc(c, 32, 30, 20, '#3f6212'); disc(c, 32, 30, 19, '#d9f99d');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + 0.5 - 32, dy = y + 0.5 - 30; if (dx * dx + dy * dy >= 18 * 18) continue; if (Math.abs(Math.hypot(dx + 26, dy) - 19) < 1.1 || Math.abs(Math.hypot(dx - 26, dy) - 19) < 1.1) set(c, x, y, '#f8fafc'); }
    disc(c, 24, 21, 3, '#f7fee7'); return c;
  }),
  still('trophy', 'Trophy', ['trophy', 'winner', 'gold', 'award'], () => { const c = canvas('#0f766e'); for (let i = 0; i < 10; i++) star(c, (i * 23) % 60 + 2, (i * 31) % 60 + 2, 2, 1, 4, 0, '#5eead4'); trophy(c); return c; }),
];
