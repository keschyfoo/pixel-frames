// Animals: cute head portraits, sea life, animated critters.
import { S, TAU, arc, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, rng, set, shade, terrain, twinkle, vgrad } from './lib.mjs';
import { bubble, cloud, fish } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['animals', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['animals', 'cute', ...tags], draw });
const INK = '#2b1d14';
const dots = (col) => { const c = canvas(col); for (let y = 2; y < S; y += 8) for (let x = (y % 16 === 2 ? 2 : 6); x < S; x += 8) set(c, x, y, shade(col, 0.25)); return c; };
const eyes = (c, cx, y, gap, blink = false, col = INK, big = false) => {
  for (const s of [-1, 1]) {
    const x = cx + s * gap;
    if (blink) rect(c, x - 2, y, 5, 1, col);
    else { ellipse(c, x, y, big ? 3 : 2.2, big ? 3.5 : 3, col); set(c, x - 1, y - 1, '#ffffff'); }
  }
};
const cheeks = (c, cx, y, gap) => { ellipse(c, cx - gap, y, 3, 1.8, '#ff9eb5'); ellipse(c, cx + gap, y, 3, 1.8, '#ff9eb5'); };
/** Draw shapes on a layer, outline it, then compose onto c. */
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };

// ---------- heads ----------
const H = {
  dog(c, o = {}) {
    inked(c, (l) => {
      ellipse(l, 13, 33, 6, 13, '#8a5a32'); ellipse(l, 51, 33, 6, 13, '#8a5a32');
      disc(l, 32, 34, 19, '#d9a066');
      ellipse(l, 24, 28, 6, 6, '#c48a50');
      ellipse(l, 32, 43, 11, 8, '#f3dcc0');
    });
    if (o.tongue) { ellipse(c, 32, 52 + o.tongue, 4, 4 + o.tongue, '#ff6b81'); rect(c, 32, 50, 1, 3 + o.tongue, '#d64560'); }
    ellipse(c, 32, 39, 4, 3, INK); set(c, 31, 38, '#6b6b6b');
    arc(c, 29, 44, 2, 3, INK, 0, Math.PI); arc(c, 35, 44, 2, 3, INK, 0, Math.PI);
    eyes(c, 32, 30, 8, o.blink);
  },
  fox(c) {
    inked(c, (l) => {
      poly(l, [[12, 26], [16, 6], [27, 20]], '#e8742c'); poly(l, [[52, 26], [48, 6], [37, 20]], '#e8742c');
      poly(l, [[15, 23], [17, 11], [24, 20]], '#5a2a12'); poly(l, [[49, 23], [47, 11], [40, 20]], '#5a2a12');
      ellipse(l, 32, 34, 21, 16, '#e8742c');
      poly(l, [[12, 36], [32, 56], [52, 36], [42, 40], [32, 46], [22, 40]], '#fff4e6');
      poly(l, [[22, 40], [32, 56], [42, 40], [32, 46]], '#fff4e6');
    });
    ellipse(c, 32, 51, 3, 2, INK);
    eyes(c, 32, 33, 9);
  },
  owl(c, o = {}) {
    inked(c, (l) => {
      poly(l, [[13, 20], [15, 6], [25, 16]], '#7a5230'); poly(l, [[51, 20], [49, 6], [39, 16]], '#7a5230');
      ellipse(l, 32, 35, 22, 22, '#9c6b3f');
      ellipse(l, 32, 48, 13, 10, '#d9b48a');
    });
    for (let y = 44; y < 56; y += 3) for (let x = 24 + (y % 2) * 2; x < 41; x += 4) arc(c, x, y, 1, 2, '#a97b4f', 0, Math.PI);
    for (const s of [-1, 1]) {
      disc(c, 32 + s * 10, 30, 9, '#f6d365'); disc(c, 32 + s * 10, 30, 7, '#ffffff');
      if (o.blink) rect(c, 32 + s * 10 - 6, 30, 13, 2, '#7a5230');
      else { disc(c, 32 + s * 10, 30, 4, INK); set(c, 32 + s * 10 - 2, 28, '#ffffff'); }
    }
    poly(c, [[29, 36], [35, 36], [32, 42]], '#f59e0b');
  },
  penguin(c) {
    inked(c, (l) => {
      disc(l, 32, 35, 21, '#1f2937');
      disc(l, 25, 37, 10, '#ffffff'); disc(l, 39, 37, 10, '#ffffff'); ellipse(l, 32, 45, 14, 9, '#ffffff');
    });
    poly(c, [[27, 41], [37, 41], [32, 47]], '#f59e0b');
    eyes(c, 32, 35, 7); cheeks(c, 32, 43, 12);
  },
  frog(c, o = {}) {
    inked(c, (l) => {
      disc(l, 20, 24, 9, '#58b368'); disc(l, 44, 24, 9, '#58b368');
      ellipse(l, 32, 40, 25, 17, '#58b368');
      ellipse(l, 32, 47, 18, 9, '#a3d977');
    });
    for (const s of [-1, 1]) { disc(c, 32 + s * 12, 24, 6, '#ffffff'); if (o.blink) rect(c, 32 + s * 12 - 5, 24, 11, 2, '#2f7a3d'); else { disc(c, 32 + s * 12, 25, 3, INK); set(c, 32 + s * 12 - 1, 23, '#ffffff'); } }
    arc(c, 32, 34, 11, 12.5, '#2f5e33', 0.2 * Math.PI, 0.8 * Math.PI);
    if (o.sac) ellipse(c, 32, 52, 7 + o.sac, 3 + o.sac, '#ffb3c7');
    cheeks(c, 32, 41, 16);
  },
  bunny(c) {
    inked(c, (l) => {
      ellipse(l, 23, 16, 5, 15, '#f4f4f5'); ellipse(l, 41, 16, 5, 15, '#f4f4f5');
      ellipse(l, 23, 17, 2.5, 11, '#ffb3c7'); ellipse(l, 41, 17, 2.5, 11, '#ffb3c7');
      disc(l, 32, 40, 18, '#f4f4f5');
    });
    ellipse(c, 32, 44, 2.5, 2, '#ff7a9c');
    arc(c, 30, 46, 2, 3, INK, 0, Math.PI); arc(c, 34, 46, 2, 3, INK, 0, Math.PI);
    eyes(c, 32, 38, 8); cheeks(c, 32, 45, 12);
  },
  bear(c) {
    inked(c, (l) => {
      disc(l, 15, 20, 8, '#8b5a2b'); disc(l, 49, 20, 8, '#8b5a2b');
      disc(l, 15, 20, 4, '#c08a5a'); disc(l, 49, 20, 4, '#c08a5a');
      disc(l, 32, 36, 20, '#8b5a2b');
      ellipse(l, 32, 44, 10, 8, '#d9b48a');
    });
    ellipse(c, 32, 41, 4, 3, INK); line(c, 32, 43, 32, 46, INK);
    arc(c, 29, 46, 2, 3, INK, 0, Math.PI); arc(c, 35, 46, 2, 3, INK, 0, Math.PI);
    eyes(c, 32, 32, 9);
  },
  pig(c) {
    inked(c, (l) => {
      poly(l, [[12, 26], [14, 10], [26, 18]], '#ffa3bd'); poly(l, [[52, 26], [50, 10], [38, 18]], '#ffa3bd');
      disc(l, 32, 36, 20, '#ffb8cb');
      ellipse(l, 32, 42, 9, 6.5, '#ff8fae');
    });
    ellipse(c, 29, 42, 1.5, 2.2, '#b3456a'); ellipse(c, 35, 42, 1.5, 2.2, '#b3456a');
    eyes(c, 32, 31, 9); cheeks(c, 32, 40, 15);
  },
  chick(c) {
    inked(c, (l) => {
      ellipse(l, 30, 12, 3, 5, '#ffd23f'); ellipse(l, 34, 11, 3, 6, '#ffd23f');
      disc(l, 32, 37, 21, '#ffd23f');
      ellipse(l, 12, 42, 5, 8, '#f5b800'); ellipse(l, 52, 42, 5, 8, '#f5b800');
    });
    poly(c, [[27, 39], [37, 39], [32, 45]], '#f97316'); poly(c, [[27, 39], [37, 39], [32, 35]], '#fb923c');
    eyes(c, 32, 32, 8); cheeks(c, 32, 42, 13);
  },
  panda(c) {
    inked(c, (l) => {
      disc(l, 15, 19, 8, '#1f2937'); disc(l, 49, 19, 8, '#1f2937');
      disc(l, 32, 36, 20, '#f8fafc');
    });
    for (const s of [-1, 1]) { ellipse(c, 32 + s * 9, 34, 5.5, 7, '#1f2937'); disc(c, 32 + s * 9, 33, 2, '#ffffff'); set(c, 32 + s * 9, 33, INK); }
    ellipse(c, 32, 42, 3.5, 2.5, INK);
    arc(c, 30, 45, 2, 3, INK, 0, Math.PI); arc(c, 34, 45, 2, 3, INK, 0, Math.PI);
    cheeks(c, 32, 44, 14);
  },
  mouse(c) {
    inked(c, (l) => {
      disc(l, 15, 19, 11, '#9ca3af'); disc(l, 49, 19, 11, '#9ca3af');
      disc(l, 15, 19, 7, '#ffb3c7'); disc(l, 49, 19, 7, '#ffb3c7');
      ellipse(l, 32, 39, 17, 16, '#b8bec8');
    });
    ellipse(c, 32, 45, 3, 2.5, '#ff7a9c');
    for (const s of [-1, 1]) { line(c, 32 + s * 5, 45, 32 + s * 16, 42, '#6b7280'); line(c, 32 + s * 5, 47, 32 + s * 16, 48, '#6b7280'); }
    eyes(c, 32, 37, 7);
  },
  koala(c) {
    inked(c, (l) => {
      disc(l, 13, 26, 11, '#9ca3af'); disc(l, 51, 26, 11, '#9ca3af');
      disc(l, 13, 26, 7, '#e5e7eb'); disc(l, 51, 26, 7, '#e5e7eb');
      disc(l, 32, 37, 19, '#a3aab5');
    });
    ellipse(c, 32, 41, 5, 7, '#2d2f36'); set(c, 30, 37, '#6b7280');
    eyes(c, 32, 33, 10); cheeks(c, 32, 46, 13);
  },
};
const head = (id, title, tags, bg, fn, o) => still(id, title, tags, () => { const c = dots(bg); H[fn](c, o); return c; });

// ---------- sea life (static) ----------
const sea = (c) => { rect(c, 0, 0, S, S, vgrad(0, 64, ['#38bdf8', '#0c4a6e'], 7)); };

export default [
  head('dog', 'Puppy', ['dog', 'pet', 'puppy'], '#bfe3c0', 'dog'),
  head('fox', 'Fox', ['fox', 'forest', 'wild'], '#cde7f0', 'fox'),
  head('owl', 'Owl', ['owl', 'bird', 'forest'], '#d9e4d1', 'owl'),
  head('penguin', 'Penguin', ['penguin', 'bird', 'winter', 'cold'], '#cfe8ff', 'penguin'),
  head('frog', 'Frog', ['frog', 'pond', 'green'], '#fff1c1', 'frog'),
  head('bunny', 'Bunny', ['bunny', 'rabbit', 'easter', 'pet'], '#d8f3dc', 'bunny'),
  head('bear', 'Bear', ['bear', 'forest', 'wild'], '#fde2c4', 'bear'),
  head('pig', 'Piglet', ['pig', 'farm'], '#e0f2fe', 'pig'),
  head('chick', 'Chick', ['chick', 'bird', 'farm', 'easter'], '#c7f0ff', 'chick'),
  head('panda', 'Panda', ['panda', 'bear', 'black-and-white'], '#c8f2d0', 'panda'),
  head('mouse', 'Mouse', ['mouse', 'pet', 'small'], '#ffe4ec', 'mouse'),
  head('koala', 'Koala', ['koala', 'australia'], '#d9f99d', 'koala'),

  still('crab', 'Crab', ['crab', 'ocean', 'sea', 'beach'], () => {
    const c = canvas(); rect(c, 0, 0, S, 44, vgrad(0, 44, ['#7dd3fc', '#bae6fd'], 4)); rect(c, 0, 44, S, 20, '#f4d58d'); rect(c, 0, 44, S, 2, '#e9c46a');
    inked(c, (l) => {
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(l, 32 + s * 10, 44 + k * 2, 32 + s * (20 + k * 2), 50 + k * 3, '#d62828', 2);
      for (const s of [-1, 1]) { line(l, 32 + s * 12, 38, 32 + s * 18, 28, '#d62828', 2); disc(l, 32 + s * 20, 24, 6, '#e63946'); }
      ellipse(l, 32, 42, 16, 9, '#e63946');
      for (const s of [-1, 1]) { rect(l, 32 + s * 5, 30, 2, 6, '#e63946'); disc(l, 32 + s * 5 + 1, 29, 3, '#ffffff'); }
    });
    for (const s of [-1, 1]) { poly(c, [[32 + s * 20, 24], [32 + s * 26, 18], [32 + s * 26, 24]], vgrad(0, 44, ['#7dd3fc', '#bae6fd'], 4)); disc(c, 32 + s * 5 + 1, 29, 1.2, INK); }
    arc(c, 32, 41, 3, 4, INK, 0.15 * Math.PI, 0.85 * Math.PI);
    return c;
  }),
  still('octopus', 'Octopus', ['octopus', 'ocean', 'sea'], () => {
    const c = canvas(); sea(c);
    inked(c, (l) => {
      for (let i = 0; i < 6; i++) { const x0 = 16 + i * 6.4; for (let k = 0; k < 18; k++) disc(l, x0 + Math.sin(k * 0.45 + i) * 3, 38 + k, 2.6 - k * 0.08, '#c084fc'); }
      ellipse(l, 32, 28, 17, 16, '#c084fc');
    });
    for (let i = 0; i < 6; i++) set(c, 16 + i * 6.4 + Math.sin(i) * 3, 44, '#f0abfc');
    eyes(c, 32, 30, 7, false, INK, true); cheeks(c, 32, 36, 12);
    for (const [x, y] of [[40, 18], [27, 16], [36, 22]]) disc(c, x, y, 1.6, '#e9b6ff');
    bubble(c, 54, 12, 3); bubble(c, 50, 22, 2);
    return c;
  }),
  still('whale', 'Whale', ['whale', 'ocean', 'sea'], () => {
    const c = canvas(); rect(c, 0, 0, S, 26, vgrad(0, 26, ['#93c5fd', '#dbeafe'], 4)); rect(c, 0, 26, S, 38, vgrad(26, 64, ['#2563eb', '#1e3a8a'], 5));
    for (const [x, y] of [[25, 8], [23, 6], [27, 6], [21, 4], [29, 4]]) disc(c, x, y + 2, 1.5, '#e0f2fe');
    inked(c, (l) => {
      poly(l, [[48, 36], [60, 24], [62, 32], [56, 38], [62, 44], [58, 48]], '#3b82f6');
      ellipse(l, 30, 38, 22, 13, '#3b82f6');
      ellipse(l, 28, 44, 17, 6, '#bfdbfe');
    }, '#102a63');
    for (let x = 16; x < 42; x += 4) rect(c, x, 43, 1, 4, '#93c5fd');
    disc(c, 18, 35, 1.5, INK); cheeks(c, 18, 40, 0);
    return c;
  }),
  still('tropical-fish', 'Tropical Fish', ['fish', 'ocean', 'sea', 'colorful'], () => {
    const c = canvas(); sea(c);
    for (const [x, h] of [[8, 18], [14, 12], [56, 16]]) for (let k = 0; k < h; k++) set(c, x + Math.sin(k * 0.6) * 2, 63 - k, '#22c55e');
    fish(c, 34, 30, 14, '#ffd23f', '#3a86ff', 1);
    for (const x of [28, 36]) for (let y = 22; y < 39; y++) if (((x + 0.5 - 34) / 16.8) ** 2 + ((y + 0.5 - 30) / 10.5) ** 2 <= 1) { set(c, x, y, '#3a86ff'); set(c, x + 1, y, '#3a86ff'); }
    bubble(c, 52, 14, 3); bubble(c, 56, 6, 2);
    return c;
  }),

  // ---- animated ----
  ...[['aquarium', 'Aquarium', '#38bdf8', '#075985', 41], ['deep-sea-aquarium', 'Deep Sea Aquarium', '#1d4ed8', '#0b1033', 42]].map(([id, title, top, bot, seed]) =>
    anim(id, title, ['fish', 'ocean', 'aquarium', 'sea', 'calm'], 32, 8, (t) => {
      const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, [top, bot], 7));
      terrain(c, (x) => 58 + Math.sin(x * 0.2) * 1.5, '#e9c46a');
      const p = (t / 32) * TAU;
      for (const [x, h, col] of [[6, 22, '#16a34a'], [11, 14, '#22c55e'], [50, 26, '#16a34a'], [57, 16, '#4ade80']])
        for (let k = 0; k < h; k++) { const xx = x + Math.sin(k * 0.35 + p) * (k / h) * 3; set(c, xx, 58 - k, col); set(c, xx + 1, 58 - k, col); }
      const r = rng(seed);
      const fishes = [[18, 7, '#ff8c42', '#ff5d5d', 1, 2.5], [36, 5, '#ffd23f', '#f97316', -1, 2.5], [46, 6, '#ff5fa8', '#a855f7', 1, 5]];
      for (const [y, s, b, f, dir, sp] of fishes) {
        const x = dir > 0 ? ((r() * 80 + t * sp) % 80) - 8 : 72 - ((r() * 80 + t * sp) % 80);
        fish(c, x, y + Math.sin(p * 2 + y) * 1.5, s, b, f, dir, t % 2);
      }
      for (let i = 0; i < 6; i++) { const bx = 8 + r() * 48, off = r() * 64; const y = 60 - ((off + t * 2) % 64); bubble(c, bx + Math.sin(p * 2 + i) * 1.5, y, 1 + (i % 2)); }
      return c;
    })),
  anim('jellyfish', 'Jellyfish', ['jellyfish', 'ocean', 'sea', 'glow'], 16, 8, (t) => {
    const p = (t / 16) * TAU, pulse = Math.sin(p);
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0b1d51', '#030712'], 6));
    twinkle(c, 20, 6, t, 8, 64, '#3b5ba9', '#1e2f5c');
    const cy = 24 - pulse * 2, rx = 15 + pulse * 2, ry = 11 - pulse;
    for (let i = 0; i < 6; i++) { const x0 = 32 - rx * 0.7 + (i * rx * 1.4) / 5; for (let k = 0; k < 24; k++) set(c, x0 + Math.sin(k * 0.35 - p * 2 + i) * 2.2, cy + 2 + k, i % 2 ? '#f9a8d4' : '#c4b5fd'); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = (x + 0.5 - 32) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v <= 1 && v <= 0.25) set(c, x, y, u * u + v * v > 0.7 ? '#f472b6' : v < -0.5 ? '#fbcfe8' : '#f9a8d4');
    }
    eyes(c, 32, cy - 2, 5, false, '#4a044e'); return c;
  }),
  anim('butterfly', 'Butterfly', ['butterfly', 'insect', 'spring', 'nature', 'flower'], 8, 7, (t) => {
    const k = [1, 0.85, 0.55, 0.25, 0.25, 0.55, 0.85, 1][t];
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#bae6fd', '#e0f2fe'], 5)); terrain(c, () => 54, '#86efac');
    for (const [x, col] of [[8, '#f472b6'], [20, '#facc15'], [48, '#a78bfa'], [58, '#f472b6']]) { rect(c, x, 50, 1, 6, '#16a34a'); disc(c, x, 49, 2.5, col); set(c, x, 49, '#fff7ae'); }
    const cy = 28 + (t % 4 < 2 ? 0 : 1);
    for (const s of [-1, 1]) {
      ellipse(c, 32 + s * 10 * k, cy - 6, Math.max(1, 10 * k), 9, '#7c3aed'); ellipse(c, 32 + s * 10 * k, cy - 6, Math.max(1, 7.5 * k), 6.5, '#f472b6');
      ellipse(c, 32 + s * 7 * k, cy + 7, Math.max(1, 7 * k), 6, '#7c3aed'); ellipse(c, 32 + s * 7 * k, cy + 7, Math.max(1, 4.5 * k), 4, '#fbbf24');
      if (k > 0.5) disc(c, 32 + s * 11 * k, cy - 8, 2, '#ffffff');
    }
    ellipse(c, 32, cy + 1, 2, 11, '#1f2937');
    line(c, 31, cy - 10, 27, cy - 17, '#1f2937'); line(c, 33, cy - 10, 37, cy - 17, '#1f2937');
    return c;
  }),
  anim('flying-bird', 'Flying Bird', ['bird', 'sky', 'flying', 'spring'], 16, 6, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#60a5fa', '#dbeafe'], 6));
    for (const [y, s, off] of [[14, 7, 0], [48, 10, 40]]) { const x = 80 - ((off + t * 5) % 96); cloud(c, x, y, s); }
    const up = t % 4 < 2, by = 32 + (up ? -1 : 1);
    inked(c, (l) => {
      ellipse(l, 30, by, 11, 7, '#ef4444'); disc(l, 41, by - 4, 6, '#ef4444');
      poly(l, [[19, by - 1], [10, by - 6], [12, by + 2]], '#b91c1c');
      if (up) poly(l, [[24, by - 2], [34, by - 2], [26, by - 16]], '#dc2626'); else poly(l, [[24, by], [34, by], [27, by + 12]], '#dc2626');
      ellipse(l, 31, by + 3, 7, 3, '#fecaca');
    });
    poly(c, [[46, by - 5], [52, by - 3], [46, by - 1]], '#f59e0b');
    disc(c, 43, by - 6, 1.3, INK);
    return c;
  }),
  anim('busy-bee', 'Busy Bee', ['bee', 'insect', 'spring', 'flower', 'nature'], 24, 6, (t) => {
    const p = (t / 24) * TAU;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#a7f3d0', '#ecfccb'], 5)); terrain(c, (x) => 56 + Math.sin(x * 0.3), '#4ade80');
    for (const [x, col] of [[12, '#f472b6'], [32, '#fb923c'], [52, '#a78bfa']]) { rect(c, x, 46, 1, 12, '#15803d'); for (let i = 0; i < 5; i++) disc(c, x + Math.cos((i * TAU) / 5) * 3.5, 44 + Math.sin((i * TAU) / 5) * 3.5, 2.5, col); disc(c, x, 44, 2, '#fde047'); }
    const bx = 32 + Math.sin(p) * 18, by = 24 + Math.sin(p * 2) * 8, dir = Math.cos(p) >= 0 ? 1 : -1;
    for (let k = 1; k < 6; k++) set(c, 32 + Math.sin(p - k * 0.25) * 18, 24 + Math.sin((p - k * 0.25) * 2) * 8, '#ffffff');
    ellipse(c, bx - dir * 1, by - 5 - (t % 2), 4, 3, '#e0f2fe'); ellipse(c, bx + dir * 2, by - 5 - (t % 2), 3, 2.5, '#ffffff');
    for (let y = Math.floor(by - 5); y <= by + 5; y++) for (let x = Math.floor(bx - 7); x <= bx + 7; x++) if (((x + 0.5 - bx) / 7) ** 2 + ((y + 0.5 - by) / 5) ** 2 <= 1) set(c, x, y, Math.floor((x - bx + 20) / 3) % 2 ? '#facc15' : '#1f2937');
    set(c, bx + dir * 4, by - 1, '#ffffff'); set(c, bx - dir * 7, by, '#1f2937');
    return c;
  }),
  anim('happy-dog', 'Happy Puppy', ['dog', 'pet', 'puppy', 'cute', 'happy'], 8, 10, (t) => {
    const c = dots('#bfe3c0'); H.dog(c, { tongue: [0, 1, 2, 1, 0, 1, 2, 1][t], blink: t === 5 }); return c;
  }),
  anim('hopping-bunny', 'Hopping Bunny', ['bunny', 'rabbit', 'easter', 'cute', 'spring'], 12, 6, (t) => {
    const hop = Math.abs(Math.sin((t / 12) * TAU)) * 12;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#bae6fd', '#f0f9ff'], 5)); rect(c, 0, 50, S, 14, '#86efac'); rect(c, 0, 50, S, 1, '#4ade80');
    for (let x = 2; x < S; x += 7) { set(c, x, 49, '#4ade80'); set(c, x + 1, 48, '#4ade80'); }
    ellipse(c, 32, 52, 10 - hop / 3, 2, '#4ade80');
    const by = 40 - hop;
    inked(c, (l) => {
      ellipse(l, 40, by - 18, 3.5, 9, '#f4f4f5'); ellipse(l, 45, by - 17, 3.5, 9, '#f4f4f5');
      ellipse(l, 28, by, 13, 9, '#f4f4f5'); disc(l, 42, by - 6, 8, '#f4f4f5'); disc(l, 15, by - 2, 4, '#ffffff');
      ellipse(l, 33, by + 8, 5, 2.5, '#e4e4e7');
    });
    ellipse(c, 40, by - 18, 1.5, 6, '#ffb3c7');
    disc(c, 45, by - 7, 1.4, INK); set(c, 49, by - 4, '#ff7a9c'); ellipse(c, 44, by - 3, 2, 1, '#ff9eb5');
    return c;
  }),
  anim('night-owl', 'Night Owl', ['owl', 'bird', 'night', 'forest'], 16, 10, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#312e81'], 6));
    twinkle(c, 20, 12, t, 8, 30); disc(c, 52, 10, 6, '#fef3c7');
    rect(c, 0, 56, S, 4, '#5b3a1e'); rect(c, 0, 56, S, 1, '#7a5230');
    const l = canvas(); H.owl(l, { blink: t === 10 || t === 11 });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (l.d[i + 3] && (l.d[i] || l.d[i + 1] || l.d[i + 2])) set(c, x, y - 2, `#${[0, 1, 2].map((k) => l.d[i + k].toString(16).padStart(2, '0')).join('')}`); }
    return c;
  }),
  anim('croaking-frog', 'Croaking Frog', ['frog', 'pond', 'green', 'cute'], 8, 9, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#7dd3fc', '#0369a1'], 6));
    ellipse(c, 32, 56, 30, 8, '#15803d'); ellipse(c, 32, 55, 28, 6, '#22c55e'); poly(c, [[32, 55], [44, 50], [48, 54]], '#0369a1');
    H.frog(c, { sac: [0, 2, 4, 5, 4, 2, 0, 0][t], blink: t === 7 });
    return c;
  }),
];
