# gabrielbahniuk.dev

Gabriel Bahniuk's portfolio: static HTML and CSS, no build step and no dependencies.

| Path | What it holds |
| --- | --- |
| `index.html`, `impressum.html`, `datenschutz.html` | The pages |
| `css/` | `tokens.css` (colours, sizes), `styles.css`, `legal.css` (Impressum and privacy policy), `route.css` (generated) |
| `theme.js` | The theme button |
| `art/` | Pictures, most of them generated |
| `fonts/` | Fonts and their licences |
| `tools/` | The scripts that draw the art |
| `apps/` | The app overview, with its own design, and a redirect to MarketList |

## Preview

    python3 -m http.server 8000 --bind 127.0.0.1

Then open <http://localhost:8000>.

## Art

After a change in `tools/` or to the colours in `css/tokens.css`, with Node.js:

    node tools/build-cast.mjs && node tools/build-scene.mjs && node tools/favicon.mjs

Commit the result. [tools/README.md](tools/README.md) has the details and the third-party credits.

## Publishing

GitHub Pages serves the root of `main`, so every file here is public and its path is its address. `CNAME` sets the domain.
