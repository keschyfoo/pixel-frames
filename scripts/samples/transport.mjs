// Vehicles.
import { S, TAU, canvas, compose, disc, ellipse, layer, line, outline, poly, rect, rng, set, shade, terrain, vgrad } from './lib.mjs';
import { bubble, cloud, fish } from './shapes.mjs';

const INK = '#1f2937';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['vehicles', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['vehicles', ...tags], draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const sky = (c, a = '#60a5fa', b = '#dbeafe') => rect(c, 0, 0, S, S, vgrad(0, 64, [a, b], 6));

function wheel(c, x, y, r, rot) {
  disc(c, x, y, r, INK); disc(c, x, y, r - 1.5, '#9ca3af'); disc(c, x, y, r * 0.35, '#e5e7eb');
  for (let k = 0; k < 2; k++) { const a = rot + (k * Math.PI) / 2; line(c, x - Math.cos(a) * (r - 2), y - Math.sin(a) * (r - 2), x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), '#4b5563'); }
}
function car(c, x, y, col, rot = 0) {
  inked(c, (l) => {
    poly(l, [[x - 22, y], [x - 20, y - 8], [x - 10, y - 9], [x - 5, y - 17], [x + 10, y - 17], [x + 16, y - 9], [x + 22, y - 7], [x + 23, y]], col);
    rect(l, x - 22, y - 1, 45, 4, col);
  });
  poly(c, [[x - 4, y - 15], [x + 1, y - 15], [x + 1, y - 9], [x - 8, y - 9]], '#bfdbfe'); poly(c, [[x + 3, y - 15], [x + 9, y - 15], [x + 13, y - 9], [x + 3, y - 9]], '#bfdbfe');
  rect(c, x + 19, y - 6, 3, 2, '#fde047'); rect(c, x - 22, y - 6, 2, 2, '#ef4444'); rect(c, x - 2, y - 6, 3, 1, shade(col, -0.35));
  wheel(c, x - 12, y + 3, 5, rot); wheel(c, x + 13, y + 3, 5, rot);
}
function plane(c, x, y, s = 1) {
  inked(c, (l) => {
    ellipse(l, x, y, 22 * s, 5 * s, '#f8fafc');
    poly(l, [[x - 4 * s, y], [x + 6 * s, y], [x - 8 * s, y + 14 * s], [x - 14 * s, y + 14 * s]], '#e2e8f0');
    poly(l, [[x - 16 * s, y - 2 * s], [x - 21 * s, y - 13 * s], [x - 16 * s, y - 13 * s], [x - 10 * s, y - 3 * s]], '#ef4444');
  }, '#334155');
  for (let k = -1; k < 4; k++) disc(c, x + k * 5 * s, y - 1 * s, 1.2 * s, '#38bdf8');
  ellipse(c, x + 18 * s, y - 1.5 * s, 3 * s, 2 * s, '#1e293b');
}

export default [
  anim('driving-car', 'Driving Car', ['car', 'road', 'travel', 'road-trip'], 16, 5, (t) => {
    const c = canvas(); sky(c);
    cloud(c, 72 - ((t * 5) % 80), 12, 6);
    terrain(c, (x) => 34 + Math.sin(((x + t * 2) * TAU) / 32) * 3, '#86efac');
    terrain(c, (x) => 42 + Math.sin(((x + t * 4) * TAU) / 64) * 2, '#4ade80');
    rect(c, 0, 46, S, 18, '#374151'); rect(c, 0, 46, S, 1, '#9ca3af');
    for (let x = -16; x < S + 16; x += 16) rect(c, x - ((t * 4) % 16) + 16, 56, 8, 2, '#fde047');
    car(c, 30, 48 + (t % 4 === 0 ? -1 : 0), '#ef4444', (t / 16) * TAU * 2);
    return c;
  }),
  anim('sailboat', 'Sailboat', ['boat', 'sailing', 'ocean', 'summer'], 16, 9, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); sky(c, '#38bdf8', '#e0f2fe'); disc(c, 50, 12, 6, '#fef08a'); cloud(c, 14, 14, 5);
    const by = 42 + Math.sin(p) * 1.5, tilt = Math.sin(p) * 2;
    inked(c, (l) => {
      poly(l, [[16, by], [48, by], [44, by + 7], [20, by + 7]], '#92400e');
      line(l, 32, by, 32 + tilt * 0.5, by - 30, '#78350f', 2);
      poly(l, [[33 + tilt * 0.5, by - 29], [33, by - 3], [48 + tilt, by - 3]], '#f8fafc');
      poly(l, [[31 + tilt * 0.5, by - 26], [31, by - 3], [19 + tilt, by - 3]], '#fecaca');
    });
    poly(c, [[33.5 + tilt * 0.5, by - 28], [33.5, by - 6], [36, by - 6]], '#ff5fa8');
    rect(c, 0, 48, S, 16, vgrad(48, 64, ['#0284c7', '#075985'], 4));
    for (let x = 0; x < S; x++) { const y = 48 + Math.round(Math.sin(((x * TAU) / 32) + p) * 1.5); set(c, x, y, '#e0f2fe'); set(c, x, y + 1, '#7dd3fc'); }
    for (let i = 0; i < 5; i++) rect(c, ((i * 15 + t * 4) % 64) - 2, 54 + (i % 3) * 3, 5, 1, '#38bdf8');
    return c;
  }),
  anim('airplane-flight', 'Airplane Flight', ['airplane', 'travel', 'flying', 'sky', 'holiday'], 16, 6, (t) => {
    const c = canvas(); sky(c, '#3b82f6', '#bfdbfe');
    for (const [y, s, off, sp] of [[50, 10, 0, 4], [14, 6, 30, 4], [38, 7, 55, 8]]) for (const k of [0, 1]) cloud(c, 70 - ((off + t * sp) % 64) - k * 64 + 64, y, s, '#ffffff', '#dbeafe');
    plane(c, 32, 28 + (t % 8 < 4 ? 0 : 1), 1);
    for (let k = 1; k < 4; k++) rect(c, 6 - k * 2, 30 + (k % 2), 6, 1, '#ffffff');
    return c;
  }),
  anim('hot-air-balloon', 'Hot Air Balloon', ['balloon', 'travel', 'sky', 'adventure'], 16, 10, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); sky(c, '#7dd3fc', '#fef3c7');
    terrain(c, (x) => 54 + Math.sin(x * 0.15) * 2, '#4ade80'); terrain(c, (x) => 58 + Math.sin(x * 0.1 + 2) * 2, '#22c55e');
    cloud(c, 80 - ((t * 6) % 96), 44, 5); cloud(c, 80 - ((t * 6 + 48) % 96), 12, 4);
    const y = 26 + Math.sin(p) * 3;
    inked(c, (l) => {
      for (let yy = 0; yy < S; yy++) for (let x = 0; x < S; x++) { const u = (x + 0.5 - 32) / 16, v = (yy + 0.5 - y) / 17; if (u * u + v * v <= 1 || (v > 0 && Math.abs(u) < 1 - v * 0.8 && v < 1.35)) set(l, x, yy, ['#ef4444', '#facc15', '#3b82f6', '#facc15', '#ef4444', '#facc15', '#3b82f6'][Math.floor((u + 1) * 3.5)] ?? '#ef4444'); }
      rect(l, 28, y + 26, 9, 7, '#92400e');
    });
    line(c, 28, y + 20, 28, y + 26, INK); line(c, 36, y + 20, 36, y + 26, INK);
    if (t % 8 < 2) { rect(c, 31, y + 22, 2, 3, '#fb923c'); set(c, 31, y + 21, '#fde047'); }
    return c;
  }),
  anim('steam-train', 'Steam Train', ['train', 'travel', 'railway', 'retro'], 16, 6, (t) => {
    const c = canvas(); sky(c, '#93c5fd', '#e0f2fe');
    terrain(c, (x) => 36 + Math.sin(((x + t * 2) * TAU) / 32) * 4, '#a3e635');
    rect(c, 0, 50, S, 14, '#84cc16'); rect(c, 0, 52, S, 2, '#78716c'); for (let x = 0; x < S + 8; x += 6) rect(c, x - ((t * 4) % 6), 54, 3, 2, '#57534e');
    inked(c, (l) => {
      rect(l, 30, 32, 26, 16, '#dc2626'); rect(l, 46, 24, 10, 10, '#dc2626'); rect(l, 34, 22, 5, 10, '#1f2937'); poly(l, [[56, 44], [62, 48], [56, 48]], '#1f2937');
      rect(l, 4, 34, 22, 14, '#16a34a'); rect(l, 2, 31, 26, 3, '#15803d');
    });
    rect(c, 48, 26, 6, 5, '#bfdbfe'); rect(c, 8, 37, 5, 5, '#bfdbfe'); rect(c, 16, 37, 5, 5, '#bfdbfe'); rect(c, 26, 42, 4, 2, INK);
    for (const [x, r] of [[10, 4], [20, 4], [36, 5], [48, 5]]) { disc(c, x, 49, r, INK); disc(c, x, 49, r - 1.5, '#9ca3af'); const a = (t / 16) * TAU * 4; set(c, x + Math.cos(a) * (r - 2), 49 + Math.sin(a) * (r - 2), INK); }
    line(c, 36, 49, 48, 49, '#6b7280', 2);
    for (let i = 0; i < 4; i++) { const k = (t + i * 4) % 16; disc(c, 36 - k * 1.2, 18 - k * 0.7, 2 + k * 0.25, k < 10 ? '#f8fafc' : '#e2e8f0'); }
    return c;
  }),
  anim('submarine', 'Yellow Submarine', ['submarine', 'ocean', 'sea', 'underwater'], 16, 8, (t) => {
    const p = (t / 16) * TAU;
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#0ea5e9', '#082f49'], 7));
    terrain(c, (x) => 58 + Math.sin(x * 0.25) * 2, '#a16207');
    fish(c, 80 - ((t * 6) % 96), 50, 4, '#fb923c', '#f97316', -1, t % 2);
    const y = 30 + Math.sin(p) * 2;
    inked(c, (l) => { ellipse(l, 30, y, 20, 10, '#facc15'); rect(l, 26, y - 16, 9, 8, '#facc15'); rect(l, 32, y - 22, 2, 7, '#a16207'); rect(l, 32, y - 22, 6, 2, '#a16207'); poly(l, [[8, y], [2, y - 6], [2, y + 6]], '#eab308'); });
    for (const x of [22, 31, 40]) { disc(c, x, y, 3.2, '#0c4a6e'); disc(c, x, y, 2.2, '#7dd3fc'); }
    if (t % 4 < 2) rect(c, 2, y - 1 + (t % 2) * 2, 2, 2, '#e0f2fe');
    for (let i = 0; i < 4; i++) { const k = (t + i * 4) % 16; bubble(c, 4 - k * 0.2 + i, y - k * 1.8, 1 + (i % 2)); }
    return c;
  }),

  still('red-car', 'Red Car', ['car', 'road'], () => { const c = canvas(); sky(c, '#bae6fd', '#f0f9ff'); rect(c, 0, 46, S, 18, '#4b5563'); for (let x = 2; x < S; x += 16) rect(c, x, 56, 8, 2, '#f8fafc'); car(c, 32, 46, '#e11d48'); return c; }),
  still('school-bus', 'School Bus', ['bus', 'school', 'road'], () => {
    const c = canvas(); sky(c, '#93c5fd', '#e0f2fe'); rect(c, 0, 48, S, 16, '#4b5563');
    inked(c, (l) => { rect(l, 6, 22, 50, 24, '#facc15'); poly(l, [[56, 30], [62, 34], [62, 46], [56, 46]], '#facc15'); });
    for (let x = 9; x < 50; x += 9) rect(c, x, 26, 7, 7, '#bfdbfe'); rect(c, 6, 36, 50, 2, INK); rect(c, 56, 32, 4, 6, '#bfdbfe');
    rect(c, 60, 40, 2, 2, '#fde047'); rect(c, 6, 40, 2, 2, '#ef4444');
    wheel(c, 16, 47, 5, 0.3); wheel(c, 48, 47, 5, 1); return c;
  }),
  still('bicycle', 'Bicycle', ['bicycle', 'bike', 'sport', 'eco'], () => {
    const c = canvas('#ecfccb'); rect(c, 0, 52, S, 12, '#bef264');
    for (const x of [16, 48]) { disc(c, x, 42, 11, INK); disc(c, x, 42, 9, '#ecfccb'); for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6; line(c, x, 42, x + Math.cos(a) * 9, 42 + Math.sin(a) * 9, '#9ca3af'); } disc(c, x, 42, 1.5, INK); }
    for (const [a, b, d, e] of [[16, 42, 30, 42], [30, 42, 24, 26], [24, 26, 44, 26], [44, 26, 48, 42], [44, 26, 30, 42], [44, 26, 46, 20]]) line(c, a, b, d, e, '#ff5fa8', 2);
    rect(c, 20, 23, 9, 3, INK); line(c, 46, 20, 51, 19, INK, 2); disc(c, 30, 42, 2.5, '#6b7280'); return c;
  }),
  still('airplane', 'Airplane', ['airplane', 'travel', 'flying', 'holiday'], () => {
    const c = canvas(); sky(c, '#2563eb', '#bfdbfe'); cloud(c, 14, 48, 8); cloud(c, 52, 54, 6); cloud(c, 50, 10, 5);
    plane(c, 32, 28, 1.05); return c;
  }),
];
