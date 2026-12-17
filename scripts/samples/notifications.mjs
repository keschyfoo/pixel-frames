// Notification icons: app-style tiles with badges (matches icons.mjs look).
import { S, TAU, arc, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, set, shade, sprite, text, vgrad } from './lib.mjs';
import { heart } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['notification', 'icon', 'ui', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['notification', 'icon', 'ui', ...tags], draw });
const W = '#ffffff', K = '#111118';

function roundRect(c, x, y, w, h, r, col) {
  for (let yy = Math.floor(y); yy < y + h; yy++) for (let xx = Math.floor(x); xx < x + w; xx++) {
    const dx = Math.max(x + r - xx - 0.5, 0, xx + 0.5 - (x + w - r)), dy = Math.max(y + r - yy - 0.5, 0, yy + 0.5 - (y + h - r));
    if (dx * dx + dy * dy <= r * r) set(c, xx, yy, typeof col === 'function' ? col(xx, yy) : col);
  }
}
const tile = (top, bottom) => { const c = canvas(K); roundRect(c, 4, 4, 56, 56, 12, vgrad(4, 60, [top, bottom], 6)); return c; };
/** Red count badge in the top-right corner. */
function badge(c, label = '1', s = 1, col = '#ef4444') {
  const r = 8 * s; disc(c, 52, 12, r + 1.5, K); disc(c, 52, 12, r, col);
  if (label) text(c, label, 52 - Math.floor((label.length * 4 - 1) / 2), 10, W);
}
function bubble(c, x, y, w, h, col) {
  roundRect(c, x, y, w, h, 6, col); poly(c, [[x + 6, y + h - 1], [x + 14, y + h - 1], [x + 4, y + h + 6]], col);
}
const HANDSET = [
  'XXXX............',
  'XXXXX...........',
  'XXXXX...........',
  'XXXX............',
  '.XXX............',
  '.XXX............',
  '.XXXX...........',
  '..XXXX..........',
  '...XXXX.........',
  '....XXXX....XX..',
  '.....XXXXXXXXXX.',
  '......XXXXXXXXXX',
  '........XXXXXXXX',
  '...........XXXX.',
];
function phone(c, cx, cy, col, rot = 0) {
  const l = layer(); sprite(l, HANDSET, { X: col }, 2, cx - 16, cy - 14);
  compose(c, rot ? rotateL(l, rot, cx, cy) : l);
}
function rotateL(l, ang, cx, cy) {
  const out = layer(), cs = Math.cos(-ang), sn = Math.sin(-ang);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, sx = Math.floor(cx + dx * cs - dy * sn), sy = Math.floor(cy + dx * sn + dy * cs); if (sx >= 0 && sy >= 0 && sx < S && sy < S) { const i = (sy * S + sx) * 4; if (l.d[i + 3]) { const o = (y * S + x) * 4; out.d.set(l.d.subarray(i, i + 4), o); } } }
  return out;
}
function pin(c, cx, cy, col) {
  const l = layer(); disc(l, cx, cy, 10, col); poly(l, [[cx - 8, cy + 5], [cx + 8, cy + 5], [cx, cy + 20]], col); outline(l, shade(col, -0.5)); compose(c, l);
  disc(c, cx, cy, 4, W);
}

export default [
  // ---------- animated ----------
  anim('new-message', 'New Message', ['message', 'chat', 'typing', 'sms'], 12, 12, (t) => {
    const c = tile('#22c55e', '#15803d');
    bubble(c, 10, 16, 40, 26, W);
    if (t < 8) for (let k = 0; k < 3; k++) disc(c, 21 + k * 9, 29 - ((t + 3 - k) % 4 === 0 ? 2 : 0), 3, (t + 3 - k) % 4 === 0 ? '#16a34a' : '#86efac');
    else { for (let k = 0; k < 3; k++) rect(c, 16, 22 + k * 6, k === 2 ? 18 : 28, 3, '#bbf7d0'); badge(c, '1', t === 8 ? 1.2 : 1); }
    return c;
  }),
  anim('like-notification', 'New Like', ['like', 'heart', 'social', 'love'], 10, 9, (t) => {
    const c = tile('#ff5fa8', '#be185d');
    const pop = [0.7, 0.9, 1.15, 1, 1, 1, 1, 1, 1, 1][t];
    heart(c, 30, 32, 14 * pop, W, { hl: false });
    if (t >= 2 && t < 6) for (let k = 0; k < 8; k++) { const a = (k * TAU) / 8, d = 16 + (t - 2) * 3; set(c, 30 + Math.cos(a) * d, 32 + Math.sin(a) * d, '#fde047'); set(c, 31 + Math.cos(a) * d, 32 + Math.sin(a) * d, '#fde047'); }
    if (t >= 3) badge(c, t >= 6 ? '99' : String(t + 93).slice(-2), 1.05);
    return c;
  }),
  anim('new-follower', 'New Follower', ['follower', 'friend', 'social', 'user'], 12, 10, (t) => {
    const c = tile('#8b5cf6', '#5b21b6');
    const ring = (t % 6) * 4;
    if (t % 6 < 5) for (let a = 0; a < TAU; a += 0.08) set(c, 26 + Math.cos(a) * (14 + ring), 32 + Math.sin(a) * (14 + ring), '#a78bfa');
    disc(c, 26, 24, 7, W); ellipse(c, 26, 46, 13, 9, W); rect(c, 12, 47, 28, 9, (x, y) => (y > 51 ? null : W));
    roundRect(c, 10, 52, 32, 6, 0, vgrad(52, 58, ['#7c3aed', '#6d28d9'], 2));
    const s = t % 6 < 3 ? 1 : 0;
    rect(c, 42 - s, 26, 10 + s * 2, 4, '#4ade80'); rect(c, 45, 23 - s, 4, 10 + s * 2, '#4ade80');
    return c;
  }),
  anim('incoming-call', 'Incoming Call', ['call', 'phone', 'ringing'], 8, 7, (t) => {
    const c = tile('#22c55e', '#166534');
    const shake = t < 6 ? (t % 2 ? 0.18 : -0.18) : 0;
    phone(c, 30, 34, W, shake);
    if (t < 6) for (let k = 0; k < 3; k++) if ((t + k) % 3 !== 0) arc(c, 30, 34, 18 + k * 5, 19.5 + k * 5, '#bbf7d0', -Math.PI / 2 + 0.2, -0.2);
    return c;
  }),
  anim('download-complete', 'Download Complete', ['download', 'progress', 'done', 'file'], 12, 10, (t) => {
    const c = tile('#3b82f6', '#1e40af');
    roundRect(c, 14, 44, 36, 8, 2, W); rect(c, 18, 44, 28, 3, '#1e40af');
    if (t < 8) { const y = 10 + (t % 4) * 5; rect(c, 29, y, 6, 14, W); poly(c, [[22, y + 13], [42, y + 13], [32, y + 23]], W); rect(c, 18, 54, (t / 7) * 28, 2, '#93c5fd'); }
    else { disc(c, 32, 26, 13, '#22c55e'); line(c, 25, 26, 30, 31, W, 3); line(c, 30, 31, 39, 21, W, 3); rect(c, 18, 54, 28, 2, '#4ade80'); }
    return c;
  }),
  anim('alarm-ringing', 'Alarm Ringing', ['alarm', 'clock', 'wake-up', 'reminder'], 8, 6, (t) => {
    const c = tile('#f97316', '#c2410c');
    const dx = t % 2 ? 1.5 : -1.5;
    for (const s of [-1, 1]) { disc(c, 32 + s * 13 + dx, 15, 6, '#fde68a'); disc(c, 32 + s * 13 + dx, 17, 6, '#c2410c'); }
    rect(c, 22 + dx, 48, 3, 6, '#7c2d12'); rect(c, 39 + dx, 48, 3, 6, '#7c2d12');
    disc(c, 32 + dx, 33, 17, '#7c2d12'); disc(c, 32 + dx, 33, 15, '#fff7ed');
    line(c, 32 + dx, 33, 32 + dx, 23, '#1f2937', 2); line(c, 32 + dx, 33, 39 + dx, 33, '#1f2937', 2); disc(c, 32 + dx, 33, 1.5, '#ef4444');
    for (const s of [-1, 1]) { line(c, 32 + s * 24, 26 + (t % 2) * 2, 32 + s * 27, 24 + (t % 2) * 2, W); line(c, 32 + s * 25, 34, 32 + s * 28, 34, W); }
    return c;
  }),
  anim('location-ping', 'Location Ping', ['location', 'map', 'gps', 'pin'], 12, 8, (t) => {
    const c = tile('#0ea5e9', '#0369a1');
    for (let k = 0; k < 2; k++) { const r = ((t + k * 6) % 12) * 2; ellipse(c, 32, 50, r, r * 0.35, '#7dd3fc'); ellipse(c, 32, 50, Math.max(0, r - 1.5), Math.max(0, r * 0.35 - 1), '#0284c7'); }
    pin(c, 32, 24 - [0, 1, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0][t], '#ef4444');
    return c;
  }),
  anim('notification-counter', 'Notification Counter', ['badge', 'counter', 'unread', 'app'], 12, 16, (t) => {
    const c = tile('#ff5fa8', '#a21caf');
    roundRect(c, 16, 18, 30, 30, 8, W); roundRect(c, 20, 22, 22, 22, 6, '#fbcfe8'); heart(c, 31, 33, 6, '#ff5fa8', { hl: false });
    const n = t < 9 ? String(t + 1) : '9+';
    badge(c, n, t === 9 ? 1.25 : t > 9 ? 1.1 : 1);
    return c;
  }),

  // ---------- static ----------
  still('low-battery', 'Low Battery', ['battery', 'warning', 'power'], () => {
    const c = tile('#1f2937', '#111827');
    roundRect(c, 12, 20, 36, 24, 3, '#e5e7eb'); roundRect(c, 15, 23, 30, 18, 2, '#111827'); rect(c, 48, 27, 4, 10, '#e5e7eb');
    rect(c, 17, 25, 5, 14, '#ef4444'); text(c, '!', 30, 27, '#ef4444', 2);
    return c;
  }),
  still('warning-alert', 'Warning Alert', ['warning', 'alert', 'caution'], () => {
    const c = tile('#374151', '#1f2937');
    poly(c, [[32, 10], [56, 52], [8, 52]], '#facc15'); poly(c, [[32, 16], [51, 49], [13, 49]], '#fde047');
    rect(c, 30, 24, 4, 14, '#1f2937'); rect(c, 30, 42, 4, 4, '#1f2937');
    return c;
  }),
  still('error-alert', 'Error Alert', ['error', 'alert', 'failed'], () => {
    const c = tile('#7f1d1d', '#450a0a');
    disc(c, 32, 32, 20, '#ef4444'); disc(c, 30, 28, 18, '#f87171'); disc(c, 32, 32, 17, '#ef4444');
    line(c, 24, 24, 40, 40, W, 4); line(c, 40, 24, 24, 40, W, 4);
    return c;
  }),
  still('update-available', 'Update Available', ['update', 'sync', 'refresh', 'software'], () => {
    const c = tile('#14b8a6', '#0f766e');
    arc(c, 30, 33, 13, 17, W, Math.PI * 1.1, Math.PI * 1.95); poly(c, [[44, 22], [47, 33], [36, 30]], W);
    arc(c, 30, 33, 13, 17, W, Math.PI * 0.1, Math.PI * 0.95); poly(c, [[16, 44], [13, 33], [24, 36]], W);
    badge(c, '1');
    return c;
  }),
  still('package-delivered', 'Package Delivered', ['package', 'delivery', 'shipping', 'parcel'], () => {
    const c = tile('#f59e0b', '#b45309');
    const l = layer(); poly(l, [[32, 14], [52, 22], [52, 44], [32, 52], [12, 44], [12, 22]], '#d6a066'); outline(l, '#78350f'); compose(c, l);
    poly(c, [[32, 14], [52, 22], [32, 30], [12, 22]], '#e8bb85'); poly(c, [[32, 30], [52, 22], [52, 44], [32, 52]], '#c08452');
    line(c, 22, 18, 42, 26, '#fef3c7', 2);
    disc(c, 48, 46, 9, '#22c55e'); line(c, 44, 46, 47, 49, W, 2); line(c, 47, 49, 52, 43, W, 2);
    return c;
  }),
  still('missed-call', 'Missed Call', ['call', 'phone', 'missed'], () => {
    const c = tile('#374151', '#111827');
    phone(c, 28, 38, '#ef4444');
    line(c, 24, 12, 32, 20, '#ef4444', 2); line(c, 32, 20, 40, 12, '#ef4444', 2); poly(c, [[36, 11], [42, 10], [41, 16]], '#ef4444');
    badge(c, '2');
    return c;
  }),
  still('do-not-disturb', 'Do Not Disturb', ['focus', 'silent', 'moon', 'sleep'], () => {
    const c = tile('#6366f1', '#3730a3');
    disc(c, 32, 32, 18, '#fef9c3'); disc(c, 40, 26, 16, (x, y) => vgrad(4, 60, ['#6366f1', '#3730a3'], 6)(x, y));
    for (const [x, y] of [[44, 44], [50, 36], [16, 14]]) set(c, x, y, W);
    return c;
  }),
  still('calendar-reminder', 'Calendar Reminder', ['calendar', 'reminder', 'event', 'date'], () => {
    const c = tile('#f8fafc', '#e2e8f0');
    roundRect(c, 12, 12, 40, 40, 6, '#ffffff'); roundRect(c, 12, 12, 40, 11, 6, '#ef4444'); rect(c, 12, 18, 40, 5, '#ef4444');
    text(c, 'DEC', 'center', 15, W);
    text(c, '17', 'center', 29, '#1f2937', 3);
    rect(c, 20, 9, 3, 6, '#94a3b8'); rect(c, 41, 9, 3, 6, '#94a3b8');
    badge(c, '!');
    return c;
  }),
];
