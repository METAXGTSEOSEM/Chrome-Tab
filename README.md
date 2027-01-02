<div align="center">
  <img src="icons/icon128.png" width="72" height="72" alt="tab-home icon">
  <h1>tab-home</h1>
  <p><strong>Your tabs, in order.</strong></p>
  <p>A focused new-tab workspace for favorites, open tabs, and the tasks you want to resume later.</p>
  <p>把常用网站、当前标签页和待继续的任务放在同一个新标签页中。</p>
  <p>
    <a href="https://github.com/METAXGTSEOSEM/Chrome-Tab/releases/latest">Latest release</a> ·
    <a href="https://github.com/METAXGTSEOSEM/Chrome-Tab">Source code</a> ·
    <a href="https://linux.do/">LINUX DO</a>
  </p>
  <p>
    <a href="https://github.com/METAXGTSEOSEM/Chrome-Tab/releases/latest"><img src="https://img.shields.io/github/v/release/METAXGTSEOSEM/Chrome-Tab?label=release" alt="Latest release"></a>
    <a href="https://github.com/METAXGTSEOSEM/Chrome-Tab/actions/workflows/release.yml"><img src="https://github.com/METAXGTSEOSEM/Chrome-Tab/actions/workflows/release.yml/badge.svg" alt="Build status"></a>
    <a href="https://github.com/METAXGTSEOSEM/Chrome-Tab/stargazers"><img src="https://img.shields.io/github/stars/METAXGTSEOSEM/Chrome-Tab?style=flat&label=stars" alt="GitHub stars"></a>
  </p>
</div>

<p align="center">
  <img src="assets/dashboard-dark.png" alt="tab-home dark dashboard with favorites, pinned tabs and grouped open tabs">
</p>

## Why tab-home

Most tab managers help you find a tab. `tab-home` is designed to help you **return to a working context**: keep important links visible, make a large tab set legible, save a task as a local workspace, and clean up without losing the URLs.

| Keep close | Make sense of now | Resume later |
| --- | --- | --- |
| Favorites with custom logos and quick access. | Category or domain grouping, search and collapsible groups. | Named workspaces that reopen links in a new window. |

## Core features

- **Quick links** — Open search engines, social networks and AI tools from three built-in menus with bundled brand icons. Use + to create top-level categories, add links, reorder them by dragging, auto-load site favicons, or open every link in a category at once. Custom categories and links are stored locally and included in configuration exports.
- **Favorites** — Add a URL directly or star an open tab. Upload a custom logo or use automatic favicon resolution.
- **Open-tab workspace** — Separate pinned tabs, group regular tabs by smart category or domain, search by title/URL, and collapse groups.
- **Manual categories** — Override a domain's automatic category when your workflow needs a different grouping.
- **Local workspaces** — Save the eligible tabs in the current window, preview the URLs, and restore them in a new window.
- **Recoverable cleanup** — Bulk and group close actions show their scope first, save a recovery copy before removal, and retain the latest 10 cleanup batches locally.
- **Personal settings** — Dark/light themes, eight languages, and JSON import/export for favorites, workspaces and dashboard settings.

The visual system uses large ambient lettering, a double-ring seal, low-saturation color fields and subtle grain. Reduced-motion preferences are respected.

## Screenshots

The screenshots below use demo tabs and favorites. They are current UI captures and do not contain a personal browser profile.

<details open>
<summary><strong>Dashboard · dark and light</strong></summary>
<br>
<p align="center">
  <img src="assets/dashboard-dark.png" width="49%" alt="Dark tab-home dashboard">
  <img src="assets/dashboard-light.png" width="49%" alt="Light tab-home dashboard">
</p>
</details>

<details>
<summary><strong>Quick links · search, social, AI and personal categories</strong></summary>
<br>
<img src="assets/quick-launch.png" alt="Custom quick-link category beside Search, Social and AI menus, with website links and category controls">
</details>

<details>
<summary><strong>Organize tabs by domain</strong></summary>
<br>
<img src="assets/domain-view.png" alt="Open tabs grouped by domain">
</details>

<details>
<summary><strong>Save and preview a workspace</strong></summary>
<br>
<img src="assets/workspaces-preview.png" alt="Workspace panel with saved workspaces and URL preview">
</details>

<details>
<summary><strong>Confirm a bulk cleanup</strong></summary>
<br>
<img src="assets/cleanup-confirm.png" alt="Bulk cleanup confirmation dialog">
</details>

<details>
<summary><strong>Responsive narrow layout</strong></summary>
<br>
<p align="center"><img src="assets/mobile-dark.png" width="390" alt="Responsive narrow dark layout"></p>
</details>

## Install

Download the matching package from [GitHub Releases](https://github.com/METAXGTSEOSEM/Chrome-Tab/releases/latest).

| Browser | Package | Local installation |
| --- | --- | --- |
| Chrome, Edge, Brave and other Chromium browsers | `tab-home-v<version>-chrome-edge.zip` | Load the unpacked folder |
| Firefox 109+ | `tab-home-v<version>-firefox.zip` | Load temporarily for local testing |

### Chromium browsers

1. Download and unzip the `chrome-edge` package to a permanent folder.
2. Open `chrome://extensions`, `edge://extensions` or `brave://extensions`.
3. Turn on **Developer mode** → **Load unpacked** → select the folder containing `manifest.json`.
4. Open a new tab. Keep the folder in place while the extension is installed.

### Firefox

1. Download and unzip the `firefox` package.
2. Open `about:debugging#/runtime/this-firefox`.
3. Choose **Load Temporary Add-on** and select the package's `manifest.json`.

Firefox temporary add-ons are removed when Firefox restarts. Permanent Firefox distribution requires a signed add-on.

## Three useful workflows

### 1. Save a task before closing the browser

Open **Workspaces** under Favorites, enter a name such as `SEO audit — January`, and choose **Save current window**. The current tabs stay open. Later, preview the saved links and choose **Open in new window**.

### 2. Clean up a crowded tab set

Use a group or bulk close action. The confirmation dialog shows the number of tabs and windows. A local recovery record is saved before any eligible tab is removed, so storage failure stops the operation instead of leaving an incomplete backup.

### 3. Restore the last cleanup

Choose **Undo last cleanup**, or open **Workspaces → Recent cleanups** and preview a batch. Restoring reopens URLs in a new window.

Pinned tabs, private-window tabs and browser-internal pages are excluded from workspace saves and recoverable bulk cleanup. Restoration reopens URLs; it does not restore unsaved forms, login state, page state or tab history.

## Local data and privacy

- Favorites, workspaces, settings and recovery records stay in the browser profile's extension storage.
- There is no account, server-side database or cloud sync in the extension.
- Configuration export is a local JSON download; recent cleanup records are intentionally excluded from exports.
- Site icons can be loaded from the site itself or a favicon fallback service.

## Languages

English · 简体中文 · Español · 한국어 · 日本語 · Русский · Deutsch · Français

## Build from source

Requirements: Node.js 18+, `zip` and `unzip` for release archives.

```bash
node tools/build-release.mjs --zip
```

The build validates both browser manifests and archives, then writes the verified packages to `dist/release/`. To create unpacked development folders instead:

```bash
node tools/build-release.mjs
```

The dashboard is plain HTML, CSS and ordered JavaScript. Scripts under `scripts/` share the page scope, so their order in `index.html` matters. If you add a runtime file, add it to `tools/build-release.mjs` as well.

## Community

Discuss the project, share workflow ideas and report improvements in the [LINUX DO community](https://linux.do/).

## Star history

<p align="center">
  <img src="assets/star-history-modern.svg" alt="Modern star history chart for Chrome-Tab">
</p>

This is a clean repository snapshot generated from GitHub star timestamps. For the live interactive view and alternate chart modes, open [Star History](https://www.star-history.com/#METAXGTSEOSEM/Chrome-Tab&Date).
