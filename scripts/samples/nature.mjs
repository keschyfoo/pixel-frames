// Plants, landscapes, animated nature scenes, buildings.
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, fill, hash, layer, line, outline, palette, poly, rect, rng, set, shade, terrain, twinkle, vgrad } from './lib.mjs';
import { cloud, pine, roundTree, sun } from './shapes.mjs';

const INK = '#2b1d14';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags, frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags, draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const sky = (c, stops, y1 = 64, bands = 7) => rect(c, 0, 0, S, y1, vgrad(0, y1, stops, bands));
const pot = (l, col = '#c2410c') => { poly(l, [[20, 46], [44, 46], [41, 60], [23, 60]], col); rect(l, 18, 43, 28, 5, shade(col, 0.15)); };
const ridge = (seed, base, amp, freq = 0.12) => (x) => base + amp * Math.sin(x * freq + seed) + amp * 0.5 * Math.sin(x * freq * 2.7 + seed * 2);
const peaks = (c, list, col, snow) => {
  for (const [px, py, w] of list) {
    poly(c, [[px - w, S], [px, py], [px + w, S]], col);
    if (snow) poly(c, [[px - w * 0.28, py + w * 0.32], [px, py], [px + w * 0.28, py + w * 0.32], [px + w * 0.1, py + w * 0.24], [px - w * 0.05, py + w * 0.34]], snow);
  }
};

// ---------- plants ----------
const plants = [
  still('tulip', 'Tulip', ['nature', 'flower', 'spring', 'plants', 'red'], () => {
    const c = canvas('#fef3c7'); inked(c, (l) => {
      rect(l, 31, 30, 3, 26, '#2d6a4f'); ellipse(l, 24, 46, 9, 3.5, '#40916c'); ellipse(l, 41, 42, 9, 3.5, '#40916c');
      ellipse(l, 32, 22, 11, 12, '#e63946'); poly(l, [[21, 20], [24, 6], [29, 16]], '#e63946'); poly(l, [[43, 20], [40, 6], [35, 16]], '#e63946'); poly(l, [[28, 14], [32, 4], [36, 14]], '#ff6b6b');
      pot(l);
    }); rect(c, 26, 14, 1, 14, '#ff8fa3'); return c;
  }),
  still('sunflower', 'Sunflower', ['nature', 'flower', 'summer', 'plants', 'yellow'], () => {
    const c = canvas(); sky(c, ['#7dd3fc', '#e0f2fe'], 64, 5); rect(c, 0, 54, S, 10, '#65a30d');
    inked(c, (l) => {
      rect(l, 31, 34, 3, 26, '#3f7d20'); ellipse(l, 23, 48, 8, 3.5, '#4d7c0f'); ellipse(l, 41, 44, 8, 3.5, '#4d7c0f');
      for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14; ellipse(l, 32 + Math.cos(a) * 13, 22 + Math.sin(a) * 13, 5, 5, '#facc15'); }
      disc(l, 32, 22, 10, '#78350f');
    });
    for (let i = 0; i < 20; i++) set(c, 26 + ((i * 7) % 13), 17 + ((i * 5) % 11), '#a16207');
    return c;
  }),
  still('red-rose', 'Red Rose', ['nature', 'flower', 'love', 'romantic', 'red', 'plants'], () => {
    const c = canvas('#fce7f3'); inked(c, (l) => {
      line(l, 32, 30, 32, 58, '#2d6a4f', 3); ellipse(l, 24, 44, 8, 4, '#40916c'); ellipse(l, 40, 50, 8, 4, '#40916c');
      disc(l, 32, 20, 13, '#c1121f'); ellipse(l, 32, 28, 13, 7, '#9d0208');
    });
    for (const [r0, r1, a0, a1] of [[2, 3.5, 0, 4.5], [5, 6.3, 1.5, 6], [8.5, 9.7, 3, 7.5]]) arc(c, 32, 19, r0, r1, '#7a0010', a0 % TAU, a1 % TAU);
    disc(c, 27, 14, 1.5, '#ff6b6b'); return c;
  }),
  still('daisy', 'Daisies', ['nature', 'flower', 'spring', 'plants', 'white'], () => {
    const c = canvas(); sky(c, ['#93c5fd', '#e0f2fe'], 64, 5); terrain(c, (x) => 48 + Math.sin(x * 0.2) * 2, '#4ade80');
    const daisy = (x, y, r, stem) => inked(c, (l) => {
      rect(l, x, y, 2, stem, '#15803d'); ellipse(l, x - 4, y + stem * 0.6, 4, 2, '#16a34a');
      for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; ellipse(l, x + 1 + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, r * 0.42, r * 0.42, '#ffffff'); }
      disc(l, x + 1, y, r * 0.42, '#facc15');
    }, '#4b5563');
    daisy(20, 22, 14, 40); daisy(46, 34, 10, 30); daisy(8, 44, 6, 20);
    return c;
  }),
  still('potted-cactus', 'Potted Cactus', ['nature', 'cactus', 'plants', 'desert', 'cute'], () => {
    const c = canvas('#fde68a'); inked(c, (l) => {
      ellipse(l, 32, 28, 9, 18, '#4caf50'); ellipse(l, 20, 28, 4, 7, '#4caf50'); rect(l, 20, 32, 6, 4, '#4caf50'); ellipse(l, 44, 24, 4, 7, '#4caf50'); rect(l, 38, 28, 6, 4, '#4caf50');
      disc(l, 32, 10, 3.5, '#ff5fa8'); pot(l, '#e76f51');
    });
    for (const [x, y] of [[28, 20], [35, 26], [30, 34], [36, 38], [19, 26], [45, 22]]) set(c, x, y, '#e8f5e9');
    rect(c, 26, 32, 1, 10, '#66bb6a'); return c;
  }),
  still('palm-tree', 'Palm Tree', ['nature', 'tree', 'beach', 'summer', 'tropical', 'plants'], () => {
    const c = canvas(); sky(c, ['#38bdf8', '#e0f2fe'], 64, 6); ellipse(c, 32, 66, 40, 12, '#fde68a');
    inked(c, (l) => {
      for (let k = 0; k < 34; k++) disc(l, 30 + Math.sin(k * 0.09) * 6, 58 - k, 2.6, k % 4 < 2 ? '#a16207' : '#854d0e');
      for (const a of [-2.9, -2.3, -1.6, -0.9, -0.25]) for (let k = 0; k < 18; k++) disc(l, 36 + Math.cos(a) * k, 24 + Math.sin(a) * k + (k * k) / 28, 2.5 - k * 0.08, '#16a34a');
      disc(l, 34, 27, 2.6, '#78350f'); disc(l, 38, 28, 2.6, '#78350f');
    });
    return c;
  }),
  still('oak-tree', 'Oak Tree', ['nature', 'tree', 'summer', 'plants', 'green'], () => {
    const c = canvas(); sky(c, ['#93c5fd', '#e0f2fe'], 64, 5); rect(c, 0, 52, S, 12, '#65a30d'); rect(c, 0, 52, S, 1, '#4d7c0f');
    inked(c, (l) => {
      rect(l, 28, 32, 8, 22, '#7c4a1f'); line(l, 32, 38, 22, 30, '#7c4a1f', 3); line(l, 32, 36, 42, 28, '#7c4a1f', 3);
      for (const [x, y, r] of [[20, 24, 11], [44, 24, 11], [32, 16, 13], [26, 30, 9], [38, 30, 9]]) disc(l, x, y, r, '#2d6a4f');
    });
    for (const [x, y, r] of [[18, 20, 4], [30, 11, 5], [42, 19, 4]]) disc(c, x, y, r, '#52b788');
    for (const [x, y] of [[22, 28], [40, 26], [33, 22]]) disc(c, x, y, 1.6, '#e63946');
    return c;
  }),
  still('red-mushroom', 'Red Mushroom', ['nature', 'mushroom', 'forest', 'autumn', 'cute'], () => {
    const c = canvas('#d9f99d'); rect(c, 0, 50, S, 14, '#65a30d');
    inked(c, (l) => {
      ellipse(l, 32, 44, 9, 13, '#fff7ed');
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (((x + 0.5 - 32) / 24) ** 2 + ((y + 0.5 - 32) / 20) ** 2 <= 1 && y < 34) set(l, x, y, '#dc2626');
    });
    for (const [x, y, r] of [[22, 24, 3.5], [36, 18, 4], [44, 28, 3], [28, 30, 2.5], [14, 30, 2]]) disc(c, x, y, r, '#ffffff');
    rect(c, 26, 45, 2, 3, INK); rect(c, 36, 45, 2, 3, INK); return c;
  }),
];

// ---------- landscapes ----------
const landscapes = [
  still('alpine-lake', 'Alpine Lake', ['nature', 'landscape', 'mountains', 'lake', 'summer'], () => {
    const c = canvas(); sky(c, ['#60a5fa', '#dbeafe'], 40, 6); cloud(c, 14, 10, 6); cloud(c, 50, 14, 5);
    peaks(c, [[18, 12, 22], [42, 8, 26], [60, 18, 16]], '#64748b', '#f8fafc');
    terrain(c, ridge(1, 36, 2), '#3f6212');
    for (let i = 0; i < 12; i++) pine(c, 2 + i * 5.5, 40 + (i % 2), 10 + (i % 3) * 2, '#14532d');
    rect(c, 0, 44, S, 20, vgrad(44, 64, ['#38bdf8', '#0369a1'], 5));
    for (let i = 0; i < 10; i++) rect(c, (i * 23) % 60, 47 + ((i * 7) % 15), 5, 1, '#bae6fd');
    return c;
  }),
  still('starry-mountains', 'Starry Mountains', ['nature', 'landscape', 'mountains', 'night', 'stars'], () => {
    const c = canvas(); sky(c, ['#020617', '#1e1b4b', '#4c1d95'], 64, 7);
    twinkle(c, 60, 8, 0, 2, 44);
    for (let i = 0; i < 70; i++) { const x = hash(i, 7) * 64, y = 6 + x * 0.35 + (hash(i, 8) - 0.5) * 10; blend(c, x, y, '#c4b5fd', 0.25 + hash(i, 9) * 0.5); }
    peaks(c, [[14, 30, 22], [40, 24, 28], [62, 32, 18]], '#1e1b4b', '#a5b4fc');
    terrain(c, ridge(2, 50, 3), '#0f0a2a'); return c;
  }),
  still('autumn-hills', 'Autumn Hills', ['nature', 'landscape', 'autumn', 'fall', 'hills'], () => {
    const c = canvas(); sky(c, ['#fdba74', '#fef3c7'], 64, 6); disc(c, 46, 16, 7, '#fff7ed');
    terrain(c, ridge(3, 34, 4, 0.09), '#c2410c'); terrain(c, ridge(5, 44, 4, 0.11), '#ea580c'); terrain(c, ridge(1, 54, 3, 0.13), '#9a3412');
    for (const [x, b, r, col] of [[10, 46, 6, '#facc15'], [24, 42, 5, '#dc2626'], [50, 48, 7, '#f59e0b'], [36, 52, 5, '#b91c1c']]) roundTree(c, x, b, r, col, '#5c3a21');
    return c;
  }),
  still('tropical-beach', 'Tropical Beach', ['nature', 'landscape', 'beach', 'summer', 'ocean', 'tropical'], () => {
    const c = canvas(); sky(c, ['#0ea5e9', '#bae6fd'], 30, 5); sun(c, 50, 10, 5, { n: 8, len: 3, gap: 2 });
    rect(c, 0, 30, S, 14, vgrad(30, 44, ['#06b6d4', '#22d3ee'], 3));
    for (let x = 0; x < S; x += 9) rect(c, x + ((x / 9) % 2) * 4, 34 + ((x / 9) % 3) * 3, 4, 1, '#a5f3fc');
    terrain(c, (x) => 44 + Math.sin(x * 0.1) * 1.5, '#fde68a'); for (let x = 0; x < S; x++) set(c, x, 44 + Math.sin(x * 0.1) * 1.5, '#ffffff');
    inked(c, (l) => {
      for (let k = 0; k < 30; k++) disc(l, 14 + Math.sin(k * 0.08) * 7, 60 - k, 1.8, '#92400e');
      for (const a of [-2.8, -2.1, -1.4, -0.7, -0.1]) for (let k = 0; k < 13; k++) disc(l, 21 + Math.cos(a) * k, 30 + Math.sin(a) * k + (k * k) / 22, 1.8, '#15803d');
    });
    disc(c, 46, 56, 5, '#ef4444'); arc(c, 46, 56, 0, 5, '#ffffff', Math.PI, 1.3 * Math.PI); return c;
  }),
  still('sunset-lake', 'Sunset Lake', ['nature', 'landscape', 'sunset', 'lake', 'calm'], () => {
    const g = vgrad(0, 36, ['#4c1d95', '#db2777', '#fb923c', '#fde68a'], 8);
    const c = canvas(); rect(c, 0, 0, S, 36, g); disc(c, 32, 34, 10, '#fff7ae');
    terrain(c, (x) => 32 + Math.max(0, 8 - Math.abs(x - 10) * 0.6) + Math.max(0, 6 - Math.abs(x - 54) * 0.5) * -1 + 3 - (x > 44 ? 6 - Math.abs(x - 54) * 0.5 : 0), '#3b0764');
    for (let y = 36; y < S; y++) for (let x = 0; x < S; x++) { const src = 72 - y; const col = (x - 32) ** 2 + (src - 34) ** 2 <= 100 ? '#fff7ae' : g(x, src); set(c, x + (hash(y, 0, 3) < 0.5 ? 1 : 0), y, shade(col, -0.25)); }
    rect(c, 0, 36, S, 1, '#fde68a'); for (let y = 40; y < S; y += 4) rect(c, 26 + (y % 8), y, 12 - (y - 40) / 3, 1, '#fffbeb'); return c;
  }),
  still('volcano', 'Volcano', ['nature', 'landscape', 'volcano', 'lava'], () => {
    const c = canvas(); sky(c, ['#1c1917', '#7c2d12', '#ea580c'], 64, 7);
    for (const [x, y, r] of [[30, 10, 7], [38, 6, 6], [24, 4, 5], [44, 12, 5]]) disc(c, x, y, r, '#44403c');
    poly(c, [[2, S], [24, 22], [40, 22], [62, S]], '#292524');
    poly(c, [[24, 22], [40, 22], [37, 26], [27, 26]], '#f97316');
    for (const [pts, col] of [[[[30, 24], [33, 24], [26, 50], [22, 50]], '#ef4444'], [[[34, 24], [37, 24], [46, 56], [42, 56]], '#f97316']]) poly(c, pts, col);
    for (const [x, y] of [[28, 16], [36, 14], [32, 12]]) disc(c, x, y, 1.5, '#fde047'); return c;
  }),
  still('snowy-peaks', 'Snowy Peaks', ['nature', 'landscape', 'mountains', 'winter', 'snow'], () => {
    const c = canvas(); sky(c, ['#1e3a8a', '#93c5fd'], 64, 7);
    peaks(c, [[12, 22, 20], [34, 10, 28], [56, 20, 20]], '#cbd5e1', '#ffffff');
    peaks(c, [[22, 34, 18], [48, 32, 20]], '#94a3b8', '#f1f5f9');
    rect(c, 0, 52, S, 12, '#f8fafc'); for (let i = 0; i < 9; i++) pine(c, 3 + i * 7.5, 56, 12 + (i % 3) * 3, '#14532d', '#ffffff'); return c;
  }),
  still('island-sunset', 'Island Sunset', ['nature', 'landscape', 'sunset', 'tropical', 'ocean'], () => {
    const c = canvas(); sky(c, ['#7c3aed', '#f472b6', '#fdba74'], 40, 8);
    disc(c, 32, 36, 13, '#fde047');
    rect(c, 0, 40, S, 24, vgrad(40, 64, ['#9d174d', '#3b0764'], 5));
    for (let y = 42; y < S; y += 3) rect(c, 32 - (64 - y) / 3, y, ((64 - y) / 3) * 2, 1, '#fcd34d');
    ellipse(c, 16, 44, 14, 4, '#1e1033');
    for (let k = 0; k < 18; k++) set(c, 14 + Math.sin(k * 0.1) * 3, 42 - k, '#1e1033');
    for (const a of [-2.7, -2, -1.2, -0.5]) for (let k = 0; k < 9; k++) disc(c, 17 + Math.cos(a) * k, 24 + Math.sin(a) * k + (k * k) / 16, 1.2, '#1e1033');
    return c;
  }),
];

// ---------- animated nature ----------
const natureAnim = [
  anim('waterfall', 'Waterfall', ['nature', 'landscape', 'water', 'waterfall', 'calm'], 8, 6, (t) => {
    const c = canvas(); sky(c, ['#7dd3fc', '#e0f2fe'], 30, 4);
    rect(c, 0, 8, 22, 56, '#57534e'); rect(c, 42, 8, 22, 56, '#57534e');
    for (const [x, y, r] of [[6, 12, 6], [16, 20, 5], [50, 16, 6], [58, 26, 5], [10, 34, 5], [54, 40, 6]]) disc(c, x, y, r, '#78716c');
    terrain(c, (x) => 6 + Math.sin(x * 0.3) * 1.5, (x, y) => (x < 22 || x > 41 ? (y < 10 ? '#4ade80' : null) : null));
    rect(c, 0, 6, 22, 3, '#22c55e'); rect(c, 42, 6, 22, 3, '#22c55e');
    for (let y = 8; y < 52; y++) for (let x = 22; x < 42; x++) set(c, x, y, (y * 2 - t * 4 + x * 7 + (x % 3) * 9) % 16 < 3 ? '#e0f2fe' : x % 5 === 0 ? '#38bdf8' : '#0ea5e9');
    rect(c, 0, 52, S, 12, vgrad(52, 64, ['#0284c7', '#075985'], 3));
    for (let i = 0; i < 14; i++) { const x = 18 + ((i * 11 + t * 3) % 28), y = 50 + ((i * 5 + t) % 5); disc(c, x, y, 1.5 + (i % 2), '#f0f9ff'); }
    return c;
  }),
  anim('campfire', 'Campfire', ['nature', 'camping', 'fire', 'night', 'cozy'], 12, 6, (t) => {
    const c = canvas(); sky(c, ['#0b1026', '#1e1b4b'], 64, 6); twinkle(c, 25, 4, t, 6, 36);
    rect(c, 0, 50, S, 14, '#14281d');
    for (let i = 0; i < 8; i++) pine(c, 2 + i * 9, 50, 14 + (i % 3) * 5, '#0b1a12');
    ellipse(c, 32, 54, 18, 4, '#3a2a1a');
    line(c, 20, 56, 44, 49, '#7c4a1f', 4); line(c, 20, 49, 44, 56, '#5c3a21', 4);
    const r = rng(t + 1);
    for (let y = 22; y < 52; y++) {
      const h = (52 - y) / 30, w = (1 - h) * 10 * (0.85 + 0.3 * Math.sin(y * 0.7 + t * 1.7));
      const sx = Math.sin(y * 0.35 + t) * h * 3;
      for (let x = -w; x <= w; x++) { const k = Math.abs(x) / (w + 0.01) + h * 0.8 + r() * 0.15; set(c, 32 + sx + x, y, k < 0.45 ? '#fff3b0' : k < 0.75 ? '#ffb703' : k < 1.05 ? '#fb5607' : null); }
    }
    for (let i = 0; i < 4; i++) set(c, 26 + ((i * 7 + t * 2) % 14), 20 - ((i * 5 + t * 2) % 14), '#ffb703');
    return c;
  }),
  anim('candle', 'Candle Light', ['cozy', 'candle', 'fire', 'night', 'calm'], 8, 9, (t) => {
    const c = canvas('#1a1020');
    for (let r = 26; r > 6; r -= 5) disc(c, 32, 20, r + (t % 2), lerpGlow(r));
    rect(c, 24, 30, 16, 26, '#fef3c7'); rect(c, 24, 30, 3, 26, '#fffbeb'); rect(c, 37, 30, 3, 26, '#fde68a');
    ellipse(c, 32, 30, 8, 2, '#fffbeb'); ellipse(c, 34, 36, 1.5, 4, '#fffbeb');
    ellipse(c, 32, 58, 18, 4, '#78716c'); ellipse(c, 32, 57, 16, 3, '#a8a29e');
    rect(c, 32, 26, 1, 4, '#1f2937');
    const sway = [0, 1, 1, 0, -1, -1, 0, 0][t], h = 9 + (t % 3);
    for (let y = 0; y < h; y++) { const w = Math.sin(((y + 1) / (h + 1)) * Math.PI) * 3.2; for (let x = -w; x <= w; x++) set(c, 32 + x + (sway * (h - y)) / h, 26 - y, Math.abs(x) < w * 0.45 && y < h * 0.7 ? '#fff7ae' : '#fb923c'); }
    return c;
  }),
  anim('cherry-blossom', 'Cherry Blossom', ['nature', 'spring', 'flower', 'japan', 'tree', 'pink'], 24, 8, (t) => {
    const c = canvas(); sky(c, ['#bfdbfe', '#fdf2f8'], 64, 6); rect(c, 0, 54, S, 10, '#86efac');
    inked(c, (l) => {
      line(l, 26, 56, 28, 30, '#5b3a29', 5); line(l, 28, 36, 14, 24, '#5b3a29', 3); line(l, 28, 32, 44, 20, '#5b3a29', 3);
      for (const [x, y, r] of [[14, 20, 10], [28, 14, 12], [44, 17, 11], [22, 26, 8], [38, 26, 8]]) disc(l, x, y, r, '#f9a8d4');
    }, '#9d4b73');
    for (let i = 0; i < 26; i++) set(c, 6 + hash(i, 1) * 50, 6 + hash(i, 2) * 26, '#fdf2f8');
    const r = rng(77);
    for (let i = 0; i < 12; i++) { const x0 = r() * 64, off = r() * 48, ph = r() * TAU; const y = 18 + ((off + t * 2) % 48); const x = (x0 + t * 1.5 + Math.sin(ph + (t / 24) * TAU) * 3) % 64; set(c, x, y, '#f472b6'); set(c, x + 1, y, '#fbcfe8'); }
    return c;
  }),
  anim('falling-leaves', 'Falling Leaves', ['nature', 'autumn', 'fall', 'leaves', 'tree'], 24, 8, (t) => {
    const c = canvas(); sky(c, ['#fed7aa', '#fffbeb'], 64, 6); rect(c, 0, 54, S, 10, '#c2410c');
    for (let x = 0; x < S; x += 3) set(c, x, 54, (x / 3) % 2 ? '#f97316' : '#facc15');
    inked(c, (l) => {
      rect(l, 28, 28, 7, 28, '#5c3a21'); line(l, 31, 34, 18, 22, '#5c3a21', 3);
      for (const [x, y, r, col] of [[18, 18, 10, '#ea580c'], [32, 12, 12, '#f97316'], [46, 18, 10, '#dc2626'], [26, 24, 8, '#facc15'], [40, 26, 8, '#f59e0b']]) disc(l, x, y, r, col);
    }, '#5c2a0a');
    const r = rng(31), cols = ['#ea580c', '#facc15', '#dc2626', '#f59e0b'];
    for (let i = 0; i < 9; i++) { const x0 = r() * 64, off = r() * 40, ph = r() * TAU; const y = 22 + ((off + t * (40 / 24)) % 40); const x = x0 + Math.sin(ph + (t / 24) * TAU * 2) * 4; const col = cols[i % 4]; rect(c, x, y, 2, 2, col); set(c, x + 2, y + (t % 2), shade(col, -0.3)); }
    return c;
  }),
  anim('fireflies', 'Fireflies', ['nature', 'night', 'summer', 'forest', 'glow', 'magic'], 24, 8, (t) => {
    const c = canvas(); sky(c, ['#0b1a3a', '#1c4a45'], 64, 6); disc(c, 50, 12, 5, '#e2e8f0');
    for (let i = 0; i < 8; i++) pine(c, 2 + i * 8.5, 64, 26 + (i % 3) * 8, '#0a2a1f');
    rect(c, 0, 58, S, 6, '#0a2a1f');
    const r = rng(55);
    for (let i = 0; i < 16; i++) {
      const cx = r() * 64, cy = 14 + r() * 40, ax = 4 + r() * 6, ay = 3 + r() * 4, ph = r() * TAU, f = 1 + Math.floor(r() * 2);
      const p = (t / 24) * TAU * f + ph, x = cx + Math.sin(p) * ax, y = cy + Math.cos(p * 0.5 * 2) * ay;
      const glow = (Math.sin(p * 2) + 1) / 2;
      if (glow > 0.15) { blend(c, x - 1, y, '#bef264', 0.5); blend(c, x + 1, y, '#bef264', 0.5); blend(c, x, y - 1, '#bef264', 0.5); blend(c, x, y + 1, '#bef264', 0.5); }
      set(c, x, y, glow > 0.15 ? '#f7fee7' : '#65a30d');
    }
    return c;
  }),
  anim('lighthouse', 'Lighthouse', ['buildings', 'lighthouse', 'ocean', 'night', 'coast'], 16, 7, (t) => {
    const c = canvas(); sky(c, ['#0b1026', '#1e3a8a'], 46, 6); twinkle(c, 20, 21, t, 8, 30);
    const a = (t / 16) * TAU, lx = 40, ly = 16;
    for (let y = 0; y < 46; y++) for (let x = 0; x < S; x++) {
      const ang = Math.atan2(y - ly, x - lx), d = Math.hypot(x - lx, y - ly);
      let diff = Math.abs(((ang - a + Math.PI * 3) % TAU) - Math.PI);
      if (d > 3 && diff < 0.22) blend(c, x, y, '#fef9c3', Math.max(0.25, 0.75 - d / 70));
    }
    rect(c, 0, 46, S, 18, vgrad(46, 64, ['#1e40af', '#0b1026'], 4));
    for (let i = 0; i < 8; i++) rect(c, (i * 17 + t * 2) % 64, 50 + (i % 4) * 3, 4, 1, '#3b82f6');
    poly(c, [[24, 64], [30, 44], [56, 44], [62, 64]], '#3f3f46');
    poly(c, [[35, 44], [37, 20], [43, 20], [45, 44]], '#f8fafc');
    for (const y of [26, 36]) poly(c, [[36.4, y], [43.6, y], [44.1, y + 4], [35.9, y + 4]], '#dc2626');
    rect(c, 36, 14, 8, 6, '#fde047'); rect(c, 35, 12, 10, 2, '#1f2937'); poly(c, [[35, 12], [40, 7], [45, 12]], '#dc2626'); rect(c, 34, 20, 12, 2, '#1f2937');
    return c;
  }),
];
function lerpGlow(r) { return ['#1a1020', '#2a1a22', '#3d2424', '#553020', '#6e3c1e'][Math.max(0, Math.min(4, Math.floor((26 - r) / 5)))]; }

// ---------- buildings ----------
const house = (c, lit = false) => inked(c, (l) => {
  rect(l, 14, 32, 36, 24, '#fde68a'); poly(l, [[10, 34], [32, 14], [54, 34]], '#dc2626');
  rect(l, 40, 16, 6, 12, '#7c2d12');
  rect(l, 28, 42, 8, 14, '#7c4a1f'); rect(l, 17, 38, 8, 7, lit ? '#fde047' : '#93c5fd'); rect(l, 39, 38, 8, 7, lit ? '#fde047' : '#93c5fd');
});
const buildings = [
  still('cozy-house', 'Cozy House', ['buildings', 'house', 'home', 'cute'], () => {
    const c = canvas(); sky(c, ['#93c5fd', '#e0f2fe'], 64, 5); cloud(c, 12, 10, 5); rect(c, 0, 56, S, 8, '#65a30d');
    house(c); rect(c, 34, 48, 1, 2, '#fde047'); for (const x of [20, 42]) { rect(c, x + 0.5, 38, 1, 7, '#ffffff'); rect(c, x - 3, 41, 8, 1, '#ffffff'); }
    for (const x of [4, 8, 56, 60]) { disc(c, x, 54, 3, '#16a34a'); set(c, x, 52, '#f472b6'); }
    return c;
  }),
  still('castle', 'Castle', ['buildings', 'castle', 'fairy-tale', 'medieval'], () => {
    const c = canvas(); sky(c, ['#a78bfa', '#fce7f3'], 64, 6); cloud(c, 52, 10, 5); rect(c, 0, 56, S, 8, '#4d7c0f');
    inked(c, (l) => {
      rect(l, 14, 30, 36, 26, '#cbd5e1'); for (let x = 14; x < 50; x += 6) rect(l, x, 27, 4, 4, '#cbd5e1');
      for (const x of [6, 46]) { rect(l, x, 22, 12, 34, '#e2e8f0'); poly(l, [[x - 1, 22], [x + 6, 8], [x + 13, 22]], '#7c3aed'); }
      rect(l, 26, 16, 12, 40, '#e2e8f0'); poly(l, [[25, 16], [32, 2], [39, 16]], '#db2777');
      ellipse(l, 32, 48, 5, 8, '#78350f'); rect(l, 27, 48, 10, 8, '#78350f');
    });
    for (const [x, y] of [[11, 30], [51, 30], [31, 24]]) rect(c, x, y, 2, 4, '#1e293b');
    rect(c, 32, 0, 1, 4, '#475569'); poly(c, [[33, 0], [38, 1.5], [33, 3]], '#facc15'); return c;
  }),
  still('pyramids', 'Pyramids', ['buildings', 'pyramids', 'egypt', 'desert', 'landscape'], () => {
    const c = canvas(); sky(c, ['#f97316', '#fde68a'], 64, 7); disc(c, 50, 14, 6, '#fff7ed');
    rect(c, 0, 48, S, 16, '#e9c46a');
    for (const [x, y, w] of [[22, 18, 22], [46, 28, 16], [8, 34, 10]]) { poly(c, [[x - w, 50], [x, y], [x + w, 50]], '#d4a373'); poly(c, [[x, y], [x + w, 50], [x + w * 0.2, 50]], '#b07d48'); }
    for (let x = 0; x < S; x += 6) set(c, x, 54 + (x % 4), '#d4a373'); return c;
  }),
  anim('windmill', 'Windmill', ['buildings', 'windmill', 'farm', 'netherlands', 'spring'], 8, 8, (t) => {
    const c = canvas(); sky(c, ['#60a5fa', '#dbeafe'], 64, 6); cloud(c, ((t * 2) % 80) - 8, 10, 5);
    rect(c, 0, 52, S, 12, '#65a30d'); for (let x = 0; x < S; x += 4) { rect(c, x, 56 + (x % 8 ? 2 : 0), 2, 1, ['#f472b6', '#facc15', '#ef4444'][(x / 4) % 3]); }
    inked(c, (l) => { poly(l, [[22, 56], [26, 22], [38, 22], [42, 56]], '#e7e5e4'); poly(l, [[24, 22], [32, 12], [40, 22]], '#78350f'); rect(l, 29, 44, 6, 12, '#7c4a1f'); disc(l, 32, 32, 2.5, '#fde047'); });
    const a = (t / 8) * (TAU / 4);
    for (let k = 0; k < 4; k++) {
      const ang = a + (k * TAU) / 4, ex = 32 + Math.cos(ang) * 22, ey = 22 + Math.sin(ang) * 22;
      line(c, 32, 22, ex, ey, '#57534e', 2);
      const nx = -Math.sin(ang), ny = Math.cos(ang);
      poly(c, [[32 + Math.cos(ang) * 6, 22 + Math.sin(ang) * 6], [ex, ey], [ex + nx * 5, ey + ny * 5], [32 + Math.cos(ang) * 6 + nx * 4, 22 + Math.sin(ang) * 6 + ny * 4]], '#f5f5f4');
    }
    disc(c, 32, 22, 2, '#44403c'); return c;
  }),
  anim('city-traffic', 'City Traffic at Night', ['buildings', 'city', 'night', 'traffic', 'cars', 'skyline'], 16, 6, (t) => {
    const c = canvas(); sky(c, ['#0f0c29', '#302b63'], 64, 6); twinkle(c, 14, 9, t, 8, 20);
    const r = rng(3);
    for (let x = 0; x < S;) { const w = 6 + Math.floor(r() * 8), h = 18 + Math.floor(r() * 24), col = ['#1e1b3a', '#25204a', '#2d2756'][Math.floor(r() * 3)]; rect(c, x, 48 - h, w, h, col); for (let wy = 50 - h; wy < 46; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (hash(wx, wy, 1) < 0.35) set(c, wx, wy, hash(wx, wy + t, 2) < 0.05 ? '#fef3c7' : '#facc15'); x += w + 1; }
    rect(c, 0, 48, S, 16, '#1f2937'); rect(c, 0, 48, S, 1, '#4b5563');
    for (let x = 0; x < S; x += 8) rect(c, (x + t * 4) % 64, 55, 4, 1, '#e5e7eb');
    for (let i = 0; i < 3; i++) { const x = ((i * 22 + t * 4) % 80) - 10; rect(c, x, 58, 8, 3, '#ef4444'); rect(c, x + 7, 58, 2, 1, '#fef08a'); blend(c, x + 9, 58, '#fef08a', 0.5); blend(c, x + 10, 58, '#fef08a', 0.25); }
    for (let i = 0; i < 3; i++) { const x = 70 - ((i * 22 + 11 + t * 4) % 80); rect(c, x, 51, 8, 3, '#3b82f6'); set(c, x + 7, 51, '#ef4444'); set(c, x - 1, 51, '#fef08a'); blend(c, x - 2, 51, '#fef08a', 0.5); }
    return c;
  }),
  anim('chimney-smoke', 'Cozy Winter House', ['buildings', 'house', 'home', 'winter', 'snow', 'cozy'], 16, 9, (t) => {
    const c = canvas(); sky(c, ['#1e293b', '#475569'], 64, 6); twinkle(c, 16, 14, t, 8, 20);
    rect(c, 0, 56, S, 8, '#f1f5f9');
    house(c, true);
    poly(c, [[10, 34], [32, 14], [54, 34], [50, 34], [32, 18], [14, 34]], '#f8fafc'); rect(c, 40, 15, 6, 2, '#f8fafc');
    for (let i = 0; i < 4; i++) { const k = (t + i * 4) % 16; disc(c, 43 + Math.sin(k * 0.5) * 2 + k * 0.4, 12 - k * 0.8, 1.5 + k * 0.18, k < 10 ? '#cbd5e1' : '#94a3b8'); }
    return c;
  }),
];

export default [...plants, ...landscapes, ...natureAnim, ...buildings];
