// Reusable motifs built on lib.mjs (hearts, clouds, faces, suns, trees, …).
import { S, TAU, arc, disc, ellipse, get, line, poly, rect, set, shade, star } from './lib.mjs';

// ---------- heart ----------
export const inHeart = (x, y, cx, cy, s) => {
  const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s;
  return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0;
};
export function heart(c, cx, cy, s, col, { edge, hl = true, fill } = {}) {
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      if (!inHeart(x, y, cx, cy, s)) continue;
      const inner = inHeart(x, y, cx, cy, s - Math.max(1.2, s * 0.09));
      set(c, x, y, !inner && edge ? edge : fill ? fill(x, y) : col);
    }
  if (hl && s >= 6) disc(c, cx - s * 0.45, cy - s * 0.35, Math.max(1, s * 0.16), shade(col, 0.55));
}

// ---------- cloud ----------
export function cloud(c, cx, cy, s, col = '#ffffff', under = '#d5dbe6') {
  const parts = [[-0.95, 0.25, 0.5], [-0.35, -0.2, 0.68], [0.4, -0.02, 0.58], [0.98, 0.3, 0.42]];
  for (const [dx, dy, r] of parts) disc(c, cx + dx * s, cy + dy * s + 1.5, r * s, under);
  rect(c, Math.round(cx - 0.95 * s), Math.round(cy + 0.25 * s), Math.round(1.95 * s), Math.round(0.45 * s) + 1, under);
  for (const [dx, dy, r] of parts) disc(c, cx + dx * s, cy + dy * s, r * s, col);
  rect(c, Math.round(cx - 0.95 * s), Math.round(cy + 0.2 * s), Math.round(1.95 * s), Math.round(0.4 * s), col);
}

// ---------- sun ----------
export function sun(c, cx, cy, r, { col = '#ffd23f', ray = '#ffb703', n = 8, rot = 0, len = 7, gap = 3 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = rot + (i * TAU) / n;
    line(c, cx + Math.cos(a) * (r + gap), cy + Math.sin(a) * (r + gap), cx + Math.cos(a) * (r + gap + len), cy + Math.sin(a) * (r + gap + len), ray, 3);
  }
  disc(c, cx, cy, r, col);
  disc(c, cx - r * 0.35, cy - r * 0.35, r * 0.3, shade(col, 0.45));
}

// ---------- precipitation ----------
export const drop = (c, x, y, col = '#4cc9f0', len = 4) => line(c, x, y, x - 1, y + len, col, 1);
export function snowflake(c, cx, cy, r, col = '#ffffff', rot = 0) {
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * TAU) / 6, ex = cx + Math.cos(a) * r, ey = cy + Math.sin(a) * r;
    line(c, cx, cy, ex, ey, col);
    if (r >= 5) {
      const mx = cx + Math.cos(a) * r * 0.6, my = cy + Math.sin(a) * r * 0.6, b = r * 0.3;
      line(c, mx, my, mx + Math.cos(a + 0.8) * b, my + Math.sin(a + 0.8) * b, col);
      line(c, mx, my, mx + Math.cos(a - 0.8) * b, my + Math.sin(a - 0.8) * b, col);
    }
  }
  set(c, cx, cy, col);
}
export function bolt(c, x, y, s, col = '#ffd23f', edge = '#e85d04') {
  const p = [[0.1, 0], [0.75, 0], [0.45, 0.42], [0.85, 0.42], [0.2, 1.15], [0.38, 0.58], [0, 0.58]].map(([u, v]) => [x + u * s, y + v * s]);
  poly(c, p.map(([a, b]) => [a + 1, b + 1]), edge);
  poly(c, p, col);
}

// ---------- face (emoji) ----------
export function face(c, o = {}) {
  const { cx = 32, cy = 33, r = 25, skin = '#ffd23f', ln = '#3b2a14', eyes = 'dot', mouth = 'smile', blush = false, open = 1, eyeY = 0 } = o;
  disc(c, cx, cy, r + 1.6, ln);
  disc(c, cx, cy, r, skin);
  arc(c, cx, cy, r - 3, r, shade(skin, -0.12), 0.15 * Math.PI, 0.85 * Math.PI);
  disc(c, cx - r * 0.45, cy - r * 0.5, r * 0.16, shade(skin, 0.5));
  const ey = cy - 5 + eyeY;
  const eye = (ex, type) => {
    switch (type) {
      case 'dot': ellipse(c, ex, ey, 2.6, 4.2, ln); set(c, ex - 1, ey - 2, '#ffffff'); break;
      case 'closed': rect(c, ex - 3, ey, 7, 2, ln); break;
      case 'happy': arc(c, ex + 0.5, ey + 2.5, 2.4, 4.2, ln, Math.PI, TAU); break;
      case 'sad': ellipse(c, ex, ey + 1, 2.4, 3.6, ln); line(c, ex - 4, ey - 4 - (ex < cx ? -1 : 2), ex + 4, ey - 4 - (ex < cx ? 2 : -1), ln, 2); break;
      case 'angry': ellipse(c, ex, ey + 1, 2.4, 3.4, ln); line(c, ex - 4, ey - 5 + (ex < cx ? 0 : 3), ex + 4, ey - 5 + (ex < cx ? 3 : 0), ln, 2); break;
      case 'wide': disc(c, ex, ey, 5.5, ln); disc(c, ex, ey, 4.3, '#ffffff'); disc(c, ex, ey + 0.5, 2.3, ln); break;
      case 'heart': heart(c, ex, ey + 1, 5.2, '#ff3d7f', { edge: '#a3003c' }); break;
      case 'x': line(c, ex - 3, ey - 3, ex + 3, ey + 3, ln, 2); line(c, ex - 3, ey + 3, ex + 3, ey - 3, ln, 2); break;
      case 'star': star(c, ex, ey, 5, 2.2, 5, 0, '#ffb703'); break;
    }
  };
  const e = Array.isArray(eyes) ? eyes : [eyes, eyes];
  eye(cx - 9, e[0]); eye(cx + 9, e[1]);
  if (eyes === 'glasses') {
    rect(c, cx - 19, ey - 3, 38, 2, '#111111');
    for (const s of [-1, 1]) { ellipse(c, cx + s * 9, ey + 1, 7.5, 5.5, '#111111'); line(c, cx + s * 9 - 4, ey - 1, cx + s * 9 - 1, ey - 1, '#5b6c8f'); }
  }
  const my = cy + 7;
  switch (mouth) {
    case 'smile': arc(c, cx, cy - 1, 11.5, 14, ln, 0.22 * Math.PI, 0.78 * Math.PI); break;
    case 'smirk': arc(c, cx - 3, cy - 1, 11.5, 14, ln, 0.18 * Math.PI, 0.55 * Math.PI); break;
    case 'grin': case 'laugh': {
      const rr = mouth === 'laugh' ? 13 : 11;
      for (let y = my; y < S; y++) for (let x = 0; x < S; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - (my - 3)) ** 2 <= (rr * open) ** 2 + 4 && y >= my) set(c, x, y, ln);
      rect(c, cx - rr + 4, my + 1, rr * 2 - 7, 2, '#ffffff');
      ellipse(c, cx, my + rr * open - 3.5, rr * 0.5, 3 * open, '#ff6b81');
      break;
    }
    case 'frown': arc(c, cx, cy + 20, 9, 11.5, ln, 1.22 * Math.PI, 1.78 * Math.PI); break;
    case 'o': ellipse(c, cx, my + 4, 4 * open + 1, 5 * open + 1, ln); ellipse(c, cx, my + 5, 2.5 * open, 3 * open, '#7a2e2e'); break;
    case 'flat': rect(c, cx - 7, my + 4, 14, 2, ln); break;
    case 'tongue':
      arc(c, cx, cy - 1, 11.5, 14, ln, 0.22 * Math.PI, 0.78 * Math.PI);
      ellipse(c, cx + 3, my + 8, 4.5, 4.5, ln); ellipse(c, cx + 3, my + 8, 3.3, 3.3, '#ff6b81'); rect(c, cx + 3, my + 6, 1, 4, '#d64560');
      break;
    case 'kiss': arc(c, cx + 2, my + 4, 2, 3.6, ln, 1.3 * Math.PI, 0.7 * Math.PI); break;
  }
  if (blush) { ellipse(c, cx - 15, cy + 5, 3.5, 2, '#ff8fa3'); ellipse(c, cx + 15, cy + 5, 3.5, 2, '#ff8fa3'); }
}

// ---------- trees ----------
export function pine(c, cx, base, h, col = '#1b4332', snow, trunk = '#4a2c17') {
  const tiers = 3, th = h / tiers;
  rect(c, cx - 1, base - 2, 3, 4, trunk);
  for (let i = 0; i < h; i++) {
    const tier = Math.floor(i / th), within = i - tier * th;
    const w = Math.floor(within * 0.8 + tier * 1.8 + 1);
    const y = base - 2 - h + i;
    rect(c, cx - w, y, w * 2 + 1, 1, col);
    if (snow && within < 1.5) rect(c, cx - w, y, w + 1, 1, snow);
  }
}
export function roundTree(c, cx, base, r, col = '#2d6a4f', trunk = '#5c3a21') {
  rect(c, cx - 2, base - r, 4, r + 1, trunk);
  disc(c, cx, base - r - r * 0.6, r, shade(col, -0.25));
  disc(c, cx - r * 0.25, base - r - r * 0.75, r * 0.85, col);
  disc(c, cx - r * 0.4, base - r - r, r * 0.35, shade(col, 0.25));
}

// ---------- sphere with texture (planets) ----------
export function sphere(c, cx, cy, r, tex, light = [-0.6, -0.5, 0.62]) {
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const nz = Math.sqrt(1 - d);
      const lon = Math.atan2(nx, nz), lat = Math.asin(ny);
      const l = nx * light[0] + ny * light[1] + nz * light[2];
      const k = l > 0.55 ? 0.12 : l > 0.2 ? 0 : l > -0.15 ? -0.25 : -0.5;
      set(c, x, y, shade(tex(lon, lat, x, y), k));
    }
}

// ---------- misc ----------
export function sparkle(c, x, y, s = 2, col = '#ffffff') {
  rect(c, x - s, y, s * 2 + 1, 1, col); rect(c, x, y - s, 1, s * 2 + 1, col);
}
export function bubble(c, x, y, r, col = '#bde0fe') {
  const prev = get(c, x, y);
  disc(c, x, y, r, col); if (r >= 2) disc(c, x, y, r - 1, prev ?? '#000000');
  set(c, x - Math.max(0, r - 2), y - Math.max(0, r - 2), '#ffffff');
}
export function fish(c, x, y, s, body = '#ff8c42', fin = '#ff5d5d', dir = 1, tail = 0) {
  const tx = x - dir * s * 1.1;
  poly(c, [[tx, y], [tx - dir * s * 0.7, y - s * 0.6 - tail], [tx - dir * s * 0.7, y + s * 0.6 + tail]], fin);
  ellipse(c, x, y, s * 1.2, s * 0.75, body);
  poly(c, [[x - dir * s * 0.3, y - s * 0.6], [x + dir * s * 0.3, y - s * 0.6], [x - dir * s * 0.1, y - s * 1.2]], fin);
  disc(c, x + dir * s * 0.6, y - s * 0.15, Math.max(1, s * 0.22), '#ffffff');
  set(c, x + dir * s * 0.65, y - s * 0.15, '#111111');
  rect(c, Math.round(x - dir * s * 0.1), Math.round(y - s * 0.4), 1, Math.max(1, Math.round(s * 0.8)), shade(body, 0.35));
}
