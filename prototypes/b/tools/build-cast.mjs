// The traveller and the six sets. Writes ../art/avatar.png, ../art/set-*.png, ../art/room-*.png and ../art/route.css.
// Run: node tools/build-cast.mjs. The page ships the output, not this script.
// A traveller for every stretch, one shown at a time: in a stop they are part of the picture and only their frames change; between
// two stops a .leg carries them along the trail. Each has one animation per property, so all of it runs on the compositor.
import { writeFileSync } from 'node:fs';
import { H, PIN, HOME, HOLD, STOPS, trailX } from './route.mjs';
import { SW, SH, TX, FY, GLASS, WALL, SETS } from './sets.mjs';
import { CW, CH, GX, GY, COLS, ROWS, NAMES, sheet } from './avatar.mjs';

const out = (f, d) => writeFileSync(new URL('../art/' + f, import.meta.url), d);
const cell = n => { const i = NAMES.indexOf(n); if (i < 0) throw new Error('no frame ' + n); return [i % COLS, Math.floor(i / COLS)]; };
const num = v => +v.toFixed(3), pct = p => num(p * 100) + '%';
const shift = n => { const [c, r] = cell(n); return `translate(calc(${-c}*var(--cw)*var(--fig)),calc(${-r}*var(--ch)*var(--fig)))`; };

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
    move: [[0, 118, 0], [.1, 134, -16], [.3, 104, -22], [.62, 20, -14], [.8, 10, -16], [1, 8, 0]],
    step: [[0, 'plane1'], [.03, 'climb'], [.13, 'fly0'], [.16, 'fly1'], [.19, 'turn'], [.23, 'climbL'], [.29, 'fly0L'], [.34, 'fly1L'], [.39, 'fly0L'], [.44, 'fly1L'], [.49, 'diveL'], [.6, 'fly0L'], [.65, 'turn'], [.7, 'fly0'], [.74, 'fly1'], [.78, 'dive'], [.92, 'fly0'], [.96, 'plane1']],
  },
  tsystems: { step: [[0, 'ride0L'], [.07, 'ride1L'], [.3, 'ride0L'], [.36, 'ride2L'], [.44, 'ride0L'], [.5, 'ride1L'], [.74, 'ride0L'], [.8, 'ride2L'], [.9, 'ride0L']] },
  home: { step: cyc(['bike0', 'bike1', 'bike2', 'bike3'], 40) },
  scalable: { step: cyc(seq('packL'), 36) },
};

const css = [];
/** Keyframes from [share, value] keys; of several keys on one spot the last one counts. */
const frames = (name, keys) => { const k = keys.filter((e, i) => i === keys.length - 1 || pct(e[0]) !== pct(keys[i + 1][0])); if (k[0][0] > 0) k.unshift([0, k[0][1]]); if (k.at(-1)[0] < 1) k.push([1, k.at(-1)[1]]); css.push(`@keyframes ${name}{${k.map(([q, v]) => `${pct(q)}{transform:${v}}`).join('')}}`); };
/** Where a stop begins and ends on the middle line's way down the track, and how far it lies from the floor: `px` art pixels and `svh`. */
const edge = (s, end) => s.id === 'home' ? { px: PIN - s.y, svh: end ? HOLD + HOME.out : -HOME.in, off: end ? HOME.out : -HOME.in } : { px: end ? s.b : -s.a, svh: 0, off: 0 };
const mark = (s, end) => { const e = edge(s, end); return `calc(${s.y + e.px}*var(--px)${e.svh ? ` + ${e.svh}svh` : s.y > PIN ? ' + var(--hold)' : ''})`; };

/* ---------- the stops: the film and the traveller in it, from frame 0 to n ---------- */
STOPS.forEach(s => {
  const set = SETS[s.id], T = HOME.in + HOLD + HOME.out, held = s.y > PIN ? ' + var(--hold)' : '', y = u => s.y - s.a + (s.a + s.b) * u / set.n;
  // frames are evenly spread, except where the page holds: some before the zoom, the rest after it
  const at = u => !set.before ? u / set.n : u <= set.before ? HOME.in / T * u / set.before : 1 - HOME.out / T * (set.n - u) / (set.n - set.before);
  out(`set-${s.id}.png`, strip(set));
  out(`room-${s.id}.png`, room(set));
  const still = pose(set, set.still + .01), [c, r] = cell(still[1]);
  css.push(`.set-${s.id}{--y:${s.y};--k:${s.x};--n:${set.n};--f:${set.still};--c:${c};--r:${r};--dx:${num(still[0])};--begin:${mark(s, 0)};--end:${mark(s, 1)};--act:act-${s.id};--pose:pose-${s.id}}`);
  if (set.logo) css.push(`.set-${s.id} .logo{--lx:${set.logo.x};--ly:${set.logo.y};--wake:calc(${num(y(set.logo.at))}*var(--px)${held})}`);
  if (set.names) css.push(`#${s.id}{--y:${s.y};--k:${s.x};--held:${held ? 'var(--hold)' : '0px'};--from:${num(y(set.names[0]))};--each:${num(y(set.names[1]) - y(set.names[0]))}}`);
  frames(`act-${s.id}`, set.play.map(([u, x]) => [at(u), `translateX(calc(${num(x)}*var(--fig)))`]));
  const steps = []; let was;
  for (let u = 0; u < set.n - 1e-6; u += 1 / 12) { const f = pose(set, u)[1]; if (f !== was) steps.push([at(u), shift(was = f)]); }
  if (set.before) { // typing for as long as the page holds
    const a = HOME.in / T, b = 1 - HOME.out / T, before = steps.filter(k => k[0] < a), after = steps.filter(k => k[0] >= b - 1e-9);
    frames(`pose-${s.id}`, [...before, ...Array.from({ length: 48 }, (_, i) => [a + (b - a) * i / 48, shift('type' + i % 4)]), ...after]);
    frames(`film-${s.id}`, Array.from({ length: set.n }, (_, f) => [f < set.before ? at(f) : at(f + 1e-6), `translateY(calc(${-f}*var(--sh)*var(--fig)))`]));
  } else frames(`pose-${s.id}`, steps);
});
/** The set's resting frame, without what is transparent in any other frame. It lies under the film. */
function room(set) { const d = set.draw(set.still); for (let f = 0; f < set.n; f++) set.draw(f).d.forEach((c, i) => { if (!c) d.d[i] = c; }); return d.png(); }
function strip(set) { let all; for (let f = 0; f < set.n; f++) { const d = set.draw(f); all ??= new d.constructor(SW, SH * set.n); all.put(d, 0, f * SH); } return all.png(); }

/* ---------- the way from one stop to the next: from floor to floor along the trail, seen from the middle line ---------- */
STOPS.slice(0, -1).forEach((s, i) => {
  const n = STOPS[i + 1], a = edge(s, 1), b = edge(n, 0), t = TRAVEL[s.id], mix = (u, v, q) => u + (v - u) * q;
  css.push(`.leg-${s.id}{--begin:${mark(s, 1)};--end:${mark(n, 0)};--go:go-${s.id};--pose:step-${s.id}}`);
  const extra = q => { if (!t.move) return [0, 0]; const k = Math.max(1, t.move.findIndex(m => m[0] >= q - 1e-9)), [q0, x0, y0] = t.move[k - 1], [q1, x1, y1] = t.move[k], r = (q - q0) / (q1 - q0); return [mix(x0, x1, r), mix(y0, y1, r)]; };
  const qs = [...new Set([...Array.from({ length: 17 }, (_, k) => k / 16), ...(t.move ?? []).map(m => m[0])])].sort((x, y) => x - y);
  frames(`go-${s.id}`, qs.map(q => { const [x, y] = extra(q); return [q, `translate(calc(${num(trailX(mix(s.y, n.y, q)))}*var(--sway) + ${num(x)}*var(--fig)),calc(${num(mix(-a.px, -b.px, q))}*var(--px) + ${num(mix(-a.off, -b.off, q))}svh + ${num(y)}*var(--fig)))`]; }));
  frames(`step-${s.id}`, t.step.map(([q, f]) => [q, shift(f)]));
});
// and down from the hero, where they stand twice as large
const first = STOPS[0], lane = `calc(${first.x}*var(--sway))`;
css.push(`.leg-hero{--begin:calc(-1*var(--s0));--end:${mark(first, 0)};--go:go-hero;--pose:step-hero}`);
frames('go-hero', [[0, `translate(${lane},calc(var(--head) + var(--hero-h) - var(--feet-up)*var(--px) - 50svh)) scale(2)`], [1, `translate(${lane},calc(${first.a}*var(--px))) scale(1)`]]);
frames('step-hero', [[0, shift('stand')], ...Array.from({ length: 24 }, (_, i) => [.012 + i / 24.5, shift('front' + i % 4)])]);
// the monitor: the view goes in and out, the projects pass. The easing makes the size change by about the same share at every step.
// It is written out because Chrome ignores var() in a keyframe's timing function.
const Z = HOME.zoom / HOLD, small = 'translate(calc(-1*var(--go-x)),calc(-1*var(--go-y))) scale(calc(1/var(--zoom)))';
css.push(`@keyframes zoom{0%{transform:${small};animation-timing-function:cubic-bezier(.3,.12,.68,.35)}${pct(Z)},${pct(1 - Z)}{transform:none;animation-timing-function:cubic-bezier(.32,.65,.7,.88)}100%{transform:${small}}}`);
const rest = i => (HOME.zoom + i * (HOME.rest + HOME.move)) / HOLD, up = i => `translateY(calc(${-i}*var(--open-h)))`;
frames('projects', [0, 1, 2].flatMap(i => [[rest(i), up(i)], [rest(i) + HOME.rest / HOLD, up(i)]]));

out('avatar.png', sheet().png());
const home = STOPS.find(s => s.id === 'home');
out('route.css', `/* Written by tools/build-cast.mjs from tools/route.mjs, sets.mjs and avatar.mjs. Do not edit by hand. */
/* --track-h: length of the track; --pin, --hold: where and for how long it holds. --sw, --sh, --tx, --fy: a set and where its trail and floor are.
   --cw to --rows: the sprite sheet. --x1: the lane of the first stop. --home-y, --home-k: the stop with the zoom.
   --glass-*: the computer's glass in that set. --wall-*: the wall where names rise. --begin, --end: a stretch of the way, on the middle line. */
:root{--track-h:${H};--pin:${PIN};--hold:${HOLD}svh;--sw:${SW};--sh:${SH};--tx:${TX};--fy:${FY};--cw:${CW};--ch:${CH};--gx:${GX};--gy:${GY};--cols:${COLS};--rows:${ROWS};--x1:${STOPS[0].x};--home-y:${home.y};--home-k:${home.x};--glass-x:${GLASS.x};--glass-y:${GLASS.y};--glass-w:${GLASS.w};--glass-h:${GLASS.h};--wall-x:${WALL.x};--wall-y:${WALL.y};--wall-w:${WALL.w};--wall-h:${WALL.h}}
${css.join('\n')}
`);
console.log(NAMES.length, 'poses,', css.length, 'rules');
