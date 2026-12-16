// App-style icons (rounded tiles), some animated.
import { S, TAU, arc, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, rotate, set, shade, star, vgrad } from './lib.mjs';
import { bolt, heart } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['icon', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['icon', ...tags], draw });

function roundRect(c, x, y, w, h, r, col) {
  for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
    const dx = Math.max(x + r - xx - 0.5, 0, xx + 0.5 - (x + w - r)), dy = Math.max(y + r - yy - 0.5, 0, yy + 0.5 - (y + h - r));
    if (dx * dx + dy * dy <= r * r) set(c, xx, yy, typeof col === 'function' ? col(xx, yy) : col);
  }
}
/** Dark background + rounded gradient tile. */
const tile = (top, bottom) => { const c = canvas('#111118'); roundRect(c, 4, 4, 56, 56, 12, vgrad(4, 60, [top, bottom], 6)); return c; };
const W = '#ffffff';

export default [
  ...[['loading-pink', 'Loading Spinner Pink', '#ff5fa8', '#3b0d2a'], ['loading-cyan', 'Loading Spinner Cyan', '#22d3ee', '#062a33']].map(([id, title, col, bg]) =>
    anim(id, title, ['loading', 'spinner', 'tech', 'ui'], 12, 6, (t) => {
      const c = canvas(bg);
      for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 - Math.PI / 2, age = (t - i + 12) % 12; disc(c, 32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20, age === 0 ? 4.5 : Math.max(1.5, 4 - age * 0.4), age < 5 ? shade(col, -age * 0.12) : shade(col, -0.7)); }
      return c;
    })),
  anim('battery-charging', 'Battery Charging', ['battery', 'charging', 'energy', 'tech'], 6, 22, (t) => {
    const c = tile('#1f2937', '#111827');
    const l = layer(); roundRect(l, 12, 20, 36, 24, 3, '#e5e7eb'); roundRect(l, 15, 23, 30, 18, 2, '#111827'); rect(l, 48, 27, 4, 10, '#e5e7eb'); compose(c, l);
    const n = Math.min(5, t + 1);
    for (let i = 0; i < n; i++) rect(c, 17 + i * 5.6, 25, 4.6, 14, n === 5 ? '#22c55e' : n > 2 ? '#facc15' : '#ef4444');
    bolt(c, 26, 22, 18, '#ffffff', '#111827'); return c;
  }),
  anim('wifi-signal', 'Wi-Fi Signal', ['wifi', 'internet', 'network', 'tech'], 5, 20, (t) => {
    const c = tile('#2563eb', '#1e3a8a');
    disc(c, 32, 46, 3.5, t >= 0 ? W : '#3b5bb5');
    for (let i = 0; i < 3; i++) arc(c, 32, 46, 9 + i * 8, 13.5 + i * 8, t > i ? W : '#3b5bb5', 1.25 * Math.PI, 1.75 * Math.PI);
    return c;
  }),
  anim('ticking-clock', 'Ticking Clock', ['clock', 'time', 'watch'], 12, 50, (t) => {
    const c = tile('#f97316', '#c2410c');
    disc(c, 32, 32, 22, '#7c2d12'); disc(c, 32, 32, 20, '#fff7ed');
    for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; const r0 = i % 3 ? 16.5 : 15; line(c, 32 + Math.cos(a) * r0, 32 + Math.sin(a) * r0, 32 + Math.cos(a) * 18, 32 + Math.sin(a) * 18, '#7c2d12', i % 3 ? 1 : 2); }
    line(c, 32, 32, 32 + Math.cos(-Math.PI / 2 + 1.3) * 10, 32 + Math.sin(-Math.PI / 2 + 1.3) * 10, '#1f2937', 3);
    const a = -Math.PI / 2 + (t / 12) * TAU; line(c, 32, 32, 32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16, '#dc2626', 1);
    disc(c, 32, 32, 2, '#1f2937'); return c;
  }),
  anim('hourglass', 'Hourglass', ['hourglass', 'time', 'waiting', 'loading'], 12, 15, (t) => {
    const c = tile('#a78bfa', '#6d28d9');
    rect(c, 18, 10, 28, 4, '#78350f'); rect(c, 18, 50, 28, 4, '#78350f');
    const k = t / 11;
    const top = (y) => 21 - (y - 14) * 0.72, bot = (y) => 2 + (y - 32) * 0.72;
    for (let y = 14; y < 32; y++) { const w = top(y); rect(c, 32 - w, y, w * 2, 1, '#e0e7ff'); if (y > 14 + k * 15) rect(c, 32 - w + 1, y, w * 2 - 2, 1, '#facc15'); }
    for (let y = 32; y < 50; y++) { const w = bot(y); rect(c, 32 - w, y, w * 2, 1, '#e0e7ff'); if (y > 49 - k * 12) rect(c, 32 - w + 1, y, w * 2 - 2, 1, '#facc15'); }
    if (t < 11) rect(c, 31.5, 30, 1, 20 - k * 10, '#facc15');
    return c;
  }),
  anim('ringing-bell', 'Ringing Bell', ['bell', 'notification', 'alarm'], 8, 8, (t) => {
    const c = tile('#facc15', '#ca8a04');
    const l = layer();
    poly(l, [[18, 42], [22, 22], [32, 14], [42, 22], [46, 42]], '#fef3c7'); rect(l, 14, 42, 36, 4, '#fef3c7'); disc(l, 32, 13, 3, '#fef3c7');
    disc(l, 32, 49, 4, '#fde68a'); outline(l, '#713f12');
    const ang = [0, 0.25, 0.35, 0.2, 0, -0.25, -0.35, -0.2][t];
    compose(c, rotate(l, ang, 32, 12));
    if (Math.abs(ang) > 0.2) for (const s of [-1, 1]) { arc(c, 32 + s * 2, 30, 22, 23.5, '#fff7ae', s > 0 ? 1.85 * Math.PI : 0.95 * Math.PI, s > 0 ? 0.05 * Math.PI : 1.15 * Math.PI); }
    return c;
  }),
  anim('new-mail', 'New Mail', ['mail', 'email', 'message', 'notification'], 8, 10, (t) => {
    const c = tile('#38bdf8', '#0369a1');
    const dy = [0, -2, -3, -2, 0, 0, 0, 0][t];
    const l = layer(); rect(l, 12, 20 + dy, 40, 28, '#ffffff'); outline(l, '#0c4a6e'); compose(c, l);
    line(c, 12, 20 + dy, 32, 36 + dy, '#94a3b8', 2); line(c, 52, 20 + dy, 32, 36 + dy, '#94a3b8', 2);
    const r = t % 4 < 2 ? 7 : 6; disc(c, 50, 18 + dy, r + 1, '#0c4a6e'); disc(c, 50, 18 + dy, r, '#ef4444'); rect(c, 49, 14 + dy, 2, 5, W); rect(c, 49, 21 + dy, 2, 2, W);
    return c;
  }),
  anim('heartbeat-monitor', 'Heartbeat Monitor', ['heartbeat', 'health', 'medical', 'ecg', 'heart'], 16, 5, (t) => {
    const c = canvas('#020c08');
    for (let x = 0; x < S; x += 8) for (let y = 0; y < S; y++) set(c, x, y, '#06281a');
    for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x++) set(c, x, y, '#06281a');
    const wave = (u) => { u = ((u % 64) + 64) % 64; return u < 20 ? 0 : u < 23 ? -(u - 20) * 2 : u < 25 ? -6 + (u - 23) * 14 : u < 27 ? 22 - (u - 25) * 16 : u < 29 ? -10 + (u - 27) * 5 : u < 36 ? 0 : u < 42 ? -Math.sin(((u - 36) / 6) * Math.PI) * 4 : 0; };
    const head = (t * 4) % 64;
    for (let x = 0; x < S; x++) {
      const age = (head - x + 64) % 64; if (age > 48) continue;
      const y0 = 36 + wave(x - 4), y1 = 36 + wave(x - 3);
      line(c, x, y0, x + 1, y1, age < 4 ? '#bbf7d0' : age < 24 ? '#22c55e' : '#15803d');
    }
    heart(c, 52, 12, 4.5, t % 8 < 2 ? '#ef4444' : '#991b1b', { hl: false }); return c;
  }),
  anim('idea-bulb', 'Bright Idea', ['lightbulb', 'idea', 'light', 'creative'], 8, 10, (t) => {
    const on = t % 8 < 6;
    const c = tile('#4c1d95', '#2e1065');
    if (on) for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 - Math.PI / 2; if (Math.abs(Math.sin(a)) > 0.9 && Math.sin(a) > 0) continue; const r0 = 19 + (t % 2); line(c, 32 + Math.cos(a) * r0, 26 + Math.sin(a) * r0, 32 + Math.cos(a) * (r0 + 5), 26 + Math.sin(a) * (r0 + 5), '#fde047', 2); }
    const l = layer(); disc(l, 32, 26, 13, on ? '#fde047' : '#a8a29e'); rect(l, 26, 34, 12, 8, on ? '#fde047' : '#a8a29e'); rect(l, 26, 42, 12, 8, '#94a3b8'); outline(l, '#1f2937'); compose(c, l);
    for (const y of [44, 47]) rect(c, 26, y, 12, 1, '#64748b');
    disc(c, 27, 21, 3, on ? '#fffbeb' : '#d6d3d1'); line(c, 29, 34, 32, 28, '#b45309'); line(c, 35, 34, 32, 28, '#b45309'); return c;
  }),

  still('lightning-bolt', 'Lightning Bolt', ['lightning', 'energy', 'power', 'electric'], () => { const c = tile('#7c3aed', '#4c1d95'); bolt(c, 18, 10, 36, '#fde047', '#f59e0b'); return c; }),
  still('gold-star', 'Gold Star', ['star', 'favorite', 'gold', 'award'], () => { const c = tile('#1e3a8a', '#172554'); star(c, 33, 34, 24, 10, 5, 0, '#b45309'); star(c, 32, 33, 24, 10, 5, 0, '#fbbf24'); star(c, 30, 30, 10, 4, 5, 0, '#fde68a'); return c; }),
  still('check-mark', 'Check Mark', ['check', 'done', 'yes', 'ok', 'success'], () => { const c = tile('#22c55e', '#15803d'); line(c, 16, 33, 27, 44, W, 6); line(c, 27, 44, 48, 20, W, 6); return c; }),
  still('play-button', 'Play Button', ['play', 'video', 'music', 'media'], () => { const c = tile('#ef4444', '#b91c1c'); poly(c, [[24, 16], [48, 32], [24, 48]], W); return c; }),
  still('music-note', 'Music Note', ['music', 'note', 'song', 'audio'], () => {
    const c = tile('#ec4899', '#9d174d'); ellipse(c, 21, 46, 7, 5.5, W); ellipse(c, 43, 42, 7, 5.5, W);
    rect(c, 26, 14, 3, 32, W); rect(c, 48, 10, 3, 32, W); poly(c, [[26, 14], [51, 10], [51, 17], [26, 21]], W); return c;
  }),
  still('lightbulb', 'Lightbulb', ['lightbulb', 'idea', 'light'], () => {
    const c = tile('#0ea5e9', '#075985'); const l = layer(); disc(l, 32, 25, 14, '#fde047'); rect(l, 26, 34, 12, 8, '#fde047'); rect(l, 26, 42, 12, 9, '#cbd5e1'); outline(l, '#0c4a6e'); compose(c, l);
    for (const y of [45, 48]) rect(c, 26, y, 12, 1, '#94a3b8'); disc(c, 27, 20, 3.5, '#fffbeb'); return c;
  }),
  still('padlock', 'Padlock', ['lock', 'security', 'privacy', 'safe'], () => {
    const c = tile('#64748b', '#334155'); arc(c, 32, 26, 9, 14, '#e2e8f0', Math.PI, TAU); rect(c, 18, 25, 5, 6, '#e2e8f0'); rect(c, 41, 25, 5, 6, '#e2e8f0');
    const l = layer(); roundRect(l, 14, 30, 36, 24, 4, '#facc15'); outline(l, '#713f12'); compose(c, l);
    disc(c, 32, 39, 3.5, '#713f12'); rect(c, 31, 41, 2, 6, '#713f12'); return c;
  }),
  still('home-icon', 'Home Icon', ['home', 'house', 'ui'], () => {
    const c = tile('#14b8a6', '#0f766e'); poly(c, [[10, 32], [32, 12], [54, 32]], W); rect(c, 17, 30, 30, 22, W); rect(c, 28, 38, 9, 14, '#0f766e'); rect(c, 40, 14, 5, 10, W); return c;
  }),
];
