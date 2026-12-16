// Minimal, dependency-free PNG encoder/decoder (enough for pixel art).
import { deflateSync, inflateSync } from 'node:zlib';

const CRC = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

/** Encode RGBA pixels (Uint8Array, w*h*4) as an 8-bit RGBA PNG. */
export function encodePng(rgba, w, h) {
  const stride = w * 4 + 1;
  const raw = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * stride + 1);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Decode a non-interlaced PNG (any color type, bit depth 1–16) to RGBA. */
export function decodePng(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
  let pos = 8, w, h, depth, ct, interlace, palette = null, trns = null, animated = false;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    pos += 12 + len;
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ct = data[9]; interlace = data[12]; }
    else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') trns = data;
    else if (type === 'acTL') animated = true;
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
  }
  if (interlace) throw new Error('interlaced PNGs are not supported');
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct];
  const bpp = channels * depth;
  const stride = Math.ceil((w * bpp) / 8);
  const bpx = Math.max(1, bpp >> 3);
  const raw = inflateSync(Buffer.concat(idat));
  const out = new Uint8Array(w * h * 4);
  let prev = new Uint8Array(stride), cur = new Uint8Array(stride);
  const max = (1 << Math.min(depth, 8)) - 1;

  const sample = (px, ch) => {
    const idx = px * channels + ch;
    if (depth === 8) return cur[idx];
    if (depth === 16) return cur[idx * 2];
    const bit = idx * depth;
    return (cur[bit >> 3] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1);
  };
  const scale = (v) => (depth < 8 ? Math.round((v * 255) / max) : v);

  for (let y = 0; y < h; y++) {
    const off = y * (stride + 1);
    const filter = raw[off];
    for (let i = 0; i < stride; i++) {
      const x = raw[off + 1 + i];
      const a = i >= bpx ? cur[i - bpx] : 0, b = prev[i], c = i >= bpx ? prev[i - bpx] : 0;
      let v;
      switch (filter) {
        case 0: v = x; break;
        case 1: v = x + a; break;
        case 2: v = x + b; break;
        case 3: v = x + ((a + b) >> 1); break;
        case 4: { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); break; }
        default: throw new Error(`bad PNG filter ${filter}`);
      }
      cur[i] = v & 255;
    }
    for (let px = 0; px < w; px++) {
      const o = (y * w + px) * 4;
      let r, g, bl, al = 255;
      if (ct === 3) {
        const i = sample(px, 0);
        r = palette[i * 3]; g = palette[i * 3 + 1]; bl = palette[i * 3 + 2];
        if (trns && i < trns.length) al = trns[i];
      } else if (ct === 0 || ct === 4) {
        r = g = bl = scale(sample(px, 0));
        if (ct === 4) al = sample(px, 1);
      } else {
        r = sample(px, 0); g = sample(px, 1); bl = sample(px, 2);
        if (ct === 6) al = sample(px, 3);
      }
      out[o] = r; out[o + 1] = g; out[o + 2] = bl; out[o + 3] = al;
    }
    [prev, cur] = [cur, prev];
  }
  return { w, h, rgba: out, animated };
}

/** Nearest-neighbour upscale (keeps pixels crisp). */
export function upscale(rgba, w, h, f) {
  const out = new Uint8Array(w * f * h * f * 4);
  for (let y = 0; y < h * f; y++)
    for (let x = 0; x < w * f; x++) {
      const s = (Math.floor(y / f) * w + Math.floor(x / f)) * 4, d = (y * w * f + x) * 4;
      out[d] = rgba[s]; out[d + 1] = rgba[s + 1]; out[d + 2] = rgba[s + 2]; out[d + 3] = rgba[s + 3];
    }
  return out;
}
