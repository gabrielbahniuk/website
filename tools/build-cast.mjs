// The traveller and the nine sets. Writes ../art/avatar.png, ../art/set-*.png and ../css/route.css.
// Run: node tools/build-cast.mjs. The page ships the output, not this script.
// A traveller for every stretch, one shown at a time: in a stop they are part of the picture and only their frames change; between
// two stops a .leg carries them along the trail. Moving and showing run on the compositor; frames and poses are picked in a box of one frame.
import { writeFileSync } from 'node:fs';
import { H, GAP, PIN, HOME, HOLD, STOPS, trailX } from './route.mjs';
import { SW, SH, TX, FY, GLASS, SETS, byNight } from './sets.mjs';
import { CW, CH, GX, GY, NAMES, BEANIE, sheet } from './avatar.mjs';

const out = (f, d) => writeFileSync(new URL('../' + f, import.meta.url), d);
const num = v => +v.toFixed(3), pct = p => num(p * 100) + '%';
/** Frame i of n in a strip, as an object-position. */
const frame = (i, n) => `0 ${num(100 * i / (n - 1))}%`;
const shift = p => { const i = NAMES.indexOf(p); if (i < 0) throw new Error('no frame ' + p); return frame(i, NAMES.length); };

/* ---------- which pose, and how far into the set, at frame u of a scene ---------- */
export function pose(s, u) {
  const P = s.play; let k = 0; while (k + 1 < P.length && P[k + 1][0] <= u + 1e-6) k++;
  const [u0, x0, p] = P[k], n = P[k + 1], d = Math.max(0, u - u0) + 1e-6, x = n ? x0 + (n[1] - x0) * d / (n[0] - u0) : x0;
  if (p === 'swim') return [x, p + Math.floor(d * 2) % 2];
  if (/^(walk|pack|spack|swalk|wet|hpack)L?$/.test(p)) return [x, p + Math.floor(Math.abs(x - x0) / 5.4) % 6];
  if (/^(hsit|hsweat|dons)$/.test(p)) return [x, p + Math.floor(d) % 2];
  if (p === 'type' || p === 'stype') return [x, p + Math.floor(d * 4) % 4];
  if (p === 'wave' || p === 'swave') return [x, p + Math.floor(d * 3) % 3];
  return [x, p];
}
/** How high above the floor; only in the jump. The fourth value of a play's key. */
const lift = k => k[3] ? `translate(calc(${num(k[1])}*var(--fig)),calc(${num(k[3])}*var(--fig)))` : `translateX(calc(${num(k[1])}*var(--fig)))`;
/* ---------- how the traveller gets from one stop to the next; [share of the leg, dx, dy, frame] ---------- */
const cyc = (names, n) => Array.from({ length: n }, (_, i) => [i / n, names[i % names.length]]);
const seq = p => [0, 1, 2, 3, 4, 5].map(i => p + i);
const TRAVEL = {
  brazil: { step: cyc(seq('packL'), 36) },
  crossing: {
    move: [[0, 118, 0], [.1, 134, -16], [.3, 104, -22], [.62, 20, -30], [.8, 26, -46], [1, 48, -40]],
    step: [[0, 'plane1'], [.03, 'climb'], [.13, 'fly0'], [.16, 'fly1'], [.19, 'turn'], [.23, 'climbL'], [.29, 'fly0L'], [.34, 'fly1L'], [.39, 'fly0L'], [.44, 'fly1L'], [.49, 'diveL'], [.6, 'fly0L'], [.65, 'turn'], [.7, 'fly0'], [.74, 'fly1'], [.78, 'dive'], [.88, 'fly0'], [.94, 'fly1']],
  },
  lake: { step: cyc(['slide0', 'slide1'], 8) },
  german: { step: cyc(['glide0', 'glide1'], 8) },
  tsystems: { step: [[0, 'ride0L'], [.07, 'ride1L'], [.3, 'ride0L'], [.36, 'ride2L'], [.44, 'ride0L'], [.5, 'ride1L'], [.74, 'ride0L'], [.8, 'ride2L'], [.9, 'ride0L']] },
  home: { step: cyc(['bike0', 'bike1', 'bike2', 'bike3'], 40) },
  scalable: { step: cyc(seq('spackL'), 36) },
  chest: { step: cyc(seq('spackL'), 36) },
};

const LANDED = .92; // share of the beanie's turn after which the traveller himself wears it; see @keyframes beanie

const css = [];
const HELD = STOPS.find(s => s.id === 'scalable'), SC = HELD.y, HOLD_S = HELD.hold;
const RIDE = STOPS.find(s => s.id === 'german');
/** Keyframes from [share, value] keys; of several keys on one spot the last one counts. */
const frames = (name, keys, prop = 'transform') => { const k = keys.filter((e, i) => i === keys.length - 1 || pct(e[0]) !== pct(keys[i + 1][0])); if (k[0][0] > 0) k.unshift([0, k[0][1]]); if (k.at(-1)[0] < 1) k.push([1, k.at(-1)[1]]); css.push(`@keyframes ${name}{${k.map(([q, v]) => `${pct(q)}{${prop}:${v}}`).join('')}}`); };
/** Where a stop begins and ends on the middle line's way down the track, and how far it lies from the floor: `px` art pixels and `svh`. */
const edge = (s, end) => s.id === 'home' ? { px: PIN - s.y, svh: end ? HOLD + HOME.out : -HOME.in, off: end ? HOME.out : -HOME.in } : { px: end ? s.b : -s.a, svh: 0, off: 0 };
const mark = (s, end) => { const e = edge(s, end), at = s.y + e.px; const holds = (at > RIDE.y ? ' + var(--hold-t)' : '') + (e.svh ? ` + ${e.svh}svh` : (at > PIN ? ' + var(--hold)' : '') + (at > SC ? ' + var(--hold-s)' : '')); return `calc(${at}*var(--px)${holds})`; };

/* ---------- the stops: the film and the traveller in it, from frame 0 to n ---------- */
STOPS.forEach(s => {
  const set = SETS[s.id], T = HOME.in + HOLD + HOME.out, held = (s.y > RIDE.y ? ' + var(--hold-t)' : '') + (s.y > PIN ? ' + var(--hold)' : ''), y = u => s.y - s.a + (s.a + s.b) * u / set.n;
  // where the floor meets the middle line, as a share of the stop's play
  const uMid = s.a !== undefined ? s.a / (s.a + s.b) * set.n : 0, heldStop = set.ride ? 0 : s.hold ?? 0, spanArt = (s.a ?? 0) + (s.b ?? 0);
  // with a hold, the stop's share of the way runs at the same pace, waits at its floor and goes on after
  const q0 = heldStop ? s.a / (spanArt + heldStop) : 0, q1 = heldStop ? (s.a + heldStop) / (spanArt + heldStop) : 0;
  const uAt = u => !heldStop ? at(u) : u <= uMid ? u / set.n * spanArt / (spanArt + heldStop) : (s.a + heldStop + (u - uMid) / set.n * spanArt) / (spanArt + heldStop);
  // frames are evenly spread, except where the page holds: some before the zoom, the rest after it
  // on the train the film runs on while the picture holds, from frame ride[0] to ride[1]
  const along = u => { const [p, q] = set.ride; return (u <= p ? u / p * s.a : u <= q ? s.a + (u - p) / (q - p) * s.hold : s.a + s.hold + (u - q) / (set.n - q) * s.b) / (spanArt + s.hold); };
  const at = u => set.ride ? along(u) : !set.before ? u / set.n : u <= set.before ? HOME.in / T * u / set.before : 1 - HOME.out / T * (set.n - u) / (set.n - set.before);
  out(`art/set-${s.id}.png`, strip(set));
  if (set.night) out(`art/night-${s.id}.png`, nightView(set));
  const still = pose(set, set.still + .01);
  const wallVars = set.wall ? (() => {
    // art pixels from when he is seated (typing) to the settled anchor, and the name that rests there
    const seatU = set.play.find(([, , p]) => p === 'type')?.[0];
    const seat = seatU === undefined ? 0 : Math.max(0, uMid - seatU) / set.n * spanArt;
    const focus = { brazil: 2, tsystems: 1, scalable: 2 }[s.id] ?? 0;
    return `--seat:${num(seat)};--focus:${focus}${heldStop ? ';--keep:var(--hold-s);--keep-from:calc(var(--s0, 0px) + var(--y)*var(--px) + var(--held))' : ''}`;
  })() : '';
  css.push(`.set-${s.id}{--y:${s.y};--k:${s.x};--n:${set.n};--film:${frame(set.still, set.n)};--still:${shift(still[1])};--dx:${num(still[0])};--begin:${mark(s, 0)};--end:${mark(s, 1)};--act:act-${s.id};--pose:pose-${s.id}}`);
  if (set.logo) css.push(`.set-${s.id} .logo{--lx:${set.logo.x};--ly:${set.logo.y}${set.logo.w ? `;--lw:${set.logo.w}` : ''}${set.logo.at === undefined ? '' : `;--wake:calc(${num(y(set.logo.at))}*var(--px)${held})`}}`);
  if (set.wall) {
    css.push(`#${s.id}{--y:${s.y};--k:${s.x};--held:${held ? `calc(${held.slice(3)})` : '0px'};--wall-x:${set.wall.x};--wall-y:${set.wall.y};--wall-w:${set.wall.w};--wall-h:${set.wall.h};${wallVars}}`);
    if (s.id === 'brazil') css.push('@media (min-width:64rem){#brazil{--focus:3}}');
  } else if (s.id === 'chest' || s.id === 'lake' || s.id === 'german') css.push(`#${s.id}{--y:${s.y};--k:${s.x}}`); // the stop's floating skills and the lake's sign read their floor from the card
  // the pull along the room's floor; a held stop waits at its floor between q0 and q1
  const actKeys = set.play.map(k => [uAt(k[0]), lift(k)]);
  if (heldStop) {
    const k = set.play.findLastIndex(([u]) => u <= uMid), [u0, x0] = set.play[k], n = set.play[k + 1];
    const xMid = n ? x0 + (n[1] - x0) * (uMid - u0) / (n[0] - u0) : x0, holdX = `translateX(calc(${num(xMid)}*var(--fig)))`;
    actKeys.push([q0, holdX], [q1, holdX]);
    actKeys.sort((a, b) => a[0] - b[0]);
  }
  frames(`act-${s.id}`, actKeys);
  const steps = []; let was;
  for (let u = 0; u < set.n - 1e-6; u += 1 / 12) { const f = pose(set, u)[1]; if (f !== was) steps.push([uAt(u), shift(was = f)]); }
  if (set.before) { // typing for as long as the page holds
    const a = HOME.in / T, b = 1 - HOME.out / T, before = steps.filter(k => k[0] < a), after = steps.filter(k => k[0] >= b - 1e-9);
    frames(`pose-${s.id}`, [...before, ...Array.from({ length: 48 }, (_, i) => [a + (b - a) * i / 48, shift('type' + i % 4)]), ...after], 'object-position');
    frames(`film-${s.id}`, Array.from({ length: set.n }, (_, f) => [f < set.before ? at(f) : at(f + 1e-6), frame(f, set.n)]), 'object-position');
  } else if (heldStop) { // the film waits at the middle frame of the stop; he types on, and wears the beanie once it has settled
    const typing = Array.from({ length: 56 }, (_, i) => i / 56), on = (s.names + LANDED * (heldStop - s.names)) / heldStop;
    frames(`pose-${s.id}`, [...steps, ...typing.map((t, i) => [q0 + (q1 - q0) * t, shift(t < on ? 'type' + i % 4 : 'stype' + i % 2 * 3)]), [q0 + (q1 - q0) * on, shift('stype0')], [q1, shift('stype0')]].sort((a, b) => a[0] - b[0]), 'object-position');
    frames(`film-${s.id}`, Array.from({ length: set.n }, (_, f) => [f ? uAt(f) : 0, frame(f, set.n)]), 'object-position');
    css.push(`.set-${s.id} .film{animation-name:film-${s.id};animation-timing-function:step-end}`);
  } else frames(`pose-${s.id}`, steps, 'object-position');
  if (set.ride) {
    frames(`film-${s.id}`, Array.from({ length: set.n }, (_, f) => [at(f), frame(f, set.n)]), 'object-position');
    css.push(`.set-${s.id} .film{animation-name:film-${s.id};animation-timing-function:step-end}`);
    out(`art/night-${s.id}.png`, strip(set, f => nightView({ n: 1, draw: () => set.draw(f) }, true)));
    // what he says, and when: from the floor on, in art pixels of the hold
    const part = u => num((at(u) * (spanArt + s.hold)) - s.a);
    set.says.forEach(([p, q], i) => css.push(`#${s.id} .say:nth-child(${i + 1}){--from:${part(p)};--len:${num(part(q) - part(p))}}`));
    css.push(`#${s.id}{--last:${part(set.says.at(-1)[0])};--late:${part(set.late)}}`);
  }
});
/** What night changes in a set, as one picture to lay over all its frames: only the view through the window. */
function nightView(set, raw) {
  let v;
  for (let f = 0; f < set.n; f++) {
    const day = set.draw(f), dark = byNight(() => set.draw(f)); v ??= new day.constructor(SW, SH);
    dark.d.forEach((c, i) => { if (c !== day.d[i]) { if (v.d[i] && v.d[i] !== c) throw new Error('the night view moves at frame ' + f); v.d[i] = c; } });
  }
  return raw ? v : v.png();
}
function strip(set, draw = set.draw) { let all; for (let f = 0; f < set.n; f++) { const d = draw(f); all ??= new d.constructor(SW, SH * set.n); all.put(d, 0, f * SH); } return all.png(); }

/* ---------- the way from one stop to the next: from floor to floor along the trail, seen from the middle line ---------- */
STOPS.slice(0, -1).forEach((s, i) => {
  const n = STOPS[i + 1], a = edge(s, 1), b = edge(n, 0), t = TRAVEL[s.id], mix = (u, v, q) => u + (v - u) * q;
  css.push(`.leg-${s.id}{--begin:${mark(s, 1)};--end:${mark(n, 0)};--go:go-${s.id};--pose:step-${s.id}}`);
  const extra = q => { if (!t.move) return [0, 0]; const k = Math.max(1, t.move.findIndex(m => m[0] >= q - 1e-9)), [q0, x0, y0] = t.move[k - 1], [q1, x1, y1] = t.move[k], r = (q - q0) / (q1 - q0); return [mix(x0, x1, r), mix(y0, y1, r)]; };
  const qs = [...new Set([...Array.from({ length: 17 }, (_, k) => k / 16), ...(t.move ?? []).map(m => m[0])])].sort((x, y) => x - y);
  frames(`go-${s.id}`, qs.map(q => { const [x, y] = extra(q); return [q, `translate(calc(${num(trailX(mix(s.y, n.y, q)))}*var(--sway) + ${num(x)}*var(--fig)),calc(${num(mix(-a.px, -b.px, q))}*var(--px) + ${num(mix(-a.off, -b.off, q))}svh + ${num(y)}*var(--fig)))`]; }));
  frames(`step-${s.id}`, t.step.map(([q, f]) => [q, shift(f)]), 'object-position');
});
// and down from the hero, where they stand twice as large
const first = STOPS[0], lane = `calc(${first.x}*var(--sway))`;
css.push(`.leg-hero{--begin:calc(-1*var(--s0));--end:${mark(first, 0)};--go:go-hero;--pose:step-hero}`);
frames('go-hero', [[0, `translate(${lane},calc(var(--hero-h) - var(--feet-up)*var(--px) - 50svh)) scale(2)`], [1, `translate(${lane},calc(${first.a}*var(--px))) scale(1)`]]);
frames('step-hero', [[0, shift('stand')], ...Array.from({ length: 24 }, (_, i) => [.012 + i / 24.5, shift('front' + i % 4)])], 'object-position');
// the monitor: the view goes in and out, the projects pass. The easing makes the size change by about the same share at every step.
// It is written out because Chrome ignores var() in a keyframe's timing function.
const Z = HOME.zoom / HOLD, small = 'translate(calc(-1*var(--go-x)),calc(-1*var(--go-y))) scale(calc(1/var(--zoom)))';
css.push(`@keyframes zoom{0%{transform:${small};animation-timing-function:cubic-bezier(.3,.12,.68,.35)}${pct(Z)},${pct(1 - Z)}{transform:none;animation-timing-function:cubic-bezier(.32,.65,.7,.88)}100%{transform:${small}}}`);
const rest = i => (HOME.zoom + i * (HOME.rest + HOME.move)) / HOLD, up = i => `translateY(calc(${-i}*var(--open-h)))`;
frames('projects', [0, 1, 2].flatMap(i => [[rest(i), up(i)], [rest(i) + HOME.rest / HOLD, up(i)]]));

out('art/avatar.png', sheet().png());
for (const [n, c] of Object.entries(BEANIE)) out('art/' + n + '.png', c.png());
// the beanie's turn: the rest of the hold. It lands where the seated head is, 58 art pixels into the set and 40 above its floor.
css.push(`.promo{--from:calc(${SC + HELD.names}*var(--px) + var(--hold-t) + var(--hold));--len:calc(${HOLD_S - HELD.names}*var(--px));--k:${HELD.x};--land-x:58;--land-y:40}`, `#scalable .names{--after:calc(${HELD.names}*var(--px))}`);
const home = STOPS.find(s => s.id === 'home');
out('css/route.css', `/* Written by tools/build-cast.mjs from tools/route.mjs, sets.mjs and avatar.mjs. Do not edit by hand. */
/* --track-h: length of the track; --pin, --hold: where and for how long it holds; --hold-s: the shorter hold at Scalable, --hold-t: the one on the train, in art pixels.
   --split: where the second part of the picture begins. --ride-y: the train's floor.
   --sw, --sh, --tx, --fy: a set and where its trail and floor are.
   --cw to --gy: one pose of the traveller, --x1: the lane of the first stop. --home-y, --home-k: the stop with the zoom.
   --glass-*: the computer's glass in that set. --wall-*: the wall where a stop's names rise; --seat, --focus: when he sits and
   which name rests at the settled stop; --keep, --keep-from: how long the names stay on that wall while the picture holds.
   --begin, --end: a stretch of the way, on the middle line. */
:root{--track-h:${H};--pin:${PIN};--hold:${HOLD}svh;--hold-s:calc(${HOLD_S} * var(--px));--hold-t:calc(${RIDE.hold} * var(--px));--ride-y:${RIDE.y};--split:${1064 + GAP};--sw:${SW};--sh:${SH};--tx:${TX};--fy:${FY};--cw:${CW};--ch:${CH};--gx:${GX};--gy:${GY};--x1:${STOPS[0].x};--home-y:${home.y};--home-k:${home.x};--glass-x:${GLASS.x};--glass-y:${GLASS.y};--glass-w:${GLASS.w};--glass-h:${GLASS.h}}
${css.join('\n')}
`);
console.log(NAMES.length, 'poses,', css.length, 'rules');
