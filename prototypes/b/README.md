# Prototype B: A Travessia

One scroll, one traveller: the avatar in the hero shrinks onto the trail with the first scroll and travels from Brazil to T-Systems, home and Scalable Capital, then waves at the mailbox. At home the page zooms into the computer, where three projects pass by.

Static files, no build needed to view them. From the repository root: `python3 -m http.server 8000`, then open `/prototypes/b/`.

## How it works

- The plain page is the base: a still map with the large avatar, one still pose in each set, and the projects and names as ordinary lists. Reduced motion, print, browsers without scroll timelines, very large text and windows lower than 26rem (phones held sideways) get this version.
- The journey is CSS only, added inside `@media (prefers-reduced-motion: no-preference)` and `@supports`. It is driven by the page's own scrolling. Only the arrow moves by itself, for less than five seconds.
- The phone comes first. What must touch is one element, because Chrome can scroll a frame ahead of the animations: in a stop the traveller is a child of the room, and only their frames change. Between stops six figures (`.leg`), one per stretch, walk the trail; one traveller is shown at a time.
- The zoom is one sticky stage with one transformed room. The traveller, the monitor and the project links are inside it, and the links are clipped by plain overflow on the glass. A link that takes keyboard focus opens the monitor.
- A small still of each room lies under its film. Chrome keeps only the parts of a film near the view; without the still, the landscape shows through the walls when a fast swipe or the zoom is quicker than the film can be drawn.
- Heights use `svh`, so the phone's collapsing address bar does not move the scene.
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
| `build-cast.mjs` | Writes `avatar.png`, `set-*.png`, `room-*.png`, `route.css` |
| `build-scene.mjs` | Writes `scene.svg` |

The trail, the sets and the traveller all read `route.mjs`, so change positions there and not in the CSS.

## Checking the motion

    node tools/check-motion.mjs

Swipes through the page at three phone sizes with a slowed-down CPU and measures the frames Chrome really showed: feet on the floor and at their place in the room, panels in the glass, and each traveller taking over where the last one stopped, all within 2 pixels; every room painted; one traveller at a time. It takes about 80 seconds and needs Node 22+ and Chrome (`CHROME=path`). `--keep dir` saves the frames that failed. `--css 'rules'` adds CSS to the page, to see that a fault is caught, for example `--css '.set .cell { margin-left: 5px }'`.

It cannot show Chrome's real address bar (it resizes the view by 56 pixels instead), it skips the first frames after a jump, and it counts a room as painted from nine tenths on. Try a real phone too.

`screenshots/` has every scene and the zoom at 390 and 1440 pixels wide, light and dark.

## Third-party material and pictures

- `art/scalable-icon.svg`: the Scalable Capital mark, unaltered, from <https://de.scalable.capital/icon.svg>. It is the company's trademark; shown small, on the phone in the Munich office.
- `art/project-*.webp`: captured from the public pages of the three projects linked on the page.
- Fonts: Jersey 25 and Atkinson Hyperlegible Next, with their licences in `fonts/`.

## Open facts

Anything unknown is marked `[TODO: ...]` on the page.
