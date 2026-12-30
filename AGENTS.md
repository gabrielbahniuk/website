# Website

- Target phone Chrome first. Check the changed page and action at phone size. For scrolling or animation changes, check real touch swipes at 360–412 × 640–732 with CPU throttling, then check desktop and reduced motion. For visual PRs pair matching before/after views. Use a short clip only when stills miss the issue.

## Visual PR evidence

- Normally one matching before/after screenshot pair at approximately 390×700 is enough. Use equivalent viewport, theme, scroll position and page state.
- Verify actual navigation and interaction.
- Add additional desktop evidence only where relevant.
- Use existing Chrome/Playwright tooling or equivalent manual capture. Do not install Playwright into this repository. Use temporary scripts where useful.
- Record base and head revisions.
- Reuse valid evidence during independent review. Do not require new captures for unchanged UI.
- Use authorized GitHub inline attachments when supported; otherwise use existing accessible artifacts or private local evidence. No public image uploads without authorization, and no undocumented endpoints, external storage or screenshot branches.

Keep PR descriptions concise: Scope, Before/After when applicable, Verified behavior, Limitations. Do not create a separate template file.
