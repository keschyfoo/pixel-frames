// Generates the sample 64×64 images in /images.
// Dependency-free: tiny canvas helpers + the encoders in ./lib.
// Run: npm run samples
import { mkdirSync, writeFileSync } from 'node:fs';
import { encodePng } from './lib/png.mjs';
import { encodeGif } from './lib/gif.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'images');
const S = 64;

// ---------- color + canvas helpers ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lerp = (a, b, t) => toHex(hex(a).map((v, i) => v + (hex(b)[i] - v) * t));

function canvas(bg) {
  const c = { d: new Uint8Array(S * S * 4) };
  if (bg) rect(c, 0, 0, S, S, bg);
  return c;
}

function set(c, x, y, col) {
  x = Math.floor(x); y = Math.floor(y);
  if (!col || x < 0 || y < 0 || x >= S || y >= S) return;
  const [r, g, b] = hex(col);
  const i = (y * S + x) * 4;
  c.d[i] = r; c.d[i + 1] = g; c.d[i + 2] = b; c.d[i + 3] = 255;
}

// `col` may be a color string or a function (x, y) => color
const paint = (col, x, y) => (typeof col === 'function' ? col(x, y) : col);

function rect(c, x0, y0, w, h, col) {
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(c, x, y, paint(col, x, y));
}

function disc(c, cx, cy, r, col) {
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) set(c, x, y, paint(col, x, y));
}

// Banded vertical gradient → returns a (x, y) => color function
function vgrad(y0, y1, stops, bands = 8) {
  return (_x, y) => {
    let t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
    t = Math.floor(t * bands) / (bands - 1 || 1);
    t = Math.min(1, t);
    const seg = t * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(seg));
    return lerp(stops[i], stops[i + 1], seg - i);
  };
}

// Fill everything below a height function h(x) with a color
function terrain(c, h, col) {
  for (let x = 0; x < S; x++) for (let y = Math.round(h(x)); y < S; y++) set(c, x, y, paint(col, x, y));
}

function sprite(c, rows, pal, scale = 4, ox = 0, oy = 0) {
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length) throw new Error(`sprite row ${y} has length ${row.length}`);
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      if (!pal[ch]) throw new Error(`no palette entry for "${ch}"`);
      rect(c, ox + x * scale, oy + y * scale, scale, scale, pal[ch]);
    });
  });
}

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stars(c, n, seed, maxY = S, colors = ['#ffffff', '#9fb4ff', '#ffe9a8']) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) set(c, r() * S, r() * maxY, colors[Math.floor(r() * colors.length)]);
}

// ---------- the sample images ----------
const images = {
  'sunset-mountains'() {
    const sky = vgrad(0, 44, ['#2b1055', '#7a2a6b', '#d9455f', '#f6a54a'], 9);
    const c = canvas(); rect(c, 0, 0, S, S, sky);
    disc(c, 32, 38, 13, '#ffd56b');
    for (const y of [32, 36, 40, 43]) rect(c, 18, y, 28, 1, sky); // retro sun stripes
    terrain(c, (x) => 38 + 7 * Math.sin(x * 0.15) + 3 * Math.sin(x * 0.37 + 1), '#4a1f63');
    terrain(c, (x) => 47 + 5 * Math.sin(x * 0.11 + 2) + 2 * Math.sin(x * 0.5), '#1c0f33');
    return c;
  },

  'night-city'() {
    const sky = vgrad(0, 64, ['#050816', '#141b3d', '#2e2a63'], 7);
    const c = canvas(); rect(c, 0, 0, S, S, sky);
    stars(c, 45, 7, 38);
    disc(c, 48, 13, 7, '#f4f1c9');
    disc(c, 51, 11, 6, sky); // crescent
    const r = rng(42);
    for (let x = 0; x < S;) {
      const w = 5 + Math.floor(r() * 6), h = 14 + Math.floor(r() * 22), top = S - h;
      rect(c, x, top, w, h, '#0b0e22');
      for (let wy = top + 2; wy < S - 2; wy += 3)
        for (let wx = x + 1; wx < x + w - 1; wx += 2) if (r() < 0.32) set(c, wx, wy, r() < 0.8 ? '#ffd36b' : '#7ad7ff');
      x += w + (r() < 0.3 ? 1 : 0);
    }
    return c;
  },

  'ocean-waves'() {
    const c = canvas();
    rect(c, 0, 0, S, 28, vgrad(0, 28, ['#7cc6fe', '#d6f0ff'], 5));
    disc(c, 14, 12, 6, '#fff3b0');
    rect(c, 0, 28, S, 36, vgrad(28, 64, ['#2a9fd6', '#0b3a66'], 6));
    [31, 38, 46, 55].forEach((base, k) => {
      for (let x = 0; x < S; x++) {
        const y = base + Math.round((1.5 + k * 0.5) * Math.sin(x * (0.3 - k * 0.04) + k * 1.7));
        set(c, x, y, '#ffffff');
        set(c, x, y + 1, '#7fd3f7');
      }
    });
    return c;
  },

  'pine-forest'() {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 56, ['#1d3557', '#457b9d', '#a8dadc'], 7));
    stars(c, 14, 3, 20, ['#ffffff']);
    const tree = (cx, base, H, col, snow) => {
      const tierH = Math.ceil(H / 3);
      for (let i = 0; i < H; i++) {
        const tier = Math.floor(i / tierH), within = i - tier * tierH;
        const w = Math.floor(within * 0.75 + tier * 1.6 + 1);
        rect(c, cx - w, base - H + i, w * 2 + 1, 1, col);
        if (within === 0) set(c, cx, base - H + i, snow);
        else if (within === 1) rect(c, cx - w, base - H + i, w + 1, 1, snow);
      }
      rect(c, cx - 1, base, 3, 3, '#3b2416');
    };
    const r = rng(9);
    for (let i = 0; i < 7; i++) tree(4 + i * 9 + Math.floor(r() * 4), 46, 18 + Math.floor(r() * 6), '#2d6a4f', '#cfe8e0');
    rect(c, 0, 49, S, 15, '#e8f1f2');
    for (let i = 0; i < 4; i++) tree(8 + i * 16 + Math.floor(r() * 5), 56, 28 + Math.floor(r() * 6), '#1b4332', '#ffffff');
    rect(c, 0, 59, S, 5, '#ffffff');
    return c;
  },

  'desert-cactus'() {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 42, ['#ff8c5a', '#ffd28a'], 7));
    disc(c, 46, 16, 8, '#fff1c1');
    terrain(c, (x) => 42 + 3 * Math.sin(x * 0.08), '#e0a458');
    const g = '#3a7d44', hl = '#5aa469';
    rect(c, 18, 20, 7, 34, g); rect(c, 20, 20, 1, 34, hl);
    rect(c, 11, 27, 4, 12, g); rect(c, 11, 36, 8, 4, g); rect(c, 12, 27, 1, 12, hl);
    rect(c, 28, 23, 4, 12, g); rect(c, 24, 31, 8, 4, g); rect(c, 29, 23, 1, 12, hl);
    for (const [x, y] of [[18, 20], [24, 20], [11, 27], [14, 27], [28, 23], [31, 23]]) set(c, x, y, '#ffd28a');
    terrain(c, (x) => 51 + 4 * Math.sin(x * 0.12 + 1), '#c98a3e');
    return c;
  },

  rainbow() {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#6cbcf5', '#d6f0ff'], 6));
    const cols = ['#e63946', '#f77f00', '#fcbf49', '#52b788', '#4895ef', '#7b2cbf'];
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 58);
        if (d >= 11 && d < 29) set(c, x, y, cols[Math.floor((29 - d) / 3)]);
      }
    for (const [x, y, r] of [[8, 56, 6], [15, 53, 7], [23, 57, 5], [41, 57, 5], [49, 53, 7], [57, 56, 6], [32, 62, 4]])
      disc(c, x, y, r, '#ffffff');
    return c;
  },

  smiley() {
    const c = canvas('#2b2d42');
    disc(c, 32, 32, 25, '#1a1a1a');
    disc(c, 32, 32, 23.5, '#ffd23f');
    disc(c, 23, 17, 4, '#fff1a8');
    rect(c, 23, 22, 4, 9, '#1a1a1a'); rect(c, 37, 22, 4, 9, '#1a1a1a');
    disc(c, 20, 38, 3, '#ff8fa3'); disc(c, 44, 38, 3, '#ff8fa3');
    for (let y = 0; y < S; y++)
      for (let x = 0; x < S; x++) {
        const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 30);
        if (d >= 13.5 && d < 16 && y > 37) set(c, x, y, '#1a1a1a');
      }
    return c;
  },

  heart() {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#3a1d4d', '#1e1030'], 6));
    sprite(c, [
      '................',
      '................',
      '..KKKK....KKKK..',
      '.KRRRRK..KRRRRK.',
      'KRHHRRRKKRRRRRRK',
      'KRHRRRRRRRRRRRRK',
      'KRRRRRRRRRRRRRRK',
      'KRRRRRRRRRRRRRDK',
      '.KRRRRRRRRRRRDK.',
      '..KRRRRRRRRRDK..',
      '...KRRRRRRRDK...',
      '....KRRRRRDK....',
      '.....KRRRDK.....',
      '......KRDK......',
      '.......KK.......',
      '................',
    ], { K: '#12081c', R: '#e63946', H: '#ff8fa3', D: '#9d0208' });
    return c;
  },

  cat() {
    const c = canvas('#9bd4c4');
    for (let y = 0; y < S; y += 8) rect(c, 0, y, S, 4, '#8cc9b8');
    sprite(c, [
      '................',
      '.K............K.',
      '.KK..........KK.',
      '.KOK........KOK.',
      '.KOOKKKKKKKKOOK.',
      '.KOOOOOOOOOOOOK.',
      'KOOOOOOOOOOOOOOK',
      'KOOGGOOOOOOGGOOK',
      'KOOGKOOOOOOKGOOK',
      'KWWOOOOPPOOOOWWK',
      'KWWWWOKOOKOWWWWK',
      '.KWWWWKKKKWWWWK.',
      '..KWWWWWWWWWWK..',
      '...KKWWWWWWKK...',
      '.....KKKKKK.....',
      '................',
    ], { K: '#2b1d14', O: '#f4a259', W: '#fff8f0', G: '#3ddc97', P: '#ff7aa2' });
    return c;
  },

  rocket() {
    const c = canvas('#0b1026');
    stars(c, 50, 21);
    sprite(c, [
      '.......KK.......',
      '......KRRK......',
      '.....KRRRRK.....',
      '.....KWWWWK.....',
      '....KWWWWWWK....',
      '....KWWKKWWK....',
      '....KWKBBKWK....',
      '....KWKBBKWK....',
      '....KWWKKWWK....',
      '....KWWWWWWK....',
      '...KRKWWWWKRK...',
      '..KRRKWWWWKRRK..',
      '..KRRKKKKKKRRK..',
      '..KKK.KFFK.KKK..',
      '......FYYF......',
      '.......FF.......',
    ], { K: '#1b1b2f', R: '#e63946', W: '#f1f1f1', B: '#4cc9f0', F: '#f77f00', Y: '#ffd166' });
    return c;
  },

  'pixel-alien'() {
    const c = canvas('#1a1446');
    stars(c, 35, 99);
    sprite(c, [
      '................',
      '................',
      '................',
      '....G......G....',
      '.....G....G.....',
      '....GGGGGGGG....',
      '...GGGGGGGGGG...',
      '..GGWWGGGGWWGG..',
      '..GGWKGGGGWKGG..',
      '.GGGGGGGGGGGGGG.',
      '.GGGGGKKKKGGGGG.',
      '.GG.GGGGGGGG.GG.',
      '.G..GG....GG..G.',
      '...GG......GG...',
      '................',
      '................',
    ], { G: '#7bf1a8', W: '#ffffff', K: '#0a0820' });
    return c;
  },

  pizza() {
    const c = canvas('#fff4d6');
    for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 0 : 8; x < S; x += 16) rect(c, x, y, 8, 8, '#ffe9b3');
    sprite(c, [
      '................',
      '.KKKKKKKKKKKKKK.',
      '.KCCCCCCCCCCCCK.',
      '.KYYYYYYYYYYYYK.',
      '..KYRRYYYYYYYK..',
      '..KYRRYYYYRRYK..',
      '...KYYYYYRRYK...',
      '...KYYRRYYYYK...',
      '....KYRRYYYK....',
      '....KYYYYYRK....',
      '.....KYYYRK.....',
      '.....KYYYYK.....',
      '......KYYK......',
      '......KYYK......',
      '.......KK.......',
      '................',
    ], { K: '#5a2d0c', C: '#c47a2c', Y: '#ffd166', R: '#d62828' });
    return c;
  },

  coffee() {
    const c = canvas('#d4a373');
    sprite(c, [
      '................',
      '.....S...S......',
      '......S...S.....',
      '.....S...S......',
      '......S...S.....',
      '................',
      '..KKKKKKKKKK....',
      '..KBBBBBBBBK....',
      '..KWWWWWWWWKKK..',
      '..KWWWWWWWWK.K..',
      '..KWWWWWWWWK.K..',
      '..KWWWWWWWWKKK..',
      '..KWWWWWWWWK....',
      '...KWWWWWWK.....',
      '.KKKKKKKKKKKKK..',
      '................',
    ], { K: '#3b2416', B: '#6f4e37', W: '#fffaf2', S: '#fffaf2' }, 4, 4, 0);
    return c;
  },

  'potted-flower'() {
    const c = canvas('#d8f3dc');
    rect(c, 0, 56, S, 8, '#b7e4c7');
    sprite(c, [
      '................',
      '......PPPP......',
      '.....PPPPPP.....',
      '.....PPYYPP.....',
      '.....PPYYPP.....',
      '.....PPPPPP.....',
      '......PPPP......',
      '.......GG.......',
      '...LL..GG..LL...',
      '....LLLGGLLL....',
      '......LGGL......',
      '....KKKKKKKK....',
      '....KTTTTTTK....',
      '.....KTTTTK.....',
      '.....KTTTTK.....',
      '......KKKK......',
    ], { P: '#ff6fb5', Y: '#ffd23f', G: '#2d6a4f', L: '#52b788', K: '#6b3e26', T: '#bc6c25' });
    return c;
  },
};

// ---------- animated samples (GIF) ----------
// Each entry: { frames, delay (1/100 s), draw(t) → canvas }
const CAT = (closed) => [
  '................',
  '.K............K.',
  '.KK..........KK.',
  '.KOK........KOK.',
  '.KOOKKKKKKKKOOK.',
  '.KOOOOOOOOOOOOK.',
  'KOOOOOOOOOOOOOOK',
  closed ? 'KOOOOOOOOOOOOOOK' : 'KOOGGOOOOOOGGOOK',
  closed ? 'KOKKKOOOOOOKKKOK' : 'KOOGKOOOOOOKGOOK',
  'KWWOOOOPPOOOOWWK',
  'KWWWWOKOOKOWWWWK',
  '.KWWWWKKKKWWWWK.',
  '..KWWWWWWWWWWK..',
  '...KKWWWWWWKK...',
  '.....KKKKKK.....',
  '................',
];

const animated = {
  'rolling-waves': {
    frames: 12, delay: 10,
    draw(t) {
      const c = canvas();
      rect(c, 0, 0, S, 28, vgrad(0, 28, ['#ff9ec7', '#ffd6a5'], 5));
      disc(c, 46, 22, 8, '#fff3b0');
      rect(c, 0, 28, S, 36, vgrad(28, 64, ['#3a86c8', '#14275c'], 6));
      const phase = (t / 12) * Math.PI * 2;
      [31, 38, 46, 55].forEach((base, k) => {
        for (let x = 0; x < S; x++) {
          const y = base + Math.round((1.5 + k * 0.5) * Math.sin(((x * 2 * Math.PI) / 32) * (k % 2 ? 1 : 0.5) + phase * (k % 2 ? 1 : -1) + k));
          set(c, x, y, '#ffffff');
          set(c, x, y + 1, '#9fd8f5');
        }
      });
      return c;
    },
  },

  'rocket-flight': {
    frames: 16, delay: 6,
    draw(t) {
      const c = canvas('#0b1026');
      const r = rng(5);
      for (let i = 0; i < 45; i++) {
        const x = Math.floor(r() * S), y0 = Math.floor(r() * S), speed = r() < 0.5 ? 4 : 8;
        const y = (y0 + t * speed) % S;
        set(c, x, y, speed === 8 ? '#ffffff' : '#6c7bb8');
        if (speed === 8) set(c, x, y - 1, '#3d4a80');
      }
      const flame = t % 2
        ? ['..KKK.KFFK.KKK..', '......FYYF......', '.......FF.......']
        : ['..KKK.KFFK.KKK..', '.....FFYYFF.....', '......FYYF......'];
      sprite(c, [
        '.......KK.......',
        '......KRRK......',
        '.....KRRRRK.....',
        '.....KWWWWK.....',
        '....KWWWWWWK....',
        '....KWWKKWWK....',
        '....KWKBBKWK....',
        '....KWKBBKWK....',
        '....KWWKKWWK....',
        '....KWWWWWWK....',
        '...KRKWWWWKRK...',
        '..KRRKWWWWKRRK..',
        '..KRRKKKKKKRRK..',
        ...flame,
      ], { K: '#1b1b2f', R: '#ff5fa8', W: '#f1f1f1', B: '#4cc9f0', F: '#f77f00', Y: '#ffd166' }, 4, 0, t % 4 < 2 ? 0 : -1);
      return c;
    },
  },

  'rain-cloud': {
    frames: 8, delay: 6,
    draw(t) {
      const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#2b3045', '#3f4a66'], 5));
      const r = rng(11);
      for (let i = 0; i < 16; i++) {
        const x = 10 + Math.floor(r() * 44), y0 = Math.floor(r() * 32);
        const y = 26 + ((y0 + t * 4) % 32);
        rect(c, x, y, 1, 3, '#8ecae6');
      }
      for (const [x, y, rr] of [[18, 20, 9], [30, 14, 11], [43, 19, 9], [25, 23, 7], [37, 23, 8]]) disc(c, x, y, rr, '#cfd8e3');
      for (const [x, y, rr] of [[28, 11, 6], [40, 16, 4]]) disc(c, x, y, rr, '#eef3f8');
      rect(c, 9, 24, 46, 5, '#cfd8e3');
      rect(c, 0, 60, S, 4, '#262b3d');
      if (t % 4 === 0) { set(c, 20 + t * 3, 59, '#8ecae6'); set(c, 19 + t * 3, 59, '#8ecae6'); set(c, 21 + t * 3, 59, '#8ecae6'); }
      return c;
    },
  },

  'cat-blink': {
    frames: 12, delay: 12,
    draw(t) {
      const c = canvas('#ffc8dd');
      for (let y = 0; y < S; y += 8) rect(c, 0, y, S, 4, '#ffb3d1');
      sprite(c, CAT(t === 9 || t === 10), { K: '#2b1d14', O: '#f4a259', W: '#fff8f0', G: '#3ddc97', P: '#ff5fa8' });
      return c;
    },
  },

  'beating-heart': {
    frames: 10, delay: 7,
    draw(t) {
      const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#3a1d4d', '#1e1030'], 6));
      const pulse = [0, 2, 4, 2, 0, 1, 2, 1, 0, 0][t];
      const inside = (x, y, s) => {
        const u = (x + 0.5 - 32) / s, v = -(y + 0.5 - 33) / s;
        return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
      };
      const s = 20 + pulse;
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          if (inside(x, y, s + 3) && !inside(x, y, s) && pulse >= 2) set(c, x, y, '#5a1f4f');
          if (inside(x, y, s)) set(c, x, y, inside(x, y, s - 2) ? '#ff3d7f' : '#a3003c');
        }
      disc(c, 22 - pulse / 2, 22 - pulse / 2, 3 + pulse / 3, '#ffc2d6');
      return c;
    },
  },
};

mkdirSync(OUT, { recursive: true });
for (const [name, draw] of Object.entries(images)) {
  writeFileSync(join(OUT, `${name}.png`), encodePng(draw().d, S, S));
  console.log(`✓ images/${name}.png`);
}
for (const [name, { frames, delay, draw }] of Object.entries(animated)) {
  const list = Array.from({ length: frames }, (_, t) => draw(t).d);
  writeFileSync(join(OUT, `${name}.gif`), encodeGif(list, S, S, delay));
  console.log(`✓ images/${name}.gif (${frames} frames)`);
}
