// Draws the mailbox beside the contact card. Run: node tools/build-figures.mjs
import { writeFileSync } from 'node:fs';
const P = { h: '#f6d678', H: '#e9c660', f: '#f2c7a5', F: '#e5b690', w: '#ffffff', k: '#111111', e: '#2b2b2b', m: '#8e5a3d', s: '#4d7199', S: '#3a587b', p: '#39406b', P: '#2b3054', b: '#6b4530', y: '#ffc92e', Y: '#d99a12', r: '#c8573a', R: '#9c3f2d', g: '#5b6684', G: '#aeb8d0', n: 'var(--fig-n,#1c2142)', t: '#2fa9bd', T: '#1f83a8', c: '#fff3d9', C: '#e4cfa6', l: '#6fb548', L: '#459646' };
class Cv {
  constructor(w, h) { this.w = w; this.h = h; this.d = Array.from({ length: h }, () => Array(w).fill(null)); }
  r(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.d[j] && i >= 0 && i < this.w) this.d[j][i] = c; return this; }
  line(x0, y0, x1, y1, c, t = 2) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1; for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this; }
  svg(id) {
    const o = {};
    this.d.forEach((row, y) => { for (let x = 0; x < this.w;) { const c = row[x]; let n = x + 1; while (n < this.w && row[n] === c) n++; if (c) (o[c] ??= []).push(`M${x} ${y}h${n - x}v1h${x - n}z`); x = n; } });
    return `<symbol id="${id}" viewBox="0 0 ${this.w} ${this.h}">${Object.entries(o).map(([c, d]) => `<path fill="${P[c]}" d="${d.join('')}"/>`).join('')}</symbol>`;
  }
}
const out = [];
{ const c = new Cv(40, 60); c.r(18, 28, 5, 32, 'b').r(5, 8, 30, 21, 'r').r(8, 5, 24, 4, 'r').r(5, 26, 30, 3, 'R').r(9, 13, 18, 11, 'c').line(9, 13, 17, 19, 'C', 1).line(26, 13, 18, 19, 'C', 1).r(33, 2, 2, 14, 'n').r(35, 2, 5, 5, 'y'); out.push(c.svg('mailbox')); }
writeFileSync(new URL('../art/figures.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">\n${out.join('\n')}\n</svg>\n`);
