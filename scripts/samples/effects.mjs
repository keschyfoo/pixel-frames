// Abstract animated effects, fireworks, aurora, retro grid, equalizer, patterns.
import { S, TAU, blend, canvas, disc, fill, hash, hsl, lerp, line, palette, rect, rng, set, shade, terrain, twinkle, vgrad } from './lib.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags, frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags, draw });

// ---------- plasma ----------
const plasma = (id, title, stops, extraTags) => {
  const pal = palette(stops, 48, true);
  return anim(id, title, ['abstract', 'effects', 'plasma', 'colorful', ...extraTags], 24, 8, (t) => {
    const p = (t / 24) * TAU;
    const c = canvas();
    fill(c, (x, y) => {
      const v = Math.sin(x / 7 + p) + Math.sin(y / 5.5 - p) + Math.sin((x + y) / 9 + 2 * p) + Math.sin(Math.hypot(x - 32, y - 32) / 6 - p);
      return pal[Math.floor(((v + 4) / 8) * 48 * 1.5 + (t / 24) * 48) % 48];
    });
    return c;
  });
};

// ---------- fire (classic "doom fire" cellular automaton) ----------
const fire = (id, title, stops, extraTags, seed) => {
  const pal = palette(stops, 37);
  const W = S, H = S, cells = new Uint8Array(W * H), r = rng(seed);
  for (let x = 0; x < W; x++) cells[(H - 1) * W + x] = 36;
  const step = () => {
    for (let x = 0; x < W; x++)
      for (let y = 1; y < H; y++) {
        const src = y * W + x, v = cells[src];
        if (v === 0) { cells[src - W] = 0; continue; }
        const rnd = Math.floor(r() * 4) & 3, dst = src - rnd + 1;
        const decay = (rnd & 1) + (r() < 0.62 ? 1 : 0);
        cells[Math.max(0, dst - W)] = Math.max(0, v - decay);
      }
  };
  for (let i = 0; i < 80; i++) step();
  const frames = [];
  for (let i = 0; i < 20; i++) { step(); frames.push(Uint8Array.from(cells)); }
  return anim(id, title, ['abstract', 'effects', 'fire', 'flames', ...extraTags], 20, 5, (t) => {
    const c = canvas();
    fill(c, (x, y) => pal[frames[t][y * W + x]]);
    return c;
  });
};

// ---------- matrix rain ----------
const matrix = (id, title, head, trail, extraTags, seed) => {
  const pal = palette([head, trail, shade(trail, -0.75), '#000000'], 14);
  const r = rng(seed);
  const cols = Array.from({ length: 64 }, (_, i) => ({ x: (i % 32) * 2, off: Math.floor(r() * 80), speed: r() < 0.5 ? 4 : 8, len: 12 + Math.floor(r() * 14) }));
  return anim(id, title, ['abstract', 'effects', 'matrix', 'code', 'retro', ...extraTags], 20, 6, (t) => {
    const c = canvas('#000000');
    cols.forEach((col, i) => {
      const x = col.x, headY = ((col.off + t * col.speed) % 80) - 8;
      for (let k = 0; k < col.len; k++) {
        const y = headY - k;
        if (y < 0 || y >= S) continue;
        if (k > 0 && hash(x, y + 1000 * i, seed) < 0.3) continue; // gaps → looks like glyphs
        set(c, x, y, k === 0 ? '#ffffff' : pal[Math.min(13, Math.floor((k / col.len) * 13))]);
      }
    });
    return c;
  });
};

// ---------- starfield warp ----------
const warp = (id, title, tint, extraTags, seed) => {
  const r = rng(seed);
  const st = Array.from({ length: 90 }, () => ({ a: r() * TAU, d: 0.3 + r() * 0.7, z0: r() }));
  return anim(id, title, ['space', 'stars', 'effects', 'abstract', ...extraTags], 24, 5, (t) => {
    const c = canvas('#03030a');
    for (const s of st) {
      const z = 1 - ((s.z0 + t / 24) % 1); // 1 → 0 (approaching)
      const k = (s.d * 10) / (z + 0.08);
      const x = 32 + Math.cos(s.a) * k, y = 32 + Math.sin(s.a) * k;
      const k2 = (s.d * 10) / (z + 0.14), x2 = 32 + Math.cos(s.a) * k2, y2 = 32 + Math.sin(s.a) * k2;
      const col = z < 0.35 ? '#ffffff' : z < 0.7 ? tint : shade(tint, -0.5);
      line(c, x2, y2, x, y, col);
    }
    return c;
  });
};

// ---------- tunnel / spiral / ripples / rainbow wave ----------
const tunnel = anim('neon-tunnel', 'Neon Tunnel', ['abstract', 'effects', 'tunnel', 'neon', 'retro'], 16, 6, (t) => {
  const c = canvas();
  fill(c, (x, y) => {
    const dx = x + 0.5 - 32, dy = y + 0.5 - 32, d = Math.hypot(dx, dy) + 0.01;
    const u = 64 / d + t / 8, a = Math.atan2(dy, dx) / TAU + 0.5;
    const on = (Math.floor(u * 2) + Math.floor(a * 12)) % 2 === 0;
    const dark = d < 4 ? -0.95 : d < 9 ? -0.6 : d < 16 ? -0.3 : 0;
    return shade(on ? '#ff5fa8' : '#5b2a86', dark);
  });
  return c;
});
const spiral = anim('hypno-spiral', 'Hypno Spiral', ['abstract', 'effects', 'spiral', 'optical-illusion'], 16, 6, (t) => {
  const c = canvas();
  fill(c, (x, y) => {
    const dx = x + 0.5 - 32, dy = y + 0.5 - 32, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / TAU;
    const v = a * 3 + d / 7 - t / 16;
    return Math.floor(((v % 1) + 1) * 2) % 2 ? '#111111' : '#f1f1f1';
  });
  return c;
});
const ripples = anim('water-ripples', 'Water Ripples', ['abstract', 'effects', 'water', 'calm'], 16, 7, (t) => {
  const pal = palette(['#03045e', '#0077b6', '#48cae4', '#caf0f8'], 8);
  const c = canvas();
  fill(c, (x, y) => {
    const v = Math.sin(Math.hypot(x - 22, y - 26) * 0.75 - (t / 16) * TAU) + Math.sin(Math.hypot(x - 46, y - 42) * 0.6 - (t / 16) * TAU * 2);
    return pal[Math.min(7, Math.floor(((v + 2) / 4) * 8))];
  });
  return c;
});
const rainbowWave = anim('rainbow-wave', 'Rainbow Wave', ['abstract', 'effects', 'rainbow', 'colorful'], 24, 6, (t) => {
  const c = canvas();
  fill(c, (x, y) => {
    const h = x * 3 + y * 2 + Math.sin(y / 7 + (t / 24) * TAU) * 30 + (t / 24) * 360;
    return hsl(Math.floor(h / 15) * 15, 90, 58);
  });
  return c;
});

// ---------- metaballs ----------
const metaballs = (id, title, stops, bg, extraTags) => {
  const pal = palette(stops, 4);
  const balls = [[1, 2, 0, 9], [2, 1, 1.5, 8], [1, 3, 3, 7], [3, 2, 4.5, 6]];
  return anim(id, title, ['abstract', 'effects', 'lava-lamp', 'retro', ...extraTags], 32, 7, (t) => {
    const p = (t / 32) * TAU;
    const pos = balls.map(([fx, fy, ph, r]) => [32 + Math.sin(p * fx + ph) * 18, 32 + Math.cos(p * fy + ph) * 18, r]);
    const c = canvas();
    fill(c, (x, y) => {
      let f = 0;
      for (const [bx, by, r] of pos) f += (r * r) / ((x + 0.5 - bx) ** 2 + (y + 0.5 - by) ** 2 + 1);
      return f > 2.2 ? pal[3] : f > 1.4 ? pal[2] : f > 1 ? pal[1] : f > 0.7 ? pal[0] : bg;
    });
    return c;
  });
};

// ---------- game of life ----------
const life = (() => {
  const N = 32, r = rng(1234);
  let g = Array.from({ length: N * N }, () => (r() < 0.32 ? 1 : 0));
  const age = new Array(N * N).fill(0);
  const states = [];
  for (let i = 0; i < 55; i++) {
    if (i >= 25) states.push({ g: [...g], age: [...age] });
    const n = g.map((_, k) => {
      const x = k % N, y = Math.floor(k / N);
      let s = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) s += g[((y + dy + N) % N) * N + ((x + dx + N) % N)];
      return s;
    });
    g = g.map((v, k) => (n[k] === 3 || (v && n[k] === 2) ? 1 : 0));
    g.forEach((v, k) => { age[k] = v ? age[k] + 1 : 0; });
  }
  const pal = ['#ffffff', '#ff8fc4', '#ff5fa8', '#c2368a', '#7a1f5c'];
  return anim('game-of-life', 'Game of Life', ['abstract', 'effects', 'science', 'retro', 'games'], 30, 12, (t) => {
    const c = canvas('#0d0d10');
    const s = states[t];
    s.g.forEach((v, k) => { if (v) rect(c, (k % N) * 2, Math.floor(k / N) * 2, 2, 2, pal[Math.min(4, s.age[k])]); });
    return c;
  });
})();

// ---------- fireworks ----------
const fireworks = (id, title, colors, extraTags, skyline = false) => {
  const r = rng(id.length * 77);
  const N = 32;
  const bursts = Array.from({ length: 5 }, (_, i) => ({
    t0: Math.floor((i * N) / 5), x: 12 + r() * 40, y: 10 + r() * 22, col: colors[i % colors.length],
    parts: Array.from({ length: 22 }, (_, k) => ({ a: (k / 22) * TAU + r() * 0.2, v: 0.9 + r() * 0.5 })),
  }));
  const city = rng(9);
  const bld = [];
  for (let x = 0; x < S;) { const w = 4 + Math.floor(city() * 7), h = 6 + Math.floor(city() * 14); bld.push([x, w, h]); x += w; }
  return anim(id, title, ['party', 'fireworks', 'celebration', 'new-year', 'night', ...extraTags], N, 6, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#05051a', '#1a1040'], 5));
    twinkle(c, 18, 3, t, 8, 40, '#8f8fbf', '#3a3a66');
    for (const b of bursts) {
      const age = (t - b.t0 + N) % N;
      if (age < 4) { // rocket rising
        const y = S - ((age + 1) / 4) * (S - b.y);
        set(c, b.x, y, '#ffe8a3'); set(c, b.x, y + 1, '#a86b00');
      } else if (age < 16) {
        const k = age - 4;
        for (const p of b.parts) {
          const d = p.v * k * 2.1, x = b.x + Math.cos(p.a) * d, y = b.y + Math.sin(p.a) * d + 0.06 * k * k;
          const col = k < 3 ? '#ffffff' : k < 9 ? b.col : shade(b.col, -0.5);
          set(c, x, y, col);
          if (k < 8) set(c, b.x + Math.cos(p.a) * d * 0.8, b.y + Math.sin(p.a) * d * 0.8 + 0.05 * k * k, shade(b.col, -0.35));
        }
      }
    }
    if (skyline) for (const [x, w, h] of bld) {
      rect(c, x, S - h, w, h, '#0a0a14');
      for (let wy = S - h + 2; wy < S - 1; wy += 3) for (let wx = x + 1; wx < x + w - 1; wx += 2) if (hash(wx, wy, 5) < 0.3) set(c, wx, wy, '#ffd36b');
    }
    return c;
  });
};

// ---------- aurora ----------
const aurora = (id, title, colA, colB, seed) => anim(id, title, ['nature', 'sky', 'aurora', 'northern-lights', 'night', 'landscape'], 24, 9, (t) => {
  const p = (t / 24) * TAU;
  const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#0b1d3a'], 5));
  twinkle(c, 30, seed, t, 12, 44);
  for (let x = 0; x < S; x++) {
    const cy = 22 + 6 * Math.sin(x * 0.09 + p) + 3 * Math.sin(x * 0.23 - 2 * p);
    const h = 10 + 4 * Math.sin(x * 0.13 + 3 * p);
    for (let y = Math.max(0, Math.floor(cy - h)); y < Math.min(S, cy + 6); y++) {
      const up = (cy - y) / h; // 1 at top, 0 at center
      const a = y > cy ? 1 - (y - cy) / 6 : 1 - up;
      blend(c, x, y, up > 0.55 ? colB : colA, a * (0.55 + 0.45 * Math.sin(x * 0.5 + p * 2) ** 2));
    }
  }
  terrain(c, (x) => 50 + 4 * Math.sin(x * 0.15) + 2 * Math.sin(x * 0.41), '#020409');
  for (let i = 0; i < 6; i++) { const tx = 4 + i * 11, b = 50 + 4 * Math.sin(tx * 0.15); for (let k = 0; k < 9; k++) rect(c, tx - Math.floor(k / 3), b - 9 + k, 1 + 2 * Math.floor(k / 3), 1, '#020409'); }
  return c;
});

// ---------- retro grid ----------
const retroGrid = (id, title, sky, grid, sunCols) => anim(id, title, ['retro', 'synthwave', '80s', 'abstract', 'neon', 'sunset'], 12, 7, (t) => {
  const c = canvas(); rect(c, 0, 0, S, 34, vgrad(0, 34, sky, 7));
  const sunG = vgrad(8, 34, sunCols, 6);
  for (let y = 8; y < 34; y++) for (let x = 0; x < S; x++) if ((x + 0.5 - 32) ** 2 + (y + 0.5 - 30) ** 2 < 15 ** 2 && !(y > 22 && y % 3 === 0)) set(c, x, y, sunG(x, y));
  terrain(c, (x) => 34 - Math.max(0, 7 - Math.abs(x - 10) * 0.7) - Math.max(0, 5 - Math.abs(x - 52) * 0.5), '#1a0b2e');
  rect(c, 0, 34, S, 30, '#12051f');
  for (let k = 0; k < 8; k++) { const z = k + 1 - t / 12; const y = 34 + 28 / (z + 0.2) - 2; if (y > 34 && y < S) rect(c, 0, Math.floor(y), S, 1, grid); }
  for (let i = -8; i <= 8; i++) line(c, 32 + i * 1.5, 34, 32 + i * 12, S, grid);
  rect(c, 0, 34, S, 1, shade(grid, 0.4));
  return c;
});

// ---------- equalizer ----------
const equalizer = (id, title, colFn, extraTags) => anim(id, title, ['music', 'equalizer', 'audio', 'party', ...extraTags], 16, 6, (t) => {
  const c = canvas('#0b0b12');
  const p = (t / 16) * TAU;
  for (let i = 0; i < 8; i++) {
    const v = 0.5 + 0.28 * Math.sin(p * (1 + (i % 3)) + i * 1.3) + 0.2 * Math.sin(p * 2 + i * 2.1);
    const segs = Math.max(1, Math.round(v * 14));
    for (let s = 0; s < 14; s++) rect(c, 3 + i * 7.5, 58 - s * 4, 6, 3, s < segs ? colFn(s / 13, i) : '#1c1c26');
    const peak = Math.min(13, segs + 1);
    rect(c, 3 + i * 7.5, 58 - peak * 4, 6, 1, '#ffffff');
  }
  return c;
});

// ---------- patterns ----------
const colorCycle = anim('color-cycle', 'Color Cycle Gradient', ['abstract', 'patterns', 'gradient', 'colorful', 'ambient'], 24, 8, (t) => {
  const c = canvas();
  fill(c, (x, y) => hsl(Math.floor(((x + y) * 2.8 + (t / 24) * 360) / 12) * 12, 85, 60));
  return c;
});
const checkerScroll = anim('checker-scroll', 'Scrolling Checkerboard', ['patterns', 'checkerboard', 'retro', 'abstract'], 16, 6, (t) => {
  const c = canvas();
  fill(c, (x, y) => ((Math.floor((x + t) / 8) + Math.floor((y + t) / 8)) % 2 ? '#ff5fa8' : '#2b0f2a'));
  return c;
});

export default [
  plasma('plasma-classic', 'Classic Plasma', ['#ff0055', '#ffbb00', '#00ffaa', '#0055ff', '#aa00ff'], ['retro']),
  plasma('plasma-ocean', 'Ocean Plasma', ['#03045e', '#0077b6', '#00b4d8', '#90e0ef', '#caf0f8'], ['ocean', 'blue']),
  plasma('plasma-sunset', 'Sunset Plasma', ['#2b1055', '#7a2a6b', '#d9455f', '#f6a54a', '#ffd56b'], ['sunset']),
  plasma('plasma-neon', 'Neon Plasma', ['#0d0221', '#ff5fa8', '#7b2ff7', '#00f5d4', '#0d0221'], ['neon']),
  plasma('plasma-forest', 'Forest Plasma', ['#081c15', '#1b4332', '#40916c', '#95d5b2', '#d8f3dc'], ['green']),
  fire('fire-classic', 'Classic Fire', ['#070707', '#1f0707', '#571707', '#8f2707', '#c74707', '#df5707', '#d7670f', '#cf7f0f', '#c7971f', '#bf9f1f', '#b7b72f', '#cfcf6f', '#ffffff'], ['warm'], 1),
  fire('fire-blue', 'Blue Fire', ['#020212', '#050530', '#0a1a6e', '#1d4ed8', '#38bdf8', '#a5f3fc', '#ffffff'], ['blue', 'magic'], 2),
  fire('fire-green', 'Green Fire', ['#020702', '#052e16', '#166534', '#22c55e', '#86efac', '#f0fdf4'], ['green', 'magic'], 3),
  matrix('matrix-rain-green', 'Matrix Rain', '#b6ffb6', '#22c55e', ['green', 'hacker'], 11),
  matrix('matrix-rain-pink', 'Pink Code Rain', '#ffd1e8', '#ff5fa8', ['pink', 'neon'], 12),
  matrix('matrix-rain-blue', 'Blue Code Rain', '#cfe8ff', '#3b82f6', ['blue', 'neon'], 13),
  warp('warp-speed', 'Warp Speed', '#9fb4ff', ['sci-fi'], 21),
  warp('warp-speed-pink', 'Pink Warp Speed', '#ff8fc4', ['sci-fi', 'pink'], 22),
  tunnel, spiral, ripples, rainbowWave,
  metaballs('lava-lamp', 'Lava Lamp', ['#7f1d1d', '#dc2626', '#f97316', '#fde047'], '#1a0505', ['warm']),
  metaballs('neon-blobs', 'Neon Blobs', ['#3b0764', '#a21caf', '#ff5fa8', '#ffe4f1'], '#0b0418', ['neon']),
  life,
  fireworks('fireworks', 'Fireworks', ['#ff5fa8', '#ffd23f', '#4cc9f0', '#7bf1a8', '#ff8c42'], ['colorful']),
  fireworks('golden-fireworks', 'Golden Fireworks', ['#ffd23f', '#ffb703', '#fff1a8'], ['gold']),
  fireworks('city-fireworks', 'City Fireworks', ['#ff5fa8', '#ffd23f', '#4cc9f0'], ['city', 'skyline'], true),
  aurora('aurora-green', 'Northern Lights', '#2dd4bf', '#a3e635', 31),
  aurora('aurora-purple', 'Purple Aurora', '#a855f7', '#ff5fa8', 32),
  retroGrid('retro-grid-pink', 'Synthwave Sunset', ['#1a0b2e', '#4c1d95', '#be185d', '#fb7185'], '#ff5fa8', ['#fde047', '#fb923c', '#ff5fa8']),
  retroGrid('retro-grid-cyan', 'Outrun Grid', ['#020617', '#1e1b4b', '#7e22ce', '#ec4899'], '#22d3ee', ['#facc15', '#f472b6', '#a855f7']),
  equalizer('equalizer-classic', 'Classic Equalizer', (v) => (v < 0.6 ? '#22c55e' : v < 0.85 ? '#facc15' : '#ef4444'), ['retro']),
  equalizer('equalizer-rainbow', 'Rainbow Equalizer', (_v, i) => hsl(i * 40, 90, 60), ['rainbow', 'colorful']),
  equalizer('equalizer-pink', 'Pink Equalizer', (v) => lerp('#7a1f5c', '#ffb3d9', v), ['pink', 'neon']),
  colorCycle, checkerScroll,
  still('checkerboard', 'Checkerboard', ['patterns', 'checkerboard', 'retro', 'black-and-white'], () => {
    const c = canvas(); fill(c, (x, y) => ((Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? '#f1f1f1' : '#111111')); return c;
  }),
  still('rainbow-stripes', 'Rainbow Stripes', ['patterns', 'rainbow', 'stripes', 'colorful', 'pride'], () => {
    const cols = ['#e63946', '#f77f00', '#fcbf49', '#52b788', '#4895ef', '#7b2cbf'];
    const c = canvas(); fill(c, (x, y) => cols[Math.floor(((y + x * 0.5) / 64) * 6 + 6) % 6]); return c;
  }),
  still('polka-dots', 'Polka Dots', ['patterns', 'dots', 'retro', 'cute', 'pink'], () => {
    const c = canvas('#ff5fa8');
    for (let y = 0; y < 72; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < 72; x += 12) disc(c, x + 3, y + 3, 3.5, '#ffe4f1');
    return c;
  }),
];
