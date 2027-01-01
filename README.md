# tab-home

A personal new-tab dashboard for favorites, open tabs, and browser workflow cleanup.

`tab-home` replaces the default new tab page with a focused dashboard. It keeps long-term favorites on the left, groups currently open tabs by category or domain, and lets you export/import your local configuration.

## Interface Preview

### Dashboard

Favorites and open tabs in one place, with category-based grouping.

![tab-home dashboard with favorites and grouped browser tabs](assets/ui-1.svg)

<details>
<summary><strong>Category settings and configuration backup</strong></summary>

Assign websites to categories and export or import your local configuration.

![Category settings with configuration export and import controls](assets/ui-2.svg)

</details>

<details>
<summary><strong>Multilingual interface</strong></summary>

Language options include Chinese, English, Spanish, Korean, Japanese,
Russian, German, and French.

![Overview of supported languages and multilingual category settings](assets/ui-3.svg)

</details>

*Illustrative interface previews. Refer to the installed extension for the current UI.*

## Browser Support

| Browser | Package | Status |
| --- | --- | --- |
| Google Chrome | `-chrome-edge.zip` | Supported |
| Microsoft Edge | `-chrome-edge.zip` | Supported |
| Brave / Chromium browsers | `-chrome-edge.zip` | Supported |
| Mozilla Firefox 109+ | `-firefox.zip` | Supported |

Chrome, Edge, Brave, and other Chromium browsers use the same package. Firefox uses a separate package because it needs a Firefox-safe manifest.

## Download

Download the matching `-chrome-edge.zip` or `-firefox.zip` asset from
[Chrome-Tab Releases](https://github.com/METAXGTSEOSEM/Chrome-Tab/releases).
Historical ZIPs in `dist/` are not used by the release workflow.

## Install On Chrome, Edge, Brave, Or Chromium

1. Download the `-chrome-edge.zip` release asset.
2. Unzip it to a folder you will keep on your computer.
3. Open your browser's extension page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
4. Turn on `Developer mode`.
5. Click `Load unpacked`.
6. Select the unzipped extension folder.
7. Open a new tab. `tab-home` should now replace the default new-tab page.

Important: keep the unzipped folder in place. If you move or delete that folder, the browser cannot load the extension.

## Install On Firefox

Temporary local install:

1. Download the `-firefox.zip` release asset.
2. Unzip it to a folder.
3. Open `about:debugging#/runtime/this-firefox`.
4. Click `Load Temporary Add-on`.
5. Select the unzipped folder's `manifest.json`.
6. Open a new tab.

Firefox temporary add-ons are removed when Firefox restarts. For permanent use, the Firefox package needs to be signed through Mozilla Add-ons.

## Features

- Favorites panel for long-term websites and tools.
- Open-tab grouping by smart category or by domain.
- Built-in categories for AI tools, development, docs and work, search and research, social, media, shopping, finance, local files, and other tabs.
- Manual category override per website/domain.
- Tab search and collapsible tab groups.
- Configuration import/export for favorites, language, theme, view mode, collapsed groups, and category overrides.
- Light and dark themes.
- Multilingual UI.
- Pixel-style fox extension icon.
- Responsive dashboard with airy spacing, multicolour ambient lettering, a double-ring `W` seal, and a layered aurora, light-streak, and film-grain background that respects reduced-motion settings.
- Local named workspaces: save regular, unpinned tabs from the current window,
  preview their URLs and reopen them in a new window.
- Recovery for group closing, duplicate cleanup and bulk closing: confirmation,
  pinned/private-tab protection, a recovery copy saved before closing, and the
  latest 10 cleanup batches kept locally.

Open **Workspaces** below Favorites to save, preview, restore or delete a
workspace, or restore a recent cleanup. **Undo last cleanup** reopens the latest
batch in a new window. Restoring reopens URLs; it cannot recover unsaved forms,
login state, tab navigation history, or in-page actions. Pinned tabs, private
windows and browser-internal pages are excluded. Recovery records contain URLs
and titles and remain in this browser profile; they are not sent to a server.
Workspaces are included in config exports; recent cleanup records are not.
Single-tab closing and duplicate dashboard cleanup retain their existing behavior.

## Languages

Supported languages:

| Language | Code |
| --- | --- |
| Chinese | `zh` |
| English | `en` |
| Spanish | `es` |
| Korean | `ko` |
| Japanese | `ja` |
| Russian | `ru` |
| German | `de` |
| French | `fr` |

## Configuration Backup
Before importing a configuration file, export your current settings as a backup.

Use `Import/export` in the top-right toolbar, or open the category settings panel.

Export includes:

- favorites
- language
- theme
- open-tab view mode
- collapsed groups
- manual category overrides

Import replaces those local extension settings after confirmation.

## Build From Source

Requirements:

- Node.js 18+

Build release folders:

```bash
node tools/build-release.mjs
```

The build script creates:

- `dist/tab-home-v<version>/chrome-edge`
- `dist/tab-home-v<version>/firefox`

Build and verify the same ZIP files as CI (requires `zip` and `unzip`,
available on macOS, Linux, or Windows via WSL):

```bash
node tools/build-release.mjs --zip
```

The verified packages are written to `dist/release/`. Do not commit new ZIPs.

## Release Process

1. Update `manifest.json` to the new `MAJOR.MINOR.PATCH` version and add
   `RELEASE_NOTES_v<version>.md` with the heading `# tab-home v<version>`.
2. Run `node tools/build-release.mjs --zip --tag v<version>` (replace
   `<version>` with the manifest version). Verify and merge the changes.
3. Push the matching Git tag on that commit when ready to publish.

Pull requests and pushes to `main` build and validate without publishing.
A version-tag push builds both ZIPs from the tagged commit, verifies their
contents, and publishes only those CI artifacts. A tag/manifest mismatch,
missing release notes, or invalid archive stops the release.

## v1.1.3 Update Summary

- Rebuilt spacing and typography for a calmer, airier dashboard on desktop and mobile.
- Added a layered ambient background with low-saturation aurora colour fields, soft light streaks, film grain, and a vignette behind the existing lettering and double-ring `W` seal.
- Tuned responsive vertical rhythm so the seal stays visible on shorter laptop viewports, and added reduced-motion support.
- Refined the toolbar, favorites cards, panels, dialogs, and workspace panel.
- Added named local workspaces with preview/restore plus confirmation and local recovery for bulk tab cleanup.
- Split dashboard logic into ordered scripts under `scripts/` and hardened release builds with version checks and archive verification.

## v1.1.2 Update Summary

- Improved favorite icon sharpness.
- Added higher-resolution favicon fallback sources.
- Automatically refreshes previously cached low-resolution favorite icons.
- Changed favorite icon rendering from crop-fill to contain-fit to avoid scaling artifacts.

## v1.1.1 Update Summary

- Fixed unstable category dropdown behavior inside tab rows.
- Kept tab-row actions visible while the category select is focused.
- Delayed category regrouping until after selection completes, preventing flicker.

## v1.1.0 Update Summary

- Added cross-browser support for Chrome, Edge, Chromium browsers, and Firefox.
- Added separate Chrome/Edge and Firefox release packages.
- Added smart category grouping, category/domain view switching, tab search, collapsible groups, and manual category overrides.
- Added configuration import/export.
- Added eight UI languages.
- Replaced the extension icon with a pixel-style fox.
- Replaced README screenshots.

## Tech Stack

- JavaScript
- Chrome Extension API / WebExtensions API
- HTML
- CSS

## Code Organization

The dashboard uses ordered classic scripts listed in `index.html`. They share
the same global scope, so their order matters. `scripts/i18n-settings.js`
contains initialization, translations, and settings; `tabs.js` handles browser
tabs; `favorites.js` handles favorite storage; `ui-helpers.js` provides visual
and URL helpers; `categories-config.js` handles categories and import/export;
`icon-cache.js` manages icon caching; `dashboard.js` renders the dashboard; and
`workspaces.js` handles saved workspaces and cleanup recovery. The root `app.js`
registers UI events and starts the application. Update the release file list in
`tools/build-release.mjs` when adding a script.

## Community

[LINUX DO](https://linux.do)

## License

MIT
