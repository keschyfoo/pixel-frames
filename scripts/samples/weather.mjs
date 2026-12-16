// Weather icons and scenes.
import { S, TAU, canvas, disc, ellipse, hash, rect, rng, set, shade, twinkle, vgrad } from './lib.mjs';
import { bolt, cloud, drop, snowflake, sparkle, sun } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['weather', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['weather', 'icon', ...tags], draw });

const sky = (c, top = '#5fa8ff', bottom = '#bfe3ff') => rect(c, 0, 0, S, S, vgrad(0, 64, [top, bottom], 6));
const grey = (c) => rect(c, 0, 0, S, S, vgrad(0, 64, ['#3d4a63', '#6b7a96'], 6));

/** Raindrops with a seamless period: y advances `speed` px per frame, period = frames * speed. */
function rain(c, t, frames, { n = 26, speed = 4, y0 = 30, period, col = '#8ecae6', seed = 1, slant = 1, len = 4 } = {}) {
  const r = rng(seed), P = period ?? frames * speed;
  for (let i = 0; i < n; i++) {
    const x = r() * 70 - 3, off = r() * P;
    const y = y0 + ((off + t * speed) % P);
    if (y < S + 4) drop(c, x - ((y - y0) * slant) / 6, y, col, len);
  }
}
function snow(c, t, frames, { n = 40, speed = 2, seed = 4, y0 = 0, big = false } = {}) {
  const r = rng(seed), P = frames * speed;
  const period = Math.max(P, S - y0);
  for (let i = 0; i < n; i++) {
    const x0 = r() * S, off = r() * period, ph = r() * TAU, s = r();
    const y = y0 + ((off + t * speed * (period / P)) % period);
    const x = x0 + Math.sin(ph + (t / frames) * TAU) * 2;
    if (big && s > 0.75) { set(c, x, y, '#ffffff'); set(c, x + 1, y, '#ffffff'); set(c, x, y + 1, '#ffffff'); set(c, x + 1, y + 1, '#ffffff'); }
    else set(c, x, y, s > 0.4 ? '#ffffff' : '#c9d6ea');
  }
}

export default [
  // ---- animated ----
  anim('sun-rays', 'Shining Sun', ['sun', 'sunny', 'summer', 'icon'], 8, 10, (t) => {
    const c = canvas(); sky(c);
    sun(c, 32, 32, 13, { n: 12, rot: (t / 8) * (TAU / 12), len: 8 + (t % 2), gap: 3 });
    return c;
  }),
  anim('heavy-rain', 'Heavy Rain', ['rain', 'rainy', 'cloud', 'storm'], 8, 6, (t) => {
    const c = canvas(); grey(c);
    rain(c, t, 8, { n: 34, speed: 5, y0: 24, period: 40, seed: 3 });
    cloud(c, 30, 16, 17, '#dfe6ef', '#9aa7bb');
    rect(c, 0, 60, S, 4, '#2c3546');
    if (t % 4 === 1) for (const x of [12, 40]) { set(c, x - 2, 59, '#8ecae6'); set(c, x + 2, 59, '#8ecae6'); }
    return c;
  }),
  anim('snowfall', 'Snowfall', ['snow', 'snowy', 'winter', 'cold'], 32, 8, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#1b2a4a', '#4a6491'], 6));
    snow(c, t, 32, { n: 55, speed: 2, big: true });
    ellipse(c, 32, 70, 46, 14, '#eef4fb');
    return c;
  }),
  anim('thunderstorm', 'Thunderstorm', ['storm', 'lightning', 'thunder', 'rain', 'cloud'], 12, 7, (t) => {
    const flash = t === 3 || t === 5;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, flash ? ['#8a94b8', '#c7cde3'] : ['#1f2433', '#3a4257'], 6));
    rain(c, t, 12, { n: 30, speed: 5, y0: 26, period: 60, seed: 8, col: '#7d9cc2' });
    if (t >= 3 && t <= 5) bolt(c, 26, 26, 22, '#fff27a', '#ffb703');
    cloud(c, 32, 17, 18, flash ? '#e8ecf5' : '#6e7891', flash ? '#b9c1d6' : '#454d61');
    return c;
  }),
  anim('windy-clouds', 'Windy Day', ['wind', 'windy', 'cloud', 'sky'], 32, 7, (t) => {
    const c = canvas(); sky(c);
    for (const [y, s, off, sp] of [[16, 9, 0, 2], [36, 12, 30, 2], [52, 7, 50, 4]]) {
      const x = ((off + t * sp) % 96) - 16;
      cloud(c, x, y, s); cloud(c, x - 96 + 0, y, s);
    }
    for (const [y, off] of [[26, 5], [44, 37]]) { const x = ((off + t * 4) % 96) - 20; rect(c, x, y, 14, 1, '#ffffff'); rect(c, x + 6, y + 3, 10, 1, '#e6f1ff'); }
    return c;
  }),
  anim('partly-cloudy', 'Partly Cloudy', ['cloud', 'sun', 'sunny', 'icon'], 24, 8, (t) => {
    const c = canvas(); sky(c);
    sun(c, 38, 24, 11, { n: 10, rot: (t / 24) * (TAU / 10) * 2, len: 6 });
    cloud(c, 24 + Math.round(Math.sin((t / 24) * TAU) * 5), 40, 14);
    return c;
  }),
  anim('foggy-forest', 'Foggy Forest', ['fog', 'mist', 'forest', 'nature', 'calm'], 32, 9, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#a9b4c2', '#d7dde4'], 5));
    const tree = (x, base, h, col) => { for (let i = 0; i < h; i++) { const w = Math.floor((i / h) * 6); rect(c, x - w, base - h + i, w * 2 + 1, 1, col); } };
    for (let i = 0; i < 7; i++) tree(5 + i * 9, 50, 26 + (i % 3) * 4, '#8995a4');
    for (let i = 0; i < 5; i++) tree(10 + i * 13, 62, 32 + (i % 2) * 5, '#56606d');
    for (const [y, off, w] of [[30, 0, 30], [44, 20, 40], [56, 45, 34]]) {
      for (const k of [0, 1]) { const x = ((off + t * 2) % 64) - 64 * k; rect(c, x, y, w, 3, '#e8ecf0'); rect(c, x + 4, y - 1, w - 8, 1, '#dde2e8'); rect(c, x + 64, y, w, 3, '#e8ecf0'); }
    }
    return c;
  }),
  anim('rainbow-sparkle', 'Sparkling Rainbow', ['rainbow', 'sky', 'colorful', 'magic'], 12, 9, (t) => {
    const c = canvas(); sky(c, '#7ec8f7', '#e0f4ff');
    const cols = ['#e63946', '#f77f00', '#fcbf49', '#52b788', '#4895ef', '#7b2cbf'];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 56); if (d >= 12 && d < 30) set(c, x, y, cols[Math.floor((30 - d) / 3)]); }
    cloud(c, 9, 54, 8); cloud(c, 55, 54, 8);
    const r = rng(5);
    for (let i = 0; i < 6; i++) { const x = 6 + r() * 52, y = 6 + r() * 30, ph = Math.floor(r() * 12); const k = (t + ph) % 12; if (k < 4) sparkle(c, x, y, k < 2 ? 2 : 1, '#ffffff'); }
    return c;
  }),

  // ---- static icons ----
  still('sunny', 'Sunny', ['sun', 'summer'], () => { const c = canvas(); sky(c); sun(c, 32, 32, 14, { n: 8, len: 9 }); return c; }),
  still('cloudy', 'Cloudy', ['cloud', 'sky'], () => { const c = canvas(); sky(c, '#8fb4dd', '#d2e2f2'); cloud(c, 22, 24, 11, '#eef2f7', '#b9c4d3'); cloud(c, 36, 38, 16); return c; }),
  still('rainy', 'Rainy', ['rain', 'cloud'], () => { const c = canvas(); grey(c); rain(c, 0, 1, { n: 16, speed: 0, y0: 34, period: 26, seed: 2, len: 5 }); cloud(c, 32, 22, 17, '#e1e7ef', '#9aa7bb'); return c; }),
  still('snowy', 'Snowy', ['snow', 'winter', 'cold'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#3f5a85', '#8aa6cf'], 6));
    cloud(c, 32, 20, 16, '#f3f6fb', '#b8c6db');
    for (const [x, y] of [[16, 42], [32, 50], [48, 42], [24, 58], [41, 59]]) snowflake(c, x, y, 4);
    return c;
  }),
  still('stormy', 'Stormy', ['storm', 'lightning', 'thunder'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#252a3a', '#4a5370'], 6));
    bolt(c, 24, 28, 26, '#fff27a', '#ffb703'); cloud(c, 32, 18, 18, '#7b859c', '#4d5568');
    return c;
  }),
  still('clear-night', 'Clear Night', ['night', 'moon', 'stars', 'sky'], () => {
    const g = vgrad(0, 64, ['#050a1f', '#1d2b5c'], 6);
    const c = canvas(); rect(c, 0, 0, S, S, g);
    twinkle(c, 40, 17, 0, 2, 64);
    disc(c, 32, 32, 16, '#fff3c4'); disc(c, 39, 26, 14, g);
    for (const [x, y] of [[26, 24], [22, 36]]) disc(c, x, y, 1.5, '#efe2a8');
    sparkle(c, 50, 46, 2, '#fff3c4'); sparkle(c, 14, 12, 2, '#fff3c4');
    return c;
  }),
];
