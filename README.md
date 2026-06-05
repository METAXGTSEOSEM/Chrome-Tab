# Chrome Tab / tab-home

`tab-home` is a Chrome new tab extension for long-term favorites and open-tab management. It groups tabs into readable categories, supports manual category overrides, and lets you export or import your local configuration.

## Preview

![Dashboard overview](assets/ui-1.svg)

![Category settings and import/export](assets/ui-2.svg)

![Multilingual category workflow](assets/ui-3.svg)

## What Changed In This Update

- Bumped the extension to `v1.1.0`.
- Added cross-browser support for Chrome, Microsoft Edge, Chromium-based browsers, and Firefox.
- Added release packaging for Chrome/Edge and Firefox.
- Added category-based open-tab grouping with automatic rules.
- Added category and domain view switching.
- Added tab search for open tabs.
- Added collapsible category cards with persisted state.
- Added manual category overrides per website/domain.
- Added a category settings panel with override reset tools.
- Added configuration export/import for favorites, language, theme, view mode, collapsed groups, and manual category rules.
- Added more UI languages: Chinese, English, Spanish, Korean, Japanese, Russian, German, and French.
- Updated category names so translation also applies to the category labels.
- Restyled the category dropdown to match the dark interface.
- Replaced the extension icon with a pixel-style fox icon.
- Replaced all README screenshots.

## Features

- Long-term favorites section for frequently used sites.
- Open tabs grouped by category or by domain.
- Built-in categories for AI tools, development, docs and work, search and research, social, video and media, shopping, finance, local files, and other tabs.
- Rule-based auto classification with manual per-host override.
- Import/export settings from the top-right toolbar or the category settings modal.
- Light and dark themes.
- Multilingual interface.

## Browser Support

- Google Chrome
- Microsoft Edge
- Brave and other Chromium-based browsers
- Mozilla Firefox 109+

Chrome, Edge, Brave, and Chromium browsers use the `chrome-edge` package. Firefox uses the `firefox` package, which removes the Chrome-only `favicon` permission and adds Gecko metadata.

## Install Locally

1. Open `chrome://extensions`.
2. Enable `Developer mode`.
3. Click `Load unpacked`.
4. Select this project folder.
5. Open a new tab to use `tab-home`.

For Firefox local testing:

1. Open `about:debugging#/runtime/this-firefox`.
2. Click `Load Temporary Add-on`.
3. Select the generated Firefox package's `manifest.json`.

## Build Release Packages

Run:

```bash
node tools/build-release.mjs
```

This creates:

- `dist/tab-home-v1.1.0/chrome-edge`
- `dist/tab-home-v1.1.0/firefox`

Zip those folders for browser-store or GitHub release uploads:

- `tab-home-v1.1.0-chrome-edge.zip`
- `tab-home-v1.1.0-firefox.zip`

## Configuration Backup

Use `Import/export` in the top-right toolbar or open category settings from a category card. Export creates a JSON backup for:

- favorites
- language
- theme
- open-tab view mode
- collapsed groups
- manual category overrides

Import replaces those local extension settings after confirmation.

## Languages

Supported languages:

- Chinese
- English
- Spanish
- Korean
- Japanese
- Russian
- German
- French

## Notes

This extension stores its data in Chrome local extension storage. It does not require an external account or server.

## Tech Stack

- JavaScript
- Chrome Extension API
- HTML
- CSS

**Community: [LINUX DO](https://linux.do)**

## License

MIT
