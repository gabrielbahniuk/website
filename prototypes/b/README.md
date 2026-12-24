# Prototype B: A Travessia

One scroll, one traveller: the avatar in the hero shrinks onto the trail with the first scroll and walks, flies, snowboards and cycles through seven stops, stepping into a small pixel-art set at each one.

Static files, no build needed to view them. From the repository root: `python3 -m http.server 8000`, then open `/prototypes/b/`.

## How it works

- Motion is CSS only, driven by scroll (`animation-timeline`). Nothing moves on its own.
- Browsers without scroll timelines, reduced motion and print get a finished still map: the large avatar in the hero and one still pose in each set.
- JavaScript is only the optional theme switch.

## Art

Everything in `art/` except the logo is generated. Edit the sources in `tools/`, then run from this folder:

    node tools/build-cast.mjs && node tools/build-scene.mjs

| Source | What it holds |
| --- | --- |
| `route.mjs` | The stops, the trail and what the traveller does at each point |
| `avatar.mjs` | The character's poses |
| `sets.mjs` | The seven sets, frame by frame |
| `pixels.mjs` | Pixel drawing and PNG helpers |
| `build-cast.mjs` | Writes `avatar.png`, `set-*.png`, `route.css` |
| `build-scene.mjs`, `build-figures.mjs` | Write `scene.svg`, `figures.svg` |

The trail, the sets and the traveller all read `route.mjs`, so change positions there and not in the CSS.

## Third-party material

- `art/scalable-icon.svg`: the Scalable Capital mark, unaltered, from <https://de.scalable.capital/icon.svg>. It is the company's trademark; shown small, on the phone in two sets.
- Fonts: Jersey 25 and Atkinson Hyperlegible Next, with their licences in `fonts/`.

## Open facts

Anything unknown is marked `[TODO: ...]` on the page.
