// Draws the landscape on a pixel grid and writes ../art/scene.svg.
// Dev-only: the pages ship the SVG, not this script. Run: node tools/build-scene.mjs
// Every fill is a CSS custom property, so one drawing serves the day and night themes.
import { writeFileSync } from 'node:fs';

const W = 640, ROW = 176, ROWS = 11, H = ROW * ROWS, CX = W / 2;

/* ---------- pixel canvas ---------- */
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rint = (a, b) => Math.floor(a + rnd() * (b - a + 1));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

class Canvas {
  constructor(w, h) { this.w = w; this.h = h; this.p = Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.p[Math.round(y) * this.w + Math.round(x)] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  art(x, y, rows, key) { rows.forEach((r, j) => [...r].forEach((ch, i) => key[ch] && this.set(x + i, y + j, key[ch]))); }
}

/* One path per colour. The most common colour covers the whole silhouette and the rest sit on top. */
function toSymbol(id, cv) {
  const { w, h, p } = cv, count = {};
  for (const c of p) if (c) count[c] = (count[c] || 0) + 1;
  const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
  const rank = Object.fromEntries(order.map((c, i) => [c, i]));
  const lvl = Int16Array.from(p, c => (c ? rank[c] : -1));
  const paths = order.map((c, k) => {
    const inside = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (k ? lvl[y * w + x] === k : lvl[y * w + x] >= 0);
    const S = w + 1, out = new Map();
    const add = (x, y, d) => { const key = y * S + x; out.has(key) ? out.get(key).push(d) : out.set(key, [d]); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) {
      if (!inside(x, y - 1)) add(x, y, 0);
      if (!inside(x + 1, y)) add(x + 1, y, 1);
      if (!inside(x, y + 1)) add(x + 1, y + 1, 2);
      if (!inside(x - 1, y)) add(x, y + 1, 3);
    }
    let d = '', px = 0, py = 0;
    const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
    for (const key of [...out.keys()].sort((a, b) => a - b)) while (out.get(key)?.length) {
      const sx = key % S, sy = (key - sx) / S; let x = sx, y = sy, dir = out.get(key).pop(), run = 0;
      d += `m${sx - px} ${sy - py}`.replace(' -', '-');
      for (;;) {
        x += DX[dir]; y += DY[dir]; run++;
        const opts = out.get(y * S + x);
        if (x === sx && y === sy && !opts?.length) break;
        if (!opts?.length) break;
        let n = opts.indexOf((dir + 1) % 4); if (n < 0) n = opts.indexOf(dir); if (n < 0) n = 0;
        const nd = opts.splice(n, 1)[0];
        if (nd !== dir) { d += (dir % 2 ? 'v' : 'h') + run * (dir < 2 ? 1 : -1); run = 0; dir = nd; }
      }
      d += 'z'; px = sx; py = sy;
    }
    return `<path style="fill:var(--${c})" d="${d}"/>`;
  });
  return `<symbol id="${id}" viewBox="0 0 ${w} ${h}">${paths.join('')}</symbol>`;
}

/* ---------- terrain ---------- */
const wave = (s, amp, len) => {
  const ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  return x => amp * (0.62 * Math.sin(x / len + ph[0] + s) + 0.28 * Math.sin(x / (len * 0.43) + ph[1]) + 0.1 * Math.sin(x / (len * 0.17) + ph[2]));
};
const jag = (amp, step) => { // rocky ridge: straight slopes between random points
  const pts = Array.from({ length: Math.ceil(W / step) + 2 }, (_, i) => (i % 2 ? 1 : -1) * amp * (0.35 + rnd() * 0.65));
  return x => { const i = Math.floor(x / step), t = x / step - i; return pts[i] * (1 - t) + pts[i + 1] * t; };
};
const shadeWave = x => 5 * Math.sin(x / 23) + 3 * Math.sin(x / 9);
/* A ridge: lit crest, flat body, dithered shade towards the foot. */
function ridge(cv, crest, foot, c, depth = 60) {
  const top = [];
  for (let x = 0; x < cv.w; x++) {
    const y0 = Math.round(crest(x)); top.push(y0);
    for (let y = Math.max(0, y0); y < foot; y++) {
      const d = y - y0;
      let col = c.body;
      if (d < 2) col = c.lit; else if (d < 4 && (x + y) % 2) col = c.lit;
      else if (d > depth * 0.72 + shadeWave(x) + bayer(x, y) * 5) col = c.shade;
      cv.set(x, y, col);
    }
  }
  return top;
}

/* ---------- props ---------- */
const tuft = (cv, x, y, c) => { cv.set(x, y, c); cv.set(x + 2, y, c); cv.set(x + 1, y + 1, c); };
function blob(cv, x, y, r, c, squash = 0.8) {
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const e = (i * i) / (r * r) + (j * j) / (r * r * squash * squash);
    if (e > 1.02) continue;
    const light = (-i - j * 1.4) / r;
    cv.set(x + i, y + j, light > 0.85 ? c.lit : light < -0.6 + ((i + j) % 2 ? 0.12 : 0) ? c.shade : c.body);
  }
}
function tree(cv, x, y, r, c, trunk = 'bark') {
  for (let i = -r; i <= r; i++) if (bayer(x + i, y) > 0.3 || Math.abs(i) < r * 0.7) cv.set(x + i, y, 'cast');
  cv.rect(x - 1, y - r, r > 6 ? 3 : 2, r, trunk);
  blob(cv, x - Math.round(r * 0.45), y - Math.round(r * 1.15), Math.round(r * 0.7), c);
  blob(cv, x + Math.round(r * 0.45), y - Math.round(r * 1.25), Math.round(r * 0.72), c);
  blob(cv, x, y - Math.round(r * 1.7), Math.round(r * 0.75), c);
}
function palm(cv, x, y, h, lean = 1) {
  for (let i = -5; i < 6; i++) cv.set(x + i, y, 'cast');
  let tx = x;
  for (let j = 0; j < h; j++) { tx = x + Math.round(lean * 5 * (j / h) ** 2); cv.rect(tx, y - j, 2, 1, j % 4 === 3 ? 'barkD' : 'bark'); }
  const ty = y - h;
  for (const [dx, drop] of [[-11, 5], [-8, 0], [-5, 9], [11, 5], [8, 0], [5, 9], [0, -5]])
    for (let t = 0; t <= 1; t += 0.05) {
      const fx = tx + dx * t, fy = ty - 5 * Math.sin(t * 2.2) + drop * t * t;
      cv.rect(Math.round(fx), Math.round(fy), 2, 2, t > 0.7 || drop > 6 ? 'leafD' : 'leaf');
    }
  cv.rect(tx - 1, ty + 1, 2, 2, 'roofD'); cv.rect(tx + 2, ty + 1, 2, 2, 'roofD');
}
function pine(cv, x, y, h, snow = 0) {
  const w = Math.round(h * 0.34);
  for (let i = -w; i <= w; i++) cv.set(x + i, y, snow > 0.4 ? 'snowS' : 'cast');
  cv.rect(x - 1, y - 3, 2, 3, 'barkD');
  const tiers = h > 18 ? 4 : 3, th = (h - 3) / tiers;
  for (let j = 0; j < h - 3; j++) {
    const tier = Math.floor(j / th), k = (j % th) / th;
    const half = Math.max(0, Math.round(w * ((tier + 0.4 + k * 1.1) / (tiers + 0.5))));
    for (let i = -half; i <= half; i++) {
      let c = i > half * 0.15 ? 'pineD' : 'pine';
      if (snow && k < 0.45 && i < half * 0.35 && k < snow * 0.5) c = 'snow';
      cv.set(x + i, y - h + j, c);
    }
  }
}
function house(cv, x, y, w, h, o = {}) { // gable front with timber framing
  const { roof = 'roof', wall = 'wall', timber = true } = o, half = Math.ceil(w / 2) + 2;
  cv.rect(x - 2, y, w + 4, 2, 'cast');
  cv.rect(x, y - h, w, h, wall);
  for (let j = 0; j < half; j++) {
    const s = half - j;
    cv.rect(x + w / 2 - j - 2, y - h - s + 1, 2 * j + 4, 1, roof === 'roof' ? 'roofD' : 'slateD');
    if (j > 1) cv.rect(x + w / 2 - j + 1, y - h - s + 1, 2 * j - 2, 1, wall);
    cv.rect(x + w / 2 - j - 2, y - h - s + 1, 3, 1, roof);
  }
  if (timber) {
    for (const fx of [0, Math.floor(w / 2) - 1, w - 2]) cv.rect(x + fx, y - h, 2, h, 'timber');
    for (let fy = 0; fy <= h; fy += 9) cv.rect(x, y - h + fy, w, 1, 'timber');
    for (let i = 0; i < 6; i++) { cv.set(x + 2 + i, y - h + 2 + i, 'timber'); cv.set(x + w - 3 - i, y - h + 2 + i, 'timber'); }
  }
  for (let fy = 3; fy < h - 6; fy += 9) for (const fx of [Math.floor(w / 4) - 1, Math.floor((w * 3) / 4) - 1])
    { cv.rect(x + fx - 1, y - h + fy - 1, 5, 6, 'timber'); cv.rect(x + fx, y - h + fy, 3, 4, 'win'); }
  cv.rect(x + w / 2 - 2, y - 7, 4, 7, 'door');
  cv.rect(x + w / 2 - 1, y - h - 6, 3, 3, 'win');
}
function church(cv, x, y) {
  cv.rect(x - 2, y, 44, 2, 'cast');
  cv.rect(x + 14, y - 20, 26, 20, 'wall');
  for (let j = 0; j < 12; j++) cv.rect(x + 14 - 1 + j, y - 20 - j, 28 - j * 1.4 | 0, 1, j % 3 ? 'slate' : 'slateD');
  for (const wx of [20, 27, 34]) { cv.rect(x + wx, y - 14, 3, 8, 'win'); cv.set(x + wx + 1, y - 15, 'win'); }
  cv.rect(x, y - 44, 14, 44, 'wall'); cv.rect(x + 11, y - 44, 3, 44, 'wallD');
  for (let j = 0; j < 26; j++) { const s = Math.round(8 * (1 - j / 26)); cv.rect(x + 7 - s, y - 44 - j, s * 2, 1, 'slate'); cv.rect(x + 7, y - 44 - j, s, 1, 'slateD'); }
  cv.rect(x + 6, y - 75, 2, 6, 'timber'); cv.rect(x + 5, y - 73, 4, 1, 'timber');
  cv.rect(x + 4, y - 38, 6, 6, 'win'); cv.rect(x + 5, y - 22, 3, 6, 'win'); cv.rect(x + 4, y - 9, 6, 9, 'door');
}
const cloud = (cv, x, y, s, soft = false) => {
  const puffs = [[0, 0, 9], [-11, 3, 7], [12, 2, 8], [-21, 6, 4], [23, 6, 5], [4, -5, 7]];
  for (const pass of [0, 1]) for (const [dx, dy, r] of puffs) {
    const R = Math.round(r * s);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      if (i * i + j * j > R * R + 1) continue;
      const X = x + Math.round(dx * s) + i, Y = y + Math.round(dy * s) + j;
      if (Y > y + 8 * s) continue;
      if (!pass) cv.set(X, Y, soft ? 'cloudS' : 'cloudS'); else if (j < R * 0.35 - (X % 2)) cv.set(X, Y - 1, 'cloud');
    }
  }
};

/* ---------- the trail ---------- */
/* y is in rows, k is the sideways offset in art pixels. The same stops and the same
   cubic-bezier(.5,0,.5,1) drive the avatar keyframes in styles.css (@keyframes trail-x). */
const K = 58;
const STOPS = [[0, 58], [0.35, 58], [1.35, -58], [2.35, 58], [3.35, -58], [5.35, 58], [6.35, -58], [7.35, 58], [8.35, -58], [9.35, 58], [10.35, -58], [11, -58]];
function trailAt(yRow, scale = 1) {
  let i = STOPS.findIndex(([y], n) => yRow >= y && yRow <= STOPS[n + 1]?.[0]); if (i < 0) i = STOPS.length - 2;
  const [y0, x0] = STOPS[i], [y1, x1] = STOPS[i + 1], q = (yRow - y0) / (y1 - y0);
  let lo = 0, hi = 1; // solve the bezier's x (= our y) for its parameter
  for (let n = 0; n < 24; n++) { const t = (lo + hi) / 2; (1.5 * t * (1 - t) ** 2 + 1.5 * t * t * (1 - t) + t ** 3 < q) ? (lo = t) : (hi = t); }
  const e = 3 * lo * lo * (1 - lo) + lo ** 3;
  return (x0 + (x1 - x0) * e) * scale;
}
function trailPoints(scale, cx) {
  const pts = []; let len = 0, last = null;
  for (let y = 0; y <= H; y += 0.25) {
    const x = cx + trailAt(y / ROW, scale);
    if (last) len += Math.hypot(x - last[0], y - last[1]);
    pts.push([x, y, len]); last = [x, y];
  }
  return pts;
}
const FLY = [2.86, 5.3], SNOW = [5.3, 7.75];
function drawTrail(id, w, scale, walked) {
  const cv = new Canvas(w, H), pts = trailPoints(scale, w / 2);
  const disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) cv.set(Math.round(x) + i, Math.round(y) + j, c); };
  const zone = y => { const r = y / ROW; return r > FLY[0] && r < FLY[1] ? 'fly' : r >= SNOW[0] && r < SNOW[1] ? 'snow' : 'earth'; };
  if (!walked) {
    for (const [x, y] of pts) if (zone(y) === 'earth') disc(x, y, 4, 'pathE');
    for (const [x, y] of pts) { const z = zone(y); if (z === 'earth') disc(x, y, 3, 'path'); else if (z === 'snow') disc(x, y, 3, 'snowS'); }
    for (const [x, y] of pts) if (zone(y) === 'snow') disc(x, y, 1, 'snow');
  }
  let next = 6;
  for (const [x, y, len] of pts) if (len >= next) {
    next += 9;
    const X = Math.round(x) - 1, Y = Math.round(y) - 1;
    if (walked) { cv.rect(X - 1, Y - 1, 4, 4, 'outline'); cv.rect(X, Y, 2, 2, 'gold'); }
    else cv.rect(X, Y, 2, 2, zone(y) === 'fly' ? 'cloud' : zone(y) === 'snow' ? 'snowD' : 'pathE');
  }
  return toSymbol(id, cv);
}
const clearOfTrail = (x, y, m = 16) => { const t = CX + trailAt(Math.min(ROWS, Math.max(0, y / ROW))); return Math.abs(x - t) > m; };

/* ---------- 1. Brazil: a sea of hills, red earth, ipê trees, coast ---------- */
const G = [
  { lit: 'gA1', body: 'gA2', shade: 'gA3' }, { lit: 'gB1', body: 'gB2', shade: 'gB3' }, { lit: 'gC1', body: 'gC2', shade: 'gC3' },
];
const IPE = { lit: 'ipe1', body: 'ipe2', shade: 'ipe3' }, LEAF = { lit: 'leafL', body: 'leaf', shade: 'leafD' }, PINK = { lit: 'pink1', body: 'pink2', shade: 'pink3' };
const scatter = (n, y0, y1, fn, m = 16) => {
  const spots = []; let guard = 0;
  while (spots.length < n && guard++ < n * 40) { const x = rint(4, W - 5), y = rint(y0, y1); if (clearOfTrail(x, y, m) && spots.every(([a, b]) => Math.abs(a - x) > 9 || Math.abs(b - y) > 6)) spots.push([x, y]); }
  spots.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => fn(x, y, i));
};
function brazil() {
  const h = 552, cv = new Canvas(W, h);
  cv.rect(0, 0, W, h, 'gA2');
  const bands = [[34, 13, 74, 1], [84, 16, 58, 2], [140, 15, 82, 0], [196, 18, 60, 1], [256, 14, 74, 2], [312, 17, 66, 0], [368, 13, 80, 1], [418, 10, 64, 0]];
  scatter(46, 2, 30, (x, y) => tuft(cv, x, y, 'gA3'), 8);
  scatter(10, 10, 38, (x, y, i) => tree(cv, x, y, rint(6, 9), i % 3 ? LEAF : IPE));
  bands.forEach(([y, amp, len, g], bi) => {
    const next = bands[bi + 1]?.[0] ?? 470, top = ridge(cv, (f => x => y + f(x))(wave(bi, amp, len)), h, G[g], 74);
    if (bi % 3 === 1) { // planted rows that follow the hill
      const a = rint(60, 420), b = a + rint(110, 170);
      for (let x = a; x < b; x++) for (let r = 0; r < 6; r++) { const yy = top[x] + 9 + r * 6; if (clearOfTrail(x, yy, 13) && x % 5 < 3) { cv.set(x, yy, 'leaf'); cv.set(x, yy + 1, 'leafD'); } }
    }
    if (bi === 2 || bi === 5) { // bare red earth
      const ex = bi === 2 ? 210 : 420;
      for (let j = 0; j < 20; j++) for (let i = -34; i < 34; i++) if ((i * i) / 1150 + ((j - 10) ** 2) / 100 < 0.75 + bayer(i + 64, j) * 0.4) cv.set(ex + i, top[ex] + 10 + j, j < 4 ? 'path' : 'clay');
    }
    scatter(34, y + 6, next + 8, (x, yy) => yy > top[x] + 5 && tuft(cv, x, yy, G[g].shade), 8);
    scatter(bi < 6 ? 17 : 8, y + 4, next + 12, (x, yy, i) => { if (yy > top[x] + 2) tree(cv, x, yy, rint(5, 11), i % 5 === 0 ? IPE : i % 11 === 3 ? PINK : LEAF); });
  });
  // a farmhouse on the second hill
  house(cv, 250, 128, 18, 10, { timber: false }); house(cv, 272, 131, 14, 8, { timber: false });
  // beach and surf
  const sand = wave(3, 9, 70), surf = wave(5, 7, 52);
  for (let x = 0; x < W; x++) {
    const a = Math.round(462 + sand(x)), b = Math.round(498 + surf(x));
    for (let y = a; y < h; y++) {
      const d = y - b;
      let c = d < -5 ? 'sand' : d < 0 ? 'sandD' : d < 2 ? 'foam' : 'sea1';
      if (y - a < 3) c = 'sandL';
      if (d >= 8 && d < 10 && (x + y) % 23 > 5) c = 'foam';
      if (d > 24 + 3 * Math.sin(x / 13) + bayer(x, y) * 5) c = 'sea2';
      cv.set(x, y, c);
    }
  }
  scatter(60, 474, 488, (x, y) => cv.set(x, y, 'sandD'), 6);
  scatter(17, 454, 484, (x, y, i) => palm(cv, x, y, rint(17, 28), i % 2 ? 1 : -1), 22);
  for (const [x, y] of [[236, 487], [262, 490], [410, 488]]) { cv.rect(x, y - 6, 1, 7, 'timber'); for (let j = 0; j < 4; j++) for (let i = -2 - j * 2; i <= 2 + j * 2; i++) cv.set(x + i, y - 10 + j, Math.abs(i + 20) % 4 < 2 ? 'roof' : 'cloud'); }
  return toSymbol('brazil', cv);
}

/* ---------- 2. Atlantic ---------- */
function ocean() {
  const y0 = 552, h = 300, cv = new Canvas(W, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
    const d = y + 4 * Math.sin(x / 19) + 3 * Math.sin(x / 7) + bayer(x, y) * 6, c = d > 176 ? 'sea4' : d > 62 ? 'sea3' : 'sea2';
    cv.set(x, y, c);
  }
  for (let i = 0; i < 620; i++) { const y = rint(0, h - 1), x = rint(0, W), l = rint(3, 11); cv.rect(x, y, l, 1, y < 70 ? 'sea1' : y < 180 ? 'sea2' : 'sea3'); if (l > 7) cv.rect(x + 2, y - 1, l - 5, 1, y < 70 ? 'foam' : y < 180 ? 'sea2' : 'sea3'); }
  // island
  const ix = 470, iy = 62;
  for (let j = -9; j <= 9; j++) for (let i = -30; i <= 30; i++) { const e = i * i / 900 + j * j / 81; if (e < 1.02) cv.set(ix + i, iy + j, e > 0.86 ? 'foam' : e > 0.62 ? 'sand' : e > 0.45 ? 'gA1' : 'gA2'); }
  palm(cv, ix - 6, iy, 20, -1); palm(cv, ix + 7, iy + 2, 15, 1);
  // sailing boat with wake
  const boat = (x, y) => { cv.art(x, y, ['.......t......', '......wt......', '.....wwtw.....', '....wwwtww....', '...wwwwtwww...', '..wwwwwtwwww..', '.wwwwwwtwwwww.', '.......t......', 'rrrrrrrrrrrrrr', '.rrrrrrrrrrrr.', '..dddddddddd..'], { t: 'timber', w: 'cloud', r: 'roof', d: 'roofD' }); cv.rect(x - 5, y + 11, 24, 1, 'foam'); cv.rect(x - 12, y + 13, 18, 1, 'sea1'); };
  boat(352, 96); boat(150, 28);
  // whale
  cv.art(404, 168, ['.......b..b..b......', '........b.b.b.......', '.........bbb........', '....................', '......dddddddd......', '...dddddddddddddd...', '.dddddddddddddddddd.', 'dddddddddddddddddddd'], { b: 'foam', d: 'whale' }); cv.rect(398, 176, 33, 1, 'foam'); cv.rect(404, 178, 20, 1, 'sea1');
  cv.art(448, 167, ['dd...dd', 'dddddd.', '..ddd..', '...dd..', '...dd..'], { d: 'whale' }); cv.rect(444, 172, 14, 1, 'foam');
  return toSymbol('ocean', cv);
}
/* The cloud deck that hides the join between the Atlantic and the Alps. */
function clouds() {
  const back = new Canvas(W, 130), front = new Canvas(W, 110), wisps = new Canvas(W, 200);
  // drawn from the top down, so each bank sits in front of the one above it
  const bank = (cv, list) => list.sort((a, b) => a[1] - b[1]).forEach(([x, y, s]) => cloud(cv, x, y, s));
  const row = (y, dy, step, s, ds) => Array.from({ length: Math.ceil((W + 60) / step) }, (_, i) => [i * step - 20 + rint(-6, 6), y + rint(-dy, dy), s + rnd() * ds]);
  bank(back, row(50, 9, 40, 1.7, 0.7)); back.rect(0, 52, W, 34, 'cloud');
  bank(back, row(82, 3, 58, 1.7, 0.5)); bank(back, row(104, 6, 66, 1.4, 0.6));
  bank(front, row(56, 24, 118, 1.3, 1));
  for (const [x, y, s] of [[70, 40, 1.4], [250, 92, 0.9], [392, 34, 1.1], [560, 120, 1.7], [120, 160, 1], [430, 172, 1.3]]) cloud(wisps, x, y, s);
  return [toSymbol('clouds-back', back), toSymbol('clouds-front', front), toSymbol('clouds-wisps', wisps)];
}

/* ---------- 3. Alps: far massif, summit, snow, pines, meadow, lake, town ---------- */
const ALP0 = 792; // journey y where the alpine drawings start
function snowyRidge(cv, crest, foot, line, rough) {
  for (let x = 0; x < cv.w; x++) {
    const y0 = Math.round(crest(x)), slope = crest(x + 3) - crest(x - 3);
    for (let y = Math.max(0, y0); y < foot; y++) {
      const d = y - y0, lit = slope + Math.sin(y / 7 + x / 11) * 1.8 < 0;
      const cap = line - y + rough(x) + Math.sin(x / 3.1) * 5;
      cv.set(x, y, cap > 0 ? (lit ? 'snow' : 'snowS') : (d + (x >> 2)) % 17 < 2 && x % 9 < 6 ? 'rockD' : lit ? 'rock' : 'rockD');
    }
  }
}
function alpsBack() {
  const h = 200, far = new Canvas(W, h), mid = new Canvas(W, h);
  const a = jag(30, 38), b = jag(26, 47);
  for (let x = 0; x < W; x++) { const y0 = Math.round(66 + a(x)); for (let y = Math.max(0, y0); y < h; y++) far.set(x, y, y - y0 < 12 + 5 * Math.sin(x / 4) ? 'farL' : 'far'); }
  snowyRidge(mid, x => 92 + b(x) - 26 * Math.exp(-(((x - 190) / 60) ** 2)) - 34 * Math.exp(-(((x - 480) / 44) ** 2)), h, 92, jag(12, 9));
  return [toSymbol('alps-far', far), toSymbol('alps-mid', mid)];
}
function alps() {
  const Y = y => y - ALP0, h = H - ALP0, cv = new Canvas(W, h);
  // summit where the plane lands (trail is at CX + K here)
  const sx = CX + K, sy = Y(5.35 * ROW);
  const peak = jag(5, 13);
  snowyRidge(cv, x => { const d = Math.abs(x - sx); return (d < 12 ? sy - 1 : sy - 1 + (d - 12) * 0.52 + peak(x) * Math.min(1, d / 40)) - 38 * Math.exp(-(((x - 110) / 46) ** 2)); }, h, sy + 34, jag(16, 8));
  // snowfields
  [[978, 9, 60], [1032, 12, 78], [1092, 13, 64], [1150, 12, 84], [1206, 12, 70]].forEach(([y, a, l], i) => {
    const f = wave(i + 9, a, l); ridge(cv, x => Y(y) + f(x) - (i ? 0 : 0), h, { lit: 'snow', body: i % 2 ? 'snowB' : 'snow', shade: 'snowS' }, 66);
  });
  scatter(90, 990, 1270, (x, y) => cv.rect(x, Y(y), rint(3, 9), 1, 'snowS'), 10);
  scatter(16, 1000, 1250, (x, y) => { const r = rint(3, 6); blob(cv, x, Y(y), r, { lit: 'snow', body: 'rock', shade: 'rockD' }, 0.6); }, 18);
  // a mountain hut
  house(cv, 206, Y(1118), 24, 11, { wall: 'bark', roof: 'slate', timber: false }); cv.rect(204, Y(1118) - 13, 28, 2, 'snow');
  // slope poles
  for (let r = 5.6; r < 7.6; r += 0.25) { const x = Math.round(CX + trailAt(r)), y = Y(r * ROW), s = Math.round(r * 4) % 2 ? 1 : -1; cv.rect(x + s * 14, y - 9, 1, 10, s > 0 ? 'roof' : 'flagB'); cv.rect(x + s * 14 + 1, y - 9, 4, 3, s > 0 ? 'roof' : 'flagB'); }
  scatter(26, 1050, 1160, (x, y) => (Math.abs(x - CX) > 100 || rnd() > 0.6) && pine(cv, x, Y(y), rint(13, 22), 0.85), 24);
  // the snow gives way to the forest
  const treeline = wave(2, 12, 58);
  for (let x = 0; x < W; x++) for (let y = Math.round(1236 + treeline(x)); y < H; y++) { const d = (y - 1236 - treeline(x)) / 62; cv.set(x, Y(y), d > 0.25 + bayer(x, y) * 0.35 + Math.sin(x / 9) * 0.12 ? 'mB2' : 'snow'); }
  scatter(60, 1168, 1262, (x, y) => pine(cv, x, Y(y), rint(16, 27), 0.6), 20);
  scatter(105, 1262, 1400, (x, y) => pine(cv, x, Y(y), rint(17, 32), y < 1300 ? 0.3 : 0), 21);
  // meadows
  const M = [{ lit: 'mA1', body: 'mA2', shade: 'mA3' }, { lit: 'mB1', body: 'mB2', shade: 'mB3' }];
  [[1404, 11, 76, 0], [1462, 12, 62, 1], [1522, 13, 88, 0], [1580, 9, 70, 1], [1716, 8, 80, 0], [1786, 7, 66, 1]].forEach(([y, a, l, m], i) => {
    const f = wave(i + 20, a, l), top = ridge(cv, x => Y(y) + f(x), h, M[m], 76);
    scatter(54, y + 4, y + 62, (x, yy) => Y(yy) > top[x] + 3 && tuft(cv, x, Y(yy), M[m].shade), 8);
    scatter(40, y + 4, y + 62, (x, yy, n) => { if (Y(yy) > top[x] + 3) { cv.set(x, Y(yy), ['ipe2', 'cloud', 'pink2'][n % 3]); cv.set(x, Y(yy) + 1, M[m].shade); } }, 8);
    if (i < 3) scatter(13, y + 6, y + 60, (x, yy, n) => Math.abs(x - CX) > 40 && Y(yy) > top[x] + 2 && (n % 2 ? pine(cv, x, Y(yy), rint(16, 26)) : tree(cv, x, Y(yy), rint(6, 9), LEAF)), 24);
    if (i === 3) { // lake
      for (let yy = 0; yy < 74; yy++) for (let x = 0; x < W; x++) {
        const e = ((x - 206) / 148) ** 2 + ((yy - 37) / 33) ** 2 + Math.sin(x / 17) * 0.05;
        if (e < 1.06 && x < CX + trailAt((1604 + yy) / ROW) - 18) cv.set(x, Y(1604) + yy, e > 0.97 ? 'mB3' : e > 0.9 ? 'foam' : yy > 38 + bayer(x, yy) * 5 ? 'sea3' : 'sea2');
      }
      for (let n = 0; n < 46; n++) { const x = rint(80, 330), yy = rint(12, 62), px = cv.get(x, Y(1604) + yy); if (px === 'sea2' || px === 'sea3') cv.rect(x, Y(1604) + yy, rint(4, 12), 1, 'sea1'); }
      scatter(20, 1588, 1606, (x, yy) => pine(cv, x, Y(yy), rint(14, 24)), 24);
    }
  });
  const cow = (x, y, f) => cv.art(x, Y(y), f ? ['bb.......', 'bbwwbbwwt', '.wwwbbwwt', '..wwwwww.', '..b....b.', '..b....b.'] : ['.......bb', 'twwbbwwbb', 'twwbbwww.', '.wwwwww..', '.b....b..', '.b....b..'], { b: 'timber', w: 'cloud', t: 'timber' });
  cow(330, 1478, 0); cow(350, 1492, 1); cow(302, 1500, 0); cow(196, 1560, 1); cow(400, 1556, 0); cow(424, 1546, 1);
  // town
  const town = [
    ['h', 118, 1800, 20, 19, {}], ['h', 154, 1796, 18, 28, { roof: 'slate' }], ['c', 330, 1806], ['h', 300, 1804, 22, 19, {}], ['h', 384, 1802, 20, 28, {}], ['h', 414, 1806, 24, 19, { roof: 'slate' }], ['h', 462, 1800, 20, 28, {}], ['h', 498, 1806, 24, 19, {}],
    ['h', 88, 1842, 24, 28, {}], ['h', 130, 1846, 22, 19, { roof: 'slate' }], ['h', 172, 1840, 22, 28, {}], ['h', 322, 1850, 24, 28, { roof: 'slate' }], ['h', 360, 1846, 22, 19, {}], ['h', 398, 1852, 26, 28, {}], ['h', 442, 1846, 22, 28, { roof: 'slate' }], ['h', 484, 1852, 26, 19, {}], ['h', 528, 1846, 22, 28, {}],
    ['h', 108, 1890, 26, 19, {}], ['h', 152, 1892, 24, 28, { roof: 'slate' }], ['h', 196, 1888, 24, 19, {}], ['h', 300, 1896, 26, 28, {}], ['h', 344, 1892, 24, 28, {}], ['h', 384, 1898, 26, 19, { roof: 'slate' }], ['h', 428, 1894, 24, 28, {}], ['h', 470, 1898, 26, 28, {}], ['h', 516, 1892, 24, 19, { roof: 'slate' }],
  ];
  for (const [t, x, y, w, hh, o] of town) { if (t === 'c') church(cv, x, Y(y)); else if (clearOfTrail(x + w / 2, y, 26) && clearOfTrail(x + w / 2, y - 20, 22)) house(cv, x, Y(y), w, hh, o); }
  scatter(18, 1812, 1920, (x, y) => (x < 90 || x > 545) && tree(cv, x, Y(y), rint(6, 9), LEAF), 22);
  scatter(16, 1902, 1926, (x, y) => tree(cv, x, Y(y), rint(4, 5), LEAF), 20);
  // hand over to the flat colour the page continues with
  for (let x = 0; x < W; x++) for (let y = 1896; y < H; y++) { const c = cv.get(x, Y(y)); if ((c === 'mB1' || c === 'mB3') && y > 1914 + bayer(x, y) * 8) cv.set(x, Y(y), 'mB2'); }
  return toSymbol('alps', cv);
}

/* ---------- 4. hero ---------- */
function hero() {
  const out = [], mk = (id, h, fn) => { const cv = new Canvas(W, h); fn(cv); out.push(toSymbol(id, cv)); };
  mk('hero-far', 90, cv => { const f = wave(1, 16, 44); ridge(cv, x => 34 + f(x), 90, { lit: 'h1L', body: 'h1', shade: 'h1L' }, 70); });
  mk('hero-mid', 90, cv => { const f = wave(4, 15, 54); ridge(cv, x => 32 + f(x), 90, { lit: 'h2L', body: 'h2', shade: 'h2L' }, 60); });
  mk('hero-near', 96, cv => {
    // flat step where the avatar waits: CX + 58 (the trail's first x), level with y = 40
    const f = wave(6, 13, 60), stand = CX + K;
    const crest = x => { const w = Math.exp(-(((x - stand) / 46) ** 4)); return (34 + f(x)) * (1 - w) + 40 * w; };
    const top = ridge(cv, crest, 96, { lit: 'gA1', body: 'gA2', shade: 'gA2' }, 60);
    for (let i = 0; i < 90; i++) { const x = rint(0, W - 3), y = rint(20, 94); if (y > top[x] + 7) tuft(cv, x, y, 'gA3'); }
    for (const [x, r, t] of [[34, 9, LEAF], [70, 7, LEAF], [118, 11, IPE], [152, 7, LEAF], [214, 6, LEAF], [262, 8, LEAF], [318, 6, PINK], [338, 7, LEAF], [430, 7, LEAF], [470, 12, IPE], [496, 8, LEAF], [524, 7, LEAF], [566, 10, LEAF], [604, 8, IPE]]) tree(cv, x, top[x] + 5, r, t);
  });
  mk('meadow', 180, cv => {
    const spots = []; for (let i = 0; i < 150; i++) tuft(cv, rint(0, W - 3), rint(0, 176), rnd() > 0.5 ? 'gA3' : 'gA1');
    for (let g = 0; g < 900 && spots.length < 34; g++) { const x = rint(6, W - 6), y = rint(24, 176); if (Math.abs(x - (CX + K)) > 22 && spots.every(([a, b]) => Math.abs(a - x) > 18 || Math.abs(b - y) > 12)) spots.push([x, y]); }
    spots.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => tree(cv, x, y, rint(5, 10), i % 6 === 0 ? IPE : i % 13 === 4 ? PINK : LEAF));
  });
  mk('sun', 48, cv => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5); if (d < 17) cv.set(x, y, x + y < 40 && d < 14 ? 'sunL' : 'sun'); else if (d < 22 && (x + y) % 2) cv.set(x, y, 'sunH'); } });
  mk('cloud-a', 40, cv => cloud(cv, 40, 24, 1)); mk('cloud-b', 40, cv => cloud(cv, 50, 22, 1.35));
  mk('stars', 200, cv => { for (let i = 0; i < 150; i++) { const x = rint(0, W), y = rint(0, 199); cv.set(x, y, 'star'); if (i % 9 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.set(x + a, y + b, 'star'); } });
  return out;
}
const crop = (s, id, x, y, w, h) => s.replace(new RegExp(`id="${id}" viewBox="[^"]*"`), `id="${id}" viewBox="${x} ${y} ${w} ${h}"`);

let art = [...hero(), brazil(), ocean(), ...clouds(), ...alpsBack(), alps(), drawTrail('trail', 140, 1, false), drawTrail('trail-walked', 140, 1, true), drawTrail('trail-s', 24, 4 / K, false), drawTrail('trail-s-walked', 24, 4 / K, true)].join('\n');
art = crop(crop(crop(art, 'sun', 0, 0, 48, 48), 'cloud-a', 8, 6, 64, 30), 'cloud-b', 6, 0, 88, 36);
writeFileSync(new URL('../art/scene.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">\n${art}\n</svg>\n`);
for (const l of art.split('\n')) console.log(l.match(/id="([^"]+)/)[1], (l.length / 1024).toFixed(1) + 'K');
console.log('keyframes:', STOPS.map(([y, k]) => `${+(y / ROWS * 100).toFixed(3)}%:${k}`).join(' '));
