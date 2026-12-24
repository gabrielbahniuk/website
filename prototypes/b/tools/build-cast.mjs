// The traveller and the seven sets. Writes ../art/avatar.png, ../art/set-*.png and ../art/route.css.
// Run: node tools/build-cast.mjs. The page ships the output, not this script.
// Everything runs on one scroll timeline (--track): 0% to 100% is the viewport's middle line going down the track.
import { writeFileSync } from 'node:fs';
import { H, STOPS, LEGS } from './route.mjs';
import { SW, SH, TX, FY, SETS } from './sets.mjs';
import { CW, CH, GX, GY, COLS, ROWS, NAMES, sheet } from './avatar.mjs';

const out = (f, d) => writeFileSync(new URL('../art/' + f, import.meta.url), d);
const cell = n => { const i = NAMES.indexOf(n); if (i < 0) throw new Error('no frame ' + n); return [i % COLS, Math.floor(i / COLS)]; };
const num = v => +v.toFixed(3), pct = p => num(p * 100) + '%';
const shift = n => { const [c, r] = cell(n); return `translate(${num(-c / COLS * 100)}%,${num(-r / ROWS * 100)}%)`; };

/* ---------- which pose, and how far into the set, at frame u of a scene ---------- */
export function pose(s, u) {
  const P = s.play; let k = 0; while (k + 1 < P.length && P[k + 1][0] <= u + 1e-6) k++;
  const [u0, x0, p] = P[k], n = P[k + 1], d = Math.max(0, u - u0) + 1e-6, x = n ? x0 + (n[1] - x0) * d / (n[0] - u0) : x0;
  if (/^(walk|pack)L?$/.test(p)) return [x, p + Math.floor(Math.abs(x - x0) / 5.4) % 6];
  if (p === 'type') return [x, 'type' + Math.floor(d * 4) % 4];
  if (p === 'wave') return [x, 'wave' + Math.floor(d * 3) % 3];
  return [x, p];
}
/* ---------- how the traveller gets from one stop to the next; [share of the leg, dx, dy, frame] ---------- */
const cyc = (names, n) => Array.from({ length: n }, (_, i) => [i / n, names[i % names.length]]);
const seq = p => [0, 1, 2, 3, 4, 5].map(i => p + i);
const TRAVEL = {
  brazil: { step: cyc(seq('packL'), 36) },
  crossing: {
    move: [[0, 118, 0], [.1, 134, -16], [.3, 104, -22], [.62, 14, -14], [.8, 14, -18], [1, 40, 0]],
    step: [[0, 'plane1'], [.03, 'climb'], [.13, 'fly0'], [.16, 'fly1'], [.19, 'turn'], [.23, 'climbL'], [.29, 'fly0L'], [.34, 'fly1L'], [.39, 'fly0L'], [.44, 'fly1L'], [.49, 'diveL'], [.6, 'fly0L'], [.65, 'turn'], [.7, 'fly0'], [.74, 'fly1'], [.78, 'dive'], [.92, 'fly0'], [.96, 'plane1']],
  },
  guide: { step: [[0, 'ride0L'], [.07, 'ride1L'], [.3, 'ride0L'], [.36, 'ride2L'], [.44, 'ride0L'], [.5, 'ride1L'], [.74, 'ride0L'], [.8, 'ride2L'], [.9, 'ride0L']] },
  overnight: { step: cyc(seq('pack'), 36) },
  kids: { step: cyc(seq('packL'), 36) },
  ista: { step: cyc(['bike0', 'bike1', 'bike2', 'bike3'], 40) },
};

const hop = [], bend = [], act = [], step = [[0, 'stand']], css = [];
STOPS.forEach((s, i) => {
  const set = SETS[s.id], last = i === STOPS.length - 1, p0 = (s.y - s.a) / H, p1 = (s.y + (last ? 48 : s.b)) / H, at = u => p0 + (p1 - p0) * u / set.n;
  // the set itself: one tall strip, one frame showing
  out(`set-${s.id}.png`, set.strip ??= strip(set));
  const frames = Array.from({ length: set.n }, (_, f) => `${pct(f ? at(f) : 0)}{transform:translateY(${num(-f / set.n * 100)}%)}`);
  css.push(`@keyframes set-${s.id}{${frames.join('')}100%{transform:translateY(${num(-(set.n - 1) / set.n * 100)}%)}}`);
  const [c, r] = cell(pose(set, set.still + .01)[1]);
  css.push(`.set-${s.id}{--y:${s.y};--k:${s.x};--n:${set.n};--f:${set.still};--c:${c};--r:${r};--dx:${num(pose(set, set.still + .01)[0])};--film:set-${s.id}}`);
  if (set.logo) css.push(`.set-${s.id} .logo{--lx:${set.logo.x};--ly:${set.logo.y};--wake:wake-${s.id}}`, `@keyframes wake-${s.id}{0%{opacity:0}${pct(at(set.logo.at))},100%{opacity:1}}`);
  // the traveller in it: fixed to the ground while the page moves on
  hop.push([p0, s.a], [(s.y + s.b) / H, -s.b]);
  for (const [u, x] of set.play) act.push([at(u), x, 0]);
  const end = last ? set.n / (p1 - p0) * (1 - p0) : set.n;
  for (let u = 0, was; u < end - 1e-6; u += 1 / 12) { const f = pose(set, u)[1]; if (f !== was) step.push([at(u), was = f]); }
  if (last) return;
  // and on to the next one
  const n = STOPS[i + 1], q0 = p1, q1 = (n.y - n.a) / H, leg = LEGS[i], t = TRAVEL[s.id];
  const onLeg = y => q0 + (q1 - q0) * (y - s.y) / (n.y - s.y);
  bend.push([onLeg(leg.from), leg.x0, 1], [onLeg(leg.to), leg.x1]);
  for (const [q, x, y] of t.move ?? []) act.push([q0 + (q1 - q0) * q, x, y]);
  for (const [q, f] of t.step) step.push([q0 + (q1 - q0) * q, f]);
});
function strip(set) { let all; for (let f = 0; f < set.n; f++) { const d = set.draw(f); all ??= new d.constructor(SW, SH * set.n); all.put(d, 0, f * SH); } return all.png(); }

const uniq = list => list.filter((k, i) => i === list.length - 1 || pct(k[0]) !== pct(list[i + 1][0]));
const frames = (name, list, f) => { const L = uniq(list); css.push(`@keyframes ${name}{${L[0][0] > 0 ? `0%{${f(L[0])}}` : ''}${L.map(k => `${pct(k[0])}{${f(k)}}`).join('')}${L.at(-1)[0] < 1 ? `100%{${f(L.at(-1))}}` : ''}}`); };
frames('hop', hop, ([, y]) => `transform:translateY(calc(${y}*var(--px)))`);
frames('bend', bend, ([, x, e]) => `transform:translateX(calc(${x}*var(--sway)));animation-timing-function:${e ? 'cubic-bezier(.5,0,.5,1)' : 'linear'}`);
frames('act', act, ([, x, y]) => `transform:translate(calc(${num(x)}*var(--fig)),calc(${y}*var(--fig)))`);
frames('pose', step, ([, f]) => `transform:${shift(f)}`);
// the walk down from the hero, on top of the first cell
const first = []; for (let i = 0; i < 24; i++) first.push([.012 + i / 24.5, 'front' + i % 4]);
frames('stroll', [[0, 'stand'], ...first, [1, 'stand']], ([, f]) => `transform:${shift(f)}`);

out('avatar.png', sheet().png());
out('route.css', `/* Written by tools/build-cast.mjs from tools/route.mjs, sets.mjs and avatar.mjs. Do not edit by hand. */
:root{--track-h:${H};--sw:${SW};--sh:${SH};--tx:${TX};--fy:${FY};--cw:${CW};--ch:${CH};--gx:${GX};--gy:${GY};--cols:${COLS};--rows:${ROWS};--y1:${STOPS[0].y};--a1:${STOPS[0].a};--x1:${STOPS[0].x}}
${css.join('\n')}
`);
console.log(NAMES.length, 'poses,', step.length, 'steps');
