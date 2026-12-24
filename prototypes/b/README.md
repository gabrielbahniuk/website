# Prototype B: A Travessia

One scroll, one traveller: the avatar in the hero shrinks onto the trail with the first scroll and travels from Brazil to T-Systems, home and Scalable Capital, then waves at the mailbox. At home the page zooms into the computer, where three projects pass by.

Static files, no build needed to view them. From the repository root: `python3 -m http.server 8000`, then open `/prototypes/b/`.

## How it works

- The plain page is the base: a still map with the large avatar, one still pose in each set, and the projects and names as ordinary lists. Reduced motion, print, browsers without scroll timelines, very large text and windows lower than 26rem (phones held sideways) get this version.
- The journey is CSS only, added inside `@media (prefers-reduced-motion: no-preference)` and `@supports`. It is driven by the page's own scrolling. Only the arrow moves by itself, for less than five seconds.
- During the zoom the projects stay in normal document flow. The room has a hole where its screen is and the links are seen through it, so scrolling, Tab and Shift+Tab work natively.
- JavaScript is only the theme button (`theme.js`).

## Art

The pixel art in `art/` is generated, except the logo, the arrow and the project pictures. Edit the sources in `tools/`, then run from this folder:

    node tools/build-cast.mjs && node tools/build-scene.mjs

| Source | What it holds |
| --- | --- |
| `route.mjs` | The stops, the trail and what the traveller does at each point |
| `avatar.mjs` | The character's poses |
| `sets.mjs` | The sets, frame by frame |
| `pixels.mjs` | Pixel drawing and PNG helpers |
| `build-cast.mjs` | Writes `avatar.png`, `set-*.png`, `route.css` |
| `build-scene.mjs` | Writes `scene.svg` |

The trail, the sets and the traveller all read `route.mjs`, so change positions there and not in the CSS.

`screenshots/` has every scene and the zoom at 390 and 1440 pixels wide, light and dark.

## Third-party material and pictures

- `art/scalable-icon.svg`: the Scalable Capital mark, unaltered, from <https://de.scalable.capital/icon.svg>. It is the company's trademark; shown small, on the phone in the Munich office.
- `art/project-*.webp`: captured from the public pages of the three projects linked on the page.
- Fonts: Jersey 25 and Atkinson Hyperlegible Next, with their licences in `fonts/`.

## Open facts

Anything unknown is marked `[TODO: ...]` on the page.
