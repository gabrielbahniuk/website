// The one source for the route's geometry, in art pixels (--px). build-scene.mjs draws the trail from it and
// build-cast.mjs writes the avatar's keyframes from it, so the painted path and the walking figure cannot drift apart.
export const W = 640, H = 1760, CX = W / 2;
export const A = -62, B = -10; // the two trail lanes, relative to the middle; every set stands to the right of its lane
// y: floor of the set. a, b: how far above and below the viewport's middle line the figure stays put while the page moves on.
export const STOPS = [
  { id: 'brazil', y: 120, x: B, a: 72, b: 48 },
  { id: 'crossing', y: 416, x: A, a: 72, b: 48 },
  { id: 'guide', y: 736, x: B, a: 72, b: 48 },
  { id: 'overnight', y: 960, x: A, a: 88, b: 52 },
  { id: 'kids', y: 1184, x: B, a: 72, b: 48 },
  { id: 'ista', y: 1408, x: A, a: 72, b: 48 },
  { id: 'now', y: 1632, x: B, a: 72, b: H - 1632 },
];
// Bends between stops: the path keeps to its lane beside a card, and is back in lane before the next set begins.
export const LEGS = STOPS.slice(0, -1).map((s, i) => {
  const n = STOPS[i + 1];
  if (s.id === 'crossing') return { from: s.y, to: n.y, x0: s.x, x1: n.x, fly: true };
  return s.x === B ? { from: s.y + 6, to: n.y - 92, x0: B, x1: A } : { from: s.y + 106, to: n.y - 4, x0: A, x1: B };
});
const curve = q => { // cubic-bezier(.5, 0, .5, 1), solved for x = q
  let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const t = (lo + hi) / 2, x = 1.5 * t * (1 - t) ** 2 + 1.5 * t * t * (1 - t) + t ** 3; x < q ? lo = t : hi = t; }
  const t = (lo + hi) / 2; return 3 * t * t * (1 - t) + t ** 3;
};
export function trailX(y) {
  for (const l of LEGS) { if (y < l.from) return l.x0; if (y <= l.to) return l.x0 + (l.x1 - l.x0) * curve((y - l.from) / (l.to - l.from)); }
  return STOPS.at(-1).x;
}
