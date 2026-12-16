// Minimal, dependency-free animated GIF encoder + decoder (first frame / frame count).

function lzwEncode(indices, minCode) {
  const clear = 1 << minCode, eoi = clear + 1;
  let size = minCode + 1, next = eoi + 1, dict = new Map();
  const out = [];
  let acc = 0, bits = 0;
  const emit = (code) => {
    acc |= code << bits; bits += size;
    while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; }
  };
  emit(clear);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], key = prefix * 4096 + k;
    if (dict.has(key)) { prefix = dict.get(key); continue; }
    emit(prefix);
    if (next < 4096) {
      dict.set(key, next++);
      if (next > 1 << size && size < 12) size++;
    } else {
      emit(clear);
      dict = new Map(); size = minCode + 1; next = eoi + 1;
    }
    prefix = k;
  }
  emit(prefix); emit(eoi);
  if (bits > 0) out.push(acc & 255);
  return out;
}

function lzwDecode(data, minCode, count) {
  const clear = 1 << minCode, eoi = clear + 1;
  let size, dict;
  const reset = () => {
    dict = [];
    for (let i = 0; i < clear; i++) dict[i] = [i];
    dict[clear] = []; dict[eoi] = [];
    size = minCode + 1;
  };
  reset();
  const out = [];
  let prev = null, bitPos = 0;
  const read = () => {
    let code = 0;
    for (let i = 0; i < size; i++, bitPos++) {
      const byte = data[bitPos >> 3];
      if (byte === undefined) return eoi;
      if ((byte >> (bitPos & 7)) & 1) code |= 1 << i;
    }
    return code;
  };
  while (out.length < count) {
    const code = read();
    if (code === clear) { reset(); prev = null; continue; }
    if (code === eoi) break;
    let entry;
    if (code < dict.length) entry = dict[code];
    else if (prev) entry = [...prev, prev[0]];
    else break;
    for (const v of entry) out.push(v);
    if (prev && dict.length < 4096) {
      dict.push([...prev, entry[0]]);
      if (dict.length === 1 << size && size < 12) size++;
    }
    prev = entry;
  }
  return out;
}

/** Encode RGBA frames (opaque, ≤256 colors in total) as a looping GIF. delay in 1/100 s. */
export function encodeGif(frames, w, h, delay = 10) {
  // More than 256 colors? Fall back to a uniform 6×7×6 color cube.
  const seen = new Set();
  for (const f of frames) for (let i = 0; i < w * h && seen.size <= 256; i++) seen.add((f[i * 4] << 16) | (f[i * 4 + 1] << 8) | f[i * 4 + 2]);
  if (seen.size > 256) {
    const q = (v, n) => Math.round((Math.round((v / 255) * (n - 1)) * 255) / (n - 1));
    frames = frames.map((f) => {
      const o = new Uint8Array(f);
      for (let i = 0; i < w * h; i++) { o[i * 4] = q(f[i * 4], 6); o[i * 4 + 1] = q(f[i * 4 + 1], 7); o[i * 4 + 2] = q(f[i * 4 + 2], 6); }
      return o;
    });
  }
  const map = new Map(), pal = [];
  const indexed = frames.map((f) => {
    const ix = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const key = (f[i * 4] << 16) | (f[i * 4 + 1] << 8) | f[i * 4 + 2];
      let k = map.get(key);
      if (k === undefined) {
        k = pal.length;
        if (k >= 256) throw new Error('GIF supports max. 256 colors');
        map.set(key, k); pal.push(key);
      }
      ix[i] = k;
    }
    return ix;
  });
  let n = 1;
  while (1 << n < pal.length) n++;
  const delays = Array.isArray(delay) ? delay : frames.map(() => delay);
  const b = [];
  const u16 = (v) => b.push(v & 255, (v >> 8) & 255);
  b.push(...Buffer.from('GIF89a')); u16(w); u16(h);
  b.push(0x80 | ((n - 1) << 4) | (n - 1), 0, 0);
  for (let i = 0; i < 1 << n; i++) { const c = pal[i] ?? 0; b.push((c >> 16) & 255, (c >> 8) & 255, c & 255); }
  b.push(0x21, 0xff, 0x0b, ...Buffer.from('NETSCAPE2.0'), 0x03, 0x01, 0x00, 0x00, 0x00); // loop forever
  const minCode = Math.max(2, n);
  indexed.forEach((ix, f) => {
    b.push(0x21, 0xf9, 0x04, 0x04); u16(delays[f]); b.push(0x00, 0x00);
    b.push(0x2c); u16(0); u16(0); u16(w); u16(h); b.push(0x00);
    b.push(minCode);
    const data = lzwEncode(ix, minCode);
    for (let i = 0; i < data.length; i += 255) {
      const block = data.slice(i, i + 255);
      b.push(block.length, ...block);
    }
    b.push(0x00);
  });
  b.push(0x3b);
  return Buffer.from(b);
}

/** Decode a GIF: returns size, frame count and the first frame as RGBA. */
export function decodeGif(buf) {
  if (buf.toString('ascii', 0, 3) !== 'GIF') throw new Error('not a GIF');
  const w = buf.readUInt16LE(6), h = buf.readUInt16LE(8), packed = buf[10];
  let pos = 13, gct = null, trans = -1, frames = 0, rgba = null;
  if (packed & 0x80) { const size = 3 * (1 << ((packed & 7) + 1)); gct = buf.subarray(pos, pos + size); pos += size; }
  const skipBlocks = () => { while (buf[pos] !== 0 && pos < buf.length) pos += buf[pos] + 1; pos++; };
  while (pos < buf.length) {
    const block = buf[pos++];
    if (block === 0x21) {
      const label = buf[pos++];
      if (label === 0xf9 && !rgba) trans = buf[pos + 1] & 1 ? buf[pos + 4] : -1;
      skipBlocks();
    } else if (block === 0x2c) {
      frames++;
      const fx = buf.readUInt16LE(pos), fy = buf.readUInt16LE(pos + 2);
      const fw = buf.readUInt16LE(pos + 4), fh = buf.readUInt16LE(pos + 6), p = buf[pos + 8];
      pos += 9;
      let ct = gct;
      if (p & 0x80) { const size = 3 * (1 << ((p & 7) + 1)); ct = buf.subarray(pos, pos + size); pos += size; }
      const minCode = buf[pos++];
      if (rgba) { skipBlocks(); continue; }
      const chunks = [];
      while (buf[pos] !== 0 && pos < buf.length) { chunks.push(buf.subarray(pos + 1, pos + 1 + buf[pos])); pos += buf[pos] + 1; }
      pos++;
      const idx = lzwDecode(Buffer.concat(chunks), minCode, fw * fh);
      const rows = [];
      if (p & 0x40) for (const [start, step] of [[0, 8], [4, 8], [2, 4], [1, 2]]) for (let r = start; r < fh; r += step) rows.push(r);
      else for (let r = 0; r < fh; r++) rows.push(r);
      rgba = new Uint8Array(w * h * 4);
      rows.forEach((row, i) => {
        for (let x = 0; x < fw; x++) {
          const c = idx[i * fw + x];
          if (c === undefined || c === trans) continue;
          const o = ((fy + row) * w + fx + x) * 4;
          rgba[o] = ct[c * 3]; rgba[o + 1] = ct[c * 3 + 1]; rgba[o + 2] = ct[c * 3 + 2]; rgba[o + 3] = 255;
        }
      });
    } else break; // 0x3b trailer or unknown
  }
  return { w, h, frames, animated: frames > 1, rgba };
}
