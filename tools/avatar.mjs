// The traveller: one body, posed by joints, drawn into 80 x 72 cells. Light comes from the top right.
import { Px } from './pixels.mjs';
export const CW = 80, CH = 72, GX = 40, GY = 66; // the feet stand at GX, GY
const O = '#1c2142';
const C = { h: '#f6d678', H: '#d9ae48', l: '#ffeeb0', f: '#f6cfae', F: '#dca27e', k: '#15151c', w: '#ffffff', g: '#cfe6f2', e: '#2b2b2b', m: '#8e4a35',
  s: '#4d7fb5', S: '#34618f', L: '#74a5d4', p: '#454d86', P: '#2f3565', b: '#8a5533', B: '#5a3522', r: '#e2553f', R: '#a93528', y: '#ffc92e', Y: '#d1900f', c: '#fff4dc', n: '#1c2142', a: '#8f98ad', A: '#5f6880', t: '#2f9c8f', T: '#1f6f6b', o: '#9fe0ea', i: '#eaf6fb',
  M: '#f07a63', Q: '#f7cd70' };
const HEAD = {
  side: ['....hhhhhhhhhh......', '..hhhhhhhllllhhh....', '.hhhhhhhhhhhlllhhh..', '.hhhhhhhhhhhhhllhh..', 'hhhhhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhhhh.', 'HhhhhhHhhhHhhhHhhhh.', 'HhhhhHffHHffHHffHhh.', 'HhhhHfffffffffffffh.', 'HHhHffkkkkkkfkkkkkk.',
    'HHhkkkkwwggkkkwwggk.', 'HHfffFkwekgkfkwekgk.', '.HfFffkwekgkfkwekgk.', '.HFfffkkkkkkfkkkkkk.', '..FfffffffffFFffff..', '..FffffffffffffffF..', '..FfffffffmmmmmffF..', '...Fffffffffmmfff...', '....FFffffffffff....', '......FFFFFFFF......'],
  front: ['.....hhhhhhhhhh.....', '...hhhhhhhllllhhh...', '..hhhhhhhhhhlllhhh..', '.hhhhhhhhhhhhhllhhh.', '.hhhhhhhhhhhhhhhhhh.', 'hhhhhhhhhhhhhhhhhhhh', 'hhhhhHhhhHhhhhHhhhhh', 'HhhHffHhHffHhHffHhhh', 'HhHfffffffffffffffhh', 'HHfkkkkkkfffkkkkkkfh',
    'HHfkwwggkkkkkwwggkfH', '.FfkwekgkfffkwekgkF.', '.FfkwekgkfFfkwekgkF.', '..fkkkkkkfFfkkkkkkf.', '..fffffffFFFfffffff.', '..Ffffffffffffffff..', '..Ffffffmmmmmfffff..', '...Ffffffmmmffffff..', '....FFfffffffffF....', '......FFFFFFFF......'],
};
function limb(c, pts, col, t, tip) { c.line(pts, col, t); if (tip) tip(...pts.at(-1)); }
function shoe(c, x, y, dir, front) { c.r(dir > 0 ? x : x - 3, y, 7, 3, front ? 'b' : 'B'); c.r(dir > 0 ? x : x - 3, y + 2, 7, 1, front ? 'B' : 'n'); }
let hatOn = null; // what he wears wherever a pose brings no hat of its own
/** hip: centre of the hips. Legs and arms are [joint, end] pairs relative to hip and shoulder. */
export function body(c, o) {
  const [hx, hy] = o.hip, lean = o.lean ?? 0, th = o.th ?? 14, sx = hx + lean, sy = hy - th, front = o.view === 'front';
  const leg = ([[kx, ky], [fx, fy]], col, f) => limb(c, [[hx + (front ? (f ? 1 : -6) : -2), hy - 1], [hx + kx - (front && !f ? 3 : 2) , hy + ky], [hx + fx - (front && !f ? 3 : 2), hy + fy - 4]], col, 5, (x, y) => front ? c.r(x - (f ? 0 : 1), y + 3, 6, 4, 'b').r(x - (f ? 0 : 1), y + 6, 6, 1, 'B') : shoe(c, x, y + 4, o.dir ?? 1, f));
  const arm = ([[ex, ey], [ax, ay]], col, x0) => { limb(c, [[x0 - 2, sy + 2], [x0 + ex - 2, sy + ey]], col, 4); limb(c, [[x0 + ex - 2, sy + ey], [x0 + ax - 2, sy + ay]], col, 4); c.r(x0 + ax - 2, sy + ay, 4, 4, 'f').r(x0 + ax - 2, sy + ay + 3, 4, 1, 'F'); };
  if (o.arms?.[0] && !o.backArmLast) arm(o.arms[0], front ? 'S' : 'S', front ? sx - 8 : sx + 2);
  if (o.pack && !front) { c.r(sx - 13, sy + 2, 8, 13, 'r').r(sx - 14, sy + 4, 1, 9, 'R').r(sx - 13, sy + 13, 8, 2, 'R').r(sx - 14, sy + 8, 6, 5, 'R').r(sx - 11, sy + 9, 2, 1, 'y').r(sx - 12, sy, 7, 2, 'y'); }
  if (o.legs) { leg(o.legs[0], front ? 'p' : 'P', false); leg(o.legs[1], 'p', true); }
  for (let j = 0; j < th; j++) { const x = Math.round(hx + lean * (1 - j / th)); c.r(x - 6, sy + j, 12, 1, 's').r(x + 4, sy + j, 2, 1, 'L').r(x - 6, sy + j, 2, 1, 'S'); }
  c.r(hx - 6, hy - 2, 12, 2, 'S').r(sx - 2, sy, 5, 2, 'F');
  if (o.pack && !front) c.line([[sx - 4, sy], [sx - 2, sy + 9]], 'r', 2);
  const hd = o.head ?? [0, 0]; const m = HEAD[o.face ?? (front ? 'front' : 'side')]; const X = sx - 10 + hd[0], Yh = sy - 19 + hd[1];
  const headLast = () => { c.map(X, Yh, m, Object.fromEntries(Object.keys(C).map(k => [k, k]))); (o.hat ?? hatOn)?.(c, X, Yh); };
  if (!o.armsOver) { if (o.arms?.[1]) arm(o.arms[1], 'S', front ? sx + 7 : sx - 1); headLast(); }
  else { headLast(); if (o.arms?.[1]) arm(o.arms[1], 'S', front ? sx + 7 : sx - 1); if (o.backArmLast) arm(o.arms[0], 'S', front ? sx - 7 : sx + 2); }
  return c;
}
const frames = {}, drawn = {}, cell = f => { const c = new Px(CW, CH); f(c); c.outline(O); c.d = c.d.map(k => k && k[0] !== '#' ? C[k] : k); return c; };
const def = (n, f, extra) => { const c = cell(f); extra?.(c); frames[n] = c; drawn[n] = f; };
const flip = (n, m) => { frames[m] = new Px(CW, CH).put(frames[n], 0, 0, true); };
const H0 = GY - 16;

/* on foot, towards us */
const STAND = [[[-1, 7], [-1, 13]], [[1, 7], [1, 13]]];
const fw = (l, r, sw, bob) => c => body(c, { view: 'front', hip: [GX, H0 - bob], legs: [[[-3, 7], [-3, l + bob]], [[3, 7], [3, r + bob]]], arms: [[[-2, 7], [-1 + (sw > 0 ? 2 : 0), 11 - sw]], [[2, 7], [1 - (sw < 0 ? 2 : 0), 11 + sw]]] });
def('stand', fw(16, 16, 0, 0));
def('front0', fw(17, 12, 3, 0)); def('front1', fw(16, 14, 1, 1)); def('front2', fw(12, 17, -3, 0)); def('front3', fw(14, 16, -1, 1));
/* on foot, sideways: six frames, with the backpack or without */
for (const pack of [false, true]) for (let i = 0; i < 6; i++) {
  const f = i * Math.PI / 3 + .3, bob = Math.round(Math.abs(Math.sin(f)) * 2), k = q => { const x = 8 * Math.cos(q), up = Math.max(0, -Math.sin(q)) * 5; return [[x * .45 + 2 + up * .5, 8 - up * .4], [x, 16 + bob - up]]; }, sw = Math.cos(f) * 7;
  def((pack ? 'pack' : 'walk') + i, c => body(c, { hip: [GX, H0 - bob], lean: 1, pack, head: [1, 0], legs: [k(f + Math.PI), k(f)], arms: [[[sw * .4, 7], [sw + 2, 11 - Math.abs(sw) * .25]], [[-sw * .4 - 1, 7], [-sw + 1, 11 - Math.abs(sw) * .25]]] }));
  flip((pack ? 'pack' : 'walk') + i, (pack ? 'packL' : 'walkL') + i);
}
/* at a desk. The seat is 15 above the floor, the desk top 24. */
const SIT = [[[10, 1], [12, 15]], [[11, 0], [9, 16]]];
const sit = (o) => c => body(c, { hip: [GX - 2, H0 + 1], legs: SIT, lean: 2, armsOver: true, ...o });
def('sit-down', c => body(c, { hip: [GX - 4, H0 - 3], lean: 8, th: 13, legs: [[[11, 3], [12, 19]], [[10, 2], [8, 19]]], arms: [[[3, 7], [8, 9]], [[1, 7], [5, 11]]], head: [2, 1], armsOver: true }));
def('type0', sit({ arms: [[[5, 7], [16, 4]], [[4, 8], [13, 7]]] }));
def('type1', sit({ arms: [[[5, 7], [17, 6]], [[4, 8], [14, 3]]], head: [0, 1] }));
def('type2', sit({ arms: [[[5, 7], [19, 5]], [[4, 8], [15, 6]]], head: [1, 0] }));
def('type3', sit({ arms: [[[5, 7], [15, 6]], [[4, 8], [17, 5]]], head: [0, 0] }));
/* standing gestures */
const LEGS = [[[2, 8], [3, 16]], [[-1, 8], [-3, 16]]];
const st = (o) => c => body(c, { hip: [GX, H0], legs: LEGS, ...o });
def('crouch', c => body(c, { hip: [GX, H0 + 5], lean: 5, pack: true, legs: [[[8, 1], [4, 11]], [[7, 1], [-2, 11]]], arms: [[[6, 5], [13, 4]], [[4, 7], [8, 9]]], head: [2, 1] }));
const wv = (a, b, y) => c => body(c, { view: 'front', hip: [GX, H0 - y], legs: [[[-3, 7], [-3, 16 + y]], [[3, 7], [3, 16 + y]]], arms: [[[-2, 7], [-1, 11]], [[7, 0], [a, b]]], armsOver: true });
def('wave0', wv(9, -11, 0)); def('wave1', wv(13, -9, 1)); def('wave2', wv(6, -12, 0));
/* hop on or off */
def('hop', c => body(c, { hip: [GX, H0 - 8], lean: 2, pack: true, legs: [[[7, 4], [6, 13]], [[-1, 6], [-5, 14]]], arms: [[[6, 1], [11, -4]], [[-6, 2], [-10, -2]]] }));
/* halt: heels in */
for (const [n, pack] of [['halt', true], ['haltn', false]]) { def(n, c => body(c, { hip: [GX, H0 + 1], lean: -2, pack, legs: [[[3, 7], [8, 15]], [[1, 8], [2, 15]]], arms: [[[1, 7], [4, 11]], [[-3, 7], [-3, 11]]] })); }

/* the plane, with its pilot or without */
export function plane(c, o = {}) {
  const x = 6, y = 34, T = o.tilt ?? 0, at = (dx) => Math.round((dx - 34) * T); // shear is a bank that keeps every pixel on the grid
  // the pilot keeps his head upright while the plane banks around him
  const s = new Px(CW, CH), who = new Px(CW, CH); if (o.pilot !== false) body(who, { hip: [35, y + 13], head: [1, 0], arms: [], hat: (c, X, Y) => c.r(X, Y + 5, 19, 2, 'B').r(X + 1, Y - 1, 17, 6, 'b').r(X + 3, Y - 2, 13, 1, 'b').r(X + 10, Y, 5, 2, 'c') });
  for (let i = 0; i < CW; i++) for (let j = 0; j < y + 6 + at(i); j++) { const k = who.get(i, j); if (k) c.set(i, j, k); }
  s.r(x + 3, y - 9, 9, 14, 'r').r(x + 3, y - 9, 9, 2, 'y').r(x, y + 1, 14, 4, 'R');
  for (let i = 0; i < 58; i++) { const t = i < 10 ? 4 - Math.floor(i / 3) : i > 50 ? 1 : 0, b = i < 26 ? 5 - Math.floor(i / 5) : i > 50 ? 1 : 0; s.r(x + 4 + i, y + 4 + t, 1, 14 - t - b, 'y').r(x + 4 + i, y + 9, 1, 2, 'r').r(x + 4 + i, y + 17 - b, 1, 1, 'Y'); }
  s.r(x + 20, y + 3, 24, 2, 'n').r(x + 41, y - 2, 2, 6, 'o').r(x + 43, y, 1, 4, 'i');
  s.r(x + 62, y + 5, 4, 11, 'r').r(x + 62, y + 14, 4, 2, 'R').r(x + 66, y + 9, 2, 3, 'a');
  s.r(x + 18, y + 12, 30, 4, 'r').r(x + 18, y + 15, 30, 1, 'R').r(x + 20, y + 13, 6, 1, 'c');
  if (!o.up) s.line([[x + 46, y + 17], [x + 44, y + 24]], 'A', 2).line([[x + 44, y + 17], [x + 48, y + 24]], 'A', 2).disc(x + 47, y + 28, 4, 'n').disc(x + 47, y + 28, 1.6, 'a').r(x + 11, y + 16, 2, 9, 'A').disc(x + 12, y + 28, 3, 'n');
  if (o.prop) s.r(x + 68, y + 1, 2, 19, 'i'); else s.r(x + 68, y + 6, 2, 10, 'c');
  for (let i = 0; i < CW; i++) for (let j = 0; j < CH; j++) { const k = s.get(i, j); if (k) c.set(i, j + at(i), k); }
}
def('plane0', c => plane(c, { prop: 0 })); def('plane1', c => plane(c, { prop: 1 }));
def('fly0', c => plane(c, { prop: 1, up: 1 })); def('fly1', c => plane(c, { prop: 0, up: 1 }));
def('climb', c => plane(c, { prop: 1, up: 1, tilt: -.22 })); def('dive', c => plane(c, { prop: 1, up: 1, tilt: .2 }));
for (const n of ['fly0', 'fly1', 'dive', 'climb']) flip(n, n + 'L');
def('turn', c => { body(c, { view: 'front', hip: [GX, 47], arms: [], hat: (c, X, Y) => c.r(X, Y + 5, 20, 2, 'B').r(X + 1, Y - 1, 18, 6, 'b').r(X + 3, Y - 2, 14, 1, 'b') }); c.r(29, 36, 22, 20, null); c.disc(40, 44, 10, 'y').disc(40, 46, 8, 'r').disc(40, 46, 2.4, 'a').r(4, 47, 25, 4, 'r').r(51, 47, 25, 4, 'r').r(4, 50, 25, 1, 'R').r(51, 50, 25, 1, 'R').r(31, 34, 18, 2, 'n').line([[33, 38], [46, 52]], 'c', 2); });
/* into the cold water: out of the plane, down, up again without the cap, and on, dripping. The water stands 2 below the floor. */
const CAP = (c, X, Y) => c.r(X, Y + 5, 19, 2, 'B').r(X + 1, Y - 1, 17, 6, 'b').r(X + 3, Y - 2, 13, 1, 'b').r(X + 10, Y, 5, 2, 'c');
def('jump', c => body(c, { hip: [GX, H0 - 2], lean: 2, pack: true, legs: [[[8, 1], [5, 9]], [[-3, 6], [-9, 11]]], arms: [[[6, -4], [11, -11]], [[-6, -3], [-11, -10]]], hat: CAP }));
def('fall', c => body(c, { view: 'front', hip: [GX, H0 + 2], legs: [[[-6, 4], [-9, 12]], [[6, 4], [9, 11]]], arms: [[[-7, -4], [-10, -13]], [[7, -4], [10, -13]]], armsOver: true, hat: CAP }));
def('under', () => {});
const WET = { '#f6d678': '#cfa246', '#ffeeb0': '#e6bf62', '#d9ae48': '#a97d30', '#4d7fb5': '#34618f', '#74a5d4': '#4d7fb5', '#34618f': '#284d76' };
const wet = drops => c => { c.d = c.d.map(k => WET[k] ?? k); for (const [x, y] of drops) c.r(x, y, 1, 2, '#9fe0ea').set(x, y + 2, '#eaf6fb'); };
const afloat = drops => c => { wet(drops)(c); c.r(0, GY + 2, CW, CH - GY - 2, null); };
def('swim0', c => body(c, { view: 'front', hip: [GX, GY + 13], arms: [[[-7, -3], [-11, -11]], [[8, 1], [13, 0]]], armsOver: true }), afloat([[27, 44], [55, 50], [31, 60]]));
def('swim1', c => body(c, { view: 'front', hip: [GX, GY + 15], arms: [[[-8, 1], [-13, -2]], [[7, -3], [11, -13]]], armsOver: true }), afloat([[52, 42], [26, 52], [50, 63]]));
def('haul', c => body(c, { hip: [GX, H0 + 6], lean: 6, pack: true, legs: [[[8, 1], [5, 10]], [[4, 4], [-5, 10]]], arms: [[[6, 6], [11, 9]], [[4, 7], [8, 12]]], head: [2, 2] }), wet([[58, 48], [36, 58], [25, 54], [52, 58]])); flip('haul', 'haulL');
for (let i = 0; i < 6; i++) { def('wet' + i, drawn['pack' + i], wet([[29, 44 + i * 3], [53, 41 + (i * 5 + 7) % 18], [25, 52 + (i * 4 + 3) % 12], [47, 56 + i % 3 * 3]])); flip('wet' + i, 'wetL' + i); }
for (let i = 0; i < 2; i++) def('slide' + i, c => body(c, { hip: [GX - 4, H0 + 9], lean: -4, pack: true, legs: [[[9, -3], [16, 4]], [[8, -2], [14, 6]]], arms: [[[6, -4], [10 + i, -12 + i * 2]], [[-5, -4], [-7 - i, -12 + i]]], armsOver: true }), wet([[20, 34 + i * 4], [16, 46 - i * 3], [56, 30 + i * 3], [58, 46 + i * 2]]));
/* the snowboard: heading left down the slope */
function board(c, o) {
  const [hx, hy] = o.hip; const q = o.tilt; const yb = x => Math.round((x - 40) * q);
  body(c, { ...o, pack: true, hat: (c, X, Y) => c.r(X, Y + 3, 19, 4, 'r').r(X + 1, Y, 17, 3, 'r').r(X + 3, Y - 2, 13, 2, 'r').r(X, Y + 6, 19, 2, 'R').r(X + 6, Y - 5, 5, 3, 'c') });
  for (let x = 17; x < 63; x++) { const lift = x < 20 || x > 59 ? 1 : 0; c.r(x, 64 + yb(x) - lift * 2, 1, 3, x % 12 < 4 ? 'r' : 'y').r(x, 66 + yb(x) - lift * 2, 1, 1, 'Y'); }
}
const spray = (pts) => c => { for (const [x, y, r] of pts) c.disc(x, y, r, '#eaf6fb'); for (const [x, y, r] of pts) c.disc(x - .6, y + 1, Math.max(.8, r - 1.4), '#b9d6ea'); };
const ride = (n, o, sp) => { def(n, c => board(c, o), sp && spray(sp)); flip(n, n + 'L'); };
ride('ride0', { hip: [39, 52], lean: 3, legs: [[[8, 3], [9, 12]], [[-7, 3], [-8, 12]]], arms: [[[6, 4], [13, 5]], [[-7, 3], [-13, 1]]], tilt: 0 }, [[14, 62, 2.5]]);
ride('ride1', { hip: [38, 54], lean: 7, legs: [[[10, 2], [10, 13]], [[-6, 1], [-8, 8]]], arms: [[[7, 4], [14, 7]], [[-7, 1], [-12, -5]]], tilt: .14 }, [[17, 58, 3], [14.5, 53, 1.8], [14.5, 61, 1.8], [20, 62, 2]]);
ride('ride2', { hip: [40, 53], lean: -2, legs: [[[8, 1], [8, 9]], [[-8, 2], [-9, 14]]], arms: [[[8, 1], [13, -4]], [[-6, 5], [-13, 7]]], tilt: -.1 }, [[13, 65, 2], [18, 63, 1.6]]);
/* the bike */
export function bike(c, ph = 0) {
  const w = (x) => { c.disc(x, 57, 9.4, 'n', 7); c.disc(x, 57, 7, 'a', 6.2); for (let s = 0; s < 3; s++) { const a = ph + s * Math.PI / 3; c.line([[x - .5 - Math.cos(a) * 6, 56.5 - Math.sin(a) * 6], [x - .5 + Math.cos(a) * 6, 56.5 + Math.sin(a) * 6]], 'a', 1); } c.r(x - 1, 56, 2, 2, 'y'); };
  w(22); w(58);
  c.line([[21, 56], [31, 45]], 't', 2).line([[31, 45], [38, 57]], 't', 2).line([[21, 56], [38, 57]], 't', 2).line([[38, 57], [51, 43]], 't', 2).line([[30, 44], [51, 43]], 't', 2).line([[51, 39], [57, 56]], 'T', 2);
  c.line([[50, 38], [55, 37]], 'n', 2).r(27, 41, 8, 3, 'n').r(30, 43, 2, 3, 'A');
  c.disc(39, 57.5, 3, 'A');
}
for (let i = 0; i < 4; i++) def('bike' + i, c => {
  const a = i * Math.PI / 2 + .4, P = [Math.cos(a) * 5, Math.sin(a) * 5], hip = [32, 42], foot = s => [39 + P[0] * s - 32, 57 + P[1] * s - 42 + 2], lg = s => { const f = foot(s); return [[8 + f[0] * .15, 4 + f[1] * .12], f]; };
  const q = new Px(CW, CH); bike(q, i * Math.PI / 12 * 2); c.put(q);
  body(c, { hip, lean: 6, th: 13, pack: true, legs: [lg(-1), lg(1)], arms: [[[6, 5], [14, 7]], [[7, 6], [15, 8]]], head: [1, 0], hat: (c, X, Y) => c.r(X, Y + 3, 19, 3, 't').r(X + 1, Y, 17, 3, 't').r(X + 3, Y - 2, 13, 2, 't').r(X, Y + 5, 20, 1, 'T').r(X + 5, Y, 2, 4, 'T').r(X + 11, Y, 2, 4, 'T') });
});
/* the promotion: a red beanie with SENIOR stitched across it. Only the S is left when it lands on his head. */
const FONT = {
  S: ['.###', '#...', '###.', '.###', '...#', '###.'],
  E: ['####', '#...', '###.', '#...', '#...', '####'],
  N: ['#..#', '##.#', '##.#', '#.##', '#.##', '#..#'],
  I: ['#', '#', '#', '#', '#', '#'],
  O: ['.##.', '#..#', '#..#', '#..#', '#..#', '.##.'],
  R: ['###.', '#..#', '#..#', '###.', '#.#.', '#..#'],
};
/** The word in letters of n x n pixels, one n apart. */
function lettering(c, x, y, word, k, n = 3) {
  for (const ch of word) { FONT[ch].forEach((row, j) => [...row].forEach((v, i) => v === '#' && c.r(x + i * n, y + j * n, n, n, k))); x += (FONT[ch][0].length + 1) * n; }
}
/** On his head: the cuff is as wide as the head and eight pixels high. The S is the letter of the large one that lands there, drawn mirrored where the pose is mirrored afterwards. */
const beanie = mirrored => (c, X, Y) => {
  c.disc(X + 10, Y - 9, 3.2, 'c').r(X + 8, Y - 7, 4, 1, '#ecd9ae');
  [[-6, 5], [-5, 3], [-4, 2], [-3, 1], [-2, 1], [-1, 1]].forEach(([y, d]) => { for (let x = d; x < 20 - d; x++) c.set(X + x, Y + y, x % 4 === 1 ? 'R' : x > 11 && x < 17 ? 'M' : 'r'); });
  c.r(X, Y, 20, 8, 'r').r(X, Y, 20, 1, 'M').r(X + 16, Y, 3, 7, 'M').r(X, Y + 1, 2, 6, 'R').r(X, Y + 7, 20, 1, 'R');
  FONT.S.forEach((row, j) => [...row].forEach((v, i) => v === '#' && c.set(X + 8 + (mirrored ? 3 - i : i), Y + 1 + j, 'c')));
};
const wear = (to, from, mirror, hat = beanie(mirror)) => {
  hatOn = hat; const c = cell(drawn[from]); hatOn = null;
  frames[to] = mirror ? new Px(CW, CH).put(c, 0, 0, true) : c;
};
for (let i = 0; i < 4; i++) wear('stype' + i, 'type' + i);
wear('senior-down', 'sit-down'); wear('senior-haltn', 'haltn');
for (let i = 0; i < 6; i++) { wear('spackL' + i, 'pack' + i, true); wear('spack' + i, 'pack' + i); }
for (let i = 0; i < 3; i++) wear('swave' + i, 'wave' + i);
/* the train: headphones on, from the platform to the seat and out again. drops: the sweat of B1. */
// the head is seen half from the front: the cup sits on the ear behind the glasses, the band runs over the crown
const PHONES = (c, X, Y) => c.line([[X + 1, Y + 8], [X + 2, Y + 3], [X + 5, Y - 1], [X + 9, Y - 2], [X + 13, Y - 2]], 'r', 2).line([[X + 5, Y - 2], [X + 13, Y - 2]], 'M', 1).r(X - 2, Y + 7, 6, 9, 'n').r(X - 3, Y + 8, 6, 7, 'r').r(X - 2, Y + 7, 4, 9, 'r').r(X - 1, Y + 9, 2, 4, 'M').r(X - 3, Y + 13, 5, 2, 'R');
const PHONES_FRONT = (c, X, Y) => c.line([[X, Y + 7], [X + 1, Y + 2], [X + 5, Y - 2], [X + 13, Y - 2], [X + 17, Y + 2], [X + 18, Y + 7]], 'r', 2).r(X - 3, Y + 7, 5, 8, 'r').r(X - 3, Y + 13, 5, 2, 'R').r(X + 18, Y + 7, 5, 8, 'r').r(X + 21, Y + 8, 1, 5, 'M').r(X + 18, Y + 13, 5, 2, 'R');
for (let i = 0; i < 2; i++) def('dons' + i, c => body(c, { view: 'front', hip: [GX, H0], legs: [[[-3, 7], [-3, 16]], [[3, 7], [3, 16]]], arms: [[[-8, 1], [-6, -7 - i]], [[8, 1], [7, -7 - i]]], armsOver: true, hat: (c, X, Y) => PHONES_FRONT(c, X, Y - (1 - i) * 5) }));
for (let i = 0; i < 6; i++) { wear('hpack' + i, 'pack' + i, false, PHONES); flip('hpack' + i, 'hpackL' + i); }
wear('hdown', 'sit-down', false, PHONES);
const sweat = drops => c => { for (const [x, y] of drops) c.r(x, y - 1, 2, 1, O).r(x - 1, y, 4, 4, O).r(x, y + 4, 2, 1, O).r(x, y, 2, 4, '#7cd0dd').r(x, y + 1, 1, 2, '#eaf6fb'); };
for (let i = 0; i < 2; i++) {
  const o = sit({ arms: [[[3, 7], [9, 10]], [[1, 8], [8, 11]]], head: [i, i], hat: PHONES });
  def('hsit' + i, o); def('hsweat' + i, o, sweat([[45, 21 + i], [59 + i, 25 + i * 3], [62 + i, 15 + i * 3], [26 - i, 17 + i * 3]]));
}
/* down the ice again, dry by now */
for (let i = 0; i < 2; i++) def('glide' + i, drawn['slide' + i]);
def('rise', drawn.haul);
wear('scrouch', 'crouch'); wear('shalt', 'halt');
/* The same beanie, large, in three pictures on one canvas: the knit, the S and the other letters. And the sparks around it. */
export const BW = 98, BH = 90;
const big = (f, line) => { const c = new Px(BW, BH); f(c); if (line) c.outline(O); c.d = c.d.map(k => k && k[0] !== '#' ? C[k] : k); return c; };
export const BEANIE = {
  beanie: big(c => {
    for (let y = 20; y < 52; y++) {
      const half = Math.round(43 * Math.sqrt(1 - ((52 - y) / 34) ** 2)) + 1;
      for (let x = -half; x < half; x++) { // ribs, narrower towards the edges
        const a = Math.asin(x / half) / (Math.PI / 2), rib = ((a + 1) * 9) % 1;
        c.set(49 + x, y, rib < .22 ? 'R' : a > .2 && a < .62 && rib < .75 ? 'M' : (Math.floor(rib * 6) + y) % 4 === 0 ? '#c9452f' : 'r');
      }
    }
    c.disc(49, 13, 12, 'c'); for (let k = 0; k < 40; k++) { const t = k * 2.4, r = 2 + k % 9 * 1.1; c.r(49 + Math.cos(t) * r, 13 + Math.sin(t) * r, 2, 1, k % 3 ? '#ecd9ae' : '#ffffff'); }
    c.r(1, 51, 96, 38, 'r').r(1, 51, 96, 3, 'M').r(1, 54, 5, 32, 'R').r(80, 54, 12, 32, 'M').r(1, 85, 96, 4, 'R');
    for (let x = 6; x < 92; x += 4) c.r(x, 55, 1, 29, x >= 80 ? 'r' : '#c9452f');
  }, true),
  'beanie-s': big(c => lettering(c, 10, 60, 'S', 'c')),
  'beanie-enior': big(c => lettering(c, 25, 60, 'ENIOR', 'c')),
  sparks: big(c => {
    for (const [x, y, r] of [[8, 22, 4], [90, 16, 5], [22, 6, 3], [76, 4, 2], [4, 44, 2], [94, 40, 3], [14, 34, 1], [84, 28, 1]])
      c.r(x - r, y, 2 * r + 1, 1, 'y').r(x, y - r, 1, 2 * r + 1, 'y').r(x - (r >> 1), y - (r >> 1), 2 * (r >> 1) + 1, 2 * (r >> 1) + 1, 'Q').r(x, y, 1, 1, 'w');
  }),
};

export const NAMES = Object.keys(frames), FRAMES = frames, PAL = C, INK = O;
/** All poses, one below the other, like the frames of a film. */
export function sheet() { const s = new Px(CW, NAMES.length * CH); NAMES.forEach((n, i) => s.put(frames[n], 0, i * CH)); return s; }
export function prop(f, w = CW, h = CH) { const c = new Px(w, h); f(c); c.outline(O); c.d = c.d.map(k => k && k[0] !== '#' ? C[k] : k); return c; }
