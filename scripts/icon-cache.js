'use strict';

// Global error-handler: when an <img class="favorite-favicon"> 404s, walk
// the fallback chain stored in data-fallback. Capture phase because `error`
// events don't bubble.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (!img.dataset) return;
  if (!advanceImageFallback(img, 'fallback') && !advanceImageFallback(img, 'refreshFallback')) {
    img.style.display = 'none';
  }
}, true);

function advanceImageFallback(img, key = 'fallback') {
  if (!img.dataset || typeof img.dataset[key] !== 'string') return false;
  const list = img.dataset[key].split('|').filter(Boolean);
  if (list.length === 0) return false;
  const next = list.shift();
  img.dataset[key] = list.join('|');
  img.dataset.resolved = '0';
  img.src = next;
  return true;
}

/* ----------------------------------------------------------------
   ICON RESOLUTION CACHE — once an image loads successfully, persist
   the URL that worked into the favorite's `iconUrl` field. Future
   renders skip the fallback chain entirely.
   ---------------------------------------------------------------- */
let _pendingIconWrites = new Map();   // favId → resolved url
let _iconWriteTimer    = null;
let _suppressFavReRender = false;     // set briefly so onChanged skips us

async function flushIconWrites() {
  _iconWriteTimer = null;
  const writes = _pendingIconWrites;
  if (writes.size === 0) return;
  _pendingIconWrites = new Map();
  const { favorites = [] } = await extApi.storage.local.get('favorites');
  let modified = false;
  for (const [favId, url] of writes) {
    const fav = favorites.find(f => f.id === favId);
    if (fav && fav.iconUrl !== url) {
      fav.iconUrl = url;
      modified = true;
    }
  }
  if (!modified) return;
  _suppressFavReRender = true;
  await extApi.storage.local.set({ favorites });
  setTimeout(() => { _suppressFavReRender = false; }, 200);
}

function queueIconWrite(favId, url) {
  if (!favId || !url) return;
  _pendingIconWrites.set(favId, url);
  if (_iconWriteTimer) clearTimeout(_iconWriteTimer);
  _iconWriteTimer = setTimeout(flushIconWrites, 500);
}

// Capture phase — `load` doesn't bubble for individual images.
document.addEventListener('load', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (!img.classList.contains('favorite-favicon')) return;
  const favId = img.dataset.favId;
  if (!favId) return;
  const isLowResolution = img.naturalWidth > 0 && img.naturalWidth < MIN_FAVORITE_ICON_PIXELS;
  if (isLowResolution && advanceImageFallback(img, 'refreshFallback')) return;
  if (isLowResolution && advanceImageFallback(img, 'fallback')) return;
  if (img.dataset.resolved === '1') return;   // already cached
  const finalUrl = img.currentSrc || img.src;
  if (!finalUrl) return;
  // Don't re-cache an already-stored data URL.
  if (finalUrl.startsWith('data:')) return;
  img.dataset.resolved = '1';
  // Download the image bytes and persist as a base64 data URL — zero
  // network on subsequent renders.
  downloadAndCacheIcon(favId, finalUrl);
}, true);

const MAX_ICON_BYTES = 200 * 1024;   // hard cap to keep storage reasonable

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload  = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

async function downloadAndCacheIcon(favId, url) {
  try {
    const r = await fetch(url, { credentials: 'omit' });
    if (!r.ok) return;
    const blob = await r.blob();
    if (blob.size === 0 || blob.size > MAX_ICON_BYTES) return;
    const dataUrl = await blobToDataUrl(blob);
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return;
    queueIconWrite(favId, dataUrl);
  } catch {
    // Fetch failed (network, blocked, etc.) — leave iconUrl unset; we'll
    // try again next render via the fallback chain.
  }
}
