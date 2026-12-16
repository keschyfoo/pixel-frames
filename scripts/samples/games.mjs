// Video games: original characters and genre scenes (platformer, shooter, RPG, arcade).
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, hsl, layer, lerp, line, outline, poly, rect, rng, set, shade, sprite, star, stars, terrain, text, textWidth, vgrad } from './lib.mjs';
import { sparkle } from './shapes.mjs';

const K = '#111827';
const G = ['video-games', 'gaming'];
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: [...G, ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: [...G, ...tags], draw });
const inked = (c, draw, col = K) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const tri = (u) => 1 - Math.abs(2 * (((u % 1) + 1) % 1) - 1);

// ---------- sprites ----------
const KNIGHT_PAL = { K, H: '#cbd5e1', h: '#94a3b8', V: '#0f172a', P: '#ff5fa8', A: '#3b82f6', a: '#1d4ed8', B: '#78350f', G: '#facc15' };
const KNIGHT = [
  '...PPP......',
  '..PPKKKKK...',
  '..PKHHHHHK..',
  '..KHHHHHHHK.',
  '..KHVVVVVHK.',
  '..KHhHHHhHK.',
  '...KKKKKKK..',
  '..KAAAAAAAK.',
  '.KAAaAGAaAAK',
  '.KAAaAAAaAAK',
  '..KKGGGGGKK.',
];
const LEGS = [
  ['..KAAK.KAAK.', '..KBBK.KBBK.', '..KKKK.KKKK.'],
  ['...KAAKAAK..', '...KBBKBBK..', '...KKKKKKK..'],
];
const flip = (rows) => rows.map((r) => [...r].reverse().join(''));
function knight(c, x, y, s = 3, frame = 0, dir = 1, sword = true) {
  let rows = [...KNIGHT, ...LEGS[frame % 2]];
  if (dir < 0) rows = flip(rows);
  sprite(c, rows, KNIGHT_PAL, s, x, y);
  if (sword) { const hx = dir > 0 ? x + 11 * s : x - s, hy = y + 8 * s; rect(c, hx, hy - 6 * s, s, 6 * s, '#e2e8f0'); rect(c, hx - s, hy, 3 * s, s, '#a16207'); rect(c, hx, hy + s, s, s, '#78350f'); }
}
const SHIP = ['....K....', '...KWK...', '...KWK...', '..KWPWK..', '.KWWPWWK.', 'KWWWWWWWK', 'KPK.K.KPK'];
const ALIEN = ['...KK...', '..KGGK..', '.KGWWGK.', 'KGGWKGGK', 'KGGGGGGK', 'KGKGGKGK', 'K.K..K.K'];
const ALIEN2 = ['...KK...', '..KGGK..', '.KGWWGK.', 'KGGWKGGK', 'KGGGGGGK', 'KGKGGKGK', '.K.KK.K.'];

function slime(c, cx, base, w, h, col = '#4ade80', face = true) {
  inked(c, (l) => { for (let y = 0; y < h; y++) { const v = y / h, ww = w * Math.sqrt(Math.max(0, 1 - (1 - v) ** 2 * (1 - v * 0.2))); rect(l, cx - ww, base - h + y, ww * 2, 1, col); } }, shade(col, -0.6));
  disc(c, cx - w * 0.45, base - h * 0.72, Math.max(1, w * 0.14), shade(col, 0.6));
  if (!face) return;
  const ey = base - h * 0.45;
  rect(c, cx - w * 0.35, ey - 2, 2, 3, K); rect(c, cx + w * 0.35 - 2, ey - 2, 2, 3, K); set(c, cx - w * 0.35, ey - 2, '#ffffff'); set(c, cx + w * 0.35 - 2, ey - 2, '#ffffff');
  rect(c, cx - 1, ey + 2, 3, 1, K);
}
function coin(c, cx, cy, r, ph) {
  const w = Math.max(1, Math.abs(Math.cos(ph)) * r);
  ellipse(c, cx, cy, w + 1, r + 1, '#92400e'); ellipse(c, cx, cy, w, r, '#facc15');
  if (w > 3) { ellipse(c, cx, cy, w * 0.6, r * 0.6, '#eab308'); rect(c, cx - 0.5, cy - r * 0.4, 1.5, r * 0.8, '#fde68a'); }
  rect(c, cx - w * 0.5, cy - r * 0.6, 1, r * 0.5, '#fef9c3');
}
function pixHeart(c, x, y, s, fill = 1, col = '#ef4444') {
  const rows = ['.KK.KK.', 'KRRKRRK', 'KRRRRRK', '.KRRRK.', '..KRK..', '...K...'];
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '.') return;
    const filled = fill >= 1 || (fill > 0 && i <= 3);
    rect(c, x + i * s, y + j * s, s, s, ch === 'K' ? K : filled ? (i === 1 && j === 1 ? '#fecaca' : col) : '#374151');
  }));
}
function chest(c, x, y, open, glow) {
  if (open > 0 && glow) for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.28; line(c, x + 20, y + 10, x + 20 + Math.cos(a) * 30 * open, y + 10 + Math.sin(a) * 30 * open, i % 2 ? '#fde68a' : '#fef9c3'); }
  inked(c, (l) => { rect(l, x, y + 10, 40, 20, '#92400e'); });
  rect(c, x, y + 10, 40, 3, '#78350f'); rect(c, x + 4, y + 10, 3, 20, '#a16207'); rect(c, x + 33, y + 10, 3, 20, '#a16207');
  if (open > 0) { rect(c, x + 3, y + 6, 34, 6, '#facc15'); for (let k = 0; k < 6; k++) disc(c, x + 7 + k * 5, y + 7, 2, k % 2 ? '#fde047' : '#eab308'); disc(c, x + 20, y + 5, 2, '#22d3ee'); }
  const lidY = y + 10 - 12 - open * 6;
  inked(c, (l) => { rect(l, x, lidY + (open > 0 ? -2 : 0), 40, 12 - (open > 0 ? 6 : 0), '#b45309'); });
  if (open === 0) { rect(c, x, lidY, 40, 2, '#d97706'); rect(c, x + 4, lidY, 3, 12, '#a16207'); rect(c, x + 33, lidY, 3, 12, '#a16207'); rect(c, x + 17, y + 6, 6, 8, '#facc15'); rect(c, x + 19, y + 9, 2, 3, K); }
}
function potion(c, cx, base, col, t = 0, s = 1) {
  inked(c, (l) => { disc(l, cx, base - 9 * s, 9 * s, '#e0f2fe'); rect(l, cx - 3 * s, base - 24 * s, 6 * s, 7 * s, '#e0f2fe'); rect(l, cx - 4 * s, base - 27 * s, 8 * s, 4 * s, '#a16207'); });
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - (base - 9 * s)); if (d < 8 * s && y > base - 13 * s + Math.sin(x * 0.7 + t) * 1) set(c, x, y, d > 6 * s ? shade(col, -0.25) : col); }
  rect(c, cx - 5 * s, base - 14 * s, 2, 3 * s, '#ffffff');
  for (let i = 0; i < 3; i++) { const k = (t + i * 3) % 8; set(c, cx - 3 * s + i * 3 * s, base - 4 * s - k * s, shade(col, 0.6)); }
}
function gem(c, cx, cy, w, h, col) {
  const ww = Math.max(1, w);
  poly(c, [[cx - ww, cy - h * 0.3], [cx - ww * 0.5, cy - h], [cx + ww * 0.5, cy - h], [cx + ww, cy - h * 0.3], [cx, cy + h]], col);
  poly(c, [[cx - ww * 0.5, cy - h], [cx + ww * 0.5, cy - h], [cx + ww * 0.2, cy - h * 0.3], [cx - ww * 0.2, cy - h * 0.3]], shade(col, 0.45));
  poly(c, [[cx, cy + h], [cx + ww, cy - h * 0.3], [cx + ww * 0.2, cy - h * 0.3]], shade(col, -0.3));
}
function dragon(c, x, y, mouth = 0, col = '#dc2626') {
  inked(c, (l) => {
    poly(l, [[x + 6, y - 2], [x + 2, y - 16], [x + 12, y - 4]], '#fbbf24'); poly(l, [[x + 14, y - 4], [x + 14, y - 18], [x + 20, y - 4]], '#fbbf24');
    ellipse(l, x + 12, y + 6, 14, 11, col);
    rect(l, x + 14, y - 1, 22, 9, col); rect(l, x + 14, y + 10 + mouth, 20, 6, shade(col, -0.15));
    poly(l, [[x - 2, y + 14], [x - 12, y + 40], [x + 16, y + 40], [x + 14, y + 14]], col);
  }, '#450a0a');
  rect(c, x + 14, y + 8, 20, 2 + mouth, '#450a0a');
  for (let k = 0; k < 4; k++) { poly(c, [[x + 18 + k * 5, y + 8], [x + 21 + k * 5, y + 8], [x + 19.5 + k * 5, y + 11]], '#f8fafc'); poly(c, [[x + 18 + k * 5, y + 10 + mouth], [x + 21 + k * 5, y + 10 + mouth], [x + 19.5 + k * 5, y + 7 + mouth]], '#f8fafc'); }
  disc(c, x + 12, y + 3, 3, '#fde047'); rect(c, x + 12, y + 1, 1, 4, K); rect(c, x + 33, y + 1, 2, 2, '#450a0a');
  for (let k = 0; k < 4; k++) rect(c, x + 2, y + 20 + k * 5, 10, 2, '#fca5a5');
}
function gamepad(c, cx, cy, body = '#e5e7eb', press = -1) {
  inked(c, (l) => { rect(l, cx - 20, cy - 9, 40, 18, body); disc(l, cx - 20, cy + 2, 11, body); disc(l, cx + 20, cy + 2, 11, body); });
  rect(c, cx - 27, cy - 2, 12, 4, '#374151'); rect(c, cx - 23, cy - 6, 4, 12, '#374151');
  const btn = [['#ef4444', 24, -3], ['#3b82f6', 19, 2], ['#22c55e', 29, 2], ['#facc15', 24, 7]];
  btn.forEach(([col, dx, dy], i) => { disc(c, cx + dx, cy + dy - 2, 2.6, press === i ? shade(col, 0.6) : col); if (press !== i) set(c, cx + dx, cy + dy, shade(col, -0.4)); });
  rect(c, cx - 6, cy - 2, 4, 2, '#6b7280'); rect(c, cx + 2, cy - 2, 4, 2, '#6b7280');
}
function stoneBg(c, a = '#1c1917', b = '#292524') { rect(c, 0, 0, S, S, a); for (let y = 0; y < S; y += 6) for (let x = (y / 6) % 2 ? -4 : 0; x < S; x += 8) rect(c, x, y, 7, 5, b); }
function torch(c, x, y, t) {
  rect(c, x - 1, y, 3, 8, '#78350f'); rect(c, x - 2, y, 5, 2, '#57534e');
  const f = [0, 1, 2, 1, 0, 2][t % 6];
  for (let r = 12; r > 4; r -= 3) for (let yy = y - r; yy < y + r; yy++) for (let xx = x - r; xx < x + r; xx++) if ((xx - x) ** 2 + (yy - y + 3) ** 2 < r * r) blend(c, xx, yy, '#f97316', 0.12);
  ellipse(c, x + 0.5, y - 3 - f * 0.3, 3, 4 + f * 0.5, '#f97316'); ellipse(c, x + 0.5, y - 2 - f * 0.3, 1.5, 2.5 + f * 0.4, '#fde047');
}

export default [
  // ---------- animated ----------
  anim('platformer-run', 'Platformer Run', ['platformer', '8-bit', 'knight', 'coins'], 16, 6, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#38bdf8', '#bae6fd'], 6));
    for (const [y, s, off] of [[10, 1, 0], [18, 1, 40]]) { const x = 72 - ((off + t * 2) % 96); rect(c, x, y, 14, 4, '#ffffff'); rect(c, x + 3, y - 3, 8, 3, '#ffffff'); }
    for (let x = 0; x < 80; x += 32) { const hx = x - ((t * 2) % 32); poly(c, [[hx - 4, 50], [hx + 12, 34], [hx + 28, 50]], '#4ade80'); }
    const off = (t * 4) % 16;
    for (let x = -16; x < S + 16; x += 8) { const gx = x - (off % 8); rect(c, gx, 50, 8, 14, '#b45309'); rect(c, gx, 50, 8, 3, '#22c55e'); rect(c, gx, 50, 1, 14, '#92400e'); set(c, gx + 4, 57, '#92400e'); }
    for (let k = 0; k < 6; k++) { const x = 70 - ((k * 16 + t * 4) % 96) + 16; if (x < 10 || x > 24) coin(c, x, 30, 3, (t / 16) * TAU * 2 + k); else if (x >= 10 && x <= 24) sparkle(c, x, 24, 2, '#fde047'); }
    const hop = t % 8 < 4 ? [0, -2, -3, -2][t % 4] : 0;
    knight(c, 6, 50 - 14 * 3 + 6 + hop, 3, t % 2, 1);
    return c;
  }),
  anim('spinning-coin', 'Spinning Coin', ['coin', 'gold', 'arcade', '8-bit', 'collectible'], 8, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e1b4b', '#4c1d95'], 6)); stars(c, 20, 4);
    coin(c, 32, 30, 18, (t / 8) * TAU);
    if (t === 0 || t === 4) { sparkle(c, 46, 14, 3, '#fef9c3'); sparkle(c, 16, 44, 2, '#fef9c3'); }
    text(c, '+100', 'center', 54, '#fde047', 1, { shadow: '#92400e' });
    return c;
  }),
  anim('space-shooter', 'Space Shooter', ['shooter', 'arcade', 'space', 'aliens', 'spaceship'], 16, 6, (t) => {
    const c = canvas('#030712');
    const r = rng(5); for (let i = 0; i < 40; i++) { const x = r() * 64, sp = 1 + Math.floor(r() * 3), y = (r() * 64 + t * sp * 4) % 64; set(c, x, y, sp === 3 ? '#ffffff' : sp === 2 ? '#94a3b8' : '#475569'); }
    const sx = 32 + Math.round(Math.sin((t / 16) * TAU) * 16);
    const swarm = [[6, 8, '#a855f7'], [24, 16, '#22d3ee'], [42, 6, '#a855f7'], [14, 26, '#22d3ee'], [34, 28, '#f472b6'], [50, 20, '#22d3ee']];
    swarm.forEach(([x0, y0, col], i) => {
      const ax = x0 + Math.round(Math.sin((t / 16) * TAU + i * 1.7) * 4), ay = y0 + Math.round(Math.cos((t / 16) * TAU * 2 + i) * 2);
      if (i === 4 && t >= 9 && t < 13) { const q = t - 9; for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8; rect(c, ax + 6 + Math.cos(a) * q * 3, ay + 3 + Math.sin(a) * q * 3, 2, 2, q < 2 ? '#fde047' : '#f97316'); } return; }
      if (i === 4 && t >= 13) return;
      sprite(c, (t + i) % 4 < 2 ? ALIEN : ALIEN2, { K, G: col, W: '#ffffff' }, 2, ax, ay);
    });
    for (let b = 0; b < 3; b++) { const by = 44 - ((t * 6 + b * 14) % 42); rect(c, sx, by, 1, 3, '#fde047'); }
    sprite(c, SHIP, { K, W: '#e2e8f0', P: '#ff5fa8' }, 2, sx - 9, 46);
    rect(c, sx - 7, 60, 2, 2 + (t % 2), '#f97316'); rect(c, sx + 5, 60, 2, 2 + (t % 2), '#f97316');
    return c;
  }),
  anim('game-over', 'Game Over', ['game-over', 'arcade', 'text', '8-bit'], 10, 50, (t) => {
    const c = canvas('#000000');
    for (let y = 0; y < S; y += 2) rect(c, 0, y, S, 1, '#0a0a0a');
    if (t % 2 === 0) { text(c, 'GAME', 'center', 10, '#ef4444', 3, { shadow: '#7f1d1d' }); text(c, 'OVER', 'center', 28, '#ef4444', 3, { shadow: '#7f1d1d' }); }
    else { text(c, 'GAME', 'center', 10, '#b91c1c', 3); text(c, 'OVER', 'center', 28, '#b91c1c', 3); }
    text(c, 'CONTINUE?', 'center', 48, '#f8fafc');
    text(c, String(9 - t), 'center', 56, '#facc15');
    return c;
  }),
  anim('press-start', 'Press Start', ['title-screen', 'arcade', 'text', '8-bit', 'rpg'], 8, 12, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#312e81', '#7e22ce'], 8)); stars(c, 30, 6, 40);
    terrain(c, (x) => 50 + Math.abs(Math.sin(x * 0.09)) * -8, '#1e1b4b');
    rect(c, 44, 34, 8, 16, '#1e1b4b'); rect(c, 43, 32, 10, 3, '#1e1b4b'); for (let k = 0; k < 3; k++) rect(c, 43 + k * 4, 30, 2, 2, '#1e1b4b'); rect(c, 47, 38, 2, 3, '#facc15');
    text(c, 'PIXEL', 'center', 6, '#ff5fa8', 2, { shadow: '#4c0519' });
    text(c, 'QUEST', 'center', 19, '#facc15', 2, { shadow: '#713f12' });
    line(c, 8, 31, 56, 31, '#a78bfa');
    if (t % 4 < 2) text(c, 'PRESS START', 'center', 55, '#ffffff');
    if (t % 4 === 0) sparkle(c, 58, 8, 2, '#ffffff');
    return c;
  }),
  anim('level-up', 'Level Up!', ['rpg', 'level-up', 'knight', 'text', '8-bit'], 12, 8, (t) => {
    const c = canvas('#0f172a');
    { const R = 22 + (t % 4 < 2 ? 2 : 0); disc(c, 32, 32, R + 6, '#1e1b4b'); disc(c, 32, 32, R, '#312e81'); disc(c, 32, 32, R - 7, '#4338ca'); }
    rect(c, 0, 52, S, 12, '#1e293b'); ellipse(c, 32, 53, 16, 3, '#facc15');
    knight(c, 14, 10 + 4, 3, 0, 1);
    for (let i = 0; i < 10; i++) { const k = (t + i * 1.2) % 12, x = 10 + ((i * 37) % 44), y = 50 - k * 4; if (k < 10) rect(c, x, y, i % 3 ? 1 : 2, i % 3 ? 2 : 2, i % 2 ? '#fde047' : '#ffffff'); }
    const bounce = t < 3 ? 3 - t : 0;
    text(c, 'LEVEL UP!', 'center', 3 - bounce, '#4ade80', 1, { shadow: '#14532d' });
    text(c, 'LV 12', 'center', 56, t % 4 < 2 ? '#fde047' : '#ffffff');
    return c;
  }),
  anim('heart-refill', 'Hearts Refill', ['hud', 'hearts', 'health', 'rpg', '8-bit'], 12, 12, (t) => {
    const c = canvas('#111827'); for (let y = 0; y < S; y += 2) rect(c, 0, y, S, 1, '#0b1220');
    text(c, 'HP', 4, 10, '#f8fafc');
    const hp = Math.min(10, t);
    for (let i = 0; i < 5; i++) { const f = Math.max(0, Math.min(1, (hp - i * 2) / 2)); pixHeart(c, 4 + i * 12, 18, 1.5, f); }
    for (let i = 0; i < 5; i++) { const f = Math.max(0, Math.min(1, (hp - i * 2) / 2)); pixHeart(c, 4 + (i % 3) * 20, 32 + Math.floor(i / 3) * 14, 2, f); }
    if (t >= 10) text(c, 'FULL!', 40, 54, '#4ade80');
    else text(c, `+${hp}`, 44, 54, '#fca5a5');
    return c;
  }),
  anim('treasure-chest', 'Treasure Chest', ['rpg', 'treasure', 'chest', 'gold', 'loot'], 16, 8, (t) => {
    const c = canvas(); stoneBg(c, '#1c1917', '#292524');
    const open = t < 4 ? 0 : t < 6 ? 0.5 : t < 14 ? 1 : 0;
    chest(c, 12, 26, open, true);
    rect(c, 0, 56, S, 8, '#0c0a09');
    if (open === 1) { for (let i = 0; i < 4; i++) { const k = (t - 6 + i * 2) % 8; sparkle(c, 16 + i * 10, 22 - k * 2, k % 3 === 0 ? 2 : 1, '#fef08a'); } text(c, 'GET!', 'center', 4, '#facc15', 1, { shadow: '#78350f' }); }
    return c;
  }),
  anim('bouncing-slime', 'Bouncing Slime', ['slime', 'monster', 'rpg', 'cute'], 12, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#a7f3d0', '#ecfccb'], 5)); rect(c, 0, 52, S, 12, '#65a30d'); for (let x = 0; x < S; x += 4) rect(c, x, 52, 2, 2, '#84cc16');
    const u = t / 12, air = Math.sin(u * Math.PI);
    const squash = t === 0 ? 1 : 0, h = 22 - squash * 6 + air * 3, w = 16 + squash * 5 - air * 2;
    ellipse(c, 32, 53, 14 - air * 6, 2, '#4d7c0f');
    slime(c, 32, 53 - air * 18, w, h, '#22c55e');
    return c;
  }),
  anim('dungeon-torches', 'Dungeon Torches', ['dungeon', 'rpg', 'torch', 'castle'], 6, 9, (t) => {
    const c = canvas(); stoneBg(c, '#292524', '#3f3a36');
    poly(c, [[20, 14], [44, 14], [52, 64], [12, 64]], '#0c0a09');
    rect(c, 24, 16, 16, 26, '#1c1917'); arc(c, 32, 16, 0, 8, '#1c1917', Math.PI, TAU);
    rect(c, 26, 22, 12, 20, '#000000'); arc(c, 32, 22, 0, 6, '#000000', Math.PI, TAU);
    for (let y = 44; y < 64; y += 4) { const w = 12 + (y - 44) * 1; rect(c, 32 - w, y, w * 2, 1, '#1c1917'); }
    torch(c, 10, 24, t); torch(c, 54, 24, t + 3);
    if (t % 3 === 0) { set(c, 30, 30, '#ef4444'); set(c, 34, 30, '#ef4444'); }
    return c;
  }),
  anim('dragon-boss', 'Dragon Boss', ['dragon', 'boss', 'rpg', 'fire', 'monster'], 12, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#450a0a', '#1c1917'], 6));
    rect(c, 0, 58, S, 6, '#292524');
    const fire = t >= 4 && t < 11, mouth = fire ? 4 : t === 3 || t === 11 ? 2 : 0;
    dragon(c, 6, 20, mouth);
    if (fire) { const r = rng(t); const len = Math.min(26, 8 + (t - 4) * 5); for (let i = 0; i < 160; i++) { const d = r() * len, sp = (r() - 0.5) * (3 + d * 0.7); const x = 40 + d, y = 30 + sp; if (x < S) rect(c, x, y, 2, 2, d > len * 0.7 ? '#ea580c' : d > len * 0.35 ? '#f97316' : r() < 0.5 ? '#facc15' : '#fef9c3'); } }
    rect(c, 4, 3, 56, 6, K); rect(c, 5, 4, 54, 4, '#3f0d0d'); rect(c, 5, 4, 40 - (t >= 11 ? 0 : 0), 4, '#ef4444'); rect(c, 5, 4, 40, 1, '#fca5a5');
    text(c, 'BOSS', 46, 11, '#fca5a5');
    return c;
  }),
  anim('retro-racer', 'Retro Racer', ['racing', 'arcade', 'car', 'road', '80s'], 8, 6, (t) => {
    const c = canvas(); rect(c, 0, 0, S, 26, vgrad(0, 26, ['#7c3aed', '#f472b6', '#fb923c'], 6)); disc(c, 32, 22, 8, '#fde047');
    terrain(c, (x) => 24 - Math.abs(((x * 0.15) % 2) - 1) * 6 - 1, '#4c1d95'); rect(c, 0, 25, S, 1, '#4c1d95');
    for (let y = 26; y < S; y++) {
      const d = y - 25, z = 40 / d, w = d * 1.15 + 1, stripe = Math.floor(z + t * 0.5) % 2;
      rect(c, 0, y, S, 1, stripe ? '#16a34a' : '#15803d');
      rect(c, 32 - w, y, w * 2, 1, '#4b5563');
      const kerb = Math.max(1, d * 0.12); rect(c, 32 - w - kerb, y, kerb, 1, stripe ? '#ef4444' : '#f8fafc'); rect(c, 32 + w, y, kerb, 1, stripe ? '#ef4444' : '#f8fafc');
      if (stripe) rect(c, 32 - d * 0.04, y, Math.max(1, d * 0.08), 1, '#f8fafc');
    }
    const bob = t % 2;
    inked(c, (l) => { rect(l, 18, 46 + bob, 28, 10, '#ef4444'); rect(l, 22, 40 + bob, 20, 7, '#dc2626'); rect(l, 14, 52 + bob, 36, 4, '#b91c1c'); });
    rect(c, 24, 42 + bob, 16, 4, '#1e293b'); rect(c, 18, 49 + bob, 6, 2, '#fde047'); rect(c, 40, 49 + bob, 6, 2, '#fde047');
    rect(c, 14, 56, 8, 6, K); rect(c, 42, 56, 8, 6, K);
    return c;
  }),
  anim('brick-breaker', 'Brick Breaker', ['arcade', 'bricks', 'paddle', '8-bit'], 16, 5, (t) => {
    const c = canvas('#0f172a');
    const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6'];
    const bx = 6 + tri(t / 16) * 52, by = 52 - tri((t * 2) / 16) * 28;
    for (let row = 0; row < 5; row++) for (let k = 0; k < 8; k++) {
      const x = 1 + k * 8, y = 4 + row * 4;
      const hitNear = row === 4 && Math.abs(x + 3 - bx) < 6 && by < 27;
      if (row === 4 && (k === 3 || k === 5)) continue;
      rect(c, x, y, 7, 3, hitNear ? '#ffffff' : cols[row]); rect(c, x, y, 7, 1, shade(cols[row], 0.4));
    }
    rect(c, bx - 1, by - 1, 3, 3, '#f8fafc');
    const px = Math.max(8, Math.min(56, bx));
    rect(c, px - 8, 55, 16, 3, '#ff5fa8'); rect(c, px - 8, 55, 16, 1, '#fbcfe8');
    text(c, '04250', 2, 59, '#64748b');
    return c;
  }),
  anim('snake-game', 'Snake Game', ['snake', 'arcade', 'retro-gaming', 'mobile'], 16, 8, (t) => {
    const c = canvas();
    rect(c, 0, 0, S, S, '#a7c957'); for (let y = 2; y < 62; y += 4) for (let x = 2; x < 62; x += 4) set(c, x + 1, y + 1, '#98bc48');
    rect(c, 0, 0, S, 2, '#386641'); rect(c, 0, 62, S, 2, '#386641'); rect(c, 0, 0, 2, S, '#386641'); rect(c, 62, 0, 2, S, '#386641');
    const path = []; for (let i = 0; i < 8; i++) path.push([3 + i, 3]); for (let i = 0; i < 8; i++) path.push([11, 3 + i]); for (let i = 0; i < 8; i++) path.push([11 - i, 11]); for (let i = 0; i < 8; i++) path.push([3, 11 - i]);
    const head = (t * 2) % 32;
    for (let k = 9; k >= 0; k--) { const [gx, gy] = path[(head - k + 32) % 32]; rect(c, 2 + gx * 4, 2 + gy * 4, 4, 4, k === 0 ? '#386641' : '#6a994e'); rect(c, 2 + gx * 4, 2 + gy * 4, 4, 1, k === 0 ? '#386641' : '#386641'); }
    const [hx, hy] = path[head]; set(c, 3 + hx * 4, 3 + hy * 4, '#f2e8cf'); set(c, 4 + hx * 4, 3 + hy * 4, '#f2e8cf');
    rect(c, 30, 30, 4, 4, '#bc4749'); set(c, 32, 29, '#386641');
    text(c, 'SCORE 9', 6, 52, '#386641');
    return c;
  }),
  anim('game-loading', 'Game Loading', ['loading', 'text', '8-bit', 'retro-gaming'], 12, 12, (t) => {
    const c = canvas('#1e1b4b'); for (let y = 0; y < S; y += 2) rect(c, 0, y, S, 1, '#191641');
    text(c, 'LOADING' + '.'.repeat(t % 4), 8, 6, '#e0e7ff');
    rect(c, 6, 30, 52, 10, '#f8fafc'); rect(c, 7, 31, 50, 8, '#1e1b4b');
    const n = Math.min(12, t + 1); for (let k = 0; k < n; k++) rect(c, 9 + k * 4, 33, 3, 4, hsl(300 + k * 8, 90, 65));
    text(c, `${Math.round((n / 12) * 100)}%`, 'center', 46, '#ff5fa8');
    knight(c, 4 + n * 4 - 4, 30 - 14, 1, t % 2, 1, false);
    return c;
  }),
  anim('bubbling-potion', 'Bubbling Potion', ['potion', 'magic', 'rpg', 'alchemy'], 8, 9, (t) => {
    const c = canvas(); stoneBg(c, '#2e1065', '#3b0764');
    rect(c, 0, 54, S, 10, '#78350f'); rect(c, 0, 54, S, 2, '#92400e');
    potion(c, 32, 54, '#a855f7', t, 1.6);
    for (let i = 0; i < 4; i++) { const k = (t + i * 2) % 8; disc(c, 26 + i * 4, 12 - k, k < 6 ? 1.5 : 1, '#e9d5ff'); }
    if (t % 4 === 0) sparkle(c, 50, 20, 2, '#f0abfc'); if (t % 4 === 2) sparkle(c, 12, 26, 2, '#f0abfc');
    return c;
  }),
  anim('arcade-cabinet', 'Arcade Cabinet', ['arcade', 'cabinet', '80s', 'retro-gaming'], 8, 9, (t) => {
    const c = canvas('#18181b'); for (let x = 0; x < S; x += 8) rect(c, x, 0, 4, S, '#1f1f23'); rect(c, 0, 58, S, 6, '#3f3f46');
    inked(c, (l) => { poly(l, [[14, 4], [50, 4], [50, 58], [14, 58], [14, 36], [10, 34], [14, 22]], '#7c3aed'); });
    rect(c, 15, 5, 34, 8, hsl(t * 45, 90, 60)); text(c, 'PLAY', 'center', 7, '#ffffff');
    rect(c, 17, 15, 30, 18, K); rect(c, 18, 16, 28, 16, '#030712');
    sprite(c, t % 2 ? ALIEN : ALIEN2, { K: '#030712', G: '#22d3ee', W: '#ffffff' }, 1, 22 + (t % 4), 18); sprite(c, ALIEN, { K: '#030712', G: '#a855f7', W: '#ffffff' }, 1, 34 + (t % 4), 18);
    rect(c, 30 + Math.round(Math.sin(t) * 4), 28, 3, 2, '#ff5fa8'); rect(c, 31, 22 + (t % 4) * 1.5, 1, 2, '#fde047');
    rect(c, 15, 34, 34, 6, '#6d28d9'); rect(c, 22, 31, 2, 5, '#9ca3af'); disc(c, 23, 31, 2, '#ef4444'); disc(c, 34, 36, 1.5, '#facc15'); disc(c, 40, 36, 1.5, '#22d3ee');
    rect(c, 26, 46, 12, 6, '#4c1d95'); rect(c, 30, 48, 4, 2, t % 2 ? '#fde047' : '#a16207');
    return c;
  }),
  anim('gamepad-buttons', 'Gamepad Buttons', ['controller', 'gamepad', 'console'], 8, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#f472b6', '#a855f7'], 6));
    gamepad(c, 32, 30, '#f8fafc', t % 4 === 1 ? Math.floor(t / 2) % 4 : -1);
    const combo = ['A', 'B', '<', '>'];
    text(c, combo.slice(0, Math.floor(t / 2) + 1).join(' '), 'center', 50, '#ffffff', 1, { shadow: '#6b21a8' });
    return c;
  }),
  anim('rpg-battle', 'RPG Battle', ['rpg', 'battle', 'knight', 'slime', 'turn-based'], 12, 9, (t) => {
    const c = canvas(); rect(c, 0, 0, S, 40, vgrad(0, 40, ['#0ea5e9', '#a5f3fc'], 4)); rect(c, 0, 40, S, 24, '#4ade80'); ellipse(c, 16, 46, 12, 3, '#22c55e'); ellipse(c, 46, 46, 12, 3, '#22c55e');
    const lunge = t >= 2 && t < 5 ? 6 : 0;
    knight(c, 2 + lunge, 46 - 14 * 2, 2, 0, 1);
    const hit = t >= 4 && t < 7;
    slime(c, 46 + (hit ? (t % 2 ? 2 : -2) : 0), 46, 9, 12, hit ? '#f8fafc' : '#22c55e');
    if (t >= 3 && t < 5) for (let k = 0; k < 6; k++) set(c, 40 + k, 30 + k, '#ffffff');
    if (t >= 4 && t < 10) text(c, '-12', 42, 24 - (t - 4) * 2, '#ef4444', 1, { shadow: '#ffffff' });
    rect(c, 0, 50, S, 14, '#1e3a8a'); rect(c, 0, 50, S, 1, '#f8fafc');
    text(c, 'HP 42', 3, 53, '#f8fafc'); text(c, 'MP 7', 3, 59 - 0, '#93c5fd');
    if (t % 4 < 2) poly(c, [[34, 54], [34, 58], [36, 56]], '#ffffff'); text(c, 'ATK', 38, 54, '#facc15');
    return c;
  }),
  anim('pixel-explosion', 'Pixel Explosion', ['explosion', 'boom', 'arcade', '8-bit'], 10, 6, (t) => {
    const c = canvas('#0b1120');
    const r = rng(3);
    for (let i = 0; i < 60; i++) { const a = r() * TAU, sp = 0.6 + r() * 1.6, d = t * 3 * sp, x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d; const s = t < 3 ? 3 : t < 6 ? 2 : 1; if (t < 9) rect(c, x, y, s, s, t < 2 ? '#ffffff' : t < 4 ? '#fde047' : t < 7 ? '#f97316' : '#7f1d1d'); }
    if (t < 4) { disc(c, 32, 32, 4 + t * 3, ['#ffffff', '#fef08a', '#fde047', '#fb923c'][t]); disc(c, 32, 32, 2 + t * 2, '#ffffff'); }
    if (t >= 4 && t < 8) for (let k = 0; k < 5; k++) disc(c, 32 + Math.cos(k * 1.3) * (t * 2), 32 + Math.sin(k * 1.3) * (t * 2), 3 + (t - 4), lerp('#78716c', '#334155', (t - 4) / 4));
    if (t >= 3 && t < 7) text(c, 'BOOM', 'center', 54, '#f97316');
    return c;
  }),
  anim('power-gem', 'Power Gem', ['gem', 'crystal', 'collectible', 'rpg', 'loot'], 8, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#082f49', '#0c4a6e'], 6));
    for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8 + t * 0.1; line(c, 32 + Math.cos(a) * 18, 30 + Math.sin(a) * 18, 32 + Math.cos(a) * 26, 30 + Math.sin(a) * 26, '#0e7490'); }
    const w = Math.abs(Math.cos((t / 8) * Math.PI)) * 14 + 2, bob = Math.round(Math.sin((t / 8) * TAU) * 2);
    ellipse(c, 32, 56, 10, 2, '#082f49');
    const l = layer(); gem(l, 32, 28 + bob, w, 16, '#22d3ee'); outline(l, '#083344'); compose(c, l);
    if (t % 4 === 0) sparkle(c, 32 + w * 0.4, 18 + bob, 3, '#ffffff');
    return c;
  }),
  anim('high-score', 'High Score', ['high-score', 'arcade', 'text', 'leaderboard'], 8, 12, (t) => {
    const c = canvas('#000000');
    text(c, 'HIGH SCORE', 'center', 4, hsl(t * 45, 90, 65));
    const rows = [['1ST', 'KAT', '99850'], ['2ND', 'PIX', '87200'], ['3RD', 'ACE', '65100'], ['4TH', 'ZED', '42300'], ['5TH', 'YOU', '31337']];
    rows.forEach(([p, n, s], i) => { const y = 16 + i * 9, col = ['#facc15', '#e5e7eb', '#fb923c', '#a3e635', '#22d3ee'][i]; if (i === 4 && t % 2) return; text(c, p, 2, y, col); text(c, n, 18, y, col); text(c, s, 38, y, col); });
    return c;
  }),

  // ---------- static ----------
  still('gamepad', 'Gamepad', ['controller', 'gamepad', 'console'], () => { const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#22d3ee', '#3b82f6'], 6)); gamepad(c, 32, 32, '#1f2937'); return c; }),
  still('arcade-joystick', 'Arcade Joystick', ['arcade', 'joystick', 'controller', '80s'], () => {
    const c = canvas('#fde047'); for (let i = -S; i < S; i += 8) line(c, i, S, i + S, 0, '#facc15', 3);
    inked(c, (l) => { poly(l, [[6, 42], [58, 42], [54, 58], [10, 58]], '#1f2937'); rect(l, 6, 38, 52, 5, '#374151'); });
    rect(c, 19, 18, 3, 22, '#9ca3af'); ellipse(c, 20, 40, 6, 2, K); disc(c, 20, 16, 6, '#ef4444'); disc(c, 18, 14, 2, '#fca5a5');
    for (const [x, col] of [[36, '#3b82f6'], [46, '#22c55e'], [41, '#ff5fa8']]) { ellipse(c, x, x === 41 ? 36 : 40, 4, 2, shade(col, -0.4)); ellipse(c, x, x === 41 ? 35 : 39, 4, 2, col); }
    return c;
  }),
  still('game-cartridge', 'Game Cartridge', ['cartridge', 'console', 'retro-gaming', '8-bit'], () => {
    const c = canvas('#e0e7ff'); for (let y = 0; y < S; y += 4) rect(c, 0, y, S, 1, '#c7d2fe');
    inked(c, (l) => { poly(l, [[12, 4], [52, 4], [52, 54], [48, 58], [16, 58], [12, 54]], '#64748b'); });
    for (let k = 0; k < 4; k++) rect(c, 14, 8 + k * 2, 36, 1, '#475569');
    rect(c, 16, 18, 32, 30, '#ff5fa8'); rect(c, 18, 20, 28, 16, '#1e1b4b');
    knight(c, 26, 21, 1, 0, 1, false); for (let x = 18; x < 46; x++) set(c, x, 35, '#22c55e');
    text(c, 'QUEST', 'center', 40, '#ffffff');
    for (let x = 18; x < 46; x += 3) rect(c, x, 54, 2, 4, '#facc15');
    return c;
  }),
  still('handheld-console', 'Handheld Console', ['handheld', 'console', 'portable', 'retro-gaming'], () => {
    const c = canvas('#99f6e4');
    inked(c, (l) => { rect(l, 4, 14, 56, 36, '#ff5fa8'); disc(l, 8, 32, 14, '#ff5fa8'); disc(l, 56, 32, 14, '#ff5fa8'); });
    rect(c, 18, 18, 28, 22, K); rect(c, 20, 20, 24, 18, '#a7c957');
    for (let x = 20; x < 44; x += 4) rect(c, x, 34, 4, 4, '#6a994e'); slime(c, 30, 34, 4, 6, '#386641', false); coin(c, 38, 26, 2, 0);
    rect(c, 6, 28, 8, 3, K); rect(c, 8.5, 25.5, 3, 8, K);
    disc(c, 52, 27, 2.5, '#facc15'); disc(c, 57, 33, 2.5, '#22d3ee'); disc(c, 47, 33, 2.5, '#a3e635'); disc(c, 52, 38, 2.5, '#f8fafc');
    rect(c, 26, 44, 5, 2, '#9d174d'); rect(c, 33, 44, 5, 2, '#9d174d');
    return c;
  }),
  still('sword-and-shield', 'Sword & Shield', ['rpg', 'sword', 'shield', 'knight', 'weapon'], () => {
    const c = canvas('#1e293b'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#243247');
    inked(c, (l) => { poly(l, [[48, 4], [56, 4], [56, 12], [22, 46], [16, 40]], '#e2e8f0'); poly(l, [[12, 38], [26, 52], [22, 56], [8, 42]], '#ca8a04'); poly(l, [[16, 48], [20, 52], [10, 62], [6, 58]], '#78350f'); }, '#020617');
    line(c, 52, 7, 20, 41, '#94a3b8');
    inked(c, (l) => { poly(l, [[30, 20], [58, 20], [58, 38], [44, 56], [30, 38]], '#1d4ed8'); }, '#020617');
    poly(c, [[33, 23], [55, 23], [55, 37], [44, 52], [33, 37]], '#2563eb'); rect(c, 42, 23, 4, 28, '#facc15'); rect(c, 33, 32, 22, 4, '#facc15');
    return c;
  }),
  still('rpg-inventory', 'RPG Inventory', ['rpg', 'inventory', 'items', 'loot', 'ui'], () => {
    const c = canvas('#0f172a'); text(c, 'ITEMS', 4, 3, '#facc15');
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) { const x = 3 + k * 15, y = 11 + r * 17; rect(c, x, y, 14, 16, '#334155'); rect(c, x + 1, y + 1, 12, 14, '#1e293b'); }
    const cell = (k, r) => [3 + k * 15 + 7, 11 + r * 17 + 8];
    { const [x, y] = cell(0, 0); line(c, x - 4, y + 5, x + 4, y - 5, '#e2e8f0', 2); rect(c, x - 4, y + 2, 4, 2, '#a16207'); }
    { const [x, y] = cell(1, 0); disc(c, x, y + 2, 4, '#ef4444'); rect(c, x - 1, y - 5, 3, 4, '#e0f2fe'); }
    { const [x, y] = cell(2, 0); disc(c, x, y + 2, 4, '#3b82f6'); rect(c, x - 1, y - 5, 3, 4, '#e0f2fe'); }
    { const [x, y] = cell(3, 0); coin(c, x, y, 5, 0); }
    { const [x, y] = cell(0, 1); gem(c, x, y, 5, 6, '#a855f7'); }
    { const [x, y] = cell(1, 1); rect(c, x - 1, y - 6, 2, 9, '#fbbf24'); disc(c, x, y + 3, 3, '#fbbf24'); rect(c, x + 1, y - 4, 3, 1, '#fbbf24'); rect(c, x + 1, y - 2, 2, 1, '#fbbf24'); }
    { const [x, y] = cell(2, 1); pixHeart(c, x - 7, y - 6, 2); }
    { const [x, y] = cell(3, 1); rect(c, x - 5, y - 4, 10, 9, '#a16207'); rect(c, x - 5, y - 4, 10, 2, '#78350f'); rect(c, x - 1, y - 1, 2, 3, '#facc15'); }
    { const [x, y] = cell(0, 2); disc(c, x, y, 4, '#dc2626'); rect(c, x, y - 6, 1, 3, '#78350f'); set(c, x + 1, y - 5, '#22c55e'); }
    { const [x, y] = cell(1, 2); rect(c, x - 5, y - 5, 10, 11, '#fef3c7'); for (let k = 0; k < 4; k++) rect(c, x - 3, y - 3 + k * 2, 6, 1, '#a8a29e'); }
    rect(c, 3 + 2 * 15, 11 + 2 * 17, 14, 16, '#ff5fa8'); rect(c, 3 + 2 * 15 + 1, 11 + 2 * 17 + 1, 12, 14, '#1e293b');
    return c;
  }),
  still('pixel-knight', 'Pixel Knight', ['rpg', 'knight', 'hero', 'character', '8-bit'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#fbcfe8', '#f9a8d4'], 6)); for (let x = 0; x < S; x += 8) rect(c, x, 56, 8, 8, (x / 8) % 2 ? '#a8a29e' : '#d6d3d1');
    knight(c, 10, 14, 3, 0, 1);
    return c;
  }),
  still('pixel-wizard', 'Pixel Wizard', ['rpg', 'wizard', 'magic', 'mage', 'character'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1e1b4b', '#4c1d95'], 6)); stars(c, 30, 12);
    inked(c, (l) => {
      poly(l, [[16, 24], [40, 24], [30, 2], [36, 0]], '#7c3aed'); ellipse(l, 28, 24, 14, 3, '#7c3aed');
      poly(l, [[16, 34], [40, 34], [46, 62], [10, 62]], '#7c3aed'); disc(l, 28, 30, 7, '#fcd5b5');
      poly(l, [[21, 32], [35, 32], [28, 50]], '#f1f5f9');
      rect(l, 48, 14, 2, 48, '#92400e');
    });
    rect(c, 24, 28, 2, 2, K); rect(c, 31, 28, 2, 2, K); rect(c, 16, 21, 24, 2, '#facc15');
    for (const [x, y] of [[24, 12], [30, 18], [14, 48], [38, 52]]) star(c, x, y, 2, 1, 4, 0, '#facc15');
    disc(c, 49, 11, 5, '#22d3ee'); disc(c, 48, 10, 2, '#cffafe'); sparkle(c, 56, 4, 2, '#a5f3fc');
    ellipse(c, 44, 44, 3, 2, '#fcd5b5');
    return c;
  }),
  still('slime-family', 'Slime Family', ['slime', 'monster', 'rpg', 'cute'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#bae6fd', '#e0f2fe'], 5)); rect(c, 0, 50, S, 14, '#86efac'); for (let x = 0; x < S; x += 5) rect(c, x, 50, 2, 2, '#4ade80');
    slime(c, 16, 54, 11, 18, '#3b82f6'); slime(c, 44, 54, 13, 22, '#22c55e'); slime(c, 30, 56, 7, 10, '#f472b6');
    pixHeart(c, 27, 30, 1);
    return c;
  }),
  still('treasure-map', 'Treasure Map', ['rpg', 'map', 'treasure', 'adventure', 'pirate'], () => {
    const c = canvas('#78350f'); for (let y = 0; y < S; y += 6) rect(c, 0, y, S, 1, '#6b2f0d');
    inked(c, (l) => { rect(l, 6, 8, 52, 48, '#fde68a'); }, '#451a03');
    for (let y = 8; y < 56; y++) for (let x = 6; x < 58; x++) if ((x * 7 + y * 13) % 23 === 0) set(c, x, y, '#fcd34d');
    ellipse(c, 24, 30, 12, 9, '#86efac'); ellipse(c, 40, 38, 10, 7, '#86efac'); ellipse(c, 24, 30, 9, 6, '#4ade80');
    for (const [x, y] of [[10, 14], [14, 18], [50, 14], [52, 48], [12, 50]]) rect(c, x, y, 3, 1, '#60a5fa');
    let px = 14, py = 46; for (const [nx, ny] of [[22, 38], [26, 30], [34, 34], [42, 38]]) { for (let k = 0; k < 6; k += 2) set(c, px + ((nx - px) * k) / 6, py + ((ny - py) * k) / 6, '#b91c1c'); px = nx; py = ny; }
    line(c, 39, 35, 45, 41, '#dc2626', 2); line(c, 45, 35, 39, 41, '#dc2626', 2);
    disc(c, 50, 22, 4, '#fef3c7'); line(c, 50, 17, 50, 27, '#451a03'); line(c, 45, 22, 55, 22, '#451a03'); set(c, 50, 17, '#dc2626');
    return c;
  }),
  still('d20-dice', 'D20 Dice', ['dice', 'tabletop', 'rpg', 'd20', 'board-games'], () => {
    const c = canvas('#3b0764'); for (let i = 0; i < 16; i++) set(c, (i * 37) % 64, (i * 19) % 64, '#6b21a8');
    const P = (a, r) => [32 + Math.cos(a) * r, 32 + Math.sin(a) * r];
    const hexPts = Array.from({ length: 6 }, (_, k) => P(-Math.PI / 2 + (k * TAU) / 6, 26));
    const l = layer(); poly(l, hexPts, '#ff5fa8'); outline(l, '#4a044e'); compose(c, l);
    const tri0 = [P(-Math.PI / 2, 14), P(Math.PI / 6, 14), P((5 * Math.PI) / 6, 14)];
    poly(c, tri0, '#f472b6');
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) line(c, tri0[a][0], tri0[a][1], tri0[b][0], tri0[b][1], '#9d174d');
    tri0.forEach(([x, y], i) => { line(c, x, y, hexPts[[0, 2, 4][i]][0], hexPts[[0, 2, 4][i]][1], '#9d174d'); line(c, x, y, hexPts[[1, 3, 5][i]][0], hexPts[[1, 3, 5][i]][1], '#9d174d'); line(c, x, y, hexPts[[5, 1, 3][i]][0], hexPts[[5, 1, 3][i]][1], '#9d174d'); });
    text(c, '20', 'center', 30, '#ffffff', 1);
    return c;
  }),
  still('red-dragon', 'Red Dragon', ['dragon', 'monster', 'rpg', 'fantasy'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#fb923c', '#fde68a'], 6)); disc(c, 50, 14, 7, '#fef9c3');
    poly(c, [[0, 64], [0, 50], [14, 40], [28, 52], [44, 38], [64, 50], [64, 64]], '#78350f');
    inked(c, (l) => { poly(l, [[2, 30], [10, 4], [20, 26]], '#b91c1c'); poly(l, [[2, 30], [0, 10], [12, 22]], '#991b1b'); }, '#450a0a');
    dragon(c, 10, 18, 2);
    return c;
  }),
  still('health-potions', 'Health & Mana Potions', ['potion', 'rpg', 'health', 'mana', 'magic'], () => {
    const c = canvas(); stoneBg(c, '#1c1917', '#292524'); rect(c, 0, 50, S, 14, '#78350f'); rect(c, 0, 50, S, 2, '#a16207');
    potion(c, 14, 50, '#ef4444', 0, 0.9); potion(c, 32, 50, '#3b82f6', 2, 1.1); potion(c, 50, 50, '#22c55e', 4, 0.9);
    return c;
  }),
  still('dungeon-door', 'Dungeon Door', ['dungeon', 'door', 'rpg', 'castle'], () => {
    const c = canvas(); stoneBg(c, '#44403c', '#57534e');
    inked(c, (l) => { rect(l, 14, 20, 36, 44, '#78350f'); disc(l, 32, 20, 18, '#78350f'); });
    for (let x = 18; x < 48; x += 6) rect(c, x, 6, 1, 58, '#5c2a0d');
    rect(c, 14, 26, 36, 3, '#3f3f46'); rect(c, 14, 48, 36, 3, '#3f3f46'); disc(c, 42, 38, 2.5, '#a1a1aa');
    rect(c, 28, 34, 8, 8, '#a16207'); rect(c, 31, 36, 2, 3, K);
    text(c, 'B3', 'center', 12, '#facc15');
    torch(c, 6, 24, 0); torch(c, 58, 24, 2);
    return c;
  }),
  still('mana-crystal', 'Mana Crystal', ['crystal', 'gem', 'magic', 'rpg'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#1e1b4b'], 6));
    terrain(c, (x) => 54 + Math.sin(x * 0.3) * 2, '#292524');
    for (const [x, w, h, col] of [[18, 6, 12, '#6366f1'], [46, 6, 10, '#8b5cf6'], [32, 11, 22, '#22d3ee']]) { const l = layer(); gem(l, x, 54 - h, w, h, col); outline(l, '#020617'); compose(c, l); }
    for (const [x, y] of [[32, 6], [12, 24], [54, 28]]) sparkle(c, x, y, 2, '#a5f3fc');
    return c;
  }),
  still('pixel-crown', 'Pixel Crown', ['crown', 'king', 'winner', 'gold', 'rpg'], () => {
    const c = canvas('#7f1d1d'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#991b1b');
    inked(c, (l) => { poly(l, [[8, 46], [8, 18], [20, 32], [32, 12], [44, 32], [56, 18], [56, 46]], '#facc15'); rect(l, 8, 44, 48, 8, '#eab308'); }, '#451a03');
    for (const [x, col] of [[18, '#ef4444'], [32, '#22d3ee'], [46, '#22c55e']]) { const l = layer(); gem(l, x, 48, 3, 3, col); compose(c, l); }
    for (const [x, y] of [[8, 18], [32, 12], [56, 18]]) disc(c, x, y - 1, 2.5, '#fef9c3');
    rect(c, 12, 26, 2, 14, '#fde68a');
    return c;
  }),
  still('platformer-level', 'Platformer Level', ['platformer', 'level', '8-bit', 'knight'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#60a5fa', '#bfdbfe'], 6));
    rect(c, 8, 8, 14, 4, '#ffffff'); rect(c, 11, 5, 8, 3, '#ffffff');
    poly(c, [[0, 54], [14, 40], [28, 54]], '#4ade80');
    for (let x = 0; x < S; x += 8) { if (x === 32) continue; rect(c, x, 54, 8, 10, '#b45309'); rect(c, x, 54, 8, 3, '#22c55e'); rect(c, x, 54, 1, 10, '#92400e'); }
    for (const [x, y] of [[34, 34], [42, 34], [50, 34]]) { rect(c, x, y, 8, 6, '#ea580c'); rect(c, x, y, 8, 1, '#fdba74'); rect(c, x, y + 5, 8, 1, '#9a3412'); rect(c, x + 7, y, 1, 6, '#9a3412'); }
    rect(c, 42, 34, 8, 6, '#facc15'); text(c, '?', 44, 34, '#92400e');
    for (let k = 0; k < 3; k++) coin(c, 38 + k * 8, 26, 2.5, 0.3);
    rect(c, 32, 58, 8, 6, '#1e3a8a');
    knight(c, 10, 54 - 14 * 2, 2, 0, 1);
    slime(c, 56, 54, 5, 7, '#a855f7');
    return c;
  }),
  still('player-hud', 'Player HUD', ['hud', 'hearts', 'health', 'ui', 'rpg'], () => {
    const c = canvas('#111827');
    rect(c, 2, 2, 60, 60, '#1f2937'); rect(c, 3, 3, 58, 58, '#111827');
    text(c, 'P1', 6, 6, '#ff5fa8');
    for (let i = 0; i < 5; i++) pixHeart(c, 6 + i * 11, 14, 1.5, i < 3 ? 1 : i === 3 ? 0.5 : 0);
    text(c, 'MP', 6, 28, '#60a5fa'); rect(c, 18, 28, 40, 5, '#1e3a8a'); rect(c, 18, 28, 26, 5, '#3b82f6'); rect(c, 18, 28, 26, 1, '#93c5fd');
    text(c, 'XP', 6, 38, '#a3e635'); rect(c, 18, 38, 40, 5, '#365314'); rect(c, 18, 38, 34, 5, '#84cc16');
    coin(c, 10, 52, 3, 0); text(c, 'X 042', 16, 50, '#facc15');
    return c;
  }),
];
