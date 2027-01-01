'use strict';

/* ----------------------------------------------------------------
   LONG-TERM FAVORITES — extApi.storage.local

   Stored under the "favorites" key. Permanent bookmarks the user
   wants one-click access to.

   Schema:
   [
     {
       id:      "1712345678901",
       url:     "https://example.com",
       title:   "Example",
       addedAt: "2026-05-01T10:00:00.000Z",
     },
     ...
   ]
   ---------------------------------------------------------------- */

/* Favorite shape: { id, url, title, addedAt, slot, customLogo? }

   `slot` is an explicit grid index. New favorites are placed at the
   first empty slot. Deleting a card leaves a gap so the rest don't
   shift around. The visible column count can change with screen width;
   cards just reflow into different (row, col) positions while keeping
   their slot index. */

async function getFavorites() {
  const { favorites = [] } = await extApi.storage.local.get('favorites');
  return favorites
    .filter(f => f && f.type !== 'folder' && f.url)
    .map(({ type, parentId, ...rest }) => rest);
}

async function addFavorite(url, title, customLogo = null) {
  url = normalizeFavoriteUrl(url);
  if (!url) return false;
  const favorites = await getFavorites();
  if (favorites.some(f => f.url === url)) return false;

  // Auto-derive a clean brand-style title (e.g. "Binance" from www.binance.com)
  // when no explicit title was passed.
  const cleanTitle = (title || '').trim();
  let finalTitle;
  if (cleanTitle) {
    finalTitle = cleanTitle;
  } else {
    try { finalTitle = friendlyDomain(new URL(url).hostname) || url; }
    catch { finalTitle = url; }
  }

  // Place at the first empty slot — no hard cap.
  const taken = new Set(favorites.map(f => f.slot));
  let slot = 0;
  while (taken.has(slot)) slot++;

  const fav = {
    id:      Date.now().toString(),
    url,
    title:   finalTitle,
    addedAt: new Date().toISOString(),
    slot,
  };
  if (typeof customLogo === 'string' && customLogo.startsWith('data:image/') && customLogo.length <= 300000) {
    fav.customLogo = customLogo;
  }
  favorites.push(fav);
  await extApi.storage.local.set({ favorites });
  return true;
}

/**
 * Set a favorite's slot. If another favorite already owns that slot,
 * swap their slots — gives users predictable "click-and-place" behaviour
 * during drag-and-drop reordering.
 */
async function setFavoriteSlot(id, newSlot) {
  if (!id || typeof newSlot !== 'number') return;
  if (newSlot < 0 || newSlot >= SLOT_UPPER_BOUND) return;
  const favorites = await getFavorites();
  const dragged = favorites.find(f => f.id === id);
  if (!dragged) return;
  if (dragged.slot === newSlot) return;
  const occupant = favorites.find(f => f.slot === newSlot);
  if (occupant) occupant.slot = dragged.slot;
  dragged.slot = newSlot;
  await extApi.storage.local.set({ favorites });
}

/**
 * One-time migration:
 *  - Strip legacy folder entries / parentId / type fields.
 *  - Ensure every favorite has a non-negative slot. Slots that collide
 *    are reassigned to the first free slot. No upper bound — favorites
 *    are unlimited.
 * Idempotent.
 */
async function migrateAwayFromFolders() {
  const { favorites: raw = [] } = await extApi.storage.local.get('favorites');
  if (!raw.length) return;

  const before = JSON.stringify(raw);

  const cleaned = raw
    .filter(f => f && f.type !== 'folder')
    .map(sanitizeFavorite)
    .filter(Boolean);

  // Keep entries with valid non-conflicting slots; everything else gets a fresh one.
  const taken = new Set();
  const needSlot = [];
  for (const f of cleaned) {
    const valid = typeof f.slot === 'number' && f.slot >= 0 && !taken.has(f.slot);
    if (valid) taken.add(f.slot);
    else       needSlot.push(f);
  }

  // Place the rest into vacant slots, in their original order.
  let next = 0;
  for (const f of needSlot) {
    while (taken.has(next)) next++;
    f.slot = next;
    taken.add(next);
  }

  const final = cleaned;

  if (JSON.stringify(final) !== before) {
    await extApi.storage.local.set({ favorites: final });
  }
}

/**
 * updateFavorite(id, fields)
 *
 * Patches a favorite by id. Pass `customLogo: null` to delete the
 * custom logo and revert to the auto-fetched favicon.
 */
async function updateFavorite(id, fields) {
  const favorites = await getFavorites();
  const fav = favorites.find(f => f.id === id);
  if (!fav) return;
  if (Object.prototype.hasOwnProperty.call(fields, 'url')) {
    const url = normalizeFavoriteUrl(fields.url);
    if (!url) return;
    fav.url = url;
  }
  if (Object.prototype.hasOwnProperty.call(fields, 'title')) {
    fav.title = String(fields.title || '').trim().slice(0, 300);
  }
  if (fields.customLogo === null) {
    delete fav.customLogo;
  } else if (typeof fields.customLogo === 'string' && fields.customLogo.startsWith('data:image/') && fields.customLogo.length <= 300000) {
    fav.customLogo = fields.customLogo;
  }
  await extApi.storage.local.set({ favorites });
}

async function removeFavorite(id) {
  const favorites = await getFavorites();
  const next = favorites.filter(f => f.id !== id);
  await extApi.storage.local.set({ favorites: next });
}

async function isFavorited(url) {
  const favorites = await getFavorites();
  return favorites.some(f => f.url === url);
}
