// Emoji faces and hearts.
import { S, TAU, canvas, disc, ellipse, glyph, hsl, palette, rect, rng, set, shade, vgrad } from './lib.mjs';
import { face, heart, inHeart, sparkle } from './shapes.mjs';

const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags, frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags, draw });
const E = ['emoji', 'face'];
const bg = (col) => { const c = canvas(col); for (let y = 0; y < S; y += 2) for (let x = (y / 2) % 2 ? 0 : 1; x < S; x += 4) set(c, x, y, shade(col, -0.06)); return c; };

const emo = (id, title, tags, back, o) => still(id, title, [...E, ...tags], () => { const c = bg(back); face(c, o); return c; });

const tear = (c, x, y) => { disc(c, x, y + 2, 2.2, '#4cc9f0'); set(c, x, y - 1, '#4cc9f0'); set(c, x - 1, y + 1, '#bde0fe'); };
const smallHeart = (c, x, y, s = 3.5, col = '#ff3d7f') => heart(c, x, y, s, col, { hl: false });

const L = '#3b2a14';
export default [
  // ---- static emoji ----
  emo('happy-face', 'Happy Face', ['happy', 'smile'], '#b9f3e4', { eyes: 'dot', mouth: 'smile', blush: true }),
  emo('sad-face', 'Sad Face', ['sad', 'unhappy'], '#c8d7f5', { eyes: 'sad', mouth: 'frown' }),
  emo('winking-face', 'Winking Face', ['wink', 'happy', 'funny'], '#ffe5b4', { eyes: ['dot', 'happy'], mouth: 'grin' }),
  emo('heart-eyes', 'Heart Eyes', ['love', 'heart', 'happy'], '#ffd6e7', { eyes: 'heart', mouth: 'grin' }),
  emo('cool-face', 'Cool Face', ['cool', 'sunglasses', 'summer'], '#a5f3fc', { eyes: 'glasses', mouth: 'smirk' }),
  emo('surprised-face', 'Surprised Face', ['surprised', 'wow', 'shock'], '#e9d5ff', { eyes: 'wide', mouth: 'o' }),
  emo('angry-face', 'Angry Face', ['angry', 'mad'], '#ffd0c2', { eyes: 'angry', mouth: 'frown', skin: '#ff8c5a' }),
  still('sleepy-face', 'Sleepy Face', [...E, 'sleepy', 'tired', 'night'], () => {
    const c = bg('#d4d9f7'); face(c, { eyes: 'closed', mouth: 'o', open: 0.45, r: 23, cx: 29, cy: 35 });
    glyph(c, 'Z', 48, 8, '#5b5fc7', 2); glyph(c, 'Z', 54, 2, '#8a8fe0', 1); return c;
  }),
  emo('tongue-face', 'Silly Face', ['funny', 'silly', 'tongue'], '#fde2e4', { eyes: ['happy', 'dot'], mouth: 'tongue' }),
  emo('neutral-face', 'Neutral Face', ['neutral', 'meh'], '#e5e7eb', { eyes: 'dot', mouth: 'flat' }),

  // ---- animated emoji ----
  anim('blinking-smiley', 'Blinking Smiley', [...E, 'happy', 'smile'], 16, 10, (t) => {
    const c = bg('#b9f3e4'); face(c, { eyes: t === 12 || t === 13 ? 'closed' : 'dot', mouth: 'smile', blush: true }); return c;
  }),
  anim('winking-smiley', 'Winking Smiley', [...E, 'wink', 'funny'], 12, 10, (t) => {
    const c = bg('#ffe5b4'); face(c, { eyes: t >= 6 && t < 9 ? ['dot', 'closed'] : 'dot', mouth: t >= 6 && t < 9 ? 'grin' : 'smile' }); return c;
  }),
  anim('laughing-face', 'Laughing Face', [...E, 'laugh', 'funny', 'happy'], 8, 7, (t) => {
    const dy = [0, -2, -3, -2, 0, -2, -3, -2][t];
    const c = bg('#fff3b0'); face(c, { cy: 34 + dy, eyes: 'happy', mouth: 'laugh', open: 0.85 + (t % 2) * 0.15 });
    tear(c, 14, 30 + dy + (t % 4)); tear(c, 50, 30 + dy + ((t + 2) % 4)); return c;
  }),
  anim('in-love', 'In Love', [...E, 'love', 'heart', 'valentine'], 8, 9, (t) => {
    const c = bg('#ffd6e7');
    face(c, { eyes: 'dot', mouth: 'smile', blush: true, eyeY: 0 });
    const s = [5.2, 6, 6.6, 6][t % 4];
    for (const ex of [23, 41]) { disc(c, ex, 28, 5.5, '#ffd23f'); heart(c, ex, 29, s, '#ff3d7f', { edge: '#a3003c' }); }
    for (let i = 0; i < 3; i++) { const k = (t + i * 3) % 8; smallHeart(c, 8 + i * 22, 14 - k * 1.5, 2.6, k < 6 ? '#ff5fa8' : '#ffb3d1'); }
    return c;
  }),
  anim('sleepy-zzz', 'Sleepy Zzz', [...E, 'sleepy', 'tired', 'night'], 12, 12, (t) => {
    const c = bg('#d4d9f7'); face(c, { eyes: 'closed', mouth: 'o', open: 0.35 + (t % 6 < 3 ? 0.15 : 0), r: 22, cx: 28, cy: 37 });
    for (let i = 0; i < 3; i++) { const k = (t + i * 4) % 12; if (k < 10) glyph(c, 'Z', 44 + k, 20 - k * 1.6, k < 5 ? '#5b5fc7' : '#9ea2ea', k < 4 ? 2 : 1); }
    return c;
  }),
  anim('surprised-shock', 'Shocked Face', [...E, 'surprised', 'wow', 'shock'], 8, 8, (t) => {
    const c = bg('#e9d5ff'); face(c, { eyes: 'wide', mouth: 'o', open: [0.5, 0.8, 1.1, 1.3, 1.3, 1.1, 0.8, 0.5][t] });
    if (t >= 2 && t <= 5) { glyph(c, '!', 52, 6, '#7c3aed', 2); }
    return c;
  }),
  anim('cool-shine', 'Cool Shades', [...E, 'cool', 'sunglasses', 'summer'], 16, 7, (t) => {
    const c = bg('#a5f3fc'); face(c, { eyes: 'glasses', mouth: 'smirk' });
    const k = t * 4 - 10;
    for (let y = 24; y < 34; y++) for (let x = 12; x < 52; x++) { const px = x + (y - 24); if (px >= k && px < k + 3 && Math.abs(x - 32) > 2) { const i = (y * S + x) * 4; if (c.d[i] < 40 && c.d[i + 1] < 40) set(c, x, y, '#cbd5e1'); } }
    return c;
  }),
  anim('crying-face', 'Crying Face', [...E, 'sad', 'cry', 'tears'], 8, 8, (t) => {
    const c = bg('#c8d7f5'); face(c, { eyes: 'closed', mouth: 'frown' });
    for (const [x, ph] of [[20, 0], [44, 4]]) for (let k = 0; k < 2; k++) { const y = 32 + ((t + ph + k * 4) % 8) * 3.5; tear(c, x + (x < 32 ? -1 : 1) * Math.floor((y - 32) / 8), y); }
    return c;
  }),
  anim('angry-steam', 'Fuming Face', [...E, 'angry', 'mad', 'rage'], 8, 8, (t) => {
    const red = ['#ff8c5a', '#ff7a4d', '#ff6440', '#ff4f36', '#ff4f36', '#ff6440', '#ff7a4d', '#ff8c5a'][t];
    const c = bg('#ffd0c2'); face(c, { eyes: 'angry', mouth: 'frown', skin: red, cy: 36 });
    for (const sx of [10, 54]) { const k = t % 4; disc(c, sx + (sx < 32 ? -k : k) * 0.5, 12 - k * 2, 2 + k * 0.6, k < 3 ? '#ffffff' : '#e5e7eb'); }
    return c;
  }),
  anim('blowing-kiss', 'Blowing a Kiss', [...E, 'love', 'kiss', 'heart'], 12, 8, (t) => {
    const c = bg('#ffe0ec'); face(c, { eyes: ['dot', 'happy'], mouth: 'kiss', blush: true, cx: 30 });
    if (t >= 2) { const k = t - 2; smallHeart(c, 40 + k * 1.6, 40 - k * 2.6, 3 + k * 0.25, k < 8 ? '#ff3d7f' : '#ff9ec4'); }
    return c;
  }),

  // ---- hearts ----
  still('pink-heart', 'Pink Heart', ['love', 'heart', 'valentine', 'pink', 'icon'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#ffe0ec', '#ffc2da'], 5)); heart(c, 32, 33, 22, '#ff5fa8', { edge: '#b0306f' }); return c;
  }),
  still('rainbow-heart', 'Rainbow Heart', ['love', 'heart', 'rainbow', 'pride', 'colorful'], () => {
    const cols = ['#e63946', '#f77f00', '#fcbf49', '#52b788', '#4895ef', '#7b2cbf'];
    const c = canvas('#1e1b2e'); heart(c, 32, 33, 22, '#e63946', { edge: '#ffffff', hl: false, fill: (x, y) => cols[Math.min(5, Math.max(0, Math.floor((y - 12) / 7)))] }); return c;
  }),
  still('two-hearts', 'Two Hearts', ['love', 'heart', 'valentine', 'couple'], () => {
    const c = canvas('#2a1636'); heart(c, 24, 28, 15, '#ff5fa8', { edge: '#9d2463' }); heart(c, 41, 40, 15, '#ff3d5a', { edge: '#94162b' }); return c;
  }),
  still('broken-heart', 'Broken Heart', ['love', 'heart', 'sad', 'breakup'], () => {
    const c = canvas('#1c1c24'); const l = canvas(); heart(l, 32, 33, 21, '#e11d48', { edge: '#881337' });
    const crack = (y) => 32 + [0, 3, -2, 3, -3, 2, -1][Math.floor((y / 64) * 7)];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; if (!l.d[i + 3]) continue; const cx = crack(y); if (Math.abs(x - cx) < 1) continue; const dx = x < cx ? -2 : 2; set(c, x + dx, y + (x < cx ? 0 : 1), `#${[0, 1, 2].map((k) => l.d[i + k].toString(16).padStart(2, '0')).join('')}`); }
    return c;
  }),
  anim('sparkling-heart', 'Sparkling Heart', ['love', 'heart', 'valentine', 'sparkle', 'magic'], 12, 8, (t) => {
    const c = canvas('#2a1636'); heart(c, 32, 34, 19, '#ff5fa8', { edge: '#b0306f' });
    const r = rng(7);
    for (let i = 0; i < 8; i++) { const a = r() * TAU, d = 22 + r() * 6, ph = Math.floor(r() * 12), k = (t + ph) % 12; if (k < 5) sparkle(c, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, k === 2 ? 2 : 1, k === 2 ? '#ffffff' : '#ffd6ea'); }
    return c;
  }),
  anim('rainbow-heart-glow', 'Color-Changing Heart', ['love', 'heart', 'rainbow', 'colorful'], 24, 7, (t) => {
    const col = hsl(t * 15, 90, 60);
    const c = canvas('#14111c'); heart(c, 32, 34, 23, shade(col, -0.5), { hl: false }); heart(c, 32, 33, 19, col, { edge: shade(col, -0.35) }); return c;
  }),
  anim('floating-hearts', 'Floating Hearts', ['love', 'heart', 'valentine', 'romantic'], 24, 7, (t) => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#3b1640', '#7a2353'], 6));
    const r = rng(19);
    for (let i = 0; i < 9; i++) {
      const x0 = 4 + r() * 56, off = r() * 72, s = 3 + r() * 4, ph = r() * TAU, col = ['#ff5fa8', '#ff3d5a', '#ffb3d1'][i % 3];
      const y = 70 - ((off + t * 3) % 72), x = x0 + Math.sin(ph + (t / 24) * TAU) * 3;
      heart(c, x, y, s, col, { hl: s > 5 });
    }
    return c;
  }),
  anim('filling-heart', 'Filling Heart', ['love', 'heart', 'loading', 'valentine'], 16, 9, (t) => {
    const level = 54 - (t / 15) * 42;
    const c = canvas('#1f1a2e');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!inHeart(x, y, 32, 33, 22)) continue;
      const edge = !inHeart(x, y, 32, 33, 20.2);
      const wave = level + Math.sin(x * 0.4 + t) * 1.2;
      set(c, x, y, edge ? '#ff5fa8' : y >= wave ? (y < wave + 2 ? '#ff8fc4' : '#ff3d7f') : '#2f2540');
    }
    return c;
  }),
];
