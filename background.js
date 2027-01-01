/**
 * background.js — Service Worker for Badge Updates
 *
 * Chrome's "always-on" background script for tab-out.
 * Its only job: keep the toolbar badge showing the current open tab count.
 *
 * Since we no longer have a server, we query extApi.tabs directly.
 * The badge counts real web tabs (skipping chrome:// and extension pages).
 *
 * Color coding gives a quick at-a-glance health signal:
 *   Green  (#3d7a4a) → 1–10 tabs  (focused, manageable)
 *   Amber  (#b8892e) → 11–20 tabs (getting busy)
 *   Red    (#b35a5a) → 21+ tabs   (time to cull!)
 */

const extApi = globalThis.browser || globalThis.chrome;
if (!extApi) {
  throw new Error('tab-home requires a browser extension API.');
}


// ─── Badge updater ────────────────────────────────────────────────────────────

/**
 * updateBadge()
 *
 * Counts open real-web tabs and updates the extension's toolbar badge.
 * "Real" tabs = not chrome://, not extension pages, not about:blank.
 */
async function updateBadge() {
  try {
    const tabs = await extApi.tabs.query({});

    // Only count actual web pages — skip browser internals and extension pages
    const count = tabs.filter(t => {
      const url = t.url || '';
      return (
        !url.startsWith('chrome://') &&
        !url.startsWith('chrome-extension://') &&
        !url.startsWith('about:') &&
        !url.startsWith('edge://') &&
        !url.startsWith('brave://') &&
        !url.startsWith('moz-extension://') &&
        url !== 'about:newtab'
      );
    }).length;

    // Don't show "0" — an empty badge is cleaner
    await extApi.action.setBadgeText({ text: count > 0 ? String(count) : '' });

    if (count === 0) return;

    // Pick badge color based on workload level
    let color;
    if (count <= 10) {
      color = '#3d7a4a'; // Green — you're in control
    } else if (count <= 20) {
      color = '#b8892e'; // Amber — things are piling up
    } else {
      color = '#b35a5a'; // Red — time to focus and close some tabs
    }

    await extApi.action.setBadgeBackgroundColor({ color });

  } catch {
    // If something goes wrong, clear the badge rather than show stale data
    extApi.action.setBadgeText({ text: '' });
  }
}

// ─── Event listeners ──────────────────────────────────────────────────────────

async function registerContextMenus() {
  try {
    const result = extApi.contextMenus.removeAll();
    if (result && typeof result.then === 'function') await result;
  } catch {}

  extApi.contextMenus.create({
    id:       'wolfy-favorite-page',
    title:    'Add page to tab-home favorites',
    contexts: ['page'],
  });
  extApi.contextMenus.create({
    id:       'wolfy-favorite-link',
    title:    'Add link to tab-home favorites',
    contexts: ['link'],
  });
}

// Update badge when the extension is first installed
extApi.runtime.onInstalled.addListener(() => {
  updateBadge();
  registerContextMenus();
});

// Right-click handler - save URL to favorites
// Tiny brand-name extractor (mirrors friendlyDomain in app.js for the
// background-script context, where we don't share helpers).
function brandFromUrl(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    const parts = host.split('.');
    const TLDS_2 = ['co.uk', 'co.jp', 'com.cn', 'com.tw', 'com.au', 'com.hk', 'co.kr'];
    let brand;
    if (parts.length >= 3 && TLDS_2.includes(parts.slice(-2).join('.'))) {
      brand = parts[parts.length - 3];
    } else if (parts.length >= 2) {
      brand = parts[parts.length - 2];
    } else {
      brand = parts[0];
    }
    return brand ? brand.charAt(0).toUpperCase() + brand.slice(1) : url;
  } catch { return url; }
}

extApi.contextMenus.onClicked.addListener(async (info, tab) => {
  let url;
  if (info.menuItemId === 'wolfy-favorite-page') {
    url = tab && tab.url;
  } else if (info.menuItemId === 'wolfy-favorite-link') {
    url = info.linkUrl;
  } else {
    return;
  }

  if (!url) return;
  const title = brandFromUrl(url);
  // Skip browser-internal pages
  if (url.startsWith('chrome://') ||
      url.startsWith('chrome-extension://') ||
      url.startsWith('about:') ||
      url.startsWith('edge://') ||
      url.startsWith('brave://') ||
      url.startsWith('moz-extension://') ||
      url === 'about:newtab') {
    return;
  }

  try {
    const { favorites = [] } = await extApi.storage.local.get('favorites');
    if (favorites.some(f => f.url === url)) return;
    // Place at the first free slot — no upper bound.
    const taken = new Set(favorites.map(f => f.slot));
    let slot = 0;
    while (taken.has(slot)) slot++;
    favorites.push({
      id:      Date.now().toString(),
      url,
      title:   title || url,
      addedAt: new Date().toISOString(),
      slot,
    });
    await extApi.storage.local.set({ favorites });
  } catch (err) {
    console.warn('[wolfy] context menu favorite failed:', err);
  }
});

// Update badge when Chrome starts up
extApi.runtime.onStartup.addListener(() => {
  updateBadge();
});

// Update badge whenever a tab is opened
extApi.tabs.onCreated.addListener(() => {
  updateBadge();
});

// Update badge whenever a tab is closed
extApi.tabs.onRemoved.addListener(() => {
  updateBadge();
});

// Update badge when a tab's URL changes (e.g. navigating to/from chrome://)
extApi.tabs.onUpdated.addListener(() => {
  updateBadge();
});

// ─── Initial run ─────────────────────────────────────────────────────────────

// Run once immediately when the service worker first loads
updateBadge();
