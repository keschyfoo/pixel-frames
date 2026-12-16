// Food, fruit and drinks (static icons on soft backgrounds).
import { S, TAU, arc, canvas, compose, disc, ellipse, hash, layer, line, outline, poly, rect, set, shade } from './lib.mjs';

const INK = '#2b1d14';
const still = (id, title, tags, bg, draw) => ({
  id, title, tags,
  draw: () => {
    const c = canvas(bg);
    for (let y = 3; y < S; y += 10) for (let x = (y % 20 === 3 ? 3 : 8); x < S; x += 10) set(c, x, y, shade(bg, 0.3));
    const l = layer(); const after = draw(l); outline(l, INK); compose(c, l); if (after) after(c);
    return c;
  },
});
const F = (id, title, tags, bg, draw) => still(id, title, ['food', 'fruit', 'healthy', ...tags], bg, draw);
const D = (id, title, tags, bg, draw) => still(id, title, ['food', ...tags], bg, draw);
const K = (id, title, tags, bg, draw) => still(id, title, ['drink', ...tags], bg, draw);
const hl = (c, x, y, r = 2.5) => disc(c, x, y, r, '#ffffff');
const leaf = (l, x, y, a = -0.6, len = 9, col = '#22c55e') => {
  for (let k = 0; k < len; k++) { const w = Math.sin((k / len) * Math.PI) * 3; disc(l, x + Math.cos(a) * k, y + Math.sin(a) * k, w, col); }
};

export default [
  F('red-apple', 'Red Apple', ['apple', 'red'], '#fef3c7', (l) => {
    disc(l, 25, 38, 15, '#e63946'); disc(l, 39, 38, 15, '#e63946'); ellipse(l, 32, 44, 18, 12, '#e63946');
    rect(l, 31, 14, 3, 10, '#7c4a1f'); leaf(l, 34, 18, -0.5, 11);
    return (c) => { hl(c, 22, 31, 3); set(c, 25, 33, '#ffffff'); };
  }),
  F('green-apple', 'Green Apple', ['apple', 'green'], '#ffe4e6', (l) => {
    disc(l, 25, 38, 15, '#8ac926'); disc(l, 39, 38, 15, '#8ac926'); ellipse(l, 32, 44, 18, 12, '#8ac926');
    rect(l, 31, 14, 3, 10, '#7c4a1f'); leaf(l, 30, 18, -2.6, 10, '#2d6a4f');
    return (c) => { hl(c, 22, 31, 3); set(c, 25, 33, '#ffffff'); };
  }),
  F('orange-fruit', 'Orange', ['orange', 'citrus'], '#dbeafe', (l) => {
    disc(l, 32, 37, 21, '#fb8500'); leaf(l, 33, 17, -0.4, 12, '#2d6a4f'); rect(l, 31, 14, 2, 5, '#7c4a1f');
    return (c) => { for (let i = 0; i < 14; i++) set(c, 20 + ((i * 13) % 26), 28 + ((i * 7) % 22), '#e76f00'); hl(c, 24, 28, 3); };
  }),
  F('cherries', 'Cherries', ['cherry', 'red', 'summer'], '#e0f2fe', (l) => {
    line(l, 22, 42, 33, 14, '#3f7d20', 2); line(l, 42, 44, 34, 14, '#3f7d20', 2); leaf(l, 34, 14, -0.3, 13, '#38b000');
    disc(l, 21, 46, 11, '#c1121f'); disc(l, 43, 47, 11, '#d00000');
    return (c) => { hl(c, 17, 42, 2.5); hl(c, 39, 43, 2.5); };
  }),
  F('strawberry', 'Strawberry', ['strawberry', 'berry', 'red', 'summer'], '#dcfce7', (l) => {
    poly(l, [[12, 24], [52, 24], [46, 44], [32, 58], [18, 44]], '#e63946'); disc(l, 22, 28, 10, '#e63946'); disc(l, 42, 28, 10, '#e63946');
    for (let i = 0; i < 6; i++) { const a = Math.PI + (i * Math.PI) / 5; leaf(l, 32, 20, a + 0.15, 10, '#2d6a4f'); }
    rect(l, 31, 10, 3, 9, '#2d6a4f');
    return (c) => { for (let y = 28; y < 54; y += 6) for (let x = 18 + ((y / 6) % 2) * 3; x < 48; x += 7) if (Math.abs(x - 32) < (58 - y) * 0.75) { set(c, x, y, '#ffd60a'); } hl(c, 20, 30, 2.5); };
  }),
  F('watermelon', 'Watermelon Slice', ['watermelon', 'summer', 'red'], '#fff7d6', (l) => {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 18); if (y < 18 || d > 28) continue;
      set(l, x, y, d > 25 ? '#2d6a4f' : d > 22.5 ? '#b7e4c7' : '#ef476f');
    }
    return (c) => { for (const [x, y] of [[22, 26], [32, 30], [42, 26], [27, 36], [37, 36], [32, 21], [18, 21], [46, 21]]) { rect(c, x, y, 2, 3, '#1b1b1b'); } };
  }),
  F('banana', 'Banana', ['banana', 'yellow'], '#e0e7ff', (l) => {
    for (let k = 0; k <= 40; k++) { const a = Math.PI * 0.15 + (k / 40) * Math.PI * 0.7; disc(l, 32 - Math.cos(a) * 22, 14 + Math.sin(a) * 26, 3 + Math.sin((k / 40) * Math.PI) * 6, '#ffd60a'); }
    rect(l, 10, 18, 4, 5, '#6b4f1d'); rect(l, 52, 18, 3, 4, '#3b2a14');
    return (c) => { for (let k = 6; k <= 34; k++) { const a = Math.PI * 0.15 + (k / 40) * Math.PI * 0.7; set(c, 32 - Math.cos(a) * 22, 14 + Math.sin(a) * 26 - 4, '#fff3a3'); set(c, 32 - Math.cos(a) * 22, 14 + Math.sin(a) * 26 + 5, '#e0a800'); } };
  }),
  F('grapes', 'Grapes', ['grapes', 'purple', 'wine'], '#fef9c3', (l) => {
    const rows = [[5, 20], [4, 28], [3, 36], [2, 44], [1, 52]];
    for (const [n, y] of rows) for (let i = 0; i < n; i++) disc(l, 32 + (i - (n - 1) / 2) * 9, y, 5.2, '#7b2cbf');
    rect(l, 31, 8, 3, 8, '#6b4f1d'); leaf(l, 34, 12, -0.2, 14, '#38b000');
    return (c) => { for (const [n, y] of rows) for (let i = 0; i < n; i++) set(c, 30 + (i - (n - 1) / 2) * 9, y - 2, '#c77dff'); };
  }),

  D('burger', 'Burger', ['burger', 'fast-food'], '#ffe4cc', (l) => {
    ellipse(l, 32, 22, 24, 13, '#e09f3e'); rect(l, 8, 22, 48, 4, '#e09f3e');
    rect(l, 7, 28, 50, 4, '#52b788'); for (let x = 7; x < 57; x += 6) disc(l, x + 3, 32, 2.5, '#52b788');
    rect(l, 9, 33, 46, 4, '#fcbf49'); poly(l, [[14, 37], [20, 37], [17, 41]], '#fcbf49'); poly(l, [[40, 37], [46, 37], [43, 41]], '#fcbf49');
    rect(l, 8, 37, 48, 7, '#6f3d1e'); rect(l, 9, 44, 46, 3, '#e63946');
    ellipse(l, 32, 50, 24, 5, '#e09f3e'); rect(l, 8, 47, 48, 3, '#e09f3e');
    return (c) => { for (const [x, y] of [[18, 16], [26, 13], [34, 15], [42, 13], [47, 18], [22, 20], [38, 19]]) { rect(c, x, y, 2, 1, '#fff3d6'); } };
  }),
  D('french-fries', 'French Fries', ['fries', 'fast-food'], '#e0f2fe', (l) => {
    for (let i = 0; i < 7; i++) rect(l, 17 + i * 4.5, 10 + (i % 3) * 4, 4, 26, i % 2 ? '#ffd166' : '#fcbf49');
    poly(l, [[12, 30], [52, 30], [47, 58], [17, 58]], '#e63946');
    return (c) => { rect(c, 18, 34, 28, 2, '#ff6b6b'); disc(c, 32, 46, 6, '#ffffff'); disc(c, 32, 46, 4, '#e63946'); };
  }),
  D('pink-donut', 'Pink Donut', ['donut', 'sweet', 'dessert', 'pink'], '#e0f7fa', (l) => {
    disc(l, 32, 34, 22, '#d4a373');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 32); if (d < 20 + Math.sin(Math.atan2(y - 32, x - 32) * 7) * 1.5 && d > 8) set(l, x, y, '#ff8fc4'); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (Math.hypot(x + 0.5 - 32, y + 0.5 - 32) < 7) set(l, x, y, null), (l.d[(y * S + x) * 4 + 3] = 0);
    return (c) => { const cols = ['#ffffff', '#ffd23f', '#4cc9f0', '#7bf1a8', '#a78bfa']; for (let i = 0; i < 22; i++) { const a = (i * TAU) / 22 + (i % 3), d = 11 + (i * 7) % 8; const x = 32 + Math.cos(a) * d, y = 32 + Math.sin(a) * d; set(c, x, y, cols[i % 5]); set(c, x + 1, y, cols[i % 5]); } };
  }),
  D('chocolate-donut', 'Chocolate Donut', ['donut', 'sweet', 'dessert', 'chocolate'], '#fde2e4', (l) => {
    disc(l, 32, 34, 22, '#e0a96d');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 32); if (d < 20 + Math.sin(Math.atan2(y - 32, x - 32) * 6 + 1) * 1.8 && d > 8) set(l, x, y, '#6f3d1e'); }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (Math.hypot(x + 0.5 - 32, y + 0.5 - 32) < 7) l.d[(y * S + x) * 4 + 3] = 0;
    return (c) => { for (let i = 0; i < 18; i++) { const a = (i * TAU) / 18 + 0.3, d = 11 + (i * 5) % 7; set(c, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, '#ffffff'); } disc(c, 24, 22, 2, '#9c6644'); };
  }),
  D('ice-cream', 'Ice Cream Cone', ['ice-cream', 'sweet', 'dessert', 'summer'], '#d1fae5', (l) => {
    poly(l, [[18, 32], [46, 32], [32, 60]], '#e9a15b');
    disc(l, 32, 22, 12, '#ff8fc4'); disc(l, 22, 30, 8, '#fff1d6'); disc(l, 42, 30, 8, '#8b5a2b'); disc(l, 32, 31, 8, '#ff8fc4');
    disc(l, 32, 9, 3, '#e63946');
    return (c) => { for (let k = 0; k < 4; k++) { line(c, 21 + k * 6, 34, 30 + k * 3, 52, '#c47a33'); } hl(c, 27, 17, 2); };
  }),
  D('cupcake', 'Cupcake', ['cupcake', 'sweet', 'dessert', 'birthday'], '#ede9fe', (l) => {
    poly(l, [[16, 36], [48, 36], [44, 58], [20, 58]], '#4cc9f0');
    disc(l, 20, 32, 8, '#fff1f2'); disc(l, 44, 32, 8, '#fff1f2'); disc(l, 32, 26, 12, '#fff1f2'); disc(l, 26, 18, 6, '#fff1f2'); disc(l, 38, 19, 6, '#fff1f2');
    disc(l, 32, 9, 4, '#e63946');
    return (c) => { for (let x = 20; x < 46; x += 5) line(c, x, 38, x + 1, 56, '#3aa9cc'); for (const [x, y, col] of [[24, 24, '#ff5fa8'], [36, 22, '#ffd23f'], [30, 30, '#7bf1a8'], [40, 30, '#a78bfa'], [20, 31, '#ffd23f']]) rect(c, x, y, 2, 1, col); line(c, 33, 6, 36, 3, '#2d6a4f'); };
  }),
  D('sushi', 'Sushi', ['sushi', 'japanese', 'fish'], '#fef3c7', (l) => {
    for (const [x, col, str] of [[20, '#ff8c69', '#ffd0c2'], [44, '#e63946', '#ff8fa3']]) {
      ellipse(l, x, 42, 11, 8, '#fafafa');
      for (let y = 0; y < S; y++) for (let xx = 0; xx < S; xx++) if (((xx + 0.5 - x) / 12.5) ** 2 + ((y + 0.5 - 35) / 6) ** 2 <= 1) set(l, xx, y, (xx + y) % 5 === 0 ? str : col);
    }
    return (c) => { for (const x of [20, 44]) { rect(c, x - 2, 31, 5, 18, '#1f2937'); set(c, x - 1, 33, '#374151'); } };
  }),
  D('taco', 'Taco', ['taco', 'mexican', 'fast-food'], '#e0f2fe', (l) => {
    for (let x = 0; x < S; x++) for (let y = 0; y < S; y++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 46); if (d < 26 && d > 4 && y < 46) set(l, x, y, '#52b788'); }
    for (const [x, y, col] of [[18, 28, '#e63946'], [28, 24, '#ffd166'], [38, 25, '#e63946'], [46, 30, '#ffd166'], [24, 32, '#8b4513'], [36, 31, '#8b4513']]) disc(l, x, y, 3.5, col);
    for (let x = 0; x < S; x++) for (let y = 0; y < S; y++) { const d = Math.hypot(x + 0.5 - 32, y + 0.5 - 50); if (d < 24 && y >= 34 && y <= 50) set(l, x, y, '#f4b942'); }
  }),
  D('cake-slice', 'Cake Slice', ['cake', 'sweet', 'dessert', 'birthday'], '#dbeafe', (l) => {
    poly(l, [[10, 30], [54, 22], [54, 52], [10, 56]], '#fde68a');
    poly(l, [[10, 30], [54, 22], [54, 27], [10, 35]], '#ff8fc4');
    poly(l, [[10, 43], [54, 37], [54, 40], [10, 46]], '#ff8fc4');
    disc(l, 44, 17, 5, '#e63946');
    return (c) => { rect(c, 43, 10, 1, 4, '#2d6a4f'); for (let x = 12; x < 54; x += 5) disc(c, x, 31 - (x - 10) * 0.18, 1.5, '#ffffff'); };
  }),

  K('milkshake', 'Milkshake', ['milkshake', 'sweet', 'pink'], '#fef9c3', (l) => {
    poly(l, [[18, 24], [46, 24], [42, 58], [22, 58]], '#ffd6e7');
    disc(l, 24, 22, 7, '#ffffff'); disc(l, 32, 18, 9, '#ffffff'); disc(l, 40, 22, 7, '#ffffff');
    line(l, 36, 18, 44, 2, '#ff5fa8', 3); disc(l, 32, 8, 3.5, '#e63946');
    return (c) => { rect(c, 20, 34, 24, 3, '#ff8fc4'); rect(c, 21, 46, 22, 3, '#ff8fc4'); hl(c, 22, 30, 1.5); };
  }),
  K('tea-cup', 'Cup of Tea', ['tea', 'hot', 'cozy'], '#dcfce7', (l) => {
    ellipse(l, 32, 54, 24, 5, '#f8fafc');
    for (let x = 0; x < S; x++) for (let y = 26; y < 52; y++) if (((x + 0.5 - 30) / 17) ** 2 + ((y + 0.5 - 30) / 22) ** 2 <= 1) set(l, x, y, '#f8fafc');
    arc(l, 48, 38, 4, 7, '#f8fafc', 1.5 * Math.PI, 0.5 * Math.PI);
    return (c) => { ellipse(c, 30, 28, 15, 3, '#b45309'); rect(c, 16, 36, 28, 2, '#86efac'); for (const x of [24, 33]) for (let y = 8; y < 22; y++) set(c, x + Math.sin(y * 0.5) * 1.5, y, '#ffffff'); };
  }),
  K('beer-mug', 'Beer Mug', ['beer', 'party', 'cheers'], '#e0e7ff', (l) => {
    rect(l, 14, 20, 30, 38, '#f2b134'); disc(l, 18, 18, 6, '#ffffff'); disc(l, 28, 16, 7, '#ffffff'); disc(l, 39, 18, 6, '#ffffff');
    arc(l, 44, 38, 5, 9, '#dbeafe', 1.5 * Math.PI, 0.5 * Math.PI);
    return (c) => { for (const x of [20, 29, 38]) rect(c, x, 26, 2, 28, '#ffd166'); for (const [x, y] of [[24, 40], [34, 46], [27, 50], [36, 32]]) set(c, x, y, '#fff3c4'); };
  }),
  K('cocktail', 'Cocktail', ['cocktail', 'party', 'summer'], '#fce7f3', (l) => {
    poly(l, [[12, 14], [52, 14], [32, 36]], '#4cc9f0');
    rect(l, 31, 36, 3, 16, '#e0f2fe'); ellipse(l, 32, 54, 11, 3, '#e0f2fe');
    disc(l, 46, 12, 6, '#ffd23f');
    return (c) => { poly(c, [[14, 16], [50, 16], [44, 22], [20, 22]], '#90e0ef'); disc(c, 46, 12, 4, '#fff3a3'); line(c, 22, 6, 30, 24, '#ff5fa8', 2); disc(c, 30, 26, 2, '#e63946'); };
  }),
];
