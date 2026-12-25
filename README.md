# gabrielbahniuk.dev

Gabriel Bahniuk's portfolio: static HTML and CSS, no build step and no dependencies.

| Path | What it holds |
| --- | --- |
| `index.html`, `impressum.html`, `datenschutz.html` | The pages |
| `css/` | `tokens.css` (colours, sizes), `styles.css`, `legal.css` (Impressum and privacy policy), `route.css` (generated) |
| `theme.js` | The theme button |
| `art/` | Pictures, most of them generated |
| `fonts/` | Fonts and their licences |
| `tools/` | The scripts that draw the art and version the files |
| `robots.txt`, `sitemap.xml` | For search engines; Cloudflare puts its own rules for AI bots above ours |
| `apps/` | The app overview, with its own design, and a redirect to MarketList |

## Preview

    python3 -m http.server 8000 --bind 127.0.0.1

Then open <http://localhost:8000>.

## Art

After a change in `tools/` or to the colours in `css/tokens.css`, with Node.js:

    node tools/build-cast.mjs && node tools/build-scene.mjs && node tools/favicon.mjs

Then stamp the new files (next section) and commit the result. [tools/README.md](tools/README.md) has the details and the third-party credits.

## Before every release

    node tools/version.mjs

Browsers and Cloudflare keep pictures, fonts, CSS and `theme.js` for hours or longer. This script writes `?v=<content hash>` behind their addresses in the pages and stylesheets, so a changed file is fetched at once and an unchanged one stays cached. Nothing runs it for you: if it is forgotten, returning visitors get the new page with old files. `node tools/version.mjs --check` fails when a stamp is old.

## Publishing

GitHub Pages serves the root of `main`, so every file here is public and its path is its address. `CNAME` sets the domain.
