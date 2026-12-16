// Tiny pixel-art drawing library for 64×64 canvases (RGBA, Uint8Array).
// Colors are '#rrggbb' strings. `col` arguments may also be functions (x, y) → color.
export const S = 64;
export const TAU = Math.PI * 2;

// ---------- color ----------
const hexCache = new Map();
export const hex = (h) => {
  let v = hexCache.get(h);
  if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); hexCache.set(h, v); }
  return v;
};
export const toHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const lerp = (a, b, t) => { const A = hex(a), B = hex(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
export const shade = (c, f) => (f >= 0 ? lerp(c, '#ffffff', f) : lerp(c, '#000000', -f));
export function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return toHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}
/** Palette of n colors interpolated along stops (cyclic = wraps back to first stop). */
export function palette(stops, n, cyclic = false) {
  const st = cyclic ? [...stops, stops[0]] : stops;
  return Array.from({ length: n }, (_, i) => {
    const t = (i / (cyclic ? n : n - 1)) * (st.length - 1);
    const k = Math.min(st.length - 2, Math.floor(t));
    return lerp(st[k], st[k + 1], t - k);
  });
}

// ---------- canvas ----------
export function canvas(bg) {
  const c = { d: new Uint8Array(S * S * 4) };
  if (bg) rect(c, 0, 0, S, S, bg);
  return c;
}
const paint = (col, x, y) => (typeof col === 'function' ? col(x, y) : col);
export function set(c, x, y, col) {
  x = Math.floor(x); y = Math.floor(y);
  if (!col || x < 0 || y < 0 || x >= S || y >= S) return;
  const [r, g, b] = hex(col), i = (y * S + x) * 4;
  c.d[i] = r; c.d[i + 1] = g; c.d[i + 2] = b; c.d[i + 3] = 255;
}
export function get(c, x, y) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= S || y >= S) return null;
  const i = (y * S + x) * 4;
  return c.d[i + 3] ? toHex([c.d[i], c.d[i + 1], c.d[i + 2]]) : null;
}
/** Blend a color over the existing pixel; alpha is quantized to 1/4 steps (keeps GIF palettes small). */
export function blend(c, x, y, col, a) {
  a = Math.round(Math.max(0, Math.min(1, a)) * 4) / 4;
  if (a <= 0) return;
  const cur = get(c, x, y);
  set(c, x, y, cur ? lerp(cur, col, a) : col);
}
export function fill(c, fn) { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) set(c, x, y, fn(x, y)); }
export function rect(c, x0, y0, w, h, col) {
  for (let y = Math.max(0, Math.floor(y0)); y < Math.min(S, y0 + h); y++)
    for (let x = Math.max(0, Math.floor(x0)); x < Math.min(S, x0 + w); x++) set(c, x, y, paint(col, x, y));
}
export function disc(c, cx, cy, r, col) {
  for (let y = Math.max(0, Math.floor(cy - r - 1)); y <= Math.min(S - 1, cy + r + 1); y++)
    for (let x = Math.max(0, Math.floor(cx - r - 1)); x <= Math.min(S - 1, cx + r + 1); x++)
      if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) set(c, x, y, paint(col, x, y));
}
export function ellipse(c, cx, cy, rx, ry, col) {
  if (rx <= 0 || ry <= 0) return;
  for (let y = Math.max(0, Math.floor(cy - ry - 1)); y <= Math.min(S - 1, cy + ry + 1); y++)
    for (let x = Math.max(0, Math.floor(cx - rx - 1)); x <= Math.min(S - 1, cx + rx + 1); x++)
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) set(c, x, y, paint(col, x, y));
}
/** Ring / arc between radii r0..r1, optionally limited to angles a0..a1 (radians, 0 = right, clockwise). */
export function arc(c, cx, cy, r0, r1, col, a0 = 0, a1 = TAU) {
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.hypot(dx, dy);
      if (d < r0 || d > r1) continue;
      let a = Math.atan2(dy, dx); if (a < 0) a += TAU;
      const inRange = a0 <= a1 ? a >= a0 && a <= a1 : a >= a0 || a <= a1;
      if (inRange) set(c, x, y, paint(col, x, y));
    }
}
export function poly(c, pts, col) {
  const ys = pts.map((p) => p[1]);
  const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(S - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) set(c, x, y, paint(col, x, y));
  }
}
export function line(c, x0, y0, x1, y1, col, w = 1) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    if (w <= 1) set(c, x, y, paint(col, x, y));
    else rect(c, Math.round(x - w / 2), Math.round(y - w / 2), w, w, col);
  }
}
/** n-pointed star polygon. */
export function star(c, cx, cy, r1, r2, n, rot, col) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1, a = rot - Math.PI / 2 + (i * Math.PI) / n;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  poly(c, pts, col);
}
export function vgrad(y0, y1, stops, bands = 8) {
  const pal = palette(stops, bands);
  return (_x, y) => pal[Math.max(0, Math.min(bands - 1, Math.floor(((y - y0) / (y1 - y0)) * bands)))];
}
export function terrain(c, h, col) {
  for (let x = 0; x < S; x++) for (let y = Math.max(0, Math.round(h(x))); y < S; y++) set(c, x, y, paint(col, x, y));
}
export function sprite(c, rows, pal, scale = 4, ox = 0, oy = 0) {
  rows.forEach((row, y) => {
    if (row.length !== rows[0].length) throw new Error(`sprite row ${y} has length ${row.length}`);
    [...row].forEach((ch, x) => {
      if (ch === '.' || ch === ' ') return;
      if (!pal[ch]) throw new Error(`no palette entry for "${ch}"`);
      rect(c, ox + x * scale, oy + y * scale, scale, scale, pal[ch]);
    });
  });
}

// ---------- layers ----------
export const layer = () => canvas();
export function compose(dst, src, dx = 0, dy = 0) {
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (src.d[i + 3]) set(dst, x + dx, y + dy, toHex([src.d[i], src.d[i + 1], src.d[i + 2]]));
    }
}
/** Adds a 1px outline around all opaque pixels of a layer. */
export function outline(l, col, diagonal = false) {
  const add = [];
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      if (l.d[(y * S + x) * 4 + 3]) continue;
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], ...(diagonal ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [])];
      if (nb.some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < S && Y < S && l.d[(Y * S + X) * 4 + 3]; })) add.push([x, y]);
    }
  for (const [x, y] of add) set(l, x, y, col);
  return l;
}
/** Rotate a layer around (cx, cy) by angle (radians), nearest neighbour. */
export function rotate(l, ang, cx = 32, cy = 32) {
  const out = layer(), cs = Math.cos(-ang), sn = Math.sin(-ang);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const sx = Math.floor(cx + dx * cs - dy * sn), sy = Math.floor(cy + dx * sn + dy * cs);
      const col = get(l, sx, sy);
      if (col) set(out, x, y, col);
    }
  return out;
}
export function shift(l, dx, dy, wrap = true) {
  const out = layer();
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      let sx = x - dx, sy = y - dy;
      if (wrap) { sx = ((sx % S) + S) % S; sy = ((sy % S) + S) % S; }
      const col = get(l, sx, sy);
      if (col) set(out, x, y, col);
    }
  return out;
}

// ---------- randomness / misc ----------
export function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(x, y, s = 0) {
  let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function stars(c, n, seed, maxY = S, colors = ['#ffffff', '#9fb4ff', '#ffe9a8']) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) set(c, r() * S, r() * maxY, colors[Math.floor(r() * colors.length)]);
}
/** Twinkling stars: same positions every frame, brightness depends on frame t. */
export function twinkle(c, n, seed, t, frames, maxY = S, col = '#ffffff', dim = '#5a6490') {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * S, y = r() * maxY, ph = Math.floor(r() * frames);
    const on = (t + ph) % frames < frames / 2;
    set(c, x, y, on ? col : dim);
  }
}
/** 3×5 pixel font (A–Z, 0–9, a few symbols). */
const FONT = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
  K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
  P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001010010', 8: '111101111101111', 9: '111101111001111',
  '!': '010010010000010', '?': '111001011000010', '.': '000000000000010', ':': '000010000010000', '-': '000000111000000',
  '+': '000010111010000', '/': '001001010100100', "'": '010010000000000', '<': '001010100010001', '>': '100010001010100',
  ' ': '000000000000000', '%': '101001010100101', '*': '000101010101000',
};
export function glyph(c, ch, x, y, col, scale = 1) {
  const g = FONT[ch] ?? FONT[String(ch).toUpperCase()] ?? FONT['?'];
  for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') rect(c, x + i * scale, y + j * scale, scale, scale, col);
}
export const textWidth = (str, scale = 1, gap = 1) => str.length * (3 + gap) * scale - gap * scale;
/** Draw text; x = 'center' centers it horizontally. Optional shadow color. */
export function text(c, str, x, y, col, scale = 1, { gap = 1, shadow } = {}) {
  if (x === 'center') x = Math.floor((S - textWidth(str, scale, gap)) / 2);
  [...str].forEach((ch, k) => {
    const gx = x + k * (3 + gap) * scale;
    if (shadow) glyph(c, ch, gx + scale, y + scale, shadow, scale);
    glyph(c, ch, gx, y, col, scale);
  });
}
