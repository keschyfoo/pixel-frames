// Retro tech & 80s/90s nostalgia.
import { S, TAU, arc, blend, canvas, compose, disc, ellipse, hsl, layer, line, outline, poly, rect, rng, set, shade, text, vgrad } from './lib.mjs';
import { sparkle } from './shapes.mjs';

const INK = '#111827';
const anim = (id, title, tags, frames, delay, draw) => ({ id, title, tags: ['retro', ...tags], frames, delay, draw });
const still = (id, title, tags, draw) => ({ id, title, tags: ['retro', ...tags], draw });
const inked = (c, draw, col = INK) => { const l = layer(); draw(l); outline(l, col); compose(c, l); };
const bgStripes = (c, a, b, step = 8) => { rect(c, 0, 0, S, S, a); for (let i = -S; i < S; i += step) line(c, i, S, i + S, 0, b, 2); };

function cassette(c, x, y, body, label, rot) {
  inked(c, (l) => { rect(l, x, y, 48, 30, body); poly(l, [[x + 10, y + 30], [x + 38, y + 30], [x + 35, y + 23], [x + 13, y + 23]], shade(body, -0.25)); });
  rect(c, x + 4, y + 3, 40, 15, label); rect(c, x + 4, y + 3, 40, 3, '#ff5fa8'); rect(c, x + 6, y + 8, 22, 1, '#9ca3af');
  rect(c, x + 13, y + 9, 22, 8, '#1f2937'); rect(c, x + 20, y + 11, 8, 4, '#78350f');
  for (const cx of [x + 15, x + 33]) { disc(c, cx, y + 13, 3.5, '#f8fafc'); for (let k = 0; k < 6; k++) { const a = rot + (k * TAU) / 6; set(c, cx + Math.cos(a) * 2.2, y + 13 + Math.sin(a) * 2.2, INK); } disc(c, cx, y + 13, 0.8, INK); }
  for (const dx of [16, 24, 32]) set(c, x + dx, y + 27, INK);
}
function crt(c, x, y, w, h, screen) {
  inked(c, (l) => { rect(l, x, y, w, h, '#a8a29e'); rect(l, x + 4, y + h, 4, 4, '#78716c'); rect(l, x + w - 8, y + h, 4, 4, '#78716c'); });
  rect(c, x + 3, y + 3, w - 16, h - 6, INK); rect(c, x + 4, y + 4, w - 18, h - 8, screen);
  disc(c, x + w - 7, y + 8, 2, '#57534e'); disc(c, x + w - 7, y + 15, 2, '#57534e'); for (let k = 0; k < 4; k++) rect(c, x + w - 10, y + h - 10 + k * 2, 6, 1, '#78716c');
  line(c, x + 18, y, x + 10, y - 9, '#57534e'); line(c, x + 22, y, x + 30, y - 9, '#57534e');
}
function floppy(c, x, y, col, label = '#f8fafc') {
  inked(c, (l) => { poly(l, [[x, y], [x + 40, y], [x + 44, y + 4], [x + 44, y + 44], [x, y + 44]], col); });
  rect(c, x + 10, y, 22, 14, '#d4d4d8'); rect(c, x + 24, y + 2, 5, 10, col);
  rect(c, x + 6, y + 22, 32, 20, label); for (let k = 0; k < 4; k++) rect(c, x + 9, y + 27 + k * 4, 26, 1, '#cbd5e1');
  rect(c, x + 2, y + 40, 3, 3, INK);
}

export default [
  anim('spinning-cassette', 'Spinning Cassette', ['cassette', 'tape', 'music', '80s', 'mixtape'], 8, 8, (t) => {
    const c = canvas(); bgStripes(c, '#1e1b4b', '#312e81');
    cassette(c, 8, 17, '#334155', '#fef3c7', (t / 8) * (TAU / 3));
    for (const [x, y] of [[6, 6], [58, 56], [56, 8]]) if ((t + x) % 4 < 2) sparkle(c, x, y, 2, '#ff5fa8');
    return c;
  }),
  anim('tv-static', 'TV Static', ['tv', 'static', 'noise', 'crt', 'glitch'], 8, 6, (t) => {
    const c = canvas('#fde68a'); rect(c, 0, 52, S, 12, '#92400e');
    crt(c, 6, 14, 52, 38, '#000000');
    const r = rng(100 + t), bar = (t * 5) % 34;
    for (let y = 18; y < 48; y++) for (let x = 10; x < 44; x++) { const v = r(); let g = v * 220 + 20; if (Math.abs(y - 18 - bar) < 3) g = Math.min(255, g + 50); set(c, x, y, `#${Math.round(g).toString(16).padStart(2, '0').repeat(3)}`); }
    return c;
  }),
  anim('vinyl-record', 'Vinyl Record', ['vinyl', 'record', 'music', 'turntable', 'dj'], 8, 7, (t) => {
    const c = canvas('#7c3aed'); for (let y = 0; y < S; y += 4) rect(c, 0, y, S, 2, '#6d28d9');
    rect(c, 4, 6, 56, 52, '#e7e5e4'); rect(c, 4, 6, 56, 2, '#f5f5f4');
    disc(c, 30, 32, 24, '#0a0a0a');
    for (let r = 8; r < 24; r += 2) arc(c, 30, 32, r, r + 0.5, '#262626');
    const a0 = (t / 8) * TAU; arc(c, 30, 32, 10, 22, '#525252', a0, a0 + 0.35); arc(c, 30, 32, 10, 22, '#404040', a0 + Math.PI, a0 + Math.PI + 0.35);
    disc(c, 30, 32, 7, '#ff5fa8'); set(c, 30 + Math.cos(a0) * 4, 32 + Math.sin(a0) * 4, '#fbcfe8'); disc(c, 30, 32, 1, INK);
    disc(c, 54, 12, 3, '#a8a29e'); line(c, 54, 12, 50, 36, '#78716c', 2); rect(c, 46, 35, 5, 4, '#57534e');
    return c;
  }),
  anim('retro-terminal', 'Retro Terminal', ['computer', 'terminal', 'command-line', '80s', 'text'], 16, 12, (t) => {
    const c = canvas('#d6d3d1'); rect(c, 0, 52, S, 12, '#a8a29e');
    inked(c, (l) => { rect(l, 4, 4, 56, 44, '#e7e5e4'); rect(l, 10, 48, 44, 6, '#d6d3d1'); rect(l, 4, 55, 56, 7, '#e7e5e4'); });
    rect(c, 8, 8, 48, 34, '#052e16');
    for (let y = 8; y < 42; y += 2) rect(c, 8, y, 48, 1, '#03200f');
    const lines = ['READY.', 'LOAD *', 'RUN', 'HELLO!'];
    const shown = Math.min(lines.length, Math.floor(t / 3));
    lines.slice(0, shown).forEach((s, i) => text(c, s, 10, 10 + i * 7, '#4ade80'));
    if (shown < lines.length) { const s = lines[shown].slice(0, (t % 3) * 2 + 1); text(c, s, 10, 10 + shown * 7, '#4ade80'); }
    if (t % 2 === 0) rect(c, 10 + (shown < 4 ? ((t % 3) * 2 + 1) * 4 : 0), 10 + Math.min(shown, 3) * 7 + (shown >= 4 ? 7 : 0), 3, 5, '#86efac');
    for (let x = 8; x < 56; x += 4) rect(c, x, 57, 3, 2, '#a8a29e');
    rect(c, 44, 44, 8, 2, '#57534e');
    return c;
  }),
  anim('disco-ball', 'Disco Ball', ['disco', '70s', 'party', 'dance', 'music'], 8, 8, (t) => {
    const c = canvas('#1e1b4b');
    for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14 + (t / 8) * (TAU / 14) * 2, d = 20 + (i % 3) * 6; const x = 32 + Math.cos(a) * d * 1.3, y = 30 + Math.sin(a) * d; rect(c, x, y, 2, 2, hsl(i * 50 + t * 20, 90, 65)); }
    line(c, 32, 0, 32, 10, '#94a3b8');
    for (let y = 10; y < 43; y++) for (let x = 16; x < 49; x++) {
      const dx = (x + 0.5 - 32) / 16, dy = (y + 0.5 - 26) / 16, rr = dx * dx + dy * dy; if (rr > 1) continue;
      const w = Math.sqrt(1 - dy * dy), u = Math.asin(Math.max(-1, Math.min(1, dx / w))) / Math.PI + 0.5 + t / 32, v = Math.asin(dy) / Math.PI + 0.5;
      const tu = Math.floor(u * 16), tv = Math.floor(v * 10), fu = (u * 16) % 1, fv = (v * 10) % 1;
      const light = 0.25 - dx * 0.35 - dy * 0.35 - rr * 0.3 + (((tu * 7 + tv * 3) % 4) - 1.5) * 0.12;
      set(c, x, y, fu < 0.18 || fv < 0.18 ? '#334155' : shade('#94a3b8', Math.max(-0.6, Math.min(0.85, light))));
    }
    for (let k = 0; k < 3; k++) { const q = (t + k * 3) % 8; if (q < 2) sparkle(c, 22 + k * 9, 16 + k * 6, q ? 2 : 3, '#ffffff'); }
    rect(c, 0, 54, S, 10, (x, y) => ((Math.floor(x / 8) + Math.floor(y / 5) + t) % 3 === 0 ? '#ff5fa8' : (Math.floor(x / 8) + Math.floor(y / 5) + t) % 3 === 1 ? '#22d3ee' : '#a78bfa'));
    return c;
  }),
  anim('boombox', 'Boombox', ['boombox', 'music', '80s', 'hip-hop', 'stereo'], 8, 7, (t) => {
    const c = canvas(); bgStripes(c, '#0f766e', '#115e59', 6);
    inked(c, (l) => { rect(l, 4, 22, 56, 32, '#d4d4d8'); rect(l, 14, 14, 36, 3, '#52525b'); rect(l, 14, 14, 3, 9, '#52525b'); rect(l, 47, 14, 3, 9, '#52525b'); });
    rect(c, 4, 22, 56, 4, '#a1a1aa'); for (let x = 8; x < 56; x += 5) rect(c, x, 23, 3, 2, ['#ef4444', '#facc15', '#22c55e'][(x / 5) % 3 | 0]);
    const pump = [0, 1, 0, 1, 1, 0, 1, 0][t];
    for (const cx of [16, 48]) { disc(c, cx, 40, 10 + pump * 0.6, INK); disc(c, cx, 40, 8, '#3f3f46'); disc(c, cx, 40, 4 + pump, '#52525b'); disc(c, cx, 40, 1.5, '#a1a1aa'); }
    rect(c, 27, 30, 10, 18, '#71717a'); rect(c, 28, 32, 8, 5, '#1f2937'); for (let k = 0; k < 3; k++) rect(c, 28, 40 + k * 3, 8, 1, '#52525b');
    for (let i = 0; i < 3; i++) { const k = (t + i * 3) % 8; if (k < 5) { const x = 4 + i * 26 + k, y = 12 - k * 1.5; rect(c, x, y, 2, 2, '#fde047'); rect(c, x + 1, y - 4, 1, 4, '#fde047'); rect(c, x + 2, y - 4, 2, 1, '#fde047'); } }
    return c;
  }),
  anim('ringing-rotary-phone', 'Ringing Rotary Phone', ['phone', 'telephone', 'rotary', 'vintage'], 8, 5, (t) => {
    const c = canvas('#fef3c7'); for (let y = 4; y < S; y += 10) for (let x = (y / 10) % 2 ? 5 : 0; x < S; x += 10) set(c, x, y, '#fcd34d');
    const ring = t < 6, dx = ring ? (t % 2 ? 1 : -1) : 0;
    inked(c, (l) => { poly(l, [[10 + dx, 56], [54 + dx, 56], [48 + dx, 32], [16 + dx, 32]], '#dc2626'); rect(l, 8 + dx, 22 - (ring ? (t % 2) * 2 : 0), 48, 8, '#dc2626'); ellipse(l, 10 + dx, 26 - (ring ? (t % 2) * 2 : 0), 5, 6, '#dc2626'); ellipse(l, 54 + dx, 26 - (ring ? (t % 2) * 2 : 0), 5, 6, '#dc2626'); }, '#450a0a');
    disc(c, 32 + dx, 44, 10, '#f8fafc'); for (let k = 0; k < 10; k++) { const a = -Math.PI * 0.35 + (k * TAU * 0.8) / 10; disc(c, 32 + dx + Math.cos(a) * 6.5, 44 + Math.sin(a) * 6.5, 1.3, '#9ca3af'); } disc(c, 32 + dx, 44, 3, '#dc2626');
    if (ring) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) arc(c, 32 + s * 22, 16, 3 + k * 4, 4 + k * 4, '#f97316', s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9);
    return c;
  }),
  anim('neon-open-sign', 'Neon Open Sign', ['neon', 'sign', 'open', 'diner', 'text'], 12, 10, (t) => {
    const c = canvas('#0c0a09'); for (let y = 0; y < S; y += 6) for (let x = (y / 6) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 7, 5, '#1c1917');
    line(c, 14, 0, 18, 14, '#57534e'); line(c, 50, 0, 46, 14, '#57534e');
    const on = !(t === 7 || t === 9), col = on ? '#ff5fa8' : '#4a1d35', glow = on ? '#831843' : null;
    rect(c, 6, 14, 52, 26, '#1c1917');
    if (glow) for (let y = 12; y < 42; y++) for (let x = 4; x < 60; x++) if (x < 8 || x > 55 || y < 16 || y > 37) blend(c, x, y, glow, 0.35);
    for (let x = 7; x < 57; x++) { set(c, x, 15, col); set(c, x, 38, col); } for (let y = 15; y < 39; y++) { set(c, 7, y, col); set(c, 56, y, col); }
    text(c, 'OPEN', 'center', 20, on ? '#67e8f9' : '#164e63', 3);
    text(c, '24/7', 'center', 47, t % 4 < 2 ? '#facc15' : '#a16207', 2);
    return c;
  }),
  anim('floppy-loading', 'Saving to Floppy', ['floppy', 'computer', 'save', 'loading', '90s'], 12, 10, (t) => {
    const c = canvas('#cbd5e1'); for (let y = 0; y < S; y += 2) rect(c, 0, y, S, 1, '#c3ccd8');
    floppy(c, 10, 4, '#2563eb');
    rect(c, 6, 52, 52, 8, INK); rect(c, 7, 53, 50, 6, '#e2e8f0');
    const n = Math.min(10, Math.floor((t / 11) * 10)); for (let k = 0; k < n; k++) rect(c, 8 + k * 5, 54, 4, 4, '#16a34a');
    if (t >= 11) text(c, 'OK', 'center', 54, '#ffffff');
    return c;
  }),
  anim('instant-photo', 'Instant Photo', ['camera', 'photo', 'polaroid', 'vintage'], 16, 12, (t) => {
    const c = canvas('#fbcfe8'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#f9a8d4');
    const k = Math.min(1, t / 12);
    inked(c, (l) => rect(l, 12, 6, 40, 50, '#fafaf9'), '#a8a29e');
    const dev = (col) => shade(col, -0.7 * (1 - k));
    rect(c, 16, 10, 32, 32, (x, y) => (y < 30 ? dev(y < 20 ? '#7dd3fc' : '#fdba74') : dev('#0ea5e9')));
    disc(c, 32, 30, 6, dev('#fde047')); rect(c, 16, 30, 32, 1, dev('#fb923c'));
    for (let x = 16; x < 48; x += 3) set(c, x, 34 + (x % 2), dev('#e0f2fe'));
    rect(c, 16, 10, 32, 32, (x, y) => (k < 0.3 && (x + y) % 2 ? '#3f3f46' : null));
    text(c, 'SUMMER', 'center', 46, '#6b7280');
    return c;
  }),

  still('floppy-disk', 'Floppy Disk', ['floppy', 'computer', 'save', '90s'], () => { const c = canvas('#f472b6'); for (let i = -S; i < S; i += 8) line(c, i, S, i + S, 0, '#ec4899', 2); floppy(c, 10, 10, '#1e293b'); text(c, 'SAVE', 22, 39, '#ff5fa8'); return c; }),
  still('audio-cassette', 'Audio Cassette', ['cassette', 'tape', 'music', '80s'], () => { const c = canvas(); bgStripes(c, '#fde047', '#facc15', 6); cassette(c, 8, 17, '#ff5fa8', '#f8fafc', 0.3); return c; }),
  still('retro-tv', 'Retro TV', ['tv', 'crt', 'television', 'vintage'], () => {
    const c = canvas('#99f6e4'); rect(c, 0, 52, S, 12, '#b45309');
    crt(c, 6, 14, 52, 38, '#000');
    const bars = ['#f8fafc', '#facc15', '#22d3ee', '#22c55e', '#d946ef', '#ef4444', '#3b82f6'];
    for (let x = 10; x < 44; x++) for (let y = 18; y < 48; y++) set(c, x, y, y < 40 ? bars[Math.floor(((x - 10) / 34) * 7)] : (x < 20 ? '#1e3a8a' : x < 30 ? '#f8fafc' : '#4c1d95'));
    return c;
  }),
  still('retro-computer', 'Retro Computer', ['computer', 'pc', '80s', 'desktop'], () => {
    const c = canvas('#a5f3fc'); rect(c, 0, 50, S, 14, '#0891b2');
    inked(c, (l) => { rect(l, 10, 6, 44, 34, '#e7e5e4'); rect(l, 4, 40, 56, 10, '#d6d3d1'); rect(l, 6, 52, 52, 8, '#e7e5e4'); });
    rect(c, 15, 10, 34, 25, '#1e3a8a'); text(c, 'HI', 18, 13, '#fde047'); rect(c, 27, 13, 3, 5, '#fde047'); text(c, ':)', 18, 22, '#f472b6');
    rect(c, 36, 44, 18, 2, '#57534e'); rect(c, 8, 43, 4, 3, '#22c55e'); for (let x = 8; x < 56; x += 4) { rect(c, x, 54, 3, 2, '#a8a29e'); rect(c, x + 1, 57, 3, 2, '#a8a29e'); }
    return c;
  }),
  still('roller-skate', 'Roller Skate', ['roller-skate', '80s', 'skating', 'disco'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#c084fc', '#f472b6'], 6));
    inked(c, (l) => { poly(l, [[16, 8], [32, 8], [34, 30], [52, 34], [54, 46], [12, 46], [12, 30]], '#f8fafc'); });
    rect(c, 12, 40, 42, 5, '#ff5fa8'); rect(c, 16, 8, 16, 3, '#ff5fa8'); for (let y = 14; y < 30; y += 4) line(c, 20, y, 30, y + 2, '#a78bfa');
    rect(c, 10, 46, 46, 3, '#9ca3af'); poly(c, [[54, 40], [60, 44], [56, 48]], '#ef4444');
    for (const x of [18, 46]) { disc(c, x, 53, 6, '#facc15'); disc(c, x, 53, 2, '#a16207'); }
    return c;
  }),
  still('jukebox', 'Jukebox', ['jukebox', 'music', '50s', 'diner'], () => {
    const c = canvas('#1e1b4b'); for (let y = 0; y < S; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < S; x += 8) rect(c, x, y, 4, 4, '#272361');
    inked(c, (l) => { rect(l, 12, 20, 40, 40, '#b45309'); disc(l, 32, 22, 20, '#b45309'); });
    arc(c, 32, 22, 16, 19, (x, y) => hsl((x * 12 + y * 6) % 360, 90, 60), Math.PI, TAU); rect(c, 13, 22, 3, 36, '#f472b6'); rect(c, 48, 22, 3, 36, '#22d3ee');
    rect(c, 18, 16, 28, 14, '#fde68a'); disc(c, 32, 23, 5, INK); disc(c, 32, 23, 1.5, '#ef4444');
    rect(c, 18, 34, 28, 8, '#fef3c7'); for (let k = 0; k < 6; k++) rect(c, 20 + k * 4, 36, 3, 4, ['#ef4444', '#facc15', '#22c55e'][k % 3]);
    for (let y = 46; y < 58; y += 3) rect(c, 18, y, 28, 2, '#78350f');
    return c;
  }),
  still('typewriter', 'Typewriter', ['typewriter', 'writing', 'vintage', 'office'], () => {
    const c = canvas('#fef9c3');
    rect(c, 18, 4, 28, 26, '#ffffff'); for (let k = 0; k < 4; k++) rect(c, 22, 8 + k * 4, 16 + (k % 2) * 4, 1, '#94a3b8'); text(c, 'HI', 22, 22, INK);
    inked(c, (l) => { rect(l, 8, 26, 48, 8, '#0f766e'); poly(l, [[4, 34], [60, 34], [56, 58], [8, 58]], '#14b8a6'); rect(l, 2, 26, 6, 4, '#0f766e'); });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8 - r; k++) { disc(c, 14 + r * 3 + k * 5.2, 40 + r * 5, 2, '#f8fafc'); set(c, 14 + r * 3 + k * 5.2, 40 + r * 5, '#475569'); }
    rect(c, 20, 54, 24, 2, '#f8fafc');
    return c;
  }),
  still('retro-microphone', 'Retro Microphone', ['microphone', 'music', 'singing', 'radio', 'vintage'], () => {
    const c = canvas(); rect(c, 0, 0, S, S, vgrad(0, 64, ['#7f1d1d', '#450a0a'], 6));
    for (let k = 0; k < 6; k++) arc(c, 32, 24, 20 + k * 6, 21 + k * 6, '#991b1b', Math.PI * 1.1, Math.PI * 1.9);
    inked(c, (l) => { ellipse(l, 32, 24, 11, 15, '#d4d4d8'); rect(l, 30, 38, 4, 16, '#71717a'); rect(l, 20, 54, 24, 4, '#52525b'); });
    for (let y = 12; y < 38; y += 3) rect(c, 23, y, 18, 1, '#a1a1aa'); for (let x = 24; x < 42; x += 3) rect(c, x, 11, 1, 26, (px, py) => ((px - 32) ** 2 / 110 + (py - 24) ** 2 / 210 < 1 ? '#a1a1aa' : null));
    rect(c, 21, 23, 22, 3, '#b91c1c'); disc(c, 27, 15, 2, '#ffffff');
    return c;
  }),
];

