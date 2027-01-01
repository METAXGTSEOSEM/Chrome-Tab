# tab-home v1.1.3

## Interface refresh

- Rebuilt dashboard spacing and typography for a calmer, airier layout on desktop and mobile.
- Added a layered ambient background: low-saturation aurora colour fields, soft diagonal light streaks, film grain, and a cinematic vignette.
- Preserved the multicolour ambient lettering and double-ring `W` seal, with responsive sizing that keeps the seal visible on shorter laptop displays.
- Refined the workbench toolbar, favorites cards, section panels, dialogs, and workspace panel while keeping the existing theme and palette.
- Added reduced-motion support for the ambient background animation.

## Workflow and reliability

- Added local named workspaces that save unpinned tabs from the current window, preview their URLs, and reopen them in a new window.
- Added confirmation, pinned/private-tab protection, and local recovery records for group closing, duplicate cleanup, and bulk closing, plus **Undo last cleanup**.
- Split dashboard logic into ordered scripts under `scripts/` and expanded release builds with archive/content verification and version checks.
- Excluded the extension's own pages from badge counts and context-menu actions on Firefox (`moz-extension://`) as well as Chromium browsers.

## Packages

- `tab-home-v1.1.3-chrome-edge.zip` for Chrome, Microsoft Edge, Brave, and other Chromium browsers.
- `tab-home-v1.1.3-firefox.zip` for Firefox 109+.
