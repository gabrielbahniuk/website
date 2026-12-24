// Draws the avatar (head taken from favicon.svg), its transports and the small objects. Run: node tools/build-figures.mjs
import { writeFileSync } from 'node:fs';
const P = { h: '#f6d678', H: '#e9c660', f: '#f2c7a5', F: '#e5b690', w: '#ffffff', k: '#111111', e: '#2b2b2b', m: '#8e5a3d', s: '#4d7199', S: '#3a587b', p: '#39406b', P: '#2b3054', b: '#6b4530', y: '#ffc92e', Y: '#d99a12', r: '#c8573a', R: '#9c3f2d', g: '#5b6684', G: '#aeb8d0', n: 'var(--fig-n,#1c2142)', t: '#2fa9bd', T: '#1f83a8', c: '#fff3d9', C: '#e4cfa6', l: '#6fb548', L: '#459646' };
class Cv {
  constructor(w, h) { this.w = w; this.h = h; this.d = Array.from({ length: h }, () => Array(w).fill(null)); }
  r(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.d[j] && i >= 0 && i < this.w) this.d[j][i] = c; return this; }
  ring(cx, cy, r, t, c) { for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) { const q = Math.hypot(i + .5 - cx, j + .5 - cy); if (q <= r && q > r - t) this.d[j][i] = c; } return this; }
  line(x0, y0, x1, y1, c, t = 2) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2 || 1; for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this; }
  svg(id) {
    const o = {};
    this.d.forEach((row, y) => { for (let x = 0; x < this.w;) { const c = row[x]; let n = x + 1; while (n < this.w && row[n] === c) n++; if (c) (o[c] ??= []).push(`M${x} ${y}h${n - x}v1h${x - n}z`); x = n; } });
    return `<symbol id="${id}" viewBox="0 0 ${this.w} ${this.h}">${Object.entries(o).map(([c, d]) => `<path fill="${P[c]}" d="${d.join('')}"/>`).join('')}</symbol>`;
  }
}
function head(c, x, y) {
  c.r(x + 2, y, 18, 2, 'h').r(x, y + 2, 22, 7, 'h').r(x, y + 6, 22, 3, 'H').r(x, y + 7, 22, 16, 'f').r(x + 2, y + 21, 18, 2, 'F').r(x + 4, y + 23, 14, 1, 'F');
  c.r(x, y + 5, 2, 6, 'H').r(x + 20, y + 5, 2, 6, 'H');
  for (const gx of [3, 12]) { c.r(x + gx, y + 10, 7, 6, 'k').r(x + gx + 1, y + 11, 5, 4, 'w').r(x + gx + 3, y + 12, 2, 2, 'e'); }
  return c.r(x + 10, y + 12, 2, 1, 'k').r(x + 8, y + 19, 6, 1, 'm');
}
const torso = (c, x, y) => c.r(x, y, 14, 11, 's').r(x, y + 9, 14, 2, 'S').r(x + 5, y, 4, 2, 'F');
const walk = (id, a, b, arm) => {
  const c = new Cv(48, 52);
  c.r(16, 40, 6, 9 - a, 'p').r(26, 40, 6, 9 - b, 'P').r(15, 48 - a, 7, 3, 'b').r(26, 48 - b, 7, 3, 'b');
  torso(c, 17, 30); c.r(13, 31 + arm, 4, 8, 'S').r(13, 39 + arm, 4, 2, 'f').r(31, 31 - arm, 4, 8, 'S').r(31, 39 - arm, 4, 2, 'f');
  head(c, 13, 6); return c.svg(id);
};
const out = [walk('stand', 0, 0, 0), walk('step-a', 3, 0, 1), walk('step-b', 0, 3, -1)];
{ // plane, nose to the right
  const c = new Cv(72, 52);
  head(c, 26, 5);
  c.r(4, 14, 9, 14, 'r').r(4, 14, 6, 3, 'R').r(2, 25, 12, 4, 'R');
  c.r(6, 28, 56, 11, 'y').r(10, 39, 48, 3, 'G').r(62, 30, 4, 9, 'r').r(6, 33, 56, 2, 'r').r(6, 37, 56, 2, 'Y').r(24, 27, 26, 3, 'n');
  c.r(24, 38, 24, 4, 'r').r(20, 42, 24, 3, 'R').r(66, 24, 2, 10, 'g').r(66, 36, 2, 10, 'g').r(66, 34, 3, 2, 'n').r(52, 42, 3, 4, 'g').r(50, 45, 7, 5, 'n').r(12, 40, 3, 5, 'g').r(11, 44, 5, 4, 'n');
  out.push(c.svg('plane'));
}
{ // snowboard
  const c = new Cv(56, 52);
  c.line(20, 38, 14, 44, 'p', 6).line(31, 38, 36, 43, 'P', 6);
  c.r(12, 47, 9, 2, 'b').r(35, 47, 9, 2, 'b').r(6, 49, 44, 3, 'y').r(3, 47, 4, 3, 'y').r(49, 47, 4, 3, 'y').r(8, 51, 40, 1, 'Y').r(24, 49, 8, 2, 'r');
  torso(c, 21, 30); c.line(20, 31, 9, 27, 'S', 4).r(6, 25, 4, 4, 'r').line(34, 31, 45, 33, 'S', 4).r(47, 33, 4, 4, 'r');
  head(c, 17, 6); c.r(17, 6, 22, 7, 'r').r(19, 4, 18, 3, 'r').r(17, 12, 22, 2, 'R').r(26, 1, 5, 4, 'c');
  out.push(c.svg('snowboard'));
}
const bike = (c, x, y) => c.ring(x + 9, y + 9, 9, 2, 'n').ring(x + 41, y + 9, 9, 2, 'n').r(x + 8, y + 8, 2, 2, 'G').r(x + 40, y + 8, 2, 2, 'G')
  .line(x + 8, y + 8, x + 16, y - 3, 'r').line(x + 16, y - 3, x + 24, y + 9, 'r').line(x + 8, y + 9, x + 24, y + 9, 'r').line(x + 24, y + 9, x + 35, y - 4, 'r').line(x + 17, y - 3, x + 35, y - 4, 'r').line(x + 34, y - 8, x + 40, y + 8, 'R').r(x + 34, y - 9, 7, 2, 'n').r(x + 12, y - 5, 9, 2, 'n');
{ const c = new Cv(60, 58);
  bike(c, 5, 39); c.line(24, 40, 31, 46, 'P', 4).r(29, 49, 7, 2, 'b').r(30, 46, 4, 3, 'P');
  torso(c, 19, 29); c.line(31, 31, 40, 32, 'S', 3); head(c, 17, 5); c.r(17, 5, 22, 5, 't').r(20, 3, 16, 3, 't').r(17, 9, 22, 1, 'T'); out.push(c.svg('bike')); }
// objects for the detours
{ const c = new Cv(56, 48);
  c.r(4, 40, 48, 6, 'w').r(9, 37, 36, 4, 'w').r(6, 44, 44, 3, 'G').r(18, 4, 11, 36, 'y').r(20, 2, 7, 2, 'y').r(18, 13, 11, 4, 'r').r(18, 28, 11, 4, 'r').r(20, 14, 7, 2, 'n').r(20, 29, 7, 2, 'n').r(28, 5, 1, 34, 'Y');
  c.r(37, 24, 8, 12, 'n').r(37, 34, 11, 5, 'n').r(37, 27, 8, 2, 't').r(37, 31, 8, 2, 't'); out.push(c.svg('o-snow')); }
{ const c = new Cv(62, 34); bike(c, 5, 13); out.push(c.svg('o-bike')); }
{ const c = new Cv(56, 40); c.r(6, 17, 44, 3, 'G').r(10, 8, 6, 21, 'n').r(5, 12, 5, 13, 'g').r(40, 8, 6, 21, 'n').r(46, 12, 5, 13, 'g').r(11, 9, 1, 19, 'g').r(41, 9, 1, 19, 'g');
  c.ring(28, 31, 7, 7, 'r').r(24, 21, 8, 2, 'g').r(24, 21, 2, 6, 'g').r(30, 21, 2, 6, 'g').r(26, 30, 4, 3, 'c'); out.push(c.svg('o-gym')); }
{ const c = new Cv(56, 40); const bk = (x, y, w, a, b) => c.r(x, y, w, 8, a).r(x + 3, y + 5, w - 3, 2, 'c').r(x, y + 7, w, 1, b).r(x + 5, y + 2, 9, 1, 'c');
  bk(8, 30, 40, 'T', 'n'); bk(12, 22, 34, 'r', 'R'); bk(9, 14, 36, 'L', 'n');
  c.r(14, 6, 14, 6, 'c').r(28, 6, 14, 6, 'C').r(12, 11, 32, 3, 'S').r(17, 8, 8, 1, 'G').r(31, 8, 8, 1, 'g').r(27, 5, 2, 7, 'g'); out.push(c.svg('o-books')); }
{ const c = new Cv(56, 40); c.r(10, 5, 36, 25, 'n').r(12, 7, 32, 20, 't').r(15, 10, 12, 2, 'c').r(18, 14, 18, 2, 'y').r(18, 18, 9, 2, 'c').r(15, 22, 6, 2, 'y').r(4, 30, 48, 4, 'G').r(4, 33, 48, 2, 'g').r(22, 30, 12, 2, 'g'); out.push(c.svg('o-tech')); }
{ const c = new Cv(56, 44); c.r(20, 3, 16, 3, 'b').r(20, 3, 3, 8, 'b').r(33, 3, 3, 8, 'b').r(7, 10, 42, 29, 'r').r(7, 34, 42, 5, 'R').r(13, 10, 4, 29, 'b').r(39, 10, 4, 29, 'b').r(13, 22, 4, 4, 'y').r(39, 22, 4, 4, 'y');
  c.r(21, 15, 10, 7, 'c').r(23, 17, 6, 3, 't').r(26, 25, 9, 8, 'y').r(28, 27, 5, 4, 'L').r(10, 39, 5, 2, 'n').r(41, 39, 5, 2, 'n'); out.push(c.svg('o-travel')); }
{ const c = new Cv(40, 60); c.r(18, 28, 5, 32, 'b').r(5, 8, 30, 21, 'r').r(8, 5, 24, 4, 'r').r(5, 26, 30, 3, 'R').r(9, 13, 18, 11, 'c').line(9, 13, 17, 19, 'C', 1).line(26, 13, 18, 19, 'C', 1).r(33, 2, 2, 14, 'n').r(35, 2, 5, 5, 'y'); out.push(c.svg('mailbox')); }
{ const c = new Cv(16, 28); c.r(2, 0, 2, 28, 'n').r(0, 27, 6, 1, 'n'); out.push(c.svg('pole')); }
{ const c = new Cv(16, 12); c.r(4, 0, 11, 9, 'n').r(4, 1, 10, 7, 'y').r(4, 6, 10, 2, 'Y').r(12, 3, 3, 3, 'n'); out.push(c.svg('cloth')); }
writeFileSync(new URL('../art/figures.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">\n${out.join('\n')}\n</svg>\n`);
