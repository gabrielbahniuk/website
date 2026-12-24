// The traveller and the six sets. Writes ../art/avatar.png, ../art/set-*.png and ../art/route.css.
// Run: node tools/build-cast.mjs. The page ships the output, not this script.
// Everything runs on one scroll timeline (--track): the viewport's middle line going down the track, in art pixels.
// The page holds at PIN for the zoom, so each track of keyframes comes in two parts: -a up to PIN, -b after it.
import { writeFileSync } from 'node:fs';
import { H, PIN, STOPS, LEGS } from './route.mjs';
import { SW, SH, TX, FY, GLASS, WALL, SETS } from './sets.mjs';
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
    move: [[0, 118, 0], [.1, 134, -16], [.3, 104, -22], [.62, 14, -14], [.8, -10, -16], [1, 0, 0]],
    step: [[0, 'plane1'], [.03, 'climb'], [.13, 'fly0'], [.16, 'fly1'], [.19, 'turn'], [.23, 'climbL'], [.29, 'fly0L'], [.34, 'fly1L'], [.39, 'fly0L'], [.44, 'fly1L'], [.49, 'diveL'], [.6, 'fly0L'], [.65, 'turn'], [.7, 'fly0'], [.74, 'fly1'], [.78, 'dive'], [.92, 'fly0'], [.96, 'plane1']],
  },
  tsystems: { step: [[0, 'ride0L'], [.07, 'ride1L'], [.3, 'ride0L'], [.36, 'ride2L'], [.44, 'ride0L'], [.5, 'ride1L'], [.74, 'ride0L'], [.8, 'ride2L'], [.9, 'ride0L']] },
  home: { step: cyc(['bike0', 'bike1', 'bike2', 'bike3'], 40) },
  scalable: { step: cyc(seq('packL'), 36) },
};

/* ---------- every key is [art pixels down the track, ...values] ---------- */
const hop = [], bend = [], act = [], step = [[0, 'stand']], css = [];
STOPS.forEach((s, i) => {
  const set = SETS[s.id], last = i === STOPS.length - 1, y0 = s.y - s.a, y1 = s.y + s.b, held = s.y > PIN ? ' + var(--hold)' : '';
  // a set's frames are evenly spread, or, in the set where the page holds, spread on either side of PIN
  const at = u => !set.before ? y0 + (y1 - y0) * u / set.n : u <= set.before ? y0 + (PIN - y0) * u / set.before : PIN + (y1 - PIN) * (u - set.before) / (set.n - set.before);
  const len = u => `calc(${num(at(u))}*var(--px)${held})`;
  // the set itself: one tall strip, one frame showing
  out(`set-${s.id}.png`, strip(set));
  const still = pose(set, set.still + .01), [c, r] = cell(still[1]);
  css.push(`.set-${s.id}{--y:${s.y};--k:${s.x};--n:${set.n};--f:${set.still};--c:${c};--r:${r};--dx:${num(still[0])};--from:${len(0)};--to:${len(set.n)}}`);
  if (set.logo) css.push(`.set-${s.id} .logo{--lx:${set.logo.x};--ly:${set.logo.y};--wake:${len(set.logo.at)}}`);
  if (set.names) css.push(`#${s.id}{--y:${s.y};--k:${s.x};--held:${held ? 'var(--hold)' : '0px'};--from:${num(at(set.names[0]))};--each:${num(at(set.names[1]) - at(set.names[0]))}}`);
  // the traveller in it: fixed to the ground while the page moves on
  hop.push([y0, s.a], [y1, -s.b]);
  for (const [u, x] of set.play) act.push([at(u), x, 0]);
  for (let u = 0, was; u < set.n - 1e-6; u += 1 / 12) { const f = pose(set, u)[1]; if (f !== was) step.push([at(u), was = f]); }
  if (last) return;
  // and on to the next one
  const n = STOPS[i + 1], q0 = y1, q1 = n.y - n.a, leg = LEGS[i], t = TRAVEL[s.id];
  const onLeg = y => q0 + (q1 - q0) * (y - s.y) / (n.y - s.y);
  bend.push([onLeg(leg.from), leg.x0, 1], [onLeg(leg.to), leg.x1]);
  for (const [q, x, y] of t.move ?? []) act.push([q0 + (q1 - q0) * q, x, y]);
  for (const [q, f] of t.step) step.push([q0 + (q1 - q0) * q, f]);
});
function strip(set) { let all; for (let f = 0; f < set.n; f++) { const d = set.draw(f); all ??= new d.constructor(SW, SH * set.n); all.put(d, 0, f * SH); } return all.png(); }

const uniq = list => list.filter((k, i) => i === list.length - 1 || pct(k[0]) !== pct(list[i + 1][0]));
const frames = (name, list, f) => { const L = uniq(list); css.push(`@keyframes ${name}{${L[0][0] > 0 ? `0%{${f(L[0])}}` : ''}${L.map(k => `${pct(k[0])}{${f(k)}}`).join('')}${L.at(-1)[0] < 1 ? `100%{${f(L.at(-1))}}` : ''}}`); };
/** Two parts, cut at PIN. `mix` finds the value there: between two keys, or simply the last one. */
const split = (name, list, f, mix = a => a) => {
  const k = list.findLastIndex(e => e[0] <= PIN), a = list[k], b = list[k + 1] ?? a, mid = [PIN, ...mix(a.slice(1), b.slice(1), b === a ? 0 : (PIN - a[0]) / (b[0] - a[0]))];
  frames(name + '-a', [...list.slice(0, k + 1), mid].map(([y, ...v]) => [y / PIN, ...v]), f);
  frames(name + '-b', [mid, ...list.slice(k + 1)].map(([y, ...v]) => [(y - PIN) / (H - PIN), ...v]), f);
};
const linear = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
split('hop', hop, ([, y]) => `transform:translateY(calc(${num(y)}*var(--px)))`, linear);
split('bend', bend, ([, x, e]) => `transform:translateX(calc(${x}*var(--sway)));animation-timing-function:${e ? 'cubic-bezier(.4,0,.6,1)' : 'linear'}`);
split('act', act, ([, x, y]) => `transform:translate(calc(${num(x)}*var(--fig)),calc(${num(y)}*var(--fig)))`, linear);
split('pose', step, ([, f]) => `transform:${shift(f)}`);
// at the computer while the page holds, and the walk down from the hero on top of the first cell
frames('typing', [0, 1, 2, 3].map(i => [i / 4, 'type' + i]), ([, f]) => `transform:${shift(f)}`);
const first = []; for (let i = 0; i < 24; i++) first.push([.012 + i / 24.5, 'front' + i % 4]);
frames('stroll', [[0, 'stand'], ...first, [1, 'stand']], ([, f]) => `transform:${shift(f)}`);

out('avatar.png', sheet().png());
const s0 = STOPS[0], home = STOPS.find(s => s.id === 'home');
out('route.css', `/* Written by tools/build-cast.mjs from tools/route.mjs, sets.mjs and avatar.mjs. Do not edit by hand. */
/* --track-h: length of the track; --pin: where it holds (art pixels). --sw, --sh, --tx, --fy: a set and where its trail and floor are.
   --cw to --rows: the sprite sheet. --y1, --a1, --x1: the first stop. --home-y, --home-k, --home-before: the stop with the zoom.
   --glass-*: the computer's glass in that set. --wall-*: the wall where names rise. */
:root{--track-h:${H};--pin:${PIN};--sw:${SW};--sh:${SH};--tx:${TX};--fy:${FY};--cw:${CW};--ch:${CH};--gx:${GX};--gy:${GY};--cols:${COLS};--rows:${ROWS};--y1:${s0.y};--a1:${s0.a};--x1:${s0.x};--home-y:${home.y};--home-k:${home.x};--home-before:${SETS.home.before};--glass-x:${GLASS.x};--glass-y:${GLASS.y};--glass-w:${GLASS.w};--glass-h:${GLASS.h};--wall-x:${WALL.x};--wall-y:${WALL.y};--wall-w:${WALL.w};--wall-h:${WALL.h}}
${css.join('\n')}
`);
console.log(NAMES.length, 'poses,', step.length, 'steps');
