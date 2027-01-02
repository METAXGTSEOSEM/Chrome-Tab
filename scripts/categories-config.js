'use strict';

/* ----------------------------------------------------------------
   RULE-BASED TAB CATEGORIES
   ---------------------------------------------------------------- */
const TAB_CATEGORIES = [
  {
    key: 'ai',
    labelKey: 'categoryAi',
    label: 'AI Tools',
    hosts: ['chatgpt.com', 'chat.openai.com', 'claude.ai', 'gemini.google.com', 'perplexity.ai', 'poe.com', 'copilot.microsoft.com'],
    title: ['chatgpt', 'claude', 'gemini', 'perplexity', 'midjourney', 'stable diffusion', 'copilot'],
  },
  {
    key: 'dev',
    labelKey: 'categoryDev',
    label: 'Development',
    hosts: ['github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com', 'developer.mozilla.org', 'npmjs.com', 'vercel.com', 'localhost', '127.0.0.1'],
    title: ['github', 'pull request', 'issue #', 'stackoverflow', 'mdn', 'npm', 'api docs', 'localhost'],
  },
  {
    key: 'docs',
    labelKey: 'categoryDocs',
    label: 'Docs & Work',
    hosts: ['docs.google.com', 'drive.google.com', 'notion.so', 'slack.com', 'app.slack.com', 'calendar.google.com', 'meet.google.com', 'office.com', 'sharepoint.com'],
    title: ['google docs', 'google drive', 'notion', 'slack', 'calendar', 'meeting', 'document', 'spreadsheet'],
  },
  {
    key: 'search',
    labelKey: 'categorySearch',
    label: 'Search & Research',
    hosts: ['google.com', 'bing.com', 'duckduckgo.com', 'wikipedia.org', 'arxiv.org', 'scholar.google.com'],
    title: ['google search', 'bing', 'wikipedia', 'arxiv', 'scholar'],
  },
  {
    key: 'social',
    labelKey: 'categorySocial',
    label: 'Social',
    hosts: ['x.com', 'twitter.com', 'reddit.com', 'linkedin.com', 'facebook.com', 'instagram.com', 'xiaohongshu.com'],
    title: ['twitter', 'reddit', 'linkedin', 'facebook', 'instagram', 'rednote'],
  },
  {
    key: 'media',
    labelKey: 'categoryMedia',
    label: 'Video & Media',
    hosts: ['youtube.com', 'music.youtube.com', 'youtu.be', 'netflix.com', 'spotify.com', 'bilibili.com', 'vimeo.com'],
    title: ['youtube', 'video', 'music', 'podcast', 'spotify', 'bilibili'],
  },
  {
    key: 'commerce',
    labelKey: 'categoryCommerce',
    label: 'Shopping',
    hosts: ['amazon.com', 'taobao.com', 'tmall.com', 'jd.com', 'aliexpress.com', 'shopify.com', 'etsy.com'],
    title: ['amazon', 'cart', 'checkout', 'order', 'shopping'],
  },
  {
    key: 'finance',
    labelKey: 'categoryFinance',
    label: 'Finance',
    hosts: ['binance.com', 'coinmarketcap.com', 'tradingview.com', 'paypal.com', 'stripe.com'],
    title: ['tradingview', 'binance', 'crypto', 'market', 'invoice', 'payment'],
  },
  {
    key: 'local',
    labelKey: 'categoryLocal',
    label: 'Local Files',
    hosts: ['local-files'],
    title: ['file://'],
  },
  {
    key: 'other',
    labelKey: 'categoryOther',
    label: 'Other',
    hosts: [],
    title: [],
  },
];

function getHostnameForTab(tab) {
  const url = tab && tab.url ? tab.url : '';
  if (url.startsWith('file://')) return 'local-files';
  try { return new URL(url).hostname.replace(/^www\./, ''); }
  catch { return ''; }
}

function matchesHost(hostname, hostRule) {
  return hostname === hostRule || hostname.endsWith(`.${hostRule}`);
}

function classifyTab(tab) {
  const hostname = getHostnameForTab(tab);
  const overrideKey = categoryOverrides[hostname];
  const overrideCategory = overrideKey ? TAB_CATEGORIES.find(c => c.key === overrideKey) : null;
  if (overrideCategory) return overrideCategory;
  const haystack = `${hostname} ${tab.title || ''} ${tab.url || ''}`.toLowerCase();
  for (const category of TAB_CATEGORIES) {
    if (category.key === 'other') continue;
    if (category.hosts.some(host => matchesHost(hostname, host))) return category;
    if (category.title.some(term => haystack.includes(term))) return category;
  }
  return TAB_CATEGORIES.find(c => c.key === 'other');
}

function stableGroupId(group) {
  const raw = `${group.type || 'domain'}-${group.domain || group.key || 'group'}`;
  return raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'group';
}

function renderCategoryOverrideSelect(hostname) {
  const current = categoryOverrides[hostname] || '';
  const options = [
    `<option value="">${t('categoryAuto')}</option>`,
    ...TAB_CATEGORIES
      .filter(c => c.key !== 'other')
      .map(c => `<option value="${c.key}"${current === c.key ? ' selected' : ''}>${t(c.labelKey)}</option>`),
    `<option value="other"${current === 'other' ? ' selected' : ''}>${t('categoryOther')}</option>`,
  ].join('');
  const safeHost = hostname.replace(/"/g, '&quot;');
  return `<select class="chip-category-select" data-tab-host="${safeHost}" title="${t('categoryOverrideTip')}" aria-label="${t('categoryOverrideTip')}">${options}</select>`;
}

function escapeCssValue(value) {
  if (globalThis.CSS && typeof globalThis.CSS.escape === 'function') return globalThis.CSS.escape(value);
  return String(value).replace(/["\\]/g, '\\$&');
}

function categoryLabelByKey(key) {
  const category = TAB_CATEGORIES.find(c => c.key === key);
  return category ? t(category.labelKey) : t('categoryOther');
}

function renderCategorySettings() {
  const titleEl = document.getElementById('categorySettingsTitle');
  const listEl = document.getElementById('categorySettingsList');
  const clearBtn = document.getElementById('categorySettingsClear');
  const exportBtn = document.getElementById('categorySettingsExport');
  const importBtn = document.getElementById('categorySettingsImport');
  if (titleEl) titleEl.textContent = t('categorySettingsTitle');
  if (clearBtn) clearBtn.textContent = t('clearCategoryOverrides');
  if (exportBtn) exportBtn.textContent = t('exportConfig');
  if (importBtn) importBtn.textContent = t('importConfig');
  if (!listEl) return;

  const rows = Object.entries(categoryOverrides)
    .filter(([host, key]) => host && key)
    .sort(([a], [b]) => a.localeCompare(b));

  if (clearBtn) clearBtn.style.display = rows.length > 0 ? 'inline-flex' : 'none';

  if (rows.length === 0) {
    listEl.innerHTML = `<div class="category-settings-empty">${t('categorySettingsEmpty')}</div>`;
    return;
  }

  listEl.innerHTML = rows.map(([host, key]) => `
    <div class="category-settings-row">
      <div class="category-settings-host" title="${escapeHtml(host)}">${escapeHtml(host)}</div>
      <div class="category-settings-label">${categoryLabelByKey(key)}</div>
      <button type="button" class="category-settings-reset" data-action="reset-category-override" data-tab-host="${escapeHtml(host)}">${t('resetToAuto')}</button>
    </div>
  `).join('');
}

function openCategorySettings() {
  const modal = document.getElementById('categorySettingsModal');
  if (!modal) return;
  renderCategorySettings();
  modal.style.display = 'flex';
}

function closeCategorySettings() {
  const modal = document.getElementById('categorySettingsModal');
  if (modal) modal.style.display = 'none';
}

const CONFIG_KEYS = [
  'workspaces',
  'favorites',
  'lang',
  'theme',
  'openTabsView',
  'collapsedTabGroups',
  'tabCategoryOverrides',
  'customQuickLinks',
  'customQuickLaunchGroups',
];

function sanitizeConfig(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const source = raw.data && typeof raw.data === 'object' ? raw.data : raw;
  const clean = {};
  if (Array.isArray(source.workspaces)) clean.workspaces = sanitizeWorkspaces(source.workspaces);
  if (Array.isArray(source.customQuickLinks)) clean.customQuickLinks = sanitizeQuickLinks(source.customQuickLinks);
  if (Array.isArray(source.customQuickLaunchGroups)) clean.customQuickLaunchGroups = sanitizeCustomQuickLaunchGroups(source.customQuickLaunchGroups);

  if (Array.isArray(source.favorites)) {
    clean.favorites = source.favorites.map(sanitizeFavorite).filter(Boolean);
  }
  if (LANG_ORDER.includes(source.lang)) clean.lang = source.lang;
  if (source.theme === 'dark' || source.theme === 'light') clean.theme = source.theme;
  if (source.openTabsView === 'category' || source.openTabsView === 'domain') clean.openTabsView = source.openTabsView;
  if (Array.isArray(source.collapsedTabGroups)) {
    clean.collapsedTabGroups = source.collapsedTabGroups.filter(v => typeof v === 'string');
  }
  if (source.tabCategoryOverrides && typeof source.tabCategoryOverrides === 'object' && !Array.isArray(source.tabCategoryOverrides)) {
    const validKeys = new Set(TAB_CATEGORIES.map(c => c.key));
    clean.tabCategoryOverrides = Object.fromEntries(
      Object.entries(source.tabCategoryOverrides)
        .filter(([host, key]) => typeof host === 'string' && typeof key === 'string' && validKeys.has(key))
    );
  }

  return Object.keys(clean).length > 0 ? clean : null;
}

async function exportConfig() {
  const data = await extApi.storage.local.get(CONFIG_KEYS);
  const payload = {
    app: 'tab-home',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `tab-home-config-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t('exportConfigSuccess'));
}

async function importConfigFromFile(file) {
  if (!file) return;
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    showToast(t('importConfigInvalid'));
    return;
  }

  const clean = sanitizeConfig(parsed);
  if (!clean) {
    showToast(t('importConfigInvalid'));
    return;
  }

  const ok = await showConfirm({
    message: t('importConfigConfirm'),
    okLabel: t('importConfig'),
  });
  if (!ok) return;

  await extApi.storage.local.remove(CONFIG_KEYS);
  await extApi.storage.local.set(clean);
  currentLang = LANG_ORDER.includes(clean.lang) ? clean.lang : 'en';
  openTabsViewMode = clean.openTabsView === 'domain' ? 'domain' : 'category';
  collapsedGroupIds = new Set(clean.collapsedTabGroups || []);
  categoryOverrides = clean.tabCategoryOverrides || {};
  customQuickLinks = clean.customQuickLinks || [];
  customQuickLaunchGroups = clean.customQuickLaunchGroups || [];
  document.documentElement.dataset.theme = clean.theme === 'dark' ? 'dark' : 'light';
  paintThemeToggle();
  applyStaticI18n();
  renderCategorySettings();
  await renderDashboard();
  showToast(t('importConfigSuccess'));
}
