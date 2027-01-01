# tab-home

**Your tabs, in order.** A new-tab workspace for favorites, open tabs, and the tasks you want to resume later.

把常用网站、当前标签页和待继续的任务放在同一个新标签页中；整理标签时，批量关闭也有本地恢复记录。

[![Latest release](https://img.shields.io/github/v/release/METAXGTSEOSEM/Chrome-Tab?label=release)](https://github.com/METAXGTSEOSEM/Chrome-Tab/releases/latest)
[![Build and release](https://github.com/METAXGTSEOSEM/Chrome-Tab/actions/workflows/release.yml/badge.svg)](https://github.com/METAXGTSEOSEM/Chrome-Tab/actions/workflows/release.yml)

[Screenshots](#screenshots) · [Features](#features) · [Install](#install) · [How it works](#how-it-works) · [Build](#build-from-source)

## Screenshots

These screenshots show the **v1.1.3 interface with demo tabs and favorites**. They do not contain a personal browser profile.

### Dashboard · dark and light

| Dark | Light |
| --- | --- |
| ![Dark dashboard with favorites, pinned tabs and category groups](assets/dashboard-dark.png) | ![Light dashboard with the same tab and favorites layout](assets/dashboard-light.png) |

### Group tabs by domain

![Domain view showing pinned tabs and GitHub tabs grouped together](assets/domain-view.png)

### Save a workspace and preview its links

![Workspaces dialog with saved workspaces, recent cleanups and a link preview](assets/workspaces-preview.png)

### Confirm before bulk cleanup

![Bulk cleanup confirmation showing the tab count, window count and pinned-tab protection](assets/cleanup-confirm.png)

### Narrow window

<img src="assets/mobile-dark.png" width="390" alt="Responsive dark dashboard in a narrow browser window">

## Features

| Area | What it does |
| --- | --- |
| **Favorites** | Keep frequently used sites on the new tab page. Add them directly or star an open tab; use custom logos when needed. |
| **Open tabs** | Separate pinned tabs, group the rest by category or domain, search by title/URL, and collapse groups. |
| **Categories** | Automatically organize common sites and set a manual category for a domain when auto-detection is not enough. |
| **Workspaces** | Name and save eligible tabs from the current window, preview their links, then reopen them in a **new** window. |
| **Safer bulk cleanup** | Confirm the scope before group/bulk closing, save a recovery copy first, and reopen one of the latest 10 cleanup batches. |
| **Personalization** | Switch between dark/light themes and eight interface languages; import or export your configuration. |

The ambient lettering, double-ring seal, aurora color fields and subtle grain form the current visual design. Reduced-motion preferences are respected.

## Install

Download the latest matching ZIP from [GitHub Releases](https://github.com/METAXGTSEOSEM/Chrome-Tab/releases/latest).

| Browser | Release asset | Installation |
| --- | --- | --- |
| Chrome, Edge, Brave and other Chromium browsers | `tab-home-v<version>-chrome-edge.zip` | Load the unpacked folder |
| Firefox 109+ | `tab-home-v<version>-firefox.zip` | Load temporarily for local testing; permanent distribution requires a signed add-on |

### Chrome / Edge / Brave

1. Download and unzip the `chrome-edge` asset to a folder you will keep.
2. Open `chrome://extensions`, `edge://extensions` or `brave://extensions`.
3. Enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`.
4. Open a new tab. Keep the unpacked folder in place while the extension is installed.

### Firefox

1. Download and unzip the `firefox` asset.
2. Open `about:debugging#/runtime/this-firefox` and select **Load Temporary Add-on**.
3. Choose `manifest.json` inside the unzipped folder and open a new tab.

Temporary add-ons do not persist across Firefox restarts. The GitHub ZIP is a local testing package, not a signed Firefox store installation.

## How it works

### Pick up a task later

Open **Workspaces** beneath Favorites, name the current window, and save it. The panel lets you preview saved URLs before opening them in a new window. Saving a workspace does **not** close your current tabs.

### Clean up without losing the links

Bulk and group-close actions show the number of eligible tabs and windows before closing. A recovery record is written to local storage **before** any tabs are removed; if that write fails, the bulk close does not proceed. Use **Undo last cleanup** or **Workspaces → Recent cleanups** to reopen the links in a new window.

Pinned tabs, private-window tabs and browser-internal pages are excluded from workspace saves and recoverable bulk cleanup. Recovery reopens URLs; it does not reconstruct unsaved forms, page state or tab history. Single-tab closing keeps its existing behavior and is not part of this bulk-recovery flow.

### Back up your setup

Use **Import/export** in the toolbar. The JSON export includes favorites, saved workspaces, language, theme, tab view, collapsed groups and manual category overrides. Recent cleanup records are **not** included. Import replaces the corresponding local settings after confirmation, so export your current setup first.

Favorites, workspaces and recovery records live in the browser profile's extension storage. There is no account or cloud sync. Site icons may be loaded from the sites themselves or a favicon fallback service.

## Languages

English, 简体中文, Español, 한국어, 日本語, Русский, Deutsch and Français.

## Build from source

Requires Node.js 18+, `zip` and `unzip` for release archives.

```bash
node tools/build-release.mjs --zip
```

The script validates both browser manifests and archives, then writes the Chrome/Edge and Firefox ZIPs to `dist/release/`. To create unpacked development folders instead, run `node tools/build-release.mjs`; they appear under `dist/tab-home-v<version>/`.

The dashboard uses plain HTML, CSS and ordered JavaScript files under `scripts/`. `index.html` sets their load order; `app.js` wires up interactions. If you add a runtime file, also add it to `tools/build-release.mjs` so it is included in both packages.

## Credits

tab-home by [WolfyXBT](https://x.com/wolfyxbt), forked from [tab-out](https://github.com/zarazhangrui/tab-out) by [Zara](https://x.com/zarazhangrui).

## Star History

<a href="https://www.star-history.com/#METAXGTSEOSEM/Chrome-Tab&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=METAXGTSEOSEM/Chrome-Tab&amp;type=Date&amp;theme=dark">
    <img alt="Star History trend for METAXGTSEOSEM/Chrome-Tab" src="https://api.star-history.com/svg?repos=METAXGTSEOSEM/Chrome-Tab&amp;type=Date">
  </picture>
</a>
