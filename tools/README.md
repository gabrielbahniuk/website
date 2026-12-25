# How the home page is made

One scroll, one traveller: Brazil, the plane, the cold lake, the German train line, T-Systems, home, Scalable Capital, a chest of skills and the mailbox. The page itself is static: `index.html`, `css/`, `art/` and `fonts/`. No build is needed to view or publish it. `theme.js` is only the theme button. `css/legal.css` belongs to the Impressum and the privacy policy.

- The plain page is the base: a still map with ordinary text. Reduced motion, print, browsers without scroll timelines or `sibling-index()` and very small windows get this version.
- The journey is CSS only, inside `@media (prefers-reduced-motion: no-preference)` and `@supports`.

## Changing the art

The pixel art is generated, except the two logos, the arrow, the project pictures and `share.png`. From the repository root:

    node tools/build-cast.mjs && node tools/build-scene.mjs && node tools/favicon.mjs

Then run `node tools/version.mjs`, so browsers fetch the changed files (see the main [README](../README.md)).

| Source | What it holds |
| --- | --- |
| `route.mjs` | The stops and the trail; everything reads its positions |
| `avatar.mjs` | The traveller's poses |
| `sets.mjs` | The rooms and scenes, frame by frame |
| `build-cast.mjs` | Writes `art/avatar.png`, `art/set-*.png`, `art/night-*.png` and `css/route.css` |
| `build-scene.mjs` | Writes the landscape, `art/scene-*.png` |

## Third-party material

- `art/scalable-icon.svg`: the Scalable Capital mark, unaltered. It is the company's trademark.
- `art/tsystems-icon.svg`: the T mark that T-Systems uses, unaltered. It is a trademark of Deutsche Telekom. File from Wikimedia Commons (Deutsche_Telekom_2022.svg).
- `art/project-*.webp`: captured from the public pages of the linked projects.
- Fonts: Jersey 25 and Atkinson Hyperlegible Next, licences in `fonts/`.
