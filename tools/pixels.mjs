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
  png(scale = 1) {
    const w = this.w * scale, h = this.h * scale, raw = Buffer.alloc((w * 4 + 1) * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = this.d[Math.floor(y / scale) * this.w + Math.floor(x / scale)]; if (c) { const o = y * (w * 4 + 1) + 1 + x * 4; raw.writeUInt32BE(parseInt(c.slice(1).padEnd(8, 'f'), 16), o); } }
    const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(d.length); k.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, k]); };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  }
}
