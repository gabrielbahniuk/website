// The seven sets the traveller steps into. Each is a list of full frames on the character's own pixel grid:
// the trail crosses at x = TX, the floor is at y = FY. `play` is the traveller's part, in the same frame numbers:
// [frame, dx from the trail, pose or 'walk' / 'pack' cycle]. Light comes from the top right, as on the character.
import { Px } from './pixels.mjs';
import { plane, bike, prop, INK as O, PAL as C } from './avatar.mjs';
export const SW = 216, SH = 124, TX = 30, FY = 104;
/** The glass of the computer at home. The project panels take its place when the view zooms in. */
export const GLASS = { x: 112, y: 44, w: 36, h: 32 };
/** Where the project names rise, on a plain piece of wall beside the computer. The house in Brazil is smaller. */
export const WALL = { x: 146, y: 17, w: 64, h: 36 }, WALL_BR = { x: 100, y: 20, w: 72, h: 25 };
/** An outlined object on its own layer, so overlapping things keep their contours. */
const ob = (c, f, dx = 0, dy = 0) => { const q = new Px(SW, SH); f(q); q.outline(O); return c.put(q, dx, dy); };
const noise = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

/** A flag on a pole standing at foot: s 1 flies right, -1 left. paint(u, v) colours the cloth, u from the pole. The wave moves one pixel a frame. */
function flag(c, x, y, w, h, s, i, paint, foot = FY) {
  ob(c, q => q.r(x, y - 2, 2, foot - y + 2, '#c3ccdd').r(x, y - 2, 1, foot - y + 2, '#8f98ad').r(x, y - 4, 2, 2, C.y));
  ob(c, q => { for (let u = 0; u < w; u++) for (let v = 0; v < h; v++) q.set(s > 0 ? x + 2 + u : x - 1 - u, y + v + Math.round(Math.sin((u - i) / 3.2) * Math.min(1, u / 6)), paint(u, v)); });
}
const GERMANY = h => (u, v) => v < h / 3 ? '#23232b' : v < h * 2 / 3 ? '#d8262c' : '#ffce2e';
const BRAZIL = (w, h) => (u, v) => { const x = Math.abs(u + .5 - w / 2), y = Math.abs(v + .5 - h / 2); return Math.hypot(x, y) < h * .23 ? '#23408f' : x / (w / 2 - 1.5) + y / (h / 2 - 1) <= 1 ? '#ffd92e' : '#1f9a4c'; };

/* --- shared furniture --- */
function room(c, x, y, w, wall, dado, floor, edge) {
  ob(c, q => {
    q.r(x + 2, y, w - 4, 2, wall).r(x, y + 2, w, FY - y - 2, wall).r(x, FY - 16, w, 13, dado).r(x, FY - 17, w, 1, edge).r(x, FY - 3, w, 3, edge);
    q.r(x - 8, FY, w + 12, 8, floor).r(x - 8, FY + 5, w + 12, 3, edge);
    for (let i = x + 2; i < x + w; i += 26) q.r(i, FY + 2, Math.min(14, x + w + 2 - i), 1, edge);
  });
}
function chair(c, x, hi, lo) { ob(c, q => q.r(x + 1, 66, 4, 18, hi).r(x + 1, 66, 1, 18, lo).r(x + 3, 84, 5, 3, lo).r(x + 3, 88, 21, 4, hi).r(x + 3, 91, 21, 1, lo).r(x + 12, 92, 3, 7, '#5f6880').r(x + 5, 99, 17, 2, '#8f98ad').r(x + 4, 101, 3, 3, '#454d62').r(x + 20, 101, 3, 3, '#454d62').r(x + 12, 101, 3, 3, '#454d62')); }
function desk(c, x, w, top, dk, drawers = true) {
  ob(c, q => { q.r(x + 5, 86, 4, 18, dk); if (drawers) { q.r(x + w - 32, 86, 27, 17, dk).r(x + w - 30, 88, 23, 5, top).r(x + w - 30, 95, 23, 6, top).r(x + w - 21, 90, 5, 1, dk).r(x + w - 21, 98, 5, 1, dk); } else q.r(x + w - 9, 86, 4, 18, dk); });
  ob(c, q => q.r(x, 83, w, 4, top).r(x, 86, w, 1, dk));
}
/** The notebook, hinge to the right and turned a little towards us. n: lines of code; blink: cursor. */
const CODE = [[0, 7, 'r'], [9, 12, 'c'], [3, 9, 'o'], [14, 6, 'y'], [3, 14, 'c'], [6, 5, 'r'], [13, 9, 'o'], [6, 13, 'y'], [3, 6, 'c'], [0, 4, 'r'], [0, 9, 'o'], [11, 8, 'c'], [3, 12, 'y'], [3, 7, 'o'], [12, 7, 'c'], [0, 3, 'r']];
function notebook(c, x, y, lines, cursor, w = 40, h = 27) {
  ob(c, q => {
    for (let j = 0; j < h; j++) { const s = Math.floor((h - j) / 6); q.r(x + 12 + s, y - 3 - h + j, w, 1, j === 0 ? '#c3ccdd' : '#8f98ad'); if (j > 1 && j < h - 2) q.r(x + 14 + s, y - 3 - h + j, w - 4, 1, '#16203f'); }
    const rows = Math.floor((h - 6) / 3), first = Math.max(0, lines - rows);
    for (let i = first; i < Math.min(lines, CODE.length); i++) { const [a, l, k] = CODE[i], j = 4 + (i - first) * 3, s = Math.floor((h - j) / 6); q.r(x + 17 + s + a, y - 3 - h + j, l, 1, C[k]); if (l > 8) q.r(x + 17 + s + a + 4, y - 3 - h + j, 1, 1, '#16203f'); }
    if (cursor) { const i = Math.min(lines, CODE.length - 1) - first, j = 4 + Math.min(i, rows - 1) * 3; q.r(x + 18 + Math.floor((h - j) / 6) + (CODE[Math.min(lines, 15)][1] + CODE[Math.min(lines, 15)][0]) % 22, y - 4 - h + j, 2, 2, '#fff4dc'); }
  });
  ob(c, q => { q.r(x - 6, y - 3, w + 14, 2, '#c3ccdd').r(x - 6, y - 1, w + 16, 2, '#8f98ad'); for (let i = 0; i < 8; i++) q.r(x - 3 + i * 3, y - 3, 2, 1, '#5f6880'); });
}
/** A phone upright on a small stand. The screen wakes in two steps; the genuine logo is a separate image on top. */
export const PHONE = { w: 20, h: 32, icon: 14 };
function phone(c, x, floor, on) {
  const y = floor - PHONE.h - 1;
  ob(c, q => q.r(x + 4, floor - 5, 16, 3, '#5f6880').r(x + 2, floor - 3, 17, 3, '#8f98ad'));
  ob(c, q => { q.r(x + 1, y, 18, 32, '#3a4468').r(x, y + 1, 20, 30, '#3a4468').r(x + 19, y + 2, 1, 28, '#8f98ad').r(x + 2, y + 2, 16, 28, on ? (on > 1 ? '#f4f7fb' : '#7c89ac') : '#141a33'); if (!on) q.line([[x + 12, y + 4], [x + 5, y + 14]], '#26305a', 1).line([[x + 15, y + 5], [x + 5, y + 19]], '#26305a', 1); if (on > 1) q.r(x + 7, y + 3, 6, 1, '#141a33').r(x + 6, y + 27, 8, 1, '#8f98ad'); });
}
function pack(c, x) { ob(c, q => q.r(x + 1, 87, 13, 17, C.r).r(x, 90, 15, 14, C.r).r(x + 1, 86, 12, 3, C.y).r(x + 12, 90, 3, 14, '#f07a63').r(x + 3, 95, 9, 8, C.R).r(x + 6, 97, 3, 1, C.y).r(x, 102, 15, 2, C.R)); }
function snowboard(c, x) { ob(c, q => { for (let j = 0; j < 46; j++) { const n = j < 2 || j > 43 ? 1 : 0; q.r(x + n - Math.floor(j / 15), 58 + j, 7 - 2 * n, 1, j % 14 < 4 ? C.r : C.y); if (!n) q.r(x - Math.floor(j / 15), 58 + j, 1, 1, C.Y); } }); }
function books(c, x, floor, list) { ob(c, q => { let i = x; for (const [w, h, a, b] of list) { q.r(i, floor - h, w, h, a).r(i, floor - h + 2, w, 1, b).r(i, floor - 3, w, 1, b); i += w; } }); }
function plant(c, x, floor, k = 1) { ob(c, q => q.line([[x + 5, floor - 8], [x + 1, floor - 15 * k]], '#4d9a4a', 2).line([[x + 5, floor - 8], [x + 9, floor - 17 * k]], '#6fb548', 2).line([[x + 5, floor - 8], [x + 5, floor - 20 * k]], '#6fb548', 2).r(x - 1, floor - 14 * k, 3, 3, '#4d9a4a').r(x + 9, floor - 18 * k, 4, 3, '#8fce5c').r(x + 4, floor - 21 * k, 4, 3, '#8fce5c').r(x + 1, floor - 8, 9, 8, C.r).r(x + 8, floor - 8, 2, 8, '#f07a63').r(x, floor - 9, 11, 2, C.R)); }

/** By night: the same view through a window (glass at x, y, w, h), its colours exchanged; stars where the sky is. */
const NIGHT = { on: false };
export const byNight = f => { NIGHT.on = true; try { return f(); } finally { NIGHT.on = false; } };
function dusk(c, x, y, w, h, colours, sky, stars) {
  if (!NIGHT.on) return;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const k = colours[c.get(i, j)]; if (k) c.set(i, j, k); }
  for (const [a, b] of stars) if (c.get(x + a, y + b) === sky) c.set(x + a, y + b, '#f3efe0');
}

/* --- 1. Brazil ---------------------------------------------------------------------------------------------- */
function palm(c, x, y, sway = 0) {
  ob(c, q => { for (let j = 0; j < FY - y; j++) { const w = Math.round(((FY - y - j) / (FY - y)) ** 2 * 7); q.r(x + 6 - w, y + j, 5, 1, j % 6 < 2 ? '#8a5a35' : '#b57e4a').r(x + 9 - w, y + j, 2, 1, j % 6 < 2 ? '#a56f43' : '#d29c62'); } });
  ob(c, q => { for (const [dx, dy, k, d] of [[-19, 6, '#2f7d4a', 1], [18, 7, '#2f7d4a', 1], [-21, -5, '#459646', 0], [20, -4, '#6fb548', 0], [-11, -14, '#459646', 0], [11, -14, '#8fce5c', 0]]) { const n = 16; for (let i = 0; i <= n; i++) { const t = i / n, X = x + 7 + (dx + sway) * t, Y = y + dy * t - Math.sin(Math.PI * t) * 7 + t * t * 7; q.r(X, Y, 3, 3, k); if (i % 3 === 1 && t > .2) q.r(X, Y + 3, 1, 3, k); } } q.r(x + 4, y + 1, 4, 4, '#8a5533').r(x + 9, y + 2, 4, 4, '#6b4530'); });
}
function brazil(i) {
  const c = new Px(SW, SH);
  palm(c, 181, 56, i % 4 < 2 ? 0 : 1);
  room(c, 44, 14, 132, '#f3cf92', '#e0a868', '#b9643f', '#a8683c');
  ob(c, q => { for (let x = 38; x < 182; x += 8) q.r(x, 9, 7, 7, '#d0603c').r(x + 5, 9, 2, 7, '#ea8a5e').r(x + 1, 16, 5, 2, '#a5432a'); q.r(36, 7, 148, 3, '#a5432a'); });
  // window: sun over green hills
  ob(c, q => q.r(54, 26, 40, 34, '#2f9c8f')); c.r(57, 29, 34, 28, '#8fd8ea').disc(80, 38, 5, '#ffc92e');
  for (let x = 57; x < 91; x++) { const h = 10 + Math.round(Math.sin(x / 5) * 4); c.r(x, 57 - h, 1, h, '#459646'); const g = 5 + Math.round(Math.sin(x / 7 + 2) * 2); c.r(x, 57 - g, 1, g, '#6fb548'); }
  dusk(c, 57, 29, 34, 28, { '#8fd8ea': '#1d2560', '#ffc92e': '#f3efe0', '#459646': '#2a5f5c', '#6fb548': '#1f4a4c' }, '#1d2560', [[3, 3], [10, 7], [14, 2], [20, 4], [31, 3], [5, 11]]);
  c.r(73, 29, 2, 28, '#2f9c8f').r(57, 43, 34, 1, '#2f9c8f'); ob(c, q => q.r(51, 60, 46, 3, '#1f6f6b'));
  desk(c, 97, 76, '#b9743f', '#7c4526', false);
  // the CRT: deep case, bulging glass
  ob(c, q => q.r(150, 57, 14, 26, '#d9cfb4').r(161, 57, 3, 26, '#f1e8cf').r(152, 60, 9, 2, '#8d8468').r(152, 64, 9, 2, '#8d8468').r(153, 77, 3, 2, i > 1 ? '#8fce5c' : '#5f5a45'));
  ob(c, q => { q.r(110, 47, 36, 30, '#e8dfc6').r(143, 47, 3, 30, '#fff8e4').r(110, 74, 36, 3, '#b9ae8e').r(120, 77, 16, 3, '#b9ae8e').r(116, 80, 24, 3, '#d9cfb4'); });
  c.r(114, 51, 27, 20, '#8d8468').r(115, 51, 25, 20, '#12331f').r(114, 52, 27, 18, '#12331f');
  if (i >= 2) { [[0, 8], [3, 12], [3, 7], [6, 11], [3, 9], [0, 4]].slice(0, Math.max(0, Math.floor((i - 2) * 1.2))).forEach(([a, l], k) => c.r(117 + a, 54 + k * 3, l, 1, '#8ff0a0')); if (i % 2) c.r(117, 54 + Math.min(5, Math.floor((i - 2) * 1.2)) * 3, 2, 2, '#d8ffd8'); }
  ob(c, q => q.r(99, 80, 14, 3, '#e8dfc6')); for (let k = 0; k < 6; k++) c.set(100 + k * 2, 81, '#8d8468');
  flag(c, 169, 50, 17, 11, -1, i, BRAZIL(17, 11), 83);
  chair(c, 73, '#c1573a', '#8d3826');
  if (i < 10) pack(c, 46);
  return c;
}
/* --- 2. The crossing ---------------------------------------------------------------------------------------- */
function crossing(i) {
  const c = new Px(SW, SH);
  // windsock and tower
  ob(c, q => q.r(196, 38, 2, 66, '#aeb8d0').line([[198, 39 + (i % 2)], [213, 42 + (i % 2) * 2]], C.r, 5).r(203, 40 + (i % 2), 3, 6, C.c));
  ob(c, q => q.r(42, 40, 70, 60, '#dbe6ee').r(42, 40, 70, 3, '#ffffff').r(108, 43, 4, 57, '#ffffff').r(36, 33, 82, 7, C.r).r(36, 38, 82, 2, C.R).r(36, 33, 82, 1, '#f07a63'));
  for (let x = 46; x < 104; x += 20) { c.r(x, 60, 17, 44, '#3f7fae').r(x + 1, 61, 15, 43, '#7cc0de').line([[x + 11, 62], [x + 2, 80]], '#c9ebf5', 2); }
  // the gate opens as he walks up
  { const o = Math.min(17, Math.max(0, i - 0) * 7); c.r(66, 60, 17, 44, '#24304f').r(66 + o, 60, Math.max(0, 17 - o), 44, '#7cc0de'); }
  ob(c, q => q.r(50, 45, 54, 11, '#24304f')); { const f = i % 2 ? '#ffc92e' : '#ffe08a'; c.r(56, 50, 12, 2, f).line([[60, 47], [63, 50], [60, 53]], f, 1).r(55, 48, 2, 3, f); for (let k = 0; k < 5; k++) c.r(76 + k * 5, 49, 3, 3, k <= i / 1.5 ? '#8fce5c' : '#4a5a80'); }
  ob(c, q => { q.r(30, FY, 186, 8, '#5f6880').r(30, FY, 186, 1, '#8f98ad').r(30, FY + 5, 186, 3, '#454d62'); }); for (let x = 40; x < 212; x += 22) c.r(x, FY + 2, 12, 2, '#fff4dc');
  if (i < 8) { const p = prop(q => plane(q, { pilot: false }), 80, 72); c.put(p, TX + 118 - 40, FY - 66); ob(c, q => q.r(122, 100, 10, 4, '#aeb8d0').r(125, 96, 7, 4, '#aeb8d0').r(128, 92, 4, 4, '#aeb8d0')); }
  return c;
}
/* --- shared: things on wheels, wings and hooks --- */
/* The deep end: a lake on a ledge of ice in the clouds. He jumps, the plane flies on, and the cap stays behind. */
function lake(i) {
  const c = new Px(SW, SH), L = 62, R = 146, S = FY + 2, mid = 102;
  if (i > 0 && i < 7) { const p = prop(q => plane(q, { pilot: false, prop: i % 2, up: 1, tilt: i > 2 ? -.22 : 0 }), 80, 72); c.put(p, TX + [0, 48, 58, 74, 96, 126, 164][i] - 40, FY - 66 - [0, 40, 41, 44, 50, 58, 68][i]); }
  // the posts of the sign; the board itself is text on the page
  ob(c, q => { for (const x of [150, 192]) q.r(x, 58, 4, 48, '#8a5533').r(x, 58, 1, 48, '#b57e4a'); });
  // the ledge: snow, ice below it, icicles
  ob(c, q => { for (let x = 2; x < 212; x++) { const e = Math.min(x - 2, 211 - x), d = Math.min(15, 5 + (e >> 1)) + noise(x >> 2, 5) % 3, up = x < L || x > R ? Math.round(1.2 + Math.sin(x / 7)) : 0;
    q.r(x, FY - (e > 6 && x > 40 ? up : 0), 1, d + up, '#8fb4d6').r(x, FY - (e > 6 && x > 40 ? up : 0), 1, Math.min(d, 5) + up, '#f6fbff').r(x, FY + Math.min(d, 5) - 1, 1, 1, '#c9dcf0'); if (x % 13 === 4 && e > 12) q.r(x, FY + d, 2, 3, '#c9e4f4'); } });
  flag(c, 46, 38, 24, 15, 1, i, GERMANY(15));
  // the water
  for (let x = L; x < R; x++) { const d = Math.min(12, 3 + Math.min(x - L, R - 1 - x)); c.r(x, FY - 2, 1, 4, null).r(x, S, 1, d, '#2583a8').r(x, S, 1, Math.min(d, 4), '#3fa7c4').r(x, S, 1, 1, (x + i * 3) % 11 < 7 ? '#c9f0f5' : '#7cd0dd'); }
  c.r(L - 1, FY - 1, 1, 9, '#c9dcf0').r(R, FY - 1, 1, 9, '#c9dcf0');
  for (const [x, w, k] of [[128, 13, 0], [66, 8, 1]]) { const y = S - 2 + (i + k) % 4 % 2; if (x > 100 || i < 11) ob(c, q => q.r(x, y, w, 3, '#ffffff').r(x, y + 2, w, 1, '#b9d6ea')); }
  // the splash: up, wide, and down again
  const drop = (x, y, r) => c.disc(x, y, r, '#eaf6fb').disc(x - .6, y + 1, Math.max(.7, r - 1.3), '#7cd0dd');
  if (i > 4 && i < 9) {
    const k = i - 5, h = [16, 40, 34, 10][k], w = [9, 17, 24, 27][k];
    if (k < 3) for (let x = -w; x <= w; x++) { const t = Math.abs(x) / w, y = Math.round(h * (.35 + .45 * t) * (1 - t ** 6) * (k === 2 ? .5 : 1)) + noise(x, i) % 4; c.r(mid + x, S - y, 1, y, '#9fe0ea').r(mid + x, S - y, 1, 2, '#ffffff'); }
    for (let n = 0; n < 11; n++) { const t = (n - 5) / 5; drop(mid + t * w * 1.25, S - 3 - h * (1 - .55 * t * t) + noise(n, 3) % 7, [2, 2.6, 2.1, 1.5][k] - (n % 3) * .3); }
  }
  // rings, then bubbles, then where he comes up
  if (i > 6 && i < 12) { const w = 8 + (i - 7) * 7; for (const s of [-1, 1]) c.r(mid + s * w - 3, S + 1, 7, 1, '#eaf6fb'); }
  if (i > 7 && i < 10) for (const [x, y] of [[98, 5], [103, 3], [100, 8]]) c.r(x, S + y - (i - 8) * 2, 2, 2, '#c9f0f5');
  if (i > 6) { const y = S - 6 + (i >> 1) % 2, x = 104 + Math.min(8, (i - 7) * 2); ob(c, q => q.r(x, y + 5, 19, 2, C.B).r(x + 1, y - 1, 17, 6, C.b).r(x + 3, y - 2, 13, 1, C.b).r(x + 10, y, 5, 2, C.c)); c.r(x - 2, S + 1, 23, 2, '#3fa7c4').r(x - 1, S + 1, 21, 1, '#c9f0f5'); }
  if (i > 13) for (let x = 40; x < 60; x += 6) c.r(x + i % 2, FY - 1, 3, 1, '#7cc4dc'); // his way out
  return c;
}
const parked = c => c.put(prop(q => bike(q, 0), 80, 72), TX - 40, FY - 66);
/** A screen facing us: g is the glass, code its lines so far. */
function monitor(c, g, lines, cursor, frame = '#3a4468', hi = '#8f98ad') {
  const mid = g.x + g.w / 2;
  ob(c, q => q.r(mid - 5, g.y + g.h, 10, 83 - g.y - g.h, '#5f6880').r(mid - 12, 81, 24, 2, '#8f98ad'));
  ob(c, q => q.r(g.x - 2, g.y - 2, g.w + 4, g.h + 4, frame).r(g.x + g.w + 1, g.y - 2, 1, g.h + 4, hi).r(g.x - 2, g.y - 2, g.w + 4, 1, hi));
  c.r(g.x, g.y, g.w, g.h, '#16203f');
  const rows = Math.floor((g.h - 5) / 3), first = Math.max(0, lines - rows);
  for (let i = first; i < lines; i++) { const [a, l, k] = CODE[i % CODE.length]; c.r(g.x + 3 + a, g.y + 3 + (i - first) * 3, Math.min(l, g.w - 5 - a), 1, C[k]); }
  if (cursor) c.r(g.x + 3, g.y + 2 + Math.min(lines, rows) * 3, 2, 2, '#fff4dc');
}
const keyboard = (c, x) => { ob(c, q => q.r(x, 81, 14, 2, '#c3ccdd')); for (let k = 0; k < 6; k++) c.set(x + 1 + k * 2, 81, '#5f6880'); };

/* --- 3. T-Systems: a bright office below the Alps ------------------------------------------------------------ */
/* The train: a carriage cut open like the rooms. It stands still, and the world goes by behind its window. */
const TINY = { A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], H: ['#.#', '#.#', '###', '#.#', '#.#'], N: ['##.', '#.#', '#.#', '#.#', '#.#'], O: ['###', '#.#', '#.#', '#.#', '###'], F: ['###', '#..', '##.', '#..', '#..'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'] };
const tiny = (c, x, y, word, n, k) => [...word].forEach((ch, i) => TINY[ch].forEach((row, j) => [...row].forEach((v, t) => v === '#' && c.r(x + (i * 4 + t) * n, y + j * n, n, n, k))));
const LINE = ['BAHNHOF', 'A1', 'A2', 'B1', 'B2'], APART = 130;
/** How far the train has come at frame i: off at 11, past a station every ten frames, and in at the last one at 50. */
function travelled(i) {
  if (i <= 11) return 0; if (i >= 50) return 4 * APART;
  const k = i < 20 ? 0 : Math.floor(i / 10) - 1, t = k ? i / 10 % 1 : (i - 11) / 9;
  return Math.round(APART * (k + (k === 0 ? t * t * (2 - t) : k === 3 ? 1 - (1 - t) ** 2 * (1 + t) : t)));
}
function german(i) {
  const c = new Px(SW, SH), s = travelled(i), open = i < 10 || i > 51, V = { x: 122, y: 51, w: 74, h: 34 };
  // the platforms
  for (let k = 0; k < 5; k++) { const x = k * APART - s - 14; if (x < 48) ob(c, q => { for (let u = Math.max(0, x); u < Math.min(47, x + 61); u++) q.r(u, FY, 1, 10, '#aeb8d0').r(u, FY, 1, 2, '#e8edf5').r(u, FY + 2, 1, 1, (u + s) % 6 < 4 ? C.y : '#aeb8d0').r(u, FY + 8, 1, 2, '#8f98ad'); }); }
  // wheels, turning
  for (const x of [66, 88, 164, 186]) { ob(c, q => q.disc(x, FY + 11, 6, '#5f6880').disc(x, FY + 11, 4, '#8f98ad')); const a = s / 7 + x; c.line([[x - .5 - Math.cos(a) * 3, FY + 10.5 - Math.sin(a) * 3], [x - .5 + Math.cos(a) * 3, FY + 10.5 + Math.sin(a) * 3]], '#454d62', 1); }
  // the carriage: red shell, driver's end to the right
  ob(c, q => { for (let y = 9; y < FY + 9; y++) { const e = y < 13 ? 206 - (13 - y) * 2 : y < 52 ? 206 + Math.floor((y - 13) / 7) : 212; q.r(y < 12 ? 50 + 12 - y : 48, y, e - (y < 12 ? 62 - y : 48), 1, y < 11 ? C.M : y > FY + 5 ? C.R : C.r); } q.r(208, FY - 6, 4, 4, '#ffe08a').r(50, FY + 3, 160, 1, C.c); });
  c.r(52, 16, 148, FY - 16, '#f3ead2').r(52, 84, 148, FY - 87, '#dccba6').r(52, 83, 148, 1, '#c4ad80').r(52, FY - 3, 148, 3, '#5f6880').r(52, 16, 148, 2, '#fff8e4');
  for (let x = 62; x < 196; x += 34) c.r(x, 16, 18, 2, C.y);
  // the way in at the end of the carriage
  if (open) c.r(47, 48, 5, FY - 48, '#f3ead2').r(47, FY - 3, 5, 3, '#5f6880').r(47, 47, 5, 1, O); else c.r(48, 54, 3, 24, '#7cc0de').r(48, 54, 1, 24, '#c9ebf5');
  // the window
  ob(c, q => q.r(V.x - 3, V.y - 3, V.w + 6, V.h + 6, '#aeb8d0')); c.r(V.x, V.y, V.w, V.h, '#8fd8ea');
  const q = new Px(V.w, V.h);
  q.disc(58 - s / 40, 8, 4, '#ffe98a');
  for (let x = 0; x < V.w; x++) {
    const a = x + s * .22, b = x + s * .6, h = 14 + Math.round(Math.sin(a / 9) * 5 + Math.sin(a / 4.1) * 2), g = 9 + Math.round(Math.sin(b / 13) * 3);
    q.r(x, V.h - h, 1, h, '#7fa8c9').r(x, V.h - g, 1, g, '#6fb548').r(x, V.h - 4, 1, 4, (x + s) % 14 < 9 ? '#459646' : '#4f9f4c');
  }
  for (let k = -1; k < 13; k++) { const x = k * 45 + 20 - s; if (x > -12 && x < V.w + 12 && (k * 45 + 20 + 37) % APART > 46) q.r(x - 1, V.h - 10, 2, 8, '#6b4530').disc(x, V.h - 14, 5.5, '#2f7d4a').disc(x + 1, V.h - 15, 3.5, '#459646'); }
  LINE.forEach((name, k) => { // the signs, blue as on the real line
    const n = k ? 3 : 2, w = name.length * 4 * n - n + 8, x = k * APART - s + (V.w - w >> 1), y = k ? 5 : 8, h = 5 * n + 6; if (x > V.w || x + w < 0) return;
    q.r(x - 14, V.h - 5, w + 28, 5, '#c3ccdd').r(x - 14, V.h - 5, w + 28, 1, '#ffffff').r(x + 4, y + h, 2, V.h, '#5f6880').r(x + w - 6, y + h, 2, V.h, '#5f6880').r(x - 1, y - 1, w + 2, h + 2, '#ffffff').r(x, y, w, h, '#23408f'); tiny(q, x + 4, y + 3, name, n, '#fefefe');
  });
  c.put(q, V.x, V.y);
  dusk(c, V.x, V.y, V.w, V.h, { '#8fd8ea': '#1d2560', '#ffe98a': '#f3efe0', '#7fa8c9': '#2c3a78', '#6fb548': '#1f4a4c', '#459646': '#183b40', '#4f9f4c': '#1b4146', '#2f7d4a': '#12302f', '#6b4530': '#1d2430', '#c3ccdd': '#5a648c', '#ffffff': '#aab4d8' }, '#1d2560', [[4, 3], [13, 8], [22, 2], [35, 5], [47, 3], [68, 6]]);
  // seat, and one more under the window
  const seat = x => ob(c, q => q.r(x, 60, 7, 30, '#3a5fae').r(x, 60, 2, 30, '#23408f').r(x + 1, 58, 6, 4, C.c).r(x + 3, 89, 26, 5, '#3a5fae').r(x + 3, 92, 26, 2, '#23408f').r(x + 8, 94, 4, 7, '#8f98ad').r(x + 22, 94, 4, 7, '#8f98ad'));
  seat(78);
  if (i >= 10 && i < 53) pack(c, 112);
  return c;
}
function tsystems(i) {
  const c = new Px(SW, SH);
  // snow outside, and the office
  ob(c, q => { for (let x = 2; x < 212; x++) { const d = 7 + noise(x >> 2, 3) % 3 - (x < 8 || x > 206 ? 3 : 0); q.r(x, FY, 1, d + 4, '#8f9fc0').r(x, FY, 1, d, '#f6fbff').r(x, FY + d - 2, 1, 2, '#c9dcf0'); } });
  room(c, 44, 12, 168, '#eef4f6', '#d5e2ea', '#d9b98c', '#a9bccb');
  ob(c, q => { q.r(40, 7, 176, 6, '#f6fbff').r(40, 11, 176, 2, '#c9dcf0'); for (let x = 46; x < 212; x += 19) q.r(x, 13, 2, 2 + noise(x, 2) % 4, '#c9dcf0'); });
  // one wide window: morning over green hills and the Alps
  const wx = 53, wy = 20, ww = 84, wh = 42; ob(c, q => q.r(wx - 3, wy - 3, ww + 6, wh + 6, '#ffffff').r(wx - 6, wy + wh + 2, ww + 12, 3, '#d9b98c').r(wx - 6, wy + wh + 4, ww + 12, 1, '#b08c5e'));
  c.r(wx, wy, ww, 18, '#7cc4ea').r(wx, wy + 18, ww, 24, '#b9e3f4'); for (let x = wx; x < wx + ww; x += 2) c.set(x, wy + 17, '#b9e3f4');
  const cl = Math.floor(i / 2); for (const [x, y, w] of [[8, 5, 13], [54, 9, 16]]) c.r(wx + x + cl, wy + y, w, 3, '#ffffff').r(wx + x + 3 + cl, wy + y - 2, w - 7, 2, '#ffffff');
  const peaks = [[4, 14], [17, 22], [29, 15], [41, 25], [55, 17], [67, 23], [80, 15]];
  for (let x = 0; x < ww; x++) { let h = 6; for (const [p, k] of peaks) h = Math.max(h, k - Math.round(Math.abs(x - p) * 1.15)); h += noise(x, 7) % 2; const snow = Math.max(0, h - 11 + (x >> 1) % 3); c.r(wx + x, wy + wh - 5 - h, 1, h, '#8fa8cf').r(wx + x, wy + wh - 5 - h, 1, snow, '#ffffff');
    const g = 9 + Math.round(Math.sin(x / 9) * 3), g2 = 5 + Math.round(Math.sin(x / 12 + 2) * 2); c.r(wx + x, wy + wh - g, 1, g, '#8fce5c').r(wx + x, wy + wh - g2, 1, g2, '#5aa04a'); }
  for (const x of [9, 13, 60, 64, 68]) c.r(wx + x, wy + wh - 11, 1, 5, '#2f7d4a').r(wx + x - 1, wy + wh - 9, 3, 3, '#2f7d4a');
  if (NIGHT.on) c.r(wx, wy, ww, 13, '#1d2560').disc(wx + 71, wy + 7, 4.5, '#f3efe0'); // no clouds, and the moon
  dusk(c, wx, wy, ww, wh, { '#7cc4ea': '#1d2560', '#b9e3f4': '#2c3474', '#8fa8cf': '#4d5c96', '#ffffff': '#c3cdec', '#8fce5c': '#2f6a62', '#5aa04a': '#245552', '#2f7d4a': '#173a40' }, '#1d2560', [[4, 4], [12, 9], [19, 3], [35, 6], [43, 2], [50, 9], [62, 3], [80, 5], [23, 12]]);
  c.r(wx + 27, wy, 3, wh, '#ffffff').r(wx + 55, wy, 3, wh, '#ffffff').r(wx + 57, wy, 1, wh, '#c9dcf0').r(wx + 29, wy, 1, wh, '#c9dcf0');
  // a white plate for the logo; the genuine one is a separate image on top
  ob(c, q => q.r(161, 54, 20, 18, '#ffffff').r(161, 71, 20, 1, '#c9dcf0'));
  // the desk by the window
  desk(c, 97, 112, '#efcf9f', '#b08c5e'); keyboard(c, 98);
  monitor(c, { x: 114, y: 51, w: 38, h: 26 }, i < 3 ? 0 : Math.floor((i - 2) * 1.6), i % 2 === 0, '#dfe6ee', '#ffffff');
  ob(c, q => q.r(170, 74, 8, 9, C.t).r(178, 76, 3, 5, C.t).r(170, 74, 2, 9, C.T));
  plant(c, 192, 83, .9); ob(c, q => q.r(189, 74, 14, 9, '#ffffff').r(189, 81, 14, 2, '#c9dcf0'));
  chair(c, 73, C.L, C.S);
  // he drips on the good floor
  if (i > 1) for (const [x, w] of [[48, 3], [57, 2], [66, 4]]) c.r(x, FY, w, 1, '#74c4dc');
  if (i > 2) c.r(82, FY, 15, 1, '#74c4dc').r(84, FY + 1, 11, 1, '#9fe0ea');
  if (i >= 3 && i < 9) pack(c, 50);
  if (i < 11) snowboard(c, 33);
  return c;
}
/* --- 4. Home: his own projects, and everything else he likes --------------------------------------------------- */
const HOME_IN = 6; // frames before the view zooms in
function home(i) {
  const c = new Px(SW, SH);
  room(c, 44, 8, 168, '#f6dfb4', '#e6c48c', '#c17a4a', '#b98a50');
  // window on the vineyards, late sun
  ob(c, q => q.r(54, 13, 46, 42, '#ffffff').r(50, 54, 54, 3, '#d9e2ec')); c.r(57, 16, 40, 36, '#ffd9a0').r(57, 16, 40, 12, '#a9d8ea').r(57, 28, 40, 6, '#ffe9c0').disc(87, 32, 6, '#fff8dc');
  for (let x = 57; x < 97; x++) { const h = 13 + Math.round(Math.sin(x / 11) * 5), g = 7 + Math.round(Math.sin(x / 9 + 2) * 3); c.r(x, 52 - h, 1, h, (x + (h >> 1)) % 5 < 2 ? '#5aa04a' : '#7cbb58').r(x, 52 - g, 1, g, '#4d8f46'); }
  dusk(c, 57, 16, 40, 36, { '#a9d8ea': '#1d2560', '#ffe9c0': '#2c3474', '#ffd9a0': '#2c3474', '#fff8dc': '#f3efe0', '#5aa04a': '#2a5f5c', '#7cbb58': '#38776b', '#4d8f46': '#1f4a4c' }, '#1d2560', [[4, 3], [9, 8], [15, 2], [24, 6], [35, 3]]);
  c.r(76, 16, 2, 36, '#ffffff');
  // the snowboard hangs above the desk as soon as he is in
  if (i >= 1) { ob(c, q => { for (let j = 0; j < 58; j++) { const n = j < 2 || j > 55 ? 1 : 0; q.r(106 + j, 20 + n, 1, 7 - 2 * n, j % 17 < 5 ? C.r : C.y); if (!n) q.r(106 + j, 26, 1, 1, j % 17 < 5 ? C.R : C.Y); } }); c.r(119, 21, 2, 5, O).r(149, 21, 2, 5, O); }
  ob(c, q => q.r(114, 28, 3, 3, '#6b4530').r(153, 28, 3, 3, '#6b4530'));
  // books, and below them the camera and the game pad
  ob(c, q => q.r(172, 34, 36, 3, '#94603d').r(176, 37, 2, 4, '#6b4530').r(202, 37, 2, 4, '#6b4530')); books(c, 174, 34, [[5, 16, C.r, C.y], [4, 13, C.c, C.r], [6, 18, C.S, C.c], [4, 14, C.y, C.r], [5, 17, C.t, C.c], [5, 12, '#74a5d4', C.c]]);
  ob(c, q => q.r(164, 62, 44, 3, '#94603d').r(168, 65, 2, 4, '#6b4530').r(202, 65, 2, 4, '#6b4530'));
  ob(c, q => q.r(167, 53, 13, 9, '#454d62').r(170, 51, 5, 2, '#454d62').r(167, 55, 13, 2, C.r).disc(173.5, 57.5, 3.4, '#aeb8d0').disc(173.5, 57.5, 1.8, '#24304f'));
  ob(c, q => q.r(186, 56, 17, 5, '#5a6aa0').r(185, 58, 4, 4, '#5a6aa0').r(200, 58, 4, 4, '#5a6aa0').r(186, 56, 17, 1, '#8f9fd0')); c.r(189, 57, 1, 3, '#fff4dc').r(188, 58, 3, 1, '#fff4dc').r(198, 57, 2, 1, C.r).r(200, 58, 2, 1, C.y);
  desk(c, 97, 60, '#d79a62', '#94603d', false); keyboard(c, 98); monitor(c, GLASS, i < 4 ? 0 : i < HOME_IN ? (i - 3) * 3 : 9, i % 2 === 0);
  // gym corner: rack, kettlebell, dumbbells
  ob(c, q => q.r(165, 88, 30, 3, '#aeb8d0').r(161, 81, 5, 17, C.r).r(166, 84, 3, 11, C.R).r(193, 81, 5, 17, C.r).r(190, 84, 3, 11, C.R)); ob(c, q => q.r(170, 98, 3, 6, '#454d62').r(184, 98, 3, 6, '#454d62').r(168, 95, 20, 3, '#5f6880'));
  ob(c, q => q.disc(205, 98, 5.6, C.t).r(202, 89, 7, 2, C.T).r(201, 90, 2, 4, C.T).r(208, 90, 2, 4, C.T).r(207, 95, 2, 3, '#9fe0ea'));
  chair(c, 73, C.S, '#2b4f77');
  if (i >= 4 && i < 8) pack(c, 52);
  if (i >= 1 && i < 13) parked(c);
  return c;
}
/* --- 5. Scalable Capital: the night office above Munich --------------------------------------------------------- */
const MU = 20;
function munich(c, wx, wy, ww, wh, i) {
  const at = (x, y, k) => x >= 0 && x < ww && y >= 0 && y < wh && c.set(wx + x, wy + y, k), box = (x, y, w, h, k) => { for (let j = 0; j < h; j++) for (let n = 0; n < w; n++) at(x + n, y + j, k); };
  box(0, 0, ww, 17, '#131b4a'); box(0, 17, ww, 13, '#1f2a68'); box(0, 30, ww, wh - 30, '#38427f'); for (let x = 0; x < ww; x += 2) { at(x, 16, '#1f2a68'); at(x + 1, 29, '#38427f'); }
  for (let s = 0; s < 20; s++) { const n = noise(s + 3, s * 7 + 1); if ((s + i) % 5) at(n % ww, (n >> 8) % 22, s % 3 ? '#c9d4ff' : '#ffffff'); }
  { const m = new Px(ww, wh), mx = 10 + i / MU * 5, my = 11 - i / MU * 2; m.disc(mx, my, 6, '#fff1c4').disc(mx + 3, my - 2, 5, null); for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) if (m.get(x, y)) at(x, y, m.get(x, y)); }
  // the Alps, far behind
  for (let x = 0; x < ww; x++) { let h = 3; for (const [p, k] of [[6, 13], [17, 17], [30, 12], [48, 15], [61, 19], [74, 14], [86, 17]]) h = Math.max(h, k - Math.abs(x - p)); const t = wh - 7 - h; box(x, t, 1, h, '#5a66a6'); if (h > 11) box(x, t, 1, h - 11 + x % 2, '#c3cdf0'); }
  // Olympiaturm: a thin shaft with its basket
  box(75, 13, 2, wh - 13, '#aeb8d0'); box(76, 4, 1, 9, C.r); box(72, 14, 8, 3, '#d9e2f0'); box(73, 17, 6, 2, '#8f98ad'); box(74, 11, 4, 2, '#aeb8d0'); at(76, 3, i % 4 < 2 ? '#ff8a70' : C.r);
  // Frauenkirche, floodlit: two brick towers under round copper domes, the steep nave behind
  const b = '#c9764c', d = '#97502f', l = '#eda06c', g = '#5fb59a', G = '#3b8672', hi = '#a5e0c4', ink = '#1a1f45';
  for (let j = 0; j < 15; j++) box(39 - 0, 24 + j, 14, 1, j % 3 ? '#8f4030' : '#7a3428'); // roof between the towers
  box(36, 38, 20, wh - 38, d); 
  for (const x of [28, 50]) {
    box(x - 1, 16, 13, wh - 16, ink); box(x, 17, 11, wh - 17, b); box(x + 8, 17, 3, wh - 17, l); box(x, 17, 2, wh - 17, d);
    box(x, 24, 11, 1, d); box(x, 33, 11, 1, d);
    box(x + 2, 18, 7, 5, '#fff1c4'); box(x + 5, 18, 1, 5, ink); // clock storey
    box(x + 5, 26, 1, 5, ink); box(x + 3, 26, 1, 5, ink); box(x + 7, 26, 1, 5, ink); box(x + 5, 36, 1, 6, ink);
    // the dome swells past the wall, then closes to a point
    for (const [y, w] of [[15, 9], [14, 11], [13, 13], [12, 13], [11, 13], [10, 13], [9, 11], [8, 9], [7, 7], [6, 3], [5, 3], [4, 1], [3, 1]]) { const x0 = x + 5 - (w >> 1); box(x0 - 1, y, w + 2, 1, ink); box(x0, y, w, 1, g); if (w > 3) { box(x0, y, 2, 1, G); box(x0 + w - 4, y, 2, 1, hi); } }
    at(x + 5, 2, '#ffd469'); at(x + 5, 1, '#ffd469');
  }
  // roofs of the old town, some windows still lit
  [[0, 13, 11], [12, 12, 8], [23, 9, 6], [38, 13, 7], [60, 11, 9], [69, 12, 7], [80, 10, 11]].forEach(([x, w, h], n) => { const k = n % 2 ? '#1a2356' : '#131b45', red = n % 2 ? '#8a3f3a' : '#73343a'; box(x, wh - h, w, h, k); for (let j = 0; j < 4; j++) box(x + j, wh - h - 1 - j, w - 2 * j, 1, red); for (let q = 0; q < 3; q++) if ((noise(n * 5 + q, q + 2) + (i >> 2)) % 3) box(x + 2 + q * 4, wh - h + 2 + q % 2 * 2, 2, 2, '#ffd469'); });
}
function scalable(i) {
  const c = new Px(SW, SH), done = i >= 17, wake = i >= 5 ? (i >= 6 ? 2 : 1) : 0;
  room(c, 44, 8, 168, '#333c74', '#2a3163', '#6b4a4f', '#1f2650');
  const wx = 53, wy = 13, ww = 86, wh = 51;
  ob(c, q => q.r(wx - 3, wy - 3, ww + 6, wh + 6, '#c98f5e').r(wx - 3, wy - 3, ww + 6, 1, '#e3b27f').r(wx - 6, wy + wh + 2, ww + 12, 3, '#e3b27f').r(wx - 6, wy + wh + 4, ww + 12, 1, '#a86f45'));
  munich(c, wx, wy, ww, wh, i);
  // the lamp's light falls on the desk
  for (let y = 60; y < 83; y++) { const w = (y - 60) * .7 + 5; for (let x = Math.round(192 - w * 1.2); x < Math.min(211, 193 + w); x++) if (y > 62 || x % 2) c.set(x, y, '#5a5486'); }
  desk(c, 97, 112, '#d79a62', '#94603d'); c.r(150, 83, 58, 1, '#f7cf93');
  ob(c, q => q.r(198, 80, 9, 3, C.T).line([[202, 79], [205, 68], [195, 57]], C.t, 2).r(186, 56, 12, 4, C.t).r(184, 59, 16, 3, C.t).r(184, 61, 16, 1, '#ffe9a8'));
  notebook(c, 105, 83, i < 2 ? 0 : 2 + Math.floor((i - 2) * .95), i % 2 === 0 && !done, 36, 22);
  phone(c, 161, 83, wake);
  chair(c, 73, C.t, C.T);
  if (i >= 3 && i < 18) pack(c, 52);
  if (i >= 1) parked(c);
  return c;
}
/* --- 6. Contact: the end of the trail --------------------------------------------------------------------------- */
function contact(i) {
  const c = new Px(SW, SH), up = i >= 3 ? 1 : 0;
  ob(c, q => { for (let x = 4; x < 122; x++) { const d = 8 + noise(x >> 1, 9) % 3 - (x < 9 || x > 116 ? 3 : 0); q.r(x, FY, 1, d + 3, '#8a5a35').r(x, FY, 1, d, '#6fb548').r(x, FY, 1, 2, '#a5db6c'); } });
  for (let k = 0; k < 9; k++) { const x = 8 + noise(k, 5) % 108; c.r(x, FY - 2, 1, 2, '#6fb548').set(x + 2, FY - 1, '#a5db6c'); } for (const [x, k] of [[48, C.y], [99, C.r], [111, '#ffffff']]) c.r(x, FY - 4, 1, 4, '#459646').r(x - 1, FY - 6, 3, 3, k).set(x, FY - 5, C.Y);
  if (up) pack(c, 22);
  // the mailbox: the flag goes up when he arrives
  ob(c, q => q.r(82, 72, 5, 32, '#8a5533').r(85, 72, 2, 32, '#b57e4a'));
  ob(c, q => q.r(69, 53, 32, 21, C.r).r(72, 50, 26, 4, C.r).r(98, 53, 3, 21, '#f07a63').r(69, 71, 32, 3, C.R)); ob(c, q => q.r(74, 57, 18, 11, C.c)); c.line([[74, 57], [82, 63], [83, 63], [91, 57]], '#c9b385', 1);
  ob(c, q => up ? q.r(100, 42, 2, 17, '#454d62').r(102, 42, 7, 6, C.y).r(102, 47, 7, 1, C.Y) : q.r(100, 57, 12, 2, '#454d62').r(106, 57, 6, 6, C.y));
  return c;
}

/* --- 7. Skills: a treasure chest in the last meadow --------------------------------------------------------- */
function chest(i) {
  const c = new Px(SW, SH);
  // trodden earth and grass under and around the chest, away from the trail
  for (let j = -4; j <= 6; j++) for (let k = -30; k <= 30; k++) {
    const e = (k * k) / 900 + (j * j) / 36; if (e > 1) continue;
    c.set(132 + k, 104 + j, e > .8 ? (j > 1 ? '#4a873c' : '#62a348') : j < -1 ? '#8a5a35' : j < 3 ? '#a06a3f' : '#7a4a2b');
  }
  for (const [x, y, k] of [[96, 102, C.y], [103, 106, C.c], [161, 100, C.r], [169, 104, '#ffffff'], [157, 108, C.y], [92, 106, C.r]]) {
    c.r(x, y, 1, 3, '#459646'); c.r(x - 1, y - 2, 3, 3, k).set(x, y - 1, k === C.y ? C.Y : k);
  }
  for (const [x, y] of [[87, 103], [101, 109], [166, 108], [174, 102], [90, 108], [172, 109], [156, 110]]) { c.r(x, y, 1, 3, '#4a873c'); c.set(x + 2, y + 1, '#7fbc55'); c.set(x + 1, y, '#62a348'); }
  const state = i <= 3 ? 0 : i === 4 ? 1 : 2;
  ob(c, q => {
    /* the lid */
    if (state === 2) {
      const shape = y => y < 60 ? [124, 16] : y < 62 ? [120, 24] : y < 64 ? [116, 32] : [112, 40];
      for (let y = 58; y < 86; y++) {
        const [x0, w] = shape(y), x1 = x0 + w - 1;
        for (let x = x0; x <= x1; x++) {
          const edge = x < x0 + 2 || x > x1 - 2;
          let k = edge ? '#5a3522' : '#6b4530';
          if (y <= 59 || (y < 64 && (x === (x0 + x1) >> 1 || x === ((x0 + x1) >> 1) + 1))) k = '#b57e4a';
          else if (y < 64 && !edge) k = '#94603d';
          if (y >= 66 && y < 84 && !edge && x % 6 === 0) k = '#5a3522';
          q.set(x, y, k);
        }
        if (y >= 64) {
          const t = Math.min(1, (y - 64) / 6), lx = Math.round(124 + (118 - 124) * t), rx = Math.round(140 + (142 - 140) * t);
          for (let k = 0; k < 4; k++) {
            if (q.get(lx + k, y)) q.set(lx + k, y, k === 0 ? '#aeb8d0' : k === 3 ? '#454d62' : '#5f6880');
            if (q.get(rx + k, y)) q.set(rx + k, y, k === 0 ? '#aeb8d0' : k === 3 ? '#454d62' : '#5f6880');
          }
        }
      }
      for (const [x, y] of [[116, 66], [146, 66], [116, 79], [146, 79]]) q.r(x, y, 2, 2, C.y);
    } else {
      const dy = state === 1 ? 5 : 0;
      if (dy) {
        q.r(111, 86 - dy, 42, dy, '#2a1710');
        for (let x = 114; x < 150; x++) if ((x * 5 + i) % 7 < 2) q.set(x, 84, C.c);
        for (let x = 124; x < 140; x += 2) q.set(x, 83, x % 4 ? C.y : C.Y);
      }
      const rows = [[68, 124, 16], [70, 120, 24], [72, 116, 32], [74, 108, 48]];
      rows.forEach(([y0, x, w], n) => {
        const y1 = n + 1 < rows.length ? rows[n + 1][0] : 86;
        for (let y = y0; y < y1; y++) for (let k = 0; k < w; k++) {
          const edge = k < 2 || k >= w - 2;
          q.set(x + k, y - dy, y === y0 ? (n === 0 ? '#e3b27f' : '#c18752') : edge ? '#7a4a2b' : '#94603d');
        }
      });
      for (let y = 70 - dy; y < 86 - dy; y++) {
        const yy = y + dy, t = Math.max(0, Math.min(1, (yy - 68) / 6)), lx = Math.round(123 + (114 - 123) * t), rx = Math.round(140 + (146 - 140) * t);
        for (let k = 0; k < 4; k++) { if (q.get(lx + k, y)) q.set(lx + k, y, k === 0 ? '#aeb8d0' : '#5f6880'); if (q.get(rx + k, y)) q.set(rx + k, y, k === 0 ? '#aeb8d0' : '#5f6880'); }
      }
      q.r(108, 84 - dy, 48, 2, '#5a3522').r(108, 84 - dy, 48, 1, '#8a5533');
      for (const x of [110, 121, 128, 135, 142, 153]) q.r(x, 84 - dy, 1, 2, C.y);
    }
    /* treasure showing above the rim */
    if (state === 2) {
      [[79, 126, 137], [80, 122, 141], [81, 119, 144], [82, 116, 147], [83, 114, 149], [84, 112, 151], [85, 112, 151]].forEach(([y, x0, x1]) => {
        for (let x = x0; x <= x1; x++) { const n = (x * 7 + y * 13 + ((x * y) % 5)) % 9; q.set(x, y, n === 0 ? C.c : n < 4 ? C.y : n < 7 ? '#f5b83d' : C.Y); }
      });
      q.r(123, 83, 2, 2, C.t).r(139, 82, 2, 2, C.r).r(131, 81, 1, 1, C.c).r(146, 84, 1, 1, C.c);
    }
    /* the body in front */
    q.r(110, 86, 44, 18, '#94603d').r(110, 86, 44, 2, '#b57e4a').r(110, 97, 44, 7, '#7a4a2b').r(110, 102, 44, 2, '#5a3522');
    for (const x of [123, 131, 139]) q.r(x, 88, 1, 9, '#7a4a2b');
    for (const x of [114, 146]) { q.r(x, 86, 4, 18, '#5f6880').r(x, 86, 1, 18, '#aeb8d0').r(x + 3, 86, 1, 18, '#454d62').r(x + 1, 88, 1, 1, '#d9e2f0').r(x + 1, 101, 1, 1, '#d9e2f0'); }
    q.r(108, 86, 48, 2, '#5a3522').r(108, 86, 48, 1, '#b57e4a');
    q.r(128, 91, 8, 8, C.y).r(128, 98, 8, 1, C.Y).r(135, 91, 1, 8, C.Y).r(128, 91, 8, 1, C.c).r(131, 94, 2, 3, '#1c2142').r(132, 96, 1, 2, '#1c2142').r(131, 91, 1, 3, C.y);
  });
  /* light and sparks rise from the open chest */
  if (state === 2) {
    for (const [x, y, k] of [[104, 82, '#ffe58a'], [103, 86, C.y], [157, 82, '#ffe58a'], [158, 86, C.y], [108, 76, C.y], [154, 76, C.y]]) c.set(x, y, k);
    for (let k = 0; k < 8; k++) {
      const ph = (i * 1.9 + k * 4.3) % 17, x = 112 + ((k * 37 + i * 5) % 39), y = 78 - Math.floor(ph * 1.9) - (k % 3) * 3;
      if (y < 42 || y > 80) continue;
      const bright = k % 3 === 0 ? C.c : k % 3 === 1 ? C.y : '#ffe58a';
      c.set(x, y, bright);
      if ((i + k) % 2) { c.set(x - 1, y, C.Y); c.set(x + 1, y, C.Y); c.set(x, y - 1, bright); c.set(x, y + 1, C.Y); }
      else c.set(x + 1, y - 1, '#fff4dc');
    }
  }
  return c;
}

export const SETS = {
  brazil: { n: 12, night: true, draw: brazil, still: 7, wall: WALL_BR, play: [[0, 0, 'walk'], [2, 56, 'sit-down'], [2.5, 58, 'type'], [8, 58, 'sit-down'], [8.6, 56, 'walkL'], [10, 22, 'crouch'], [10.6, 22, 'packL'], [12, 0, 'packL0']] },
  crossing: { n: 10, draw: crossing, still: 4, play: [[0, 0, 'pack'], [7, 96, 'hop'], [8, 118, 'plane0'], [9, 118, 'plane1']] },
  lake: { n: 20, draw: lake, still: 11, play: [[0, 48, 'fly0', -40], [1, 48, 'jump', -40], [1.7, 55, 'jump', -50], [2.4, 62, 'fall', -52], [3.4, 67, 'fall', -42], [4.4, 70, 'fall', -18], [5, 72, 'under', 8], [5.4, 72, 'under'], [9.6, 62, 'under'], [10, 62, 'swim'], [13.6, 44, 'haulL'], [14.6, 30, 'wetL'], [19, 0, 'slide0'], [20, 0, 'slide0']] },
  // ride: the frames between which the page holds; says: when each line is said; late: when the board for C1 comes up.
  german: { n: 72, draw: german, still: 52, ride: [4, 67], says: [[9, 15.5], [16, 24], [25, 34], [35, 44], [45, 58]], late: 60,
    play: [[0, 0, 'slide0'], [.8, 0, 'haul'], [1.4, 0, 'wet'], [2, 2, 'dons'], [6, 2, 'hpack'], [9.4, 64, 'hdown'], [10, 66, 'hsit'], [35, 66, 'hsweat'], [45, 66, 'hsit'], [54, 66, 'hdown'], [54.8, 64, 'hpackL'], [60, 2, 'dons'], [63, 2, 'packL'], [66.5, 0, 'glide0'], [72, 0, 'glide0']] },
  tsystems: { n: 14, night: true, draw: tsystems, still: 6, logo: { x: 164, y: 56 }, wall: WALL, play: [[0, 0, 'glide0'], [.5, 0, 'rise'], [.9, 2, 'pack'], [2.8, 56, 'sit-down'], [3.2, 58, 'type'], [9, 58, 'sit-down'], [9.4, 56, 'packL'], [12, 12, 'crouch'], [12.6, 6, 'ride0L'], [14, 0, 'ride0L']] },
  home: { n: 14, night: true, before: HOME_IN, draw: home, still: 5, play: [[0, 0, 'ride0L'], [1, 0, 'pack'], [4, 56, 'sit-down'], [4.5, 58, 'type'], [7, 58, 'sit-down'], [7.6, 56, 'haltn'], [8, 56, 'packL'], [12, 4, 'halt'], [13, 0, 'bike0'], [14, 0, 'bike0']] },
  scalable: { n: MU, draw: scalable, still: 13, logo: { x: 164, y: 57, at: 6 }, wall: WALL, play: [[0, 0, 'bike0'], [.4, 0, 'pack'], [3, 56, 'sit-down'], [3.4, 58, 'type'], [11.9, 58, 'stype'], [15.4, 58, 'senior-down'], [15.8, 56, 'senior-haltn'], [16.2, 56, 'spackL'], [20, 0, 'spackL0']] },
  chest: { n: 20, draw: chest, still: 14, play: [[0, 0, 'spack'], [3.6, 64, 'scrouch'], [11, 64, 'shalt'], [14.6, 64, 'spackL'], [20, 0, 'spackL0']] },
  contact: { n: 8, draw: contact, still: 6, play: [[0, 0, 'spack'], [3, 18, 'swave'], [8, 18, 'swave']] },
};
