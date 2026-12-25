// Draws the landscape on a pixel grid and writes one picture per layer: ../art/scene-*.png.
// Dev-only: the pages ship the pictures, not this script. Run: node tools/build-scene.mjs
// Every pixel is a colour name from ../css/tokens.css. A picture holds the drawing twice, by day above and by night below,
// and css/styles.css shows one half: the theme button needs no script or second download for it.
import { readFileSync, writeFileSync } from 'node:fs';
import { Px } from './pixels.mjs';
import { W, H as TRACK, GAP, CX, A, B, STOPS, trailX } from './route.mjs';

/* The Alps are painted in their own coordinates; index.html places them BRAZIL_UP / ALPS_UP pixels higher. */
const ROW = 176, BRAZIL_UP = 36, ALPS_UP = 206;
/* The picture comes in two parts, see index.html. The second one starts here; it reaches CAP art pixels higher, so it
   still covers the screen while the page holds at a stop after the zoom. */
const SPLIT = 1064, CAP = 112;
const H = TRACK - GAP; // the drawings know nothing of the gap: index.html places all from the clouds down GAP pixels lower
const way = y => trailX(up === ALPS_UP ? y - up + GAP : y - up);
let up = BRAZIL_UP;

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

/* ---------- pictures ---------- */
const tokens = readFileSync(new URL('../css/tokens.css', import.meta.url), 'utf8');
const colours = [...tokens.matchAll(/--([\w-]+): (?:light-dark\((.+?), (.+?)\)|(#\w{6}));/g)];
const THEMES = [2, 3].map(n => Object.fromEntries(colours.map(m => [m[1], m[n] ?? m[4]]).filter(([, c]) => c[0] === '#')));
/* A wide layer gets empty rows below, up to a multiple of 8. It then covers whole screen pixels on every phone, and only such a picture
   does Chrome keep at its own size and enlarge while drawing (see "the journey" in css/styles.css). */
function picture(id, cv, x0 = 0, y0 = 0, w = cv.w, rows = cv.h) {
  const h = w === W ? Math.ceil(rows / 8) * 8 : rows;
  const px = new Px(w, h * 2);
  THEMES.forEach((t, n) => { for (let y = 0; y < rows; y++) for (let x = 0; x < w; x++) { const c = cv.get(x0 + x, y0 + y); if (c && t[c]) px.set(x, n * h + y, t[c]); } });
  const png = px.png();
  writeFileSync(new URL(`../art/scene-${id}.png`, import.meta.url), png);
  console.log(id, `${w}x${h}`, (png.length / 1024).toFixed(1) + 'K');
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
const farm = (cv, x, y) => { house(cv, x, y, 18, 10, { timber: false }); house(cv, x + 22, y + 3, 14, 8, { timber: false }); };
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

/* a sailing boat with its wake */
const boat = (cv, x, y) => { cv.art(x, y, ['.......t......', '......wt......', '.....wwtw.....', '....wwwtww....', '...wwwwtwww...', '..wwwwwtwwww..', '.wwwwwwtwwwww.', '.......t......', 'rrrrrrrrrrrrrr', '.rrrrrrrrrrrr.', '..dddddddddd..'], { t: 'timber', w: 'cloud', r: 'roof', d: 'roofD' }); cv.rect(x - 5, y + 11, 24, 1, 'foam'); cv.rect(x - 12, y + 13, 18, 1, 'sea1'); };

/* ---------- the trail ---------- */
/* Same source as the avatar's keyframes: tools/route.mjs. */
const ROCK = STOPS.find(s => s.id === 'tsystems').y, GATE = STOPS.find(s => s.id === 'crossing').y, LAKE = STOPS.find(s => s.id === 'lake').y, TREELINE = 1040 + GAP;
function trailPoints(scale, cx) {
  const pts = []; let len = 0, last = null;
  for (let y = 0; y <= STOPS.at(-1).y; y += 0.25) {
    const x = cx + trailX(y) * scale;
    if (last) len += Math.hypot(x - last[0], y - last[1]);
    pts.push([x, y, len]); last = [x, y];
  }
  return pts;
}
function drawTrail(id, w, scale, shift = 0) {
  const cv = new Canvas(w, TRACK), pts = trailPoints(scale, w / 2 + shift);
  const disc = (x, y, r, c) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) cv.set(Math.round(x) + i, Math.round(y) + j, c); };
  const zone = y => y > GATE && y < LAKE ? 'fly' : y >= LAKE && y < ROCK ? 'ice' : y >= ROCK && y < TREELINE ? 'snow' : 'earth';
  // the frozen fall he slides down from the lake
  for (const [k, r] of [['sea3', 5], ['snowS', 4], ['sea1', 3], ['snow', 1]]) for (const [x, y] of pts) if (zone(y) === 'ice') disc(x + (r === 1 ? -1 : 0), y, r, k);
  for (const [x, y] of pts) if (zone(y) === 'earth') disc(x, y, 4, 'pathE');
  for (const [x, y] of pts) { const z = zone(y); if (z === 'earth') disc(x, y, 3, 'path'); else if (z === 'snow') disc(x, y, 3, 'snowS'); }
  for (const [x, y] of pts) if (zone(y) === 'snow') disc(x, y, 1, 'snow');
  let next = 6;
  for (const [x, y, len] of pts) if (len >= next) { next += 9; if (zone(y) !== 'fly' && zone(y) !== 'ice') cv.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, zone(y) === 'snow' ? 'snowD' : 'pathE'); }
  picture(id, cv);
  picture(`${id}-end`, cv, 0, SPLIT + GAP - CAP, w, H - SPLIT + CAP);
}
const clearOfTrail = (x, y, m = 16) => Math.abs(x - CX - way(y)) > m;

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
  const bands = [[50, 11, 74, 1], [84, 16, 58, 2], [140, 15, 82, 0], [196, 18, 60, 1], [256, 14, 74, 2], [312, 17, 66, 0], [368, 13, 80, 1], [418, 10, 64, 0]];
  scatter(46, 2, 30, (x, y) => tuft(cv, x, y, 'gA3'), 8);
  // the first BRAZIL_UP rows are hidden under the hero, so no tree may reach into them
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
    scatter(bi < 6 ? 17 : 8, y + 4, next + 12, (x, yy, i) => { if (yy > top[x] + 2 && yy > BRAZIL_UP + 28) tree(cv, x, yy, rint(5, 11), i % 5 === 0 ? IPE : i % 11 === 3 ? PINK : LEAF); });
  });
  // a farmhouse on the second hill
  farm(cv, 250, 128);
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
  picture('brazil', cv);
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
  // sailing boats
  boat(cv, 352, 96); boat(cv, 150, 28);
  // whale
  cv.art(504, 168, ['.......b..b..b......', '........b.b.b.......', '.........bbb........', '....................', '......dddddddd......', '...dddddddddddddd...', '.dddddddddddddddddd.', 'dddddddddddddddddddd'], { b: 'foam', d: 'whale' }); cv.rect(498, 176, 33, 1, 'foam'); cv.rect(504, 178, 20, 1, 'sea1');
  cv.art(548, 167, ['dd...dd', 'dddddd.', '..ddd..', '...dd..', '...dd..'], { d: 'whale' }); cv.rect(544, 172, 14, 1, 'foam');
  picture('ocean', cv);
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
  picture('clouds-back', back); picture('clouds-front', front); picture('clouds-wisps', wisps);
}

/* ---------- 3. Alps: far massif, summit, snow, pines, meadow, town ---------- */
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
  picture('alps-far', far); picture('alps-mid', mid);
}
function alps() {
  up = ALPS_UP;
  const Y = y => y - ALP0, h = H + ALPS_UP - ALP0, cv = new Canvas(W, h);
  // summit where the plane lands
  const sx = CX + B + 60, sy = Y(ROCK - GAP + ALPS_UP);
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
  for (let r = 5.6; r < 7.6; r += 0.25) { const x = Math.round(CX + way(r * ROW)), y = Y(r * ROW), s = Math.round(r * 4) % 2 ? 1 : -1; cv.rect(x + s * 14, y - 9, 1, 10, s > 0 ? 'roof' : 'flagB'); cv.rect(x + s * 14 + 1, y - 9, 4, 3, s > 0 ? 'roof' : 'flagB'); }
  scatter(26, 1050, 1160, (x, y) => (Math.abs(x - CX) > 100 || rnd() > 0.6) && pine(cv, x, Y(y), rint(13, 22), 0.85), 24);
  // the snow gives way to the forest
  const treeline = wave(2, 12, 58);
  for (let x = 0; x < W; x++) for (let y = Math.round(1236 + treeline(x)); y < H + up; y++) { const d = (y - 1236 - treeline(x)) / 62; cv.set(x, Y(y), d > 0.25 + bayer(x, y) * 0.35 + Math.sin(x / 9) * 0.12 ? 'mB2' : 'snow'); }
  scatter(60, 1168, 1262, (x, y) => pine(cv, x, Y(y), rint(16, 27), 0.6), 20);
  scatter(105, 1262, 1400, (x, y) => pine(cv, x, Y(y), rint(17, 32), y < 1300 ? 0.3 : 0), 21);
  // meadows
  const M = [{ lit: 'mA1', body: 'mA2', shade: 'mA3' }, { lit: 'mB1', body: 'mB2', shade: 'mB3' }];
  [[1404, 11, 76, 0], [1452, 12, 62, 1], [1500, 9, 88, 0], [1560, 7, 66, 1]].forEach(([y, a, l, m], i) => {
    const f = wave(i + 20, a, l), top = ridge(cv, x => Y(y) + f(x), h, M[m], 76);
    scatter(54, y + 4, y + 62, (x, yy) => Y(yy) > top[x] + 3 && tuft(cv, x, Y(yy), M[m].shade), 8);
    scatter(40, y + 4, y + 62, (x, yy, n) => { if (Y(yy) > top[x] + 3) { cv.set(x, Y(yy), ['ipe2', 'cloud', 'pink2'][n % 3]); cv.set(x, Y(yy) + 1, M[m].shade); } }, 8);
    if (i < 3) scatter(13, y + 6, y + 60, (x, yy, n) => Math.abs(x - CX) > 40 && Y(yy) > top[x] + 2 && (n % 2 ? pine(cv, x, Y(yy), rint(16, 26)) : tree(cv, x, Y(yy), rint(6, 9), LEAF)), 24);
  });
  const cow = (x, y, f) => cv.art(x, Y(y), f ? ['bb.......', 'bbwwbbwwt', '.wwwbbwwt', '..wwwwww.', '..b....b.', '..b....b.'] : ['.......bb', 'twwbbwwbb', 'twwbbwww.', '.wwwwww..', '.b....b..', '.b....b..'], { b: 'timber', w: 'cloud', t: 'timber' });
  cow(330, 1440, 0); cow(350, 1446, 1); cow(420, 1604, 0); cow(396, 1610, 1);
  // town
  const town = [
    ['h', 118, 1448, 20, 19, {}], ['c', 158, 1454], ['h', 300, 1452, 22, 19, {}], ['h', 384, 1450, 20, 28, {}], ['h', 414, 1454, 24, 19, { roof: 'slate' }], ['h', 462, 1448, 20, 28, {}], ['h', 498, 1454, 24, 19, {}],
    ['h', 88, 1490, 24, 28, {}], ['h', 130, 1494, 22, 19, { roof: 'slate' }], ['h', 172, 1488, 22, 28, {}], ['h', 322, 1498, 24, 28, { roof: 'slate' }], ['h', 360, 1494, 22, 19, {}], ['h', 398, 1500, 26, 28, {}], ['h', 442, 1494, 22, 28, { roof: 'slate' }], ['h', 484, 1500, 26, 19, {}], ['h', 528, 1494, 22, 28, {}],
    ['h', 108, 1538, 26, 19, {}], ['h', 152, 1540, 24, 28, { roof: 'slate' }], ['h', 196, 1536, 24, 19, {}], ['h', 300, 1544, 26, 28, {}], ['h', 344, 1540, 24, 28, {}], ['h', 384, 1546, 26, 19, { roof: 'slate' }], ['h', 428, 1542, 24, 28, {}], ['h', 470, 1546, 26, 28, {}], ['h', 516, 1540, 24, 19, { roof: 'slate' }],
  ];
  for (const [t, x, y, w, hh, o] of town) { if (t === 'c') church(cv, x, Y(y)); else if (clearOfTrail(x + w / 2, y, 26) && clearOfTrail(x + w / 2, y - 20, 22)) house(cv, x, Y(y), w, hh, o); }
  scatter(18, 1460, 1568, (x, y) => (x < 90 || x > 545) && tree(cv, x, Y(y), rint(6, 9), LEAF), 22);
  scatter(16, 1550, 1574, (x, y) => tree(cv, x, Y(y), rint(4, 5), LEAF), 20);
  // hand over to the flat colour the page continues with
  for (let x = 0; x < W; x++) for (let y = 1544; y < H + up; y++) { const c = cv.get(x, Y(y)); if ((c === 'mB1' || c === 'mB3') && y > 1562 + bayer(x, y) * 8) cv.set(x, Y(y), 'mB2'); }
  // the lower meadow, below the town: more slopes, wildflowers, and trees kept to the sides
  [[1608, 9, 80, 0], [1664, 10, 68, 1], [1722, 8, 90, 0], [1786, 9, 72, 1], [1846, 6, 78, 1]].forEach(([y, a, l, m], i) => {
    const f = wave(i + 30, a, l), top = ridge(cv, x => Y(y) + f(x), h, M[m], 76);
    scatter(46, y + 4, Math.min(y + 56, H + up - 2), (x, yy) => Y(yy) > top[x] + 3 && tuft(cv, x, Y(yy), M[m].shade), 8);
    scatter(32, y + 4, Math.min(y + 56, H + up - 2), (x, yy, n) => { if (Y(yy) > top[x] + 3) { cv.set(x, Y(yy), ['ipe2', 'cloud', 'pink2'][n % 3]); cv.set(x, Y(yy) + 1, M[m].shade); } }, 8);
  });
  scatter(16, 1680, 1880, (x, y) => (x < 268 || x > 452) && tree(cv, x, Y(y), rint(6, 10), y > 1800 && y % 3 === 0 ? IPE : LEAF), 26);
  scatter(22, 1660, 1884, (x, y) => (x < 282 || x > 438) && tree(cv, x, Y(y), rint(3, 5), LEAF), 18);
  // and flat colour again at the very bottom, to meet the contact panel
  for (let x = 0; x < W; x++) for (let y = 1876; y < H + up; y++) { const c = cv.get(x, Y(y)); if ((c === 'mB1' || c === 'mB3') && y > 1888 + bayer(x, y) * 8) cv.set(x, Y(y), 'mB2'); }
  picture('alps', cv);
  picture('alps-end', cv, 0, SPLIT - CAP + ALPS_UP - ALP0, W, H - SPLIT + CAP);
}

/* ---------- 4. hero ---------- */
function hero() {
  const mk = (id, h, fn, ...crop) => { const cv = new Canvas(W, h); fn(cv); picture(id, cv, ...crop); };
  mk('hero-far', 90, cv => { const f = wave(1, 16, 44); ridge(cv, x => 34 + f(x), 90, { lit: 'h1L', body: 'h1', shade: 'h1L' }, 70); });
  mk('hero-mid', 90, cv => { const f = wave(4, 15, 54); ridge(cv, x => 32 + f(x), 90, { lit: 'h2L', body: 'h2', shade: 'h2L' }, 60); });
  mk('hero-near', 96, cv => {
    // flat step where the avatar waits: CX + B (the trail's first x), level with y = 40
    const f = wave(6, 13, 60), stand = CX + B;
    const crest = x => { const w = Math.exp(-(((x - stand) / 46) ** 4)); return (34 + f(x)) * (1 - w) + 40 * w; };
    const top = ridge(cv, crest, 96, { lit: 'gA1', body: 'gA2', shade: 'gA2' }, 60);
    for (let i = 0; i < 90; i++) { const x = rint(0, W - 3), y = rint(20, 94); if (y > top[x] + 7) tuft(cv, x, y, 'gA3'); }
    for (const [x, r, t] of [[34, 9, LEAF], [70, 7, LEAF], [118, 11, IPE], [152, 7, LEAF], [214, 6, LEAF], [262, 8, LEAF], [318, 6, PINK], [338, 7, LEAF], [430, 7, LEAF], [470, 12, IPE], [496, 8, LEAF], [524, 7, LEAF], [566, 10, LEAF], [604, 8, IPE]]) tree(cv, x, top[x] + 5, r, t);
  });
  mk('meadow', 180, cv => {
    const spots = []; for (let i = 0; i < 150; i++) tuft(cv, rint(0, W - 3), rint(0, 176), rnd() > 0.5 ? 'gA3' : 'gA1');
    for (let g = 0; g < 900 && spots.length < 34; g++) { const x = rint(6, W - 6), y = rint(24, 176); if (Math.abs(x - (CX + B)) > 22 && spots.every(([a, b]) => Math.abs(a - x) > 18 || Math.abs(b - y) > 12)) spots.push([x, y]); }
    spots.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => tree(cv, x, y, rint(5, 10), i % 6 === 0 ? IPE : i % 13 === 4 ? PINK : LEAF));
  });
  mk('sun', 48, cv => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const d = Math.hypot(x - 23.5, y - 23.5); if (d < 17) cv.set(x, y, x + y < 40 && d < 14 ? 'sunL' : 'sun'); else if (d < 22 && (x + y) % 2) cv.set(x, y, 'sunH'); } }, 0, 0, 48, 48);
  mk('cloud-a', 40, cv => cloud(cv, 40, 24, 1), 8, 6, 64, 30); mk('cloud-b', 40, cv => cloud(cv, 50, 22, 1.35), 6, 0, 88, 36);
  mk('stars', 200, cv => { for (let i = 0; i < 150; i++) { const x = rint(0, W), y = rint(0, 199); cv.set(x, y, 'star'); if (i % 9 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.set(x + a, y + b, 'star'); } });
}

/* ---------- 5. landmarks for phones ---------- */
/* A phone shows the middle third of the landscape. What stands outside it is drawn once more, to be put where a phone has room. */
function landmarks() {
  const mk = (id, w, h, fn) => { const cv = new Canvas(w, h); fn(cv); picture(id, cv); };
  mk('farm', 44, 28, cv => farm(cv, 4, 23));
  mk('boat', 24, 12, cv => boat(cv, 5, 0));
  mk('church', 46, 78, cv => church(cv, 3, 76));
}

/* The railway: a viaduct across the valley, its feet behind the mountains. */
function viaduct() {
  const h = 176, cv = new Canvas(W, h);
  for (let x = 0; x < W; x++) {
    const u = (x + 38) % 64, d = Math.abs(u - 31.5), arch = d < 25 ? 38 - Math.sqrt(25 * 25 - d * d) : h; // the opening begins here
    for (let y = 5; y < Math.min(h, arch); y++) cv.set(x, y, y < 8 ? 'snow' : y === 8 ? 'snowS' : y < 12 ? 'rock' : y === 12 ? 'rockD' : arch - y < 3 ? 'rockD' : u > 55 && u < 59 ? 'rock' : d > 25 && u < 32 || (y % 6 === 0) || (x + (y / 6 | 0) * 5) % 11 === 0 ? 'rockD' : 'rock');
    if (x % 5 < 3) cv.rect(x, 4, 1, 1, 'timber');
    cv.set(x, 2, 'rockD'); cv.set(x, 3, 'rockD');
  }
  picture('viaduct', cv);
}

// The random numbers run through all of it, so this order is part of the drawing.
hero(); brazil(); ocean(); clouds(); alpsBack(); alps();
drawTrail('trail', 140, 1); drawTrail('trail-s', 24, 8 / 3 / (B - A));
landmarks(); viaduct();
