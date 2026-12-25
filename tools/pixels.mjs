// A small pixel canvas with a PNG writer. No dependencies.
import { deflateSync, crc32 } from 'node:zlib';
export class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  // a t-pixel brush dragged along a polyline; points are the brush's top left
  line(pts, c, t = 1) { for (let s = 1; s < pts.length; s++) { const [x0, y0] = pts[s - 1], [x1, y1] = pts[s], n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); } return this; }
  disc(cx, cy, r, c, inner = 0) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const q = Math.hypot(x + .5 - cx, y + .5 - cy); if (q <= r && q >= inner) this.set(x, y, c); } return this; }
  map(x, y, rows, pal) { rows.forEach((row, j) => [...row].forEach((k, i) => { if (pal[k]) this.set(x + i, y + j, pal[k]); })); return this; }
  // one-pixel contour around everything drawn so far
  outline(c) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push([x, y]); add.forEach(([x, y]) => this.set(x, y, c)); return this; }
  put(o, dx = 0, dy = 0, flip = false) { for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const c = o.d[y * o.w + (flip ? o.w - 1 - x : x)]; if (c) this.set(x + dx, y + dy, c); } return this; }
  // indexed colours, packed as tightly as their number allows; of two row filters the smaller result wins
  png() {
    const pal = [...new Set(this.d)], at = new Map(pal.map((c, i) => [c, i])), bits = [1, 2, 4, 8].find(b => pal.length <= 2 ** b), row = Math.ceil(this.w * bits / 8) + 1;
    if (!bits) throw new Error(`${pal.length} colours do not fit a palette`);
    const raw = Buffer.alloc(row * this.h), up = Buffer.alloc(raw.length);
    this.d.forEach((c, i) => { const x = i % this.w * bits; raw[Math.floor(i / this.w) * row + 1 + (x >> 3)] |= at.get(c) << (8 - bits - (x & 7)); });
    raw.forEach((v, i) => { up[i] = i % row ? v - (raw[i - row] ?? 0) : 2; });
    const rgba = pal.map(c => c ? c.slice(1).padEnd(8, 'f') : '00000000'), hex = f => Buffer.from(rgba.map(f).join(''), 'hex');
    const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(d.length); k.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, k]); };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(this.w, 0); ih.writeUInt32BE(this.h, 4); ih[8] = bits; ih[9] = 3;
    const [data] = [raw, up].map(d => deflateSync(d, { level: 9, memLevel: 9 })).sort((a, b) => a.length - b.length);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('PLTE', hex(c => c.slice(0, 6))), chunk('tRNS', hex(c => c.slice(6))), chunk('IDAT', data), chunk('IEND', Buffer.alloc(0))]);
  }
}
