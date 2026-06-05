# tab-home v1.1.0

## Highlights

- Added cross-browser source compatibility for Chrome, Edge, Chromium-based browsers, and Firefox.
- Added Firefox release packaging with a Firefox-safe manifest.
- Added Chrome/Edge release packaging.
- Added category-based open-tab grouping with automatic rules.
- Added category and domain view switching.
- Added tab search, collapsible groups, and manual category overrides.
- Added configuration import/export.
- Added UI languages: Chinese, English, Spanish, Korean, Japanese, Russian, German, and French.
- Replaced the extension icon with a pixel-style fox icon.
- Replaced README screenshots.

## Packages

- `tab-home-v1.1.0-chrome-edge.zip` for Chrome, Microsoft Edge, Brave, and other Chromium browsers.
- `tab-home-v1.1.0-firefox.zip` for Firefox 109+.

## Notes

Firefox does not use Chrome's `_favicon` cache permission. The Firefox package removes the Chrome-only `favicon` permission and uses the extension's favicon fallback chain instead.
