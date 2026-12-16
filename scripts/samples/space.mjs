// Space: planets, moon, galaxy, UFO, comet, rocket launch.
import { S, TAU, blend, canvas, compose, disc, ellipse, hash, layer, line, outline, poly, rect, rng, set, shade, twinkle, vgrad } from './lib.mjs';
import { cloud, sphere } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['space', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['space', ...tags], draw });
const night = (seed, t = 0, frames = 2) => { const c = canvas('#05060f'); twinkle(c, 45, seed, t, frames, 64, '#ffffff', '#4b5578'); return c; };

const noise = (x, y, s) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const sm = (v) => v * v * (3 - 2 * v);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * sm(xf) + (c - a) * sm(yf) + (a - b - c + d) * sm(xf) * sm(yf);
};
/** Longitude-periodic texture: wraps every 2π so spinning planets loop seamlessly. */
const lonNoise = (lon, lat, s, k = 4) => noise(((lon / TAU) * 8 + 16) % 8, lat * k + 8, s) * 0.65 + noise(((lon / TAU) * 16 + 32) % 16, lat * k * 2 + 8, s + 1) * 0.35;
const earthTex = (rot) => (lon, lat) => { const n = lonNoise(lon + rot, lat, 3); return Math.abs(lat) > 1.25 ? '#f8fafc' : n > 0.62 ? '#65a30d' : n > 0.56 ? '#84cc16' : n > 0.52 ? '#fde68a' : '#2563eb'; };
const marsTex = (rot) => (lon, lat) => { const n = lonNoise(lon + rot, lat, 9, 5); return Math.abs(lat) > 1.3 ? '#fde4d0' : n > 0.6 ? '#9a3412' : n > 0.45 ? '#c2410c' : '#ea580c'; };

export default [
  anim('moon-phases', 'Moon Phases', ['moon', 'night', 'sky', 'astronomy'], 8, 40, (t) => {
    const c = night(5);
    const ph = Math.PI + (t / 8) * TAU; // frame 0 = full moon
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const nx = (x + 0.5 - 32) / 20, ny = (y + 0.5 - 32) / 20; if (nx * nx + ny * ny > 1) continue;
      const nz = Math.sqrt(1 - nx * nx - ny * ny);
      const lit = -Math.sin(ph) * nx + -Math.cos(ph) * nz > 0;
      const crater = hash(Math.floor(x / 3), Math.floor(y / 3), 4) > 0.82;
      set(c, x, y, lit ? (crater ? '#d6d3c4' : '#f5f1dc') : crater ? '#1f2233' : '#2a2e44');
    }
    return c;
  }),
  anim('spinning-earth', 'Spinning Earth', ['earth', 'planet', 'world', 'globe'], 24, 10, (t) => {
    const c = night(8); disc(c, 32, 32, 23, '#1e3a8a'); sphere(c, 32, 32, 22, earthTex((t / 24) * TAU));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 32); if (d > 22 && d < 24) blend(c, x, y, '#7dd3fc', 0.5); }
    return c;
  }),
  anim('spinning-mars', 'Spinning Red Planet', ['mars', 'planet', 'red'], 24, 10, (t) => {
    const c = night(9); sphere(c, 32, 32, 21, marsTex((t / 24) * TAU)); return c;
  }),
  anim('comet', 'Comet', ['comet', 'stars', 'astronomy'], 16, 6, (t) => {
    const c = night(12, t, 8);
    const k = ((t + 6) % 16) / 16, hx = -6 + k * 76, hy = 8 + k * 44;
    for (let i = 0; i < 26; i++) { const x = hx - i * 1.4, y = hy - i * 0.8, w = 2.6 - i * 0.09; for (let dy = -w; dy <= w; dy++) blend(c, x, y + dy, i < 6 ? '#e0f2fe' : '#7dd3fc', Math.max(0.25, 1 - i / 26)); }
    disc(c, hx, hy, 3, '#ffffff'); return c;
  }),
  anim('ufo', 'UFO', ['ufo', 'alien', 'sci-fi', 'retro'], 12, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0f172a', '#312e81'], 6)); twinkle(c, 30, 2, t, 6, 48);
    rect(c, 0, 56, S, 8, '#14532d'); for (let x = 0; x < S; x += 5) set(c, x, 55, '#166534');
    const y = 22 + Math.round(Math.sin((t / 12) * TAU) * 2);
    for (let yy = y + 6; yy < 56; yy++) { const w = 4 + (yy - y) * 0.35; for (let x = -w; x <= w; x++) blend(c, 32 + x, yy, '#bef264', t % 2 ? 0.35 : 0.25); }
    const l = layer();
    ellipse(l, 32, y - 2, 9, 7, '#7dd3fc'); ellipse(l, 32, y + 3, 22, 6, '#94a3b8'); ellipse(l, 32, y + 1, 22, 3, '#cbd5e1');
    outline(l, '#0f172a'); compose(c, l);
    disc(c, 29, y - 5, 2, '#e0f2fe');
    for (let i = 0; i < 6; i++) disc(c, 16 + i * 6.4, y + 4, 1.4, (i + t) % 3 === 0 ? '#facc15' : (i + t) % 3 === 1 ? '#ff5fa8' : '#4ade80');
    return c;
  }),
  anim('spiral-galaxy', 'Spiral Galaxy', ['galaxy', 'stars', 'astronomy', 'cosmos'], 16, 8, (t) => {
    const c = canvas('#03030b'); twinkle(c, 25, 14, t, 8);
    const r = rng(4), rot = (t / 16) * Math.PI; // 2 arms → 180° symmetry loops
    for (let i = 0; i < 1500; i++) {
      const arm = i % 2, d = Math.pow(r(), 0.7) * 26, a = arm * Math.PI + d * 0.22 + (r() - 0.5) * (0.9 - d / 40) + rot;
      const x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d * 0.62;
      blend(c, x, y, d < 6 ? '#fff7d6' : d < 14 ? '#f0abfc' : '#818cf8', d < 6 ? 1 : 0.75);
    }
    disc(c, 32, 32, 3, '#fffbeb'); return c;
  }),
  anim('rocket-launch', 'Rocket Launch', ['rocket', 'launch', 'nasa', 'sci-fi'], 24, 6, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0c4a6e', '#7dd3fc'], 7));
    const ry = 30 - Math.max(0, t - 6) ** 1.6 * 0.55;
    rect(c, 0, 58, S, 6, '#475569'); rect(c, 44, 20, 3, 38, '#64748b'); for (let y = 22; y < 56; y += 4) line(c, 44, y, 40, y + 4, '#64748b');
    for (let i = 0; i < 10; i++) { const k = (t + i * 2) % 20; if (t > 2) disc(c, 32 + (i % 2 ? 1 : -1) * k * 0.9, 56 - k * 0.3, 3 + k * 0.25, k < 12 ? '#f1f5f9' : '#cbd5e1'); }
    const l = layer();
    poly(l, [[28, ry + 4], [32, ry - 8], [36, ry + 4]], '#ef4444'); rect(l, 28, ry + 4, 9, 18, '#f8fafc');
    poly(l, [[28, ry + 14], [23, ry + 24], [28, ry + 22]], '#ef4444'); poly(l, [[37, ry + 14], [42, ry + 24], [37, ry + 22]], '#ef4444');
    disc(l, 32.5, ry + 10, 2.5, '#38bdf8'); outline(l, '#1e293b'); compose(c, l);
    if (t > 3) for (let y = 0; y < 8 + (t % 2) * 2; y++) { const w = Math.max(0, 3 - y * 0.35); rect(c, 32.5 - w, ry + 23 + y, w * 2 + 1, 1, y < 3 ? '#fff7ae' : '#fb923c'); }
    return c;
  }),

  still('ringed-planet', 'Ringed Planet', ['planet', 'saturn', 'astronomy'], () => {
    const c = night(31);
    const ring = (front) => { for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = (x + 0.5 - 32) / 30, v = (y + 0.5 - 33) / 8; const d = u * u + v * v; if (d < 1 && d > 0.45 && (front ? y >= 33 : y < 33)) set(c, x, y, d > 0.8 ? '#a16207' : d > 0.62 ? '#facc15' : '#fde68a'); } };
    ring(false);
    sphere(c, 32, 33, 15, (lon, lat) => ['#fbbf24', '#f59e0b', '#fde68a', '#d97706'][Math.floor((lat + 1.6) * 3) % 4]);
    ring(true); return c;
  }),
  still('planet-earth', 'Planet Earth', ['earth', 'planet', 'world', 'globe'], () => {
    const c = night(32); sphere(c, 32, 32, 24, earthTex(1));
    cloud(c, 22, 18, 3, '#f8fafc', '#cbd5e1'); cloud(c, 44, 40, 3, '#f8fafc', '#cbd5e1'); return c;
  }),
  still('full-moon', 'Full Moon', ['moon', 'night', 'sky', 'astronomy'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#020617', '#172554'], 6)); twinkle(c, 30, 33, 0, 2);
    for (let r = 28; r > 24; r -= 2) disc(c, 32, 32, r, r > 26 ? '#0f1d3d' : '#1e2c52');
    sphere(c, 32, 32, 22, (lon, lat, x, y) => (noise(x / 5, y / 5, 7) > 0.62 ? '#c9c4b0' : '#f2edd7'), [0, 0, 1]);
    for (const [x, y, r] of [[24, 24, 3], [38, 36, 4], [30, 42, 2], [42, 22, 2]]) { disc(c, x, y, r, '#cfc9b3'); disc(c, x + 0.5, y + 0.5, r - 1, '#bdb6a0'); }
    return c;
  }),
  still('satellite', 'Satellite', ['satellite', 'technology', 'orbit'], () => {
    const c = night(34);
    sphere(c, 54, 62, 22, earthTex(2));
    const l = layer();
    for (const s of [-1, 1]) { rect(l, 32 + s * 15 - 7, 26, 14, 10, '#1d4ed8'); }
    rect(l, 25, 30, 14, 2, '#94a3b8'); rect(l, 27, 23, 10, 16, '#e2e8f0'); disc(l, 32, 20, 5, '#cbd5e1'); rect(l, 31, 12, 2, 4, '#94a3b8');
    outline(l, '#0f172a'); compose(c, l);
    for (const s of [-1, 1]) for (let x = 0; x < 14; x += 3) rect(c, 32 + s * 15 - 7 + x, 26, 1, 10, '#60a5fa');
    disc(c, 32, 11, 1.5, '#ef4444'); return c;
  }),
  still('nebula', 'Nebula', ['nebula', 'galaxy', 'cosmos', 'colorful', 'astronomy'], () => {
    const c = canvas('#05030f');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const n = noise(x / 15, y / 15, 21) * 0.7 + noise(x / 7, y / 7, 22) * 0.3 - Math.hypot(x - 32, y - 32) / 160, m = noise(x / 20 + 5, y / 20, 23);
      if (n > 0.3) set(c, x, y, n > 0.56 ? (m > 0.5 ? '#f9a8d4' : '#a5b4fc') : n > 0.46 ? (m > 0.5 ? '#db2777' : '#6366f1') : n > 0.38 ? (m > 0.5 ? '#86198f' : '#3730a3') : m > 0.5 ? '#3b0764' : '#172554');
    }
    twinkle(c, 40, 40, 0, 2); for (const [x, y] of [[20, 18], [44, 40]]) { set(c, x, y, '#ffffff'); set(c, x - 1, y, '#bae6fd'); set(c, x + 1, y, '#bae6fd'); set(c, x, y - 1, '#bae6fd'); set(c, x, y + 1, '#bae6fd'); }
    return c;
  }),
];
