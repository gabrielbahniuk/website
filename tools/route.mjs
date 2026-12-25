// The one source for the route's geometry, in art pixels (--px). build-scene.mjs draws the trail from it and
// build-cast.mjs writes the avatar's keyframes from it, so the painted path and the walking figure cannot drift apart.
// GAP: how much further the Alps lie below the Atlantic than in the drawings' own coordinates; room for the lake in the clouds and the railway below it.
// RIDE: the part of it that belongs to the train between the lake and the summit.
export const RIDE = 136, GAP = 160 + RIDE;
export const W = 640, H = 1696 + GAP, CX = W / 2;
export const A = -62, B = -10; // the two trail lanes, relative to the middle; every set stands to the right of its lane
// y: floor of the set. a, b: a stop lasts from a above to b below its floor, measured at the viewport's middle line.
// Between two stops the traveller is on the way. At home the stop is measured in svh instead, around PIN.
// hold: extra scroll distance, in art pixels, when the picture stops with its floor on the middle line, so its names have time.
// names: how much of the hold is theirs; the rest belongs to the beanie.
export const STOPS = [
  { id: 'brazil', y: 120, x: B, a: 72, b: 60 },
  { id: 'crossing', y: 416, x: A, a: 88, b: 60 },
  { id: 'lake', y: 730, x: B, a: 100, b: 30 },
  { id: 'german', y: 876, x: B, a: 84, b: 40, hold: 440 },
  { id: 'tsystems', y: 736 + GAP, x: B, a: 88, b: 60 },
  { id: 'home', y: 960 + GAP, x: A },
  { id: 'scalable', y: 1184 + GAP, x: B, a: 88, b: 60, hold: 330, names: 140 },
  { id: 'chest', y: 1416 + GAP, x: B, a: 120, b: 48 },
  { id: 'contact', y: 1672 + GAP, x: A, a: 60, b: H - 1672 - GAP },
];
// The page holds while the view zooms into the computer at home: the middle line is then PIN art pixels down the track.
export const PIN = 940 + GAP;
// The stop at home, in svh, so its shares never change: come in, zoom, rest on each project and move to the next, zoom, leave.
export const HOME = { in: 18, zoom: 50, rest: 28, move: 44, out: 18 };
export const HOLD = 2 * HOME.zoom + 3 * HOME.rest + 2 * HOME.move;
// Bends between stops: the path keeps to its lane beside a card, and is back in lane before the next set begins.
export const LEGS = STOPS.slice(0, -1).map((s, i) => {
  const n = STOPS[i + 1];
  if (s.id === 'crossing') return { from: s.y, to: n.y, x0: s.x, x1: n.x, fly: true };
  if (s.x === B && n.x === B) return { from: s.y + 6, to: n.y - 4, x0: B, x1: B };
  return s.x === B ? { from: s.y + 6, to: n.y - (n.id === 'contact' ? 46 : 92), x0: B, x1: A } // the mailbox is low, so the last bend may run longer
    : { from: s.y + 106, to: n.y - 4, x0: A, x1: B };
});
const curve = q => { // cubic-bezier(.4, 0, .6, 1), solved for x = q
  let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2, x = 1.2 * t * (1 - t) ** 2 + 1.8 * t * t * (1 - t) + t ** 3; x < q ? lo = t : hi = t; }
  const t = (lo + hi) / 2; return 3 * t * t * (1 - t) + t ** 3;
};
export function trailX(y) {
  for (const l of LEGS) { if (y < l.from) return l.x0; if (y <= l.to) return l.x0 + (l.x1 - l.x0) * curve((y - l.from) / (l.to - l.from)); }
  return STOPS.at(-1).x;
}
