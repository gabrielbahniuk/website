// The seven sets the traveller steps into. Each is a list of full frames on the character's own pixel grid:
// the trail crosses at x = TX, the floor is at y = FY. `play` is the traveller's part, in the same frame numbers:
// [frame, dx from the trail, pose or 'walk' / 'pack' cycle]. Light comes from the top right, as on the character.
import { Px } from './pixels.mjs';
import { plane, bike, prop, INK as O, PAL as C } from './avatar.mjs';
export const SW = 216, SH = 124, TX = 30, FY = 104;
/** An outlined object on its own layer, so overlapping things keep their contours. */
const ob = (c, f, dx = 0, dy = 0) => { const q = new Px(SW, SH); f(q); q.outline(O); return c.put(q, dx, dy); };
const noise = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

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
function coins(c, x, floor, n) { if (n > 0) ob(c, q => { for (let i = 0; i < n; i++) { const o = (i * 7) % 3 - 1, y = floor - 3 - i * 3; q.r(x + o, y, 11, 3, C.y).r(x + o, y + 2, 11, 1, C.Y).r(x + o + 7, y, 2, 1, '#fff4dc'); } }); }
function books(c, x, floor, list) { ob(c, q => { let i = x; for (const [w, h, a, b] of list) { q.r(i, floor - h, w, h, a).r(i, floor - h + 2, w, 1, b).r(i, floor - 3, w, 1, b); i += w; } }); }
function plant(c, x, floor, k = 1) { ob(c, q => q.line([[x + 5, floor - 8], [x + 1, floor - 15 * k]], '#4d9a4a', 2).line([[x + 5, floor - 8], [x + 9, floor - 17 * k]], '#6fb548', 2).line([[x + 5, floor - 8], [x + 5, floor - 20 * k]], '#6fb548', 2).r(x - 1, floor - 14 * k, 3, 3, '#4d9a4a').r(x + 9, floor - 18 * k, 4, 3, '#8fce5c').r(x + 4, floor - 21 * k, 4, 3, '#8fce5c').r(x + 1, floor - 8, 9, 8, C.r).r(x + 8, floor - 8, 2, 8, '#f07a63').r(x, floor - 9, 11, 2, C.R)); }

/* --- 4. Overnight ------------------------------------------------------------------------------------------- */
const OV = 20;
function overnight(i) {
  const c = new Px(SW, SH), done = i >= 14, wake = i >= 9 ? (i >= 10 ? 2 : 1) : 0;
  room(c, 44, 8, 168, '#333c74', '#2a3163', '#6b4a4f', '#1f2650');
  for (let y = 12; y < 86; y += 8) for (let x = 50 + (y % 16 ? 6 : 0); x < 208; x += 12) c.set(x, y, '#3c4683');
  // the window: the night passes while he works, and the last frames bring the first light
  const wx = 53, wy = 14, ww = 84, wh = 48, dawn = Math.max(0, i - 13) / 6, sky = [['#0f1740', '#17205a', '#243076'], ['#1a2258', '#38397c', '#6a4f8c'], ['#2b3a7c', '#7a5c9a', '#e08c7c']][dawn > .6 ? 2 : dawn > 0 ? 1 : 0];
  ob(c, q => q.r(wx - 3, wy - 3, ww + 6, wh + 6, '#c98f5e').r(wx - 3, wy - 3, ww + 6, 1, '#e3b27f').r(wx - 6, wy + wh + 2, ww + 12, 3, '#e3b27f').r(wx - 6, wy + wh + 4, ww + 12, 1, '#a86f45'));
  c.r(wx, wy, ww, 18, sky[0]).r(wx, wy + 18, ww, 14, sky[1]).r(wx, wy + 32, ww, 16, sky[2]);
  for (let x = wx; x < wx + ww; x++) { if (x % 2) c.set(x, wy + 17, sky[1]).set(x, wy + 31, sky[2]); }
  const inW = (x, y, k) => x >= wx && x < wx + ww && y >= wy && y < wy + wh && c.set(x, y, k);
  if (dawn < .7) for (let s = 0; s < 22; s++) { const n = noise(s + 3, s * 7 + 1); const x = wx + n % ww, y = wy + (n >> 8) % 30; if ((s + i) % 5) inW(x, y, s % 3 ? '#c9d4ff' : '#ffffff'); }
  { const a = i / (OV - 1), mx = wx + 12 + a * 60, my = wy + 20 - Math.sin(Math.PI * (.12 + a * .8)) * 12; const m = new Px(SW, SH); m.disc(mx, my, 8, '#fff1c4').disc(mx + 4, my - 2, 6.4, null); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) if (m.get(x, y)) inW(x, y, m.get(x, y)); }
  const roofs = [[0, 9, 13], [10, 12, 17], [23, 10, 11], [34, 14, 15], [49, 9, 20], [59, 12, 12], [72, 12, 16]];
  roofs.forEach(([x, w, h], n) => { c.r(wx + x, wy + wh - h, w, h, n % 2 ? '#121a45' : '#0d1436'); for (let k = 0; k < w / 2 - 1; k++) c.r(wx + x + k, wy + wh - h - 1 - k, w - 2 * k, 1, n % 2 ? '#121a45' : '#0d1436'); for (let k = 0; k < 4; k++) { const n2 = noise(n * 5 + k, k + 2); if ((n2 + (i >> 2)) % 3) c.r(wx + x + 2 + (k % 2) * 4, wy + wh - h + 3 + (k >> 1) * 5, 2, 2, dawn > .6 ? '#ffb38a' : '#ffc92e'); } });
  c.r(wx + 41, wy, 2, wh, '#c98f5e').r(wx + 43, wy, 1, wh, '#8f5c3a').r(wx, wy + 23, ww, 2, '#c98f5e').r(wx, wy + 25, ww, 1, '#8f5c3a');
  // wall: a shelf, and a clock that runs through the night
  ob(c, q => q.r(150, 38, 54, 3, '#c98f5e').r(150, 40, 54, 1, '#8f5c3a').r(155, 41, 2, 4, '#8f5c3a').r(196, 41, 2, 4, '#8f5c3a'));
  books(c, 153, 38, [[5, 15, C.t, C.c], [4, 18, C.r, C.y], [6, 13, C.y, C.r], [4, 16, '#74a5d4', C.c]]); plant(c, 189, 38, .9);
  ob(c, q => q.disc(181, 24, 7, '#fff4dc')); { const h = (i / OV) * Math.PI * 2 * .75 + Math.PI * 1.5, m = i * Math.PI / 3; c.line([[180.5, 23.5], [180.5 + Math.sin(h) * 3, 23.5 - Math.cos(h) * 3]], C.r, 1).line([[180.5, 23.5], [180.5 + Math.sin(m) * 5, 23.5 - Math.cos(m) * 5]], O, 1); }
  // the lamp's light falls on the desk first, then on everything that stands on it
  const lit = '#5a5486'; for (let y = 58; y < 83; y++) { const w = (y - 58) * .8 + 6; for (let x = Math.round(193 - w * 1.2); x < Math.min(211, 193 + w); x++) if (y > 60 || x % 2) c.set(x, y, (x - 193 + w * 1.2 < 2 || y < 61) && (x + y) % 2 ? '#333c74' : lit); }
  desk(c, 97, 112, '#d79a62', '#94603d');
  c.r(150, 83, 58, 1, '#f7cf93');
  ob(c, q => q.r(198, 80, 9, 3, C.T).line([[202, 79], [205, 66], [195, 54]], C.t, 2).r(186, 53, 12, 4, C.t).r(184, 56, 16, 3, C.t).r(184, 58, 16, 1, '#ffe9a8'));
  notebook(c, 105, 83, i < 4 ? 0 : Math.min(16, 2 + (i - 4) * 1.4 | 0), i % 2 === 0 && !done, 36, 26);
  phone(c, 161, 83, wake); coins(c, 184, 83, i < 6 ? 0 : Math.min(4, 1 + ((i - 6) >> 1)));
  chair(c, 73, C.t, C.T);
  if (i >= 1) snowboard(c, 50); if (i >= 4 && i < 16) pack(c, 54);
  return c;
}

/* --- 1. Brazil ---------------------------------------------------------------------------------------------- */
function palm(c, x, y, sway = 0) {
  ob(c, q => { for (let j = 0; j < FY - y; j++) { const w = Math.round(((FY - y - j) / (FY - y)) ** 2 * 7); q.r(x + 6 - w, y + j, 5, 1, j % 6 < 2 ? '#8a5a35' : '#b57e4a').r(x + 9 - w, y + j, 2, 1, j % 6 < 2 ? '#a56f43' : '#d29c62'); } });
  ob(c, q => { for (const [dx, dy, k, d] of [[-19, 6, '#2f7d4a', 1], [18, 7, '#2f7d4a', 1], [-21, -5, '#459646', 0], [20, -4, '#6fb548', 0], [-11, -14, '#459646', 0], [11, -14, '#8fce5c', 0]]) { const n = 16; for (let i = 0; i <= n; i++) { const t = i / n, X = x + 7 + (dx + sway) * t, Y = y + dy * t - Math.sin(Math.PI * t) * 7 + t * t * 7; q.r(X, Y, 3, 3, k); if (i % 3 === 1 && t > .2) q.r(X, Y + 3, 1, 3, k); } } q.r(x + 4, y + 1, 4, 4, '#8a5533').r(x + 9, y + 2, 4, 4, '#6b4530'); });
}
function brazil(i) {
  const c = new Px(SW, SH);
  palm(c, 181, 34, i % 4 < 2 ? 0 : 1);
  room(c, 44, 14, 132, '#f3cf92', '#e0a868', '#b9643f', '#a8683c');
  ob(c, q => { for (let x = 38; x < 182; x += 8) q.r(x, 9, 7, 7, '#d0603c').r(x + 5, 9, 2, 7, '#ea8a5e').r(x + 1, 16, 5, 2, '#a5432a'); q.r(36, 7, 148, 3, '#a5432a'); });
  // window: sun over green hills
  ob(c, q => q.r(54, 26, 40, 34, '#2f9c8f')); c.r(57, 29, 34, 28, '#8fd8ea').disc(80, 38, 5, '#ffc92e');
  for (let x = 57; x < 91; x++) { const h = 10 + Math.round(Math.sin(x / 5) * 4); c.r(x, 57 - h, 1, h, '#459646'); const g = 5 + Math.round(Math.sin(x / 7 + 2) * 2); c.r(x, 57 - g, 1, g, '#6fb548'); }
  c.r(73, 29, 2, 28, '#2f9c8f').r(57, 43, 34, 1, '#2f9c8f'); ob(c, q => q.r(51, 60, 46, 3, '#1f6f6b'));
  // a picture of a wave, and a shelf of disks
  ob(c, q => q.r(106, 26, 20, 16, '#fff4dc')); c.r(108, 28, 16, 12, '#74a5d4').line([[108, 37], [113, 32], [117, 31], [119, 34], [116, 35]], '#ffffff', 1).r(108, 38, 16, 2, '#34618f');
  ob(c, q => q.r(136, 40, 34, 3, '#b9743f')); books(c, 139, 40, [[4, 12, C.r, C.c], [4, 14, C.t, C.y], [5, 10, C.y, C.r], [4, 13, C.S, C.c], [4, 9, C.c, C.r]]);
  desk(c, 97, 76, '#b9743f', '#7c4526', false);
  // the CRT: deep case, bulging glass
  ob(c, q => q.r(150, 57, 14, 26, '#d9cfb4').r(161, 57, 3, 26, '#f1e8cf').r(152, 60, 9, 2, '#8d8468').r(152, 64, 9, 2, '#8d8468').r(153, 77, 3, 2, i > 1 ? '#8fce5c' : '#5f5a45'));
  ob(c, q => { q.r(110, 47, 36, 30, '#e8dfc6').r(143, 47, 3, 30, '#fff8e4').r(110, 74, 36, 3, '#b9ae8e').r(120, 77, 16, 3, '#b9ae8e').r(116, 80, 24, 3, '#d9cfb4'); });
  c.r(114, 51, 27, 20, '#8d8468').r(115, 51, 25, 20, '#12331f').r(114, 52, 27, 18, '#12331f');
  if (i >= 2) { [[0, 8], [3, 12], [3, 7], [6, 11], [3, 9], [0, 4]].slice(0, Math.max(0, Math.floor((i - 2) * 1.2))).forEach(([a, l], k) => c.r(117 + a, 54 + k * 3, l, 1, '#8ff0a0')); if (i % 2) c.r(117, 54 + Math.min(5, Math.floor((i - 2) * 1.2)) * 3, 2, 2, '#d8ffd8'); }
  ob(c, q => q.r(99, 80, 14, 3, '#e8dfc6')); for (let k = 0; k < 6; k++) c.set(100 + k * 2, 81, '#8d8468');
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
/* --- 3. Pocket Guide: an oversized guidebook on the summit --------------------------------------------------- */
function guide(i) {
  const c = new Px(SW, SH);
  ob(c, q => { for (let x = 6; x < 212; x++) { const d = 7 + noise(x >> 2, 3) % 3 - (x < 12 || x > 206 ? 3 : 0); q.r(x, FY, 1, d + 4, '#8f9fc0').r(x, FY, 1, d, '#f6fbff').r(x, FY + d - 2, 1, 2, '#c9dcf0'); } });
  // signpost: three plain arrows, each its own way
  ob(c, q => q.r(62, 40, 4, 64, '#8a5533').r(65, 40, 1, 64, '#b57e4a').r(60, 38, 8, 3, '#f6fbff')); for (const [x, y, w, k, d, left] of [[56, 45, 26, C.y, C.Y, 0], [46, 57, 26, C.r, C.R, 1], [57, 69, 22, C.t, C.T, 0]]) ob(c, q => { q.r(x, y, w, 8, k).r(x, y + 6, w, 2, d); for (let n = 0; n < 4; n++) q.r(left ? x - n - 1 : x + w + n, y + n, 1, 8 - 2 * n, k); });
  // the book stands open: cover, page block, two pages of map, and a page in the air while he turns it
  const bx = 112, by = 34, pw = 45, ph = 62;
  ob(c, q => q.line([[bx + 12, FY - 2], [bx + 20, by + 50]], '#8a5533', 3).line([[bx + 80, FY - 2], [bx + 72, by + 50]], '#8a5533', 3));
  ob(c, q => q.r(bx - 3, by - 2, pw * 2 + 8, ph + 5, C.t).r(bx - 3, by + ph + 1, pw * 2 + 8, 2, C.T).r(bx + pw - 2, by - 2, 6, ph + 5, C.T));
  const page = (x, w, k, side) => { c.r(x, by, w, ph, '#fff4dc').r(x, by + ph - 2, w, 2, '#e2cf9f').r(side ? x + w - 2 : x, by, 2, ph, side ? '#fffdf4' : '#e2cf9f'); map(x + 3, by + 4, w - 6, ph - 10, k); };
  const map = (x, y, w, h, k) => { if (k === 'text') { c.r(x, y, w - 12, 4, C.r); for (let n = 0; n < 8; n++) c.r(x, y + 9 + n * 5, w - (n % 3) * 6, 2, '#c9b385'); return; } const [land, land2] = k === 'a' ? ['#a9d58a', '#8fc06e'] : ['#ffd98a', '#f0bd5c']; c.r(x, y, w, h, '#a8def0'); for (let j = 0; j < h; j++) { const a = Math.round(3 + Math.sin(j / 5) * 2 + (j < 8 ? 6 - j * .7 : 0)), b = Math.round(w - 4 - Math.sin(j / 7 + 1) * 3); if (b > a) c.r(x + a, y + j, b - a, 1, (j >> 3) % 2 ? land : land2); } c.line([[x + w * .3, y], [x + w * .45, y + h * .4], [x + w * .35, y + h * .7], [x + w * .6, y + h - 1]], '#5fb4d8', 2); };
  page(bx, pw, i < 4 ? 'text' : 'a', false); page(bx + pw + 1, pw, i < 5 ? 'b' : 'a', true);
  if (i === 3) ob(c, q => { for (let k = 0; k < 26; k++) q.r(bx + pw + 1 + k, by - Math.round(k * .5), 1, ph, k > 23 ? '#e2cf9f' : '#fff4dc'); });
  if (i === 4) ob(c, q => { for (let k = 0; k < 22; k++) q.r(bx + pw - k, by - Math.round(k * .5), 1, ph, k > 19 ? '#c9b385' : '#f3e4bd'); });
  const pin = (x, y, k, d, up) => ob(c, q => q.r(x - 4, y - 14 - up, 9, 7, k).r(x - 3, y - 16 - up, 7, 11, k).r(x - 1, y - 5 - up, 3, 3, k).r(x, y - 2 - up, 1, 2, k).r(x - 3, y - 9 - up, 7, 1, d).r(x - 1, y - 13 - up, 3, 3, '#ffffff'));
  if (i >= 5) pin(133, 58, C.r, C.R, i === 5 ? 4 : 0); if (i >= 6) pin(178, 72, C.y, C.Y, i === 6 ? 4 : 0); if (i >= 7) pin(191, 60, '#4d7fb5', '#34618f', i === 7 ? 4 : 0);
  ob(c, q => q.r(bx + 2, by - 5, 24, 1, '#f6fbff').r(bx, by - 4, 29, 3, '#f6fbff').r(bx + 8, by - 1, 9, 1, '#c9dcf0').r(bx + 66, by - 4, 22, 3, '#f6fbff').r(bx + 72, by - 1, 8, 1, '#c9dcf0'));
  if (i >= 1 && i < 4) { const p = prop(q => plane(q, { pilot: false, prop: i % 2, up: i > 1, tilt: i > 1 ? -.2 : 0 }), 80, 72); c.put(p, TX + [0, 40, 84, 144][i] - 40, FY - 66 - [0, 0, 26, 52][i]); }
  if (i < 11) snowboard(c, 50);
  return c;
}
/* --- 5. Kids' accounts: things that grow --------------------------------------------------------------------- */
function kids(i) {
  const c = new Px(SW, SH), g = Math.min(5, Math.max(0, i - 2));
  // the swing: its seat holds the phone
  ob(c, q => { q.line([[142, 100], [150, 34]], C.r, 3).line([[160, 100], [152, 34]], C.r, 3).line([[204, 100], [204, 34]], C.r, 3).line([[212, 100], [205, 34]], C.r, 3).r(148, 32, 60, 4, C.r).r(148, 32, 60, 1, '#f07a63'); });
  c.line([[176, 36], [176, 90]], O, 1).line([[199, 36], [199, 90]], O, 1); ob(c, q => q.r(173, 90, 30, 4, C.y).r(173, 93, 30, 1, C.Y));
  ob(c, q => { for (let x = 4; x < 214; x++) { const d = 8 + noise(x >> 1, 9) % 3; q.r(x, FY, 1, d + 3, '#8a5a35').r(x, FY, 1, d, '#6fb548').r(x, FY, 1, 2, '#a5db6c'); } }); for (let k = 0; k < 16; k++) { const x = 8 + noise(k, 5) % 200; c.r(x, FY - 2, 1, 2, '#6fb548').set(x + 2, FY - 1, '#a5db6c'); }
  // the growth chart is a giraffe
  ob(c, q => { q.r(112, 24, 11, 80, '#ffd469').r(121, 24, 2, 80, '#ffe9a8').r(110, 15, 18, 11, '#ffd469').r(122, 19, 9, 7, '#f0bd5c').r(112, 9, 2, 6, C.b).r(118, 9, 2, 6, C.b).r(107, 16, 4, 3, '#f0bd5c'); }); c.r(119, 18, 2, 3, O).r(128, 21, 1, 1, O); for (const [x, y] of [[113, 30], [118, 36], [113, 44], [118, 52], [113, 60], [118, 68], [113, 76], [118, 84], [113, 92]]) c.r(x, y, 4, 4, '#c9803a'); for (let y = 30; y < 100; y += 6) c.r(112, y, y % 12 === 6 ? 5 : 3, 1, O);
  // the sapling
  ob(c, q => { const h = 8 + g * 9, x = 97; q.r(x, FY - h, 3, h, '#8a5533'); const leaf = (dx, dy, w, k) => q.r(x + dx, FY - dy, w, 4, k).r(x + dx + 1, FY - dy - 1, w - 2, 6, k); leaf(-6, 9, 7, '#459646'); leaf(3, 11, 7, '#8fce5c'); if (g > 0) { leaf(-8, 18, 9, '#459646'); leaf(3, 21, 8, '#6fb548'); } if (g > 2) { q.disc(x + 1, FY - h - 1, 11, '#459646').disc(x + 4, FY - h - 4, 7.5, '#6fb548').disc(x + 6, FY - h - 6, 3.5, '#a5db6c'); } if (g > 4) q.r(x - 6, FY - h, 3, 3, C.r).r(x + 4, FY - h + 4, 3, 3, C.r).r(x + 1, FY - h - 8, 3, 3, C.r); });
  // piggy bank on a crate, with a coin on its way in
  ob(c, q => q.r(130, 90, 32, 14, '#d79a62').r(130, 90, 32, 1, '#f2bf88').r(130, 96, 32, 1, '#94603d').r(134, 90, 2, 14, '#b57e4a').r(156, 90, 2, 14, '#b57e4a'));
  if (i >= 4 && i < 9) ob(c, q => { const y = [52, 58, 64, 52, 60][i - 4]; q.disc(147, y, 4, C.y).r(147, y - 2, 1, 4, C.Y); });
  ob(c, q => q.r(136, 72, 20, 14, '#f29bb0').r(134, 74, 24, 10, '#f29bb0').r(150, 72, 6, 5, '#ffc3d0').r(134, 81, 22, 3, '#d9738c').r(137, 85, 4, 5, '#d9738c').r(151, 85, 4, 5, '#d9738c').r(156, 76, 5, 6, '#ffc3d0').r(150, 69, 4, 4, '#d9738c').r(132, 76, 2, 2, '#d9738c')); c.r(152, 76, 2, 2, O).r(158, 78, 1, 2, '#a5435c').r(143, 72, 6, 1, O);
  // the phone takes a turn on the swing
  phone(c, 178, 90, i >= 6 ? 2 : i === 5 ? 1 : 0);
  return c;
}
/* --- 6. ISTA EcoTrend Reporter: heat in, bars out ------------------------------------------------------------- */
function ista(i) {
  const c = new Px(SW, SH);
  room(c, 44, 12, 166, '#a9d3c4', '#7fb5a6', '#b9744a', '#5d9386');
  for (let x = 52; x < 208; x += 14) for (let y = 18; y < 84; y += 12) x < 201 && c.set(x + (y % 24 ? 7 : 0), y, '#c4e5d9');
  ob(c, q => q.r(84, 20, 48, 34, '#fff4dc').r(80, 54, 56, 3, '#e2cf9f')); c.r(87, 23, 42, 28, '#b9d6ea'); for (let k = 0; k < 14; k++) c.set(87 + noise(k, 1) % 42, 23 + (noise(k, 4) + i * 3) % 28, '#ffffff'); c.r(87, 47, 42, 4, '#ffffff').r(107, 23, 2, 28, '#fff4dc');
  // heat rises, two steps at a time
  if (i > 1) for (let k = 0; k < 4; k++) for (let j = 0; j < 7; j++) c.r(94 + k * 10 + [0, 1, 1, 0, -1, -1, 0][(j + i * 2) % 7], 58 + j, 2, 1, i > 3 ? '#ef8a5e' : '#f2c08a');
  // radiator with its meter
  ob(c, q => { q.r(88, 68, 46, 30, '#fff8ea'); for (let x = 88; x < 134; x += 8) q.r(x + 5, 68, 1, 30, '#cdbf9e').r(x + 6, 68, 2, 30, '#e8dcc0'); q.r(88, 68, 46, 2, '#ffffff').r(90, 98, 4, 6, '#aeb8d0').r(128, 98, 4, 6, '#aeb8d0').r(134, 92, 6, 3, '#aeb8d0'); });
  ob(c, q => q.r(97, 74, 16, 21, '#f1f4f8').r(111, 74, 2, 21, '#ffffff')); c.r(99, 76, 11, 7, '#24304f'); const lit = i >= 3; for (let k = 0; k < 3; k++) c.r(100 + k * 3, 81 - (lit ? [2, 4, 3][(k + i) % 3] : 1), 2, lit ? [2, 4, 3][(k + i) % 3] : 1, lit ? '#ffc92e' : '#5f6880'); c.r(101, 87, 7, 1, '#aeb8d0').r(101, 90, 5, 1, '#aeb8d0');
  // terminal on a sideboard: one bar per frame
  ob(c, q => q.r(146, 80, 60, 20, '#d79a62').r(146, 80, 60, 2, '#f2bf88').r(150, 85, 24, 12, '#c98f5e').r(178, 85, 24, 12, '#c98f5e').r(161, 90, 3, 2, '#6b4530').r(189, 90, 3, 2, '#6b4530').r(148, 100, 4, 4, '#94603d').r(200, 100, 4, 4, '#94603d'));
  ob(c, q => q.r(150, 40, 50, 34, '#3a4468').r(198, 40, 2, 34, '#8f98ad').r(169, 74, 12, 3, '#5f6880').r(162, 77, 26, 3, '#8f98ad')); c.r(153, 43, 44, 28, '#101830').r(156, 46, 3, 1, '#8ff0a0').r(160, 46, 12, 1, '#fff4dc');
  const hs = [6, 10, 15, 12, 8, 5]; for (let k = 0; k < Math.min(6, i - 4); k++) { const h = k === i - 5 ? hs[k] >> 1 : hs[k]; c.r(157 + k * 6, 69 - h, 4, h, k === 2 ? C.r : k % 2 ? C.y : '#5cc3b4').r(160 + k * 6, 69 - h, 1, h, '#fff4dc'); } c.r(156, 69, 38, 1, '#5f6880');
  // a small snake, for Python, watches from the top of the screen
  ob(c, q => { const u = i % 4 < 2 ? 0 : 1; q.line([[153, 37], [160, 35], [167, 37], [175, 35], [182, 37]], '#4d7fb5', 3).line([[182, 37], [186, 33], [184, 28 - u]], '#ffc92e', 3).r(182, 24 - u, 9, 6, '#ffc92e').r(150, 38, 4, 2, '#4d7fb5'); }); { const u = i % 4 < 2 ? 0 : 1; c.r(187, 26 - u, 1, 2, O); if (i % 3 === 0) c.r(191, 28 - u, 3, 1, C.r); }
  if (i < 11) { const q = prop(q => bike(q, 0), 80, 72); c.put(q, TX - 40, FY - 66); }
  return c;
}
/* --- 7. Now: the room where the hobbies live ------------------------------------------------------------------ */
function now(i) {
  const c = new Px(SW, SH);
  room(c, 44, 8, 168, '#f6dfb4', '#e6c48c', '#c17a4a', '#b98a50');
  // window on the vineyards, late sun
  ob(c, q => q.r(74, 15, 72, 46, '#ffffff').r(70, 60, 80, 3, '#d9e2ec')); c.r(77, 18, 66, 40, '#ffd9a0').r(77, 18, 66, 14, '#a9d8ea').r(77, 32, 66, 6, '#ffe9c0').disc(126, 36, 6, '#fff8dc');
  for (let x = 77; x < 143; x++) { const h = 15 + Math.round(Math.sin(x / 11) * 5), g = 7 + Math.round(Math.sin(x / 9 + 2) * 3); c.r(x, 58 - h, 1, h, (x + (h >> 1)) % 5 < 2 ? '#5aa04a' : '#7cbb58').r(x, 58 - g, 1, g, '#4d8f46'); } c.r(109, 18, 2, 40, '#ffffff');
  // snowboard on the wall, headphones on a hook, shelf of books
  ob(c, q => { for (let j = 0; j < 40; j++) q.r(56 + (j < 2 || j > 37 ? 1 : 0), 16 + j, j < 2 || j > 37 ? 5 : 7, 1, j % 14 < 4 ? C.r : C.y); }); c.r(58, 25, 3, 2, O).r(58, 45, 3, 2, O);
  ob(c, q => q.r(156, 34, 50, 3, '#94603d').r(160, 37, 2, 4, '#6b4530').r(200, 37, 2, 4, '#6b4530')); books(c, 159, 34, [[5, 16, C.r, C.y], [4, 13, C.c, C.r], [6, 18, C.S, C.c], [4, 14, C.y, C.r], [5, 17, C.t, C.c], [5, 12, '#74a5d4', C.c]]); ob(c, q => q.r(192, 27, 12, 5, C.R).r(191, 31, 13, 3, C.T));
  desk(c, 97, 60, '#d79a62', '#94603d', false); notebook(c, 101, 83, i < 4 ? 0 : Math.min(9, (i - 3) * 3), i % 2 === 0, 32, 23);
  // tech corner: headphones, a game pad and a camera on a low shelf
  ob(c, q => q.r(162, 62, 44, 3, '#94603d').r(166, 65, 2, 4, '#6b4530').r(200, 65, 2, 4, '#6b4530'));
  ob(c, q => q.r(165, 53, 13, 9, '#454d62').r(168, 51, 5, 2, '#454d62').r(165, 55, 13, 2, C.r).disc(171.5, 57.5, 3.4, '#aeb8d0').disc(171.5, 57.5, 1.8, '#24304f'));
  ob(c, q => q.r(184, 56, 17, 5, '#5a6aa0').r(183, 58, 4, 4, '#5a6aa0').r(198, 58, 4, 4, '#5a6aa0').r(184, 56, 17, 1, '#8f9fd0')); c.r(187, 57, 1, 3, '#fff4dc').r(186, 58, 3, 1, '#fff4dc').r(196, 57, 2, 1, C.r).r(198, 58, 2, 1, C.y);
  // gym corner: rack, kettlebell, dumbbells
  ob(c, q => q.r(161, 88, 34, 3, '#aeb8d0').r(157, 81, 5, 17, C.r).r(162, 84, 3, 11, C.R).r(193, 81, 5, 17, C.r).r(190, 84, 3, 11, C.R)); ob(c, q => q.r(168, 98, 3, 6, '#454d62').r(184, 98, 3, 6, '#454d62').r(166, 95, 22, 3, '#5f6880'));
  ob(c, q => q.disc(205, 98, 5.6, C.t).r(202, 89, 7, 2, C.T).r(201, 90, 2, 4, C.T).r(208, 90, 2, 4, C.T).r(207, 95, 2, 3, '#9fe0ea'));
  chair(c, 73, C.S, '#2b4f77');
  if (i >= 4) pack(c, 56);
  if (i >= 1) c.put(prop(q => bike(q, 0), 80, 72), TX - 40, FY - 66);
  return c;
}

export const SETS = {
  overnight: { n: OV, draw: overnight, still: 11, logo: { x: 164, y: 57, at: 10 }, bright: true,
    play: [[0, 0, 'halt'], [1, 0, 'pack'], [3.6, 56, 'sit-down'], [4, 58, 'type'], [9, 58, 'look'], [11, 58, 'type'], [15, 58, 'sit-down'], [15.6, 56, 'haltn'], [16, 56, 'packL'], [19, 0, 'packL0']] },
  brazil: { n: 12, draw: brazil, still: 7, play: [[0, 0, 'walk'], [2, 56, 'sit-down'], [2.5, 58, 'type'], [8, 58, 'sit-down'], [8.6, 56, 'walkL'], [10, 22, 'crouch'], [10.6, 22, 'packL'], [12, 0, 'packL0']] },
  crossing: { n: 10, draw: crossing, still: 4, play: [[0, 0, 'pack'], [7, 96, 'hop'], [8, 118, 'plane0'], [9, 118, 'plane1']] },
  guide: { n: 12, draw: guide, still: 8, play: [[0, 40, 'plane0'], [1, 40, 'hop'], [1.6, 44, 'pack'], [3, 62, 'point0'], [4, 62, 'point1'], [5, 62, 'point0'], [6, 62, 'point1'], [7, 62, 'point0'], [8.6, 62, 'packL'], [10.6, 20, 'crouch'], [11, 20, 'ride0L'], [12, 0, 'ride0L']] },
  kids: { n: 10, draw: kids, still: 7, logo: { x: 181, y: 64, at: 6 }, play: [[0, 0, 'pack'], [2, 40, 'water0'], [2.5, 40, 'water1'], [7, 40, 'water0'], [7.6, 40, 'packL'], [9.6, 0, 'packL0']] },
  ista: { n: 12, draw: ista, still: 9, play: [[0, 0, 'pack'], [2, 42, 'crouch'], [4.5, 42, 'point0'], [6, 42, 'point1'], [7, 42, 'point0'], [8, 42, 'point1'], [9, 42, 'packL'], [10.8, 4, 'halt'], [11, 0, 'bike0']] },
  now: { n: 12, draw: now, still: 10, play: [[0, 0, 'bike0'], [1, 0, 'pack'], [3.5, 56, 'sit-down'], [4, 58, 'type'], [6.5, 58, 'look'], [7.5, 58, 'sit-down'], [8, 58, 'stand'], [8.5, 58, 'wave']] },
};
