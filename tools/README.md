# How the home page is made

One scroll, one traveller: Brazil, the plane, the cold lake, T-Systems, home, Scalable Capital, a chest of skills and the mailbox. The page itself is static: `index.html`, `tokens.css`, `styles.css`, `art/` and `fonts/`. No build is needed to view or publish it. `theme.js` is only the theme button. `legal.css` belongs to the Impressum and the privacy policy.

- The plain page is the base: a still map with ordinary text. Reduced motion, print, browsers without scroll timelines and very small windows get this version.
- The journey is CSS only, inside `@media (prefers-reduced-motion: no-preference)` and `@supports (animation-timeline: scroll())`.

## Changing the art

The pixel art is generated, except the logo, the arrow, the project pictures and `share.png`. From the repository root:

    node tools/build-cast.mjs && node tools/build-scene.mjs && node tools/favicon.mjs

| Source | What it holds |
| --- | --- |
| `route.mjs` | The stops and the trail; everything reads its positions |
| `avatar.mjs` | The traveller's poses |
| `sets.mjs` | The rooms and scenes, frame by frame |
| `build-cast.mjs` | Writes `art/avatar.png`, `art/set-*.png`, `art/night-*.png` and `art/route.css` |
| `build-scene.mjs` | Writes the landscape, `art/scene-*.png` |

`node tools/check-motion.mjs` swipes through the page at three phone sizes and measures what Chrome really showed. It needs Node 22+ and Chrome (`CHROME=path`).

## Third-party material

- `art/scalable-icon.svg`: the Scalable Capital mark, unaltered. It is the company's trademark.
- `art/project-*.webp`: captured from the public pages of the linked projects.
- Fonts: Jersey 25 and Atkinson Hyperlegible Next, licences in `fonts/`.
