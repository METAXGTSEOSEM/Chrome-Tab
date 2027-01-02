'use strict';

const QUICK_LAUNCH_LABELS = {
  en: ['Quick links', 'Search', 'Social', 'AI tools'],
  zh: ['快捷入口', '搜索', '社媒', 'AI 工具'],
  es: ['Accesos rápidos', 'Buscar', 'Redes sociales', 'Herramientas IA'],
  ko: ['바로가기', '검색', '소셜', 'AI 도구'],
  ja: ['クイックリンク', '検索', 'ソーシャル', 'AI ツール'],
  ru: ['Быстрые ссылки', 'Поиск', 'Соцсети', 'ИИ-инструменты'],
  de: ['Schnellzugriff', 'Suche', 'Social Media', 'KI-Tools'],
  fr: ['Accès rapides', 'Recherche', 'Réseaux sociaux', 'Outils IA'],
};

const QUICK_LAUNCH_GROUPS = [
  [
    ['Google', 'https://www.google.com/', 'google'],
    ['Bing', 'https://www.bing.com/', 'bing'],
    ['DuckDuckGo', 'https://duckduckgo.com/', 'duckduckgo'],
    ['Brave Search', 'https://search.brave.com/', 'brave'],
    ['Startpage', 'https://www.startpage.com/', 'startpage'],
    ['Ecosia', 'https://www.ecosia.org/', 'ecosia'],
    ['Yahoo', 'https://search.yahoo.com/', 'yahoo'],
    ['Baidu', 'https://www.baidu.com/', 'baidu'],
    ['Sogou', 'https://www.sogou.com/', 'sogou'],
    ['Yandex', 'https://yandex.com/', 'yandex'],
    ['Naver', 'https://www.naver.com/', 'naver'],
    ['Google Scholar', 'https://scholar.google.com/', 'googlescholar'],
    ['Kagi', 'https://kagi.com/', 'kagi'],
    ['Qwant', 'https://www.qwant.com/', 'qwant'],
    ['Mojeek', 'https://www.mojeek.com/', 'mojeek'],
  ],
  [
    ['Facebook', 'https://www.facebook.com/', 'facebook'],
    ['Instagram', 'https://www.instagram.com/', 'instagram'],
    ['Telegram', 'https://web.telegram.org/', 'telegram'],
    ['LinkedIn', 'https://www.linkedin.com/', 'linkedin'],
    ['TikTok', 'https://www.tiktok.com/', 'tiktok'],
    ['Pinterest', 'https://www.pinterest.com/', 'pinterest'],
    ['X', 'https://x.com/', 'x'],
    ['Threads', 'https://www.threads.com/', 'threads'],
    ['YouTube', 'https://www.youtube.com/', 'youtube'],
    ['Reddit', 'https://www.reddit.com/', 'reddit'],
    ['Discord', 'https://discord.com/app', 'discord'],
    ['WhatsApp', 'https://web.whatsapp.com/', 'whatsapp'],
    ['LINE', 'https://line.me/', 'line'],
    ['Snapchat', 'https://web.snapchat.com/', 'snapchat'],
    ['Weibo', 'https://weibo.com/', 'sinaweibo'],
    ['Xiaohongshu', 'https://www.xiaohongshu.com/', 'xiaohongshu'],
    ['Bluesky', 'https://bsky.app/', 'bluesky'],
    ['Mastodon', 'https://mastodon.social/', 'mastodon'],
    ['Twitch', 'https://www.twitch.tv/', 'twitch'],
    ['Tumblr', 'https://www.tumblr.com/', 'tumblr'],
    ['Douyin', 'https://www.douyin.com/', 'douyin'],
    ['Bilibili', 'https://www.bilibili.com/', 'bilibili'],
  ],
  [
    ['ChatGPT', 'https://chatgpt.com/', 'openai'],
    ['Claude', 'https://claude.ai/', 'claude'],
    ['Gemini', 'https://gemini.google.com/', 'gemini'],
    ['Grok', 'https://grok.com/', 'grok'],
    ['Perplexity', 'https://www.perplexity.ai/', 'perplexity'],
    ['Microsoft Copilot', 'https://copilot.microsoft.com/', 'copilot'],
    ['DeepSeek', 'https://chat.deepseek.com/', 'deepseek'],
    ['Qwen', 'https://chat.qwen.ai/', 'qwen'],
    ['Kimi', 'https://www.kimi.com/', 'kimi'],
    ['Doubao', 'https://www.doubao.com/', 'doubao'],
    ['Poe', 'https://poe.com/', 'poe'],
    ['HuggingChat', 'https://huggingface.co/chat/', 'huggingface'],
    ['Google AI Studio', 'https://aistudio.google.com/', 'aistudio'],
    ['NotebookLM', 'https://notebooklm.google.com/', 'notebooklm'],
    ['Mistral Le Chat', 'https://chat.mistral.ai/', 'mistral'],
    ['Meta AI', 'https://www.meta.ai/', 'metaai'],
    ['Character.AI', 'https://character.ai/', 'characterai'],
    ['You.com', 'https://you.com/', 'you'],
  ],
];

const QUICK_LAUNCH_ICONS = [
  '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19c.4-3.6 2.4-5.5 5.5-5.5s5.1 1.9 5.5 5.5M14 14.5c3.7-1.1 6.3.7 6.8 4.5"/>',
  '<path d="m12 2 1.8 5.8L20 10l-6.2 2.2L12 18l-1.8-5.8L4 10l6.2-2.2L12 2ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
];

const QUICK_LAUNCH_FILTER_COPY = {
  en: ['Filter by name or website', 'No matching sites', 'Custom links'],
  zh: ['按名称或网址筛选', '没有匹配的网站', '自定义链接'],
  es: ['Filtrar por nombre o sitio', 'No hay sitios coincidentes', 'Enlaces personalizados'],
  ko: ['이름 또는 사이트로 필터링', '일치하는 사이트 없음', '사용자 링크'],
  ja: ['名前やサイトで絞り込む', '一致するサイトがありません', 'カスタムリンク'],
  ru: ['Фильтр по имени или сайту', 'Нет подходящих сайтов', 'Свои ссылки'],
  de: ['Nach Name oder Website filtern', 'Keine passenden Websites', 'Eigene Links'],
  fr: ['Filtrer par nom ou site', 'Aucun site correspondant', 'Liens personnalisés'],
};

function quickLaunchHost(url) {
  return new URL(url).hostname.replace(/^www\./, '');
}

const QUICK_LAUNCH_BRANDS = new Map(QUICK_LAUNCH_GROUPS.flat().map(([, url, icon]) => [quickLaunchHost(url), icon]));
const QUICK_LAUNCH_EXTERNAL = '<svg class="quick-launch-external" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg>';

function quickLaunchFavicon(url) {
  const parsed = new URL(url);
  if (USE_CHROME_FAVICON_CACHE) {
    const endpoint = new URL(extApi.runtime.getURL('/_favicon/'));
    endpoint.searchParams.set('pageUrl', parsed.href);
    endpoint.searchParams.set('size', '64');
    return endpoint.href;
  }
  return new URL('/favicon.ico', parsed.origin).href;
}

function quickLaunchLink(name, url, icon, showArrow = true, autoFavicon = false) {
  const host = quickLaunchHost(url);
  const fallback = escapeHtml(Array.from(name.trim())[0]?.toUpperCase() || '?');
  const iconUrl = icon ? `icons/quick-launch/${icon}.png` : autoFavicon ? quickLaunchFavicon(url) : null;
  return `<a class="quick-launch-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(name)} · ${escapeHtml(host)}">
    <span class="quick-launch-brand" aria-hidden="true">
      <span${iconUrl ? ' hidden' : ''}>${fallback}</span>
      ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" width="22" height="22" alt="" decoding="async">` : ''}
    </span>
    <span class="quick-launch-link-name">${escapeHtml(name)}</span>
    ${showArrow ? QUICK_LAUNCH_EXTERNAL : ''}
  </a>`;
}

const QUICK_LAUNCH_ACTIONS = {
  en: {
    add: 'Add custom link', edit: 'Edit', remove: 'Remove', name: 'Name', url: 'URL',
    save: 'Save', cancel: 'Cancel', addTitle: 'Add custom link', editTitle: 'Edit custom link',
    invalid: 'Enter a valid http:// or https:// URL.', duplicate: 'This link is already in the group.',
    limit: 'You can save up to 30 custom links per group.', failed: 'Could not save this link.',
    removeConfirm: 'Remove this custom link?',
  },
  zh: {
    add: '添加自定义链接', edit: '编辑', remove: '删除', name: '名称', url: '网址',
    save: '保存', cancel: '取消', addTitle: '添加自定义链接', editTitle: '编辑自定义链接',
    invalid: '请输入有效的 http:// 或 https:// 网址。', duplicate: '该分类已有这个链接。',
    limit: '每个分类最多保存 30 个自定义链接。', failed: '保存链接失败。',
    removeConfirm: '删除这个自定义链接？',
  },
};

const QUICK_LAUNCH_CATEGORY_COPY = {
  en: ['Add category', 'Edit category', 'Delete category', 'Category name', 'Category name is required.', 'A category with this name already exists.', 'Delete this category and all its links?', 'No links yet', 'Open all links', 'Could not open every link.', 'Drag to reorder', 'Move up', 'Move down'],
  zh: ['新增分类', '编辑分类', '删除分类', '分类名称', '请输入分类名称。', '已有同名分类。', '删除该分类及其全部链接？', '还没有链接', '打开全部链接', '未能打开全部链接。', '拖动排序', '上移', '下移'],
  es: ['Añadir categoría', 'Editar categoría', 'Eliminar categoría', 'Nombre de la categoría', 'Escribe un nombre.', 'Ya existe una categoría con ese nombre.', '¿Eliminar esta categoría y todos sus enlaces?', 'Aún no hay enlaces', 'Abrir todos los enlaces', 'No se pudieron abrir todos los enlaces.', 'Arrastrar para ordenar', 'Mover arriba', 'Mover abajo'],
  ko: ['카테고리 추가', '카테고리 편집', '카테고리 삭제', '카테고리 이름', '이름을 입력하세요.', '같은 이름의 카테고리가 있습니다.', '이 카테고리와 모든 링크를 삭제할까요?', '아직 링크가 없습니다', '모든 링크 열기', '모든 링크를 열지 못했습니다.', '끌어서 정렬', '위로 이동', '아래로 이동'],
  ja: ['カテゴリを追加', 'カテゴリを編集', 'カテゴリを削除', 'カテゴリ名', '名前を入力してください。', '同じ名前のカテゴリがあります。', 'このカテゴリとすべてのリンクを削除しますか？', 'リンクはまだありません', 'すべてのリンクを開く', 'すべてのリンクを開けませんでした。', 'ドラッグして並べ替え', '上へ移動', '下へ移動'],
  ru: ['Добавить категорию', 'Изменить категорию', 'Удалить категорию', 'Название категории', 'Введите название.', 'Категория с таким названием уже есть.', 'Удалить категорию и все её ссылки?', 'Ссылок пока нет', 'Открыть все ссылки', 'Не удалось открыть все ссылки.', 'Перетащить для сортировки', 'Переместить вверх', 'Переместить вниз'],
  de: ['Kategorie hinzufügen', 'Kategorie bearbeiten', 'Kategorie löschen', 'Kategoriename', 'Bitte einen Namen eingeben.', 'Eine Kategorie mit diesem Namen existiert bereits.', 'Diese Kategorie und alle Links löschen?', 'Noch keine Links', 'Alle Links öffnen', 'Nicht alle Links konnten geöffnet werden.', 'Zum Sortieren ziehen', 'Nach oben', 'Nach unten'],
  fr: ['Ajouter une catégorie', 'Modifier la catégorie', 'Supprimer la catégorie', 'Nom de la catégorie', 'Saisissez un nom.', 'Une catégorie porte déjà ce nom.', 'Supprimer cette catégorie et tous ses liens ?', 'Aucun lien pour le moment', 'Ouvrir tous les liens', 'Impossible d’ouvrir tous les liens.', 'Glisser pour trier', 'Monter', 'Descendre'],
};

let customQuickLinks = [];
let customQuickLaunchGroups = [];
let editingQuickLink = null;
let editingQuickLaunchGroup = null;
let quickLaunchReturnFocus = null;
let quickLaunchBusy = false;
let quickLaunchDragging = null;

function quickLaunchCopy() {
  return QUICK_LAUNCH_ACTIONS[currentLang] || QUICK_LAUNCH_ACTIONS.en;
}

function sanitizeQuickLinks(raw) {
  if (!Array.isArray(raw)) return [];
  const ids = new Set();
  const counts = [0, 0, 0];
  return raw.slice(0, 200).flatMap(item => {
    if (!item || !Number.isInteger(item.group) || item.group < 0 || item.group > 2) return [];
    if (typeof item.name !== 'string' || typeof item.url !== 'string' || typeof item.id !== 'string') return [];
    const name = item.name.trim();
    if (!name || name.length > 50 || item.url.length > 2048 || !item.id || item.id.length > 128 || ids.has(item.id)) return [];
    let url;
    try { url = new URL(item.url); } catch { return []; }
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password || counts[item.group] >= 30) return [];
    counts[item.group]++;
    ids.add(item.id);
    return [{ id: item.id, group: item.group, name, url: url.href }];
  });
}

function sanitizeCustomQuickLaunchGroups(raw) {
  if (!Array.isArray(raw)) return [];
  const groupIds = new Set();
  const groupNames = new Set();
  return raw.flatMap(group => {
    if (!group || typeof group.id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(group.id) || groupIds.has(group.id) || typeof group.name !== 'string') return [];
    const name = group.name.trim();
    if (!name || name.length > 50 || groupNames.has(name.toLocaleLowerCase())) return [];
    groupIds.add(group.id);
    groupNames.add(name.toLocaleLowerCase());
    const linkIds = new Set();
    const urls = new Set();
    const links = [];
    for (const item of Array.isArray(group.links) ? group.links : []) {
      if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(item.id) || linkIds.has(item.id) || typeof item.name !== 'string' || typeof item.url !== 'string') continue;
      const linkName = item.name.trim();
      if (!linkName || linkName.length > 50 || item.url.length > 2048) continue;
      let url;
      try { url = new URL(item.url); } catch { continue; }
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password || urls.has(url.href)) continue;
      linkIds.add(item.id);
      urls.add(url.href);
      links.push({ id: item.id, name: linkName, url: url.href });
    }
    return [{ id: group.id, name, links }];
  });
}

async function loadQuickLinks() {
  try {
    const { customQuickLinks: stored = [], customQuickLaunchGroups: groups = [] } = await extApi.storage.local.get(['customQuickLinks', 'customQuickLaunchGroups']);
    customQuickLinks = sanitizeQuickLinks(stored);
    customQuickLaunchGroups = sanitizeCustomQuickLaunchGroups(groups);
  } catch {
    customQuickLinks = [];
    customQuickLaunchGroups = [];
  }
}

function renderQuickLaunch() {
  const navigation = document.getElementById('quickLaunch');
  if (!navigation) return;
  const labels = QUICK_LAUNCH_LABELS[currentLang] || QUICK_LAUNCH_LABELS.en;
  const [filterLabel, emptyLabel, customLabel] = QUICK_LAUNCH_FILTER_COPY[currentLang] || QUICK_LAUNCH_FILTER_COPY.en;
  const copy = quickLaunchCopy();
  const [addCategory, editCategory, deleteCategory, , , , , noLinks, openAll, , dragLabel, moveUp, moveDown] = QUICK_LAUNCH_CATEGORY_COPY[currentLang] || QUICK_LAUNCH_CATEGORY_COPY.en;
  navigation.setAttribute('aria-label', labels[0]);
  const builtInGroups = QUICK_LAUNCH_GROUPS.map((items, index) => {
    const custom = customQuickLinks.filter(item => item.group === index);
    return `
    <details class="quick-launch-group">
      <summary class="quick-launch-trigger">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${QUICK_LAUNCH_ICONS[index]}</svg>
        <span>${labels[index + 1]}</span>
        <svg class="quick-launch-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="quick-launch-menu">
        <div class="quick-launch-menu-head">
          <span>${labels[index + 1]}</span>
          <span class="quick-launch-count">${items.length + custom.length}</span>
        </div>
        <label class="quick-launch-filter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${QUICK_LAUNCH_ICONS[0]}</svg>
          <input type="search" aria-label="${filterLabel}" placeholder="${filterLabel}" autocomplete="off" spellcheck="false">
        </label>
        <div class="quick-launch-scroll">
          ${custom.length ? `<section class="quick-launch-personal" aria-labelledby="quickLaunchPersonal-${index}">
            <h3 id="quickLaunchPersonal-${index}">${customLabel}</h3>
            ${custom.map(item => `
            <div class="quick-launch-custom" data-quick-entry>
              ${quickLaunchLink(item.name, item.url, QUICK_LAUNCH_BRANDS.get(quickLaunchHost(item.url)), false, true)}
              <button type="button" data-quick-action="edit" data-id="${escapeHtml(item.id)}" aria-label="${copy.edit}: ${escapeHtml(item.name)}" title="${copy.edit}">✎</button>
              <button type="button" data-quick-action="remove" data-id="${escapeHtml(item.id)}" aria-label="${copy.remove}: ${escapeHtml(item.name)}" title="${copy.remove}">×</button>
            </div>`).join('')}
          </section>` : ''}
          <div class="quick-launch-sites">
            ${items.map(([name, url, icon]) => `<div data-quick-entry>${quickLaunchLink(name, url, icon)}</div>`).join('')}
          </div>
          <p class="quick-launch-empty" role="status" hidden>${emptyLabel}</p>
        </div>
        <button type="button" class="quick-launch-add" data-quick-action="add" data-group="${index}">+ ${copy.add}</button>
      </div>
    </details>`;
  }).join('');
  const personalGroups = customQuickLaunchGroups.map(group => `
    <details class="quick-launch-group" data-category-id="${escapeHtml(group.id)}" draggable="true">
      <summary class="quick-launch-trigger" title="${dragLabel}; ${moveUp}/${moveDown}">
        <span class="quick-launch-drag-handle quick-launch-category-drag" aria-hidden="true">⠿</span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3z"/></svg>
        <span>${escapeHtml(group.name)}</span>
        <svg class="quick-launch-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="quick-launch-menu">
        <div class="quick-launch-menu-head">
          <span>${escapeHtml(group.name)}</span>
          <div class="quick-launch-menu-actions">
            <span class="quick-launch-count">${group.links.length}</span>
            <button type="button" data-quick-action="open-all" aria-label="${openAll}: ${escapeHtml(group.name)}" title="${openAll}"${group.links.length ? '' : ' disabled'}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5h6v6M19 5l-8 8M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg></button>
            <button type="button" data-quick-action="edit-category" aria-label="${editCategory}: ${escapeHtml(group.name)}" title="${editCategory}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 16 11-11 4 4-11 11-5 1zM13 7l4 4"/></svg></button>
            <button type="button" data-quick-action="remove-category" aria-label="${deleteCategory}: ${escapeHtml(group.name)}" title="${deleteCategory}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5 19 19M19 5 5 19"/></svg></button>
          </div>
        </div>
        <label class="quick-launch-filter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${QUICK_LAUNCH_ICONS[0]}</svg>
          <input type="search" aria-label="${filterLabel}" placeholder="${filterLabel}" autocomplete="off" spellcheck="false">
        </label>
        <div class="quick-launch-scroll">
          <div class="quick-launch-sites quick-launch-sites--custom">
            ${group.links.map(item => `
            <div class="quick-launch-custom" data-quick-entry data-link-id="${escapeHtml(item.id)}">
              ${quickLaunchLink(item.name, item.url, QUICK_LAUNCH_BRANDS.get(quickLaunchHost(item.url)), false, true)}
              <button type="button" class="quick-launch-drag-handle" draggable="true" data-drag-kind="link" aria-label="${dragLabel}: ${escapeHtml(item.name)}; ${moveUp}/${moveDown}" title="${dragLabel}; ${moveUp}/${moveDown}">⠿</button>
              <button type="button" data-quick-action="edit" data-id="${escapeHtml(item.id)}" aria-label="${copy.edit}: ${escapeHtml(item.name)}" title="${copy.edit}">✎</button>
              <button type="button" data-quick-action="remove" data-id="${escapeHtml(item.id)}" aria-label="${copy.remove}: ${escapeHtml(item.name)}" title="${copy.remove}">×</button>
            </div>`).join('')}
          </div>
          <p class="quick-launch-empty" role="status"${group.links.length ? ' hidden' : ''}>${noLinks}</p>
        </div>
        <button type="button" class="quick-launch-add" data-quick-action="add" data-category-id="${escapeHtml(group.id)}">+ ${copy.add}</button>
      </div>
    </details>`).join('');
  navigation.innerHTML = builtInGroups + personalGroups
    + `<button type="button" class="quick-launch-new" data-quick-action="add-category" aria-label="${addCategory}" title="${addCategory}"><span aria-hidden="true">+</span><span>${addCategory}</span></button>`;
}

const quickLaunchNavigation = document.getElementById('quickLaunch');

function sizeQuickLaunchMenu() {
  const menu = quickLaunchNavigation.querySelector('details[open] .quick-launch-menu');
  if (!menu) return;
  const scroll = menu.querySelector('.quick-launch-scroll');
  menu.style.setProperty('--quick-launch-menu-shift', '0px');
  menu.style.setProperty('--quick-launch-menu-shift-x', '0px');
  const chromeHeight = menu.offsetHeight - scroll.clientHeight;
  const bounds = menu.getBoundingClientRect();
  const menuTop = bounds.top;
  const shiftX = Math.max(16 - bounds.left, Math.min(0, window.innerWidth - bounds.right - 16));
  menu.style.setProperty('--quick-launch-menu-shift-x', shiftX + 'px');
  const latestTop = Math.max(16, window.innerHeight - chromeHeight - Math.min(132, scroll.scrollHeight) - 16);
  const targetTop = Math.max(16, Math.min(menuTop, latestTop));
  menu.style.setProperty('--quick-launch-menu-shift', targetTop - menuTop + 'px');
  const available = Math.max(0, window.innerHeight - targetTop - chromeHeight - 16);
  menu.style.setProperty('--quick-launch-list-height', available + 'px');
}

quickLaunchNavigation.addEventListener('toggle', sizeQuickLaunchMenu, true);
window.addEventListener('resize', sizeQuickLaunchMenu);

async function saveCustomQuickLaunchOrder(kind, categoryId, items, focusId = null) {
  const next = customQuickLaunchGroups.map(group => {
    if (kind === 'category') return group;
    return group.id === categoryId ? { ...group, links: items } : group;
  });
  const orderedGroups = kind === 'category' ? items : next;
  try {
    await extApi.storage.local.set({ customQuickLaunchGroups: orderedGroups });
    customQuickLaunchGroups = orderedGroups;
    renderQuickLaunch();
    const details = quickLaunchNavigation.querySelectorAll('.quick-launch-group');
    const active = kind === 'category'
      ? [...details].find(element => element.dataset.categoryId === focusId)
      : [...details].find(element => element.dataset.categoryId === categoryId);
    if (active) {
      active.open = true;
      (kind === 'category' ? active.querySelector('summary') : active.querySelector(`[data-link-id="${CSS.escape(focusId)}"] .quick-launch-drag-handle`))?.focus();
    }
  } catch {
    renderQuickLaunch();
    showToast(quickLaunchCopy().failed);
  }
}

function reorderQuickLaunchItems(items, id, offset) {
  const currentIndex = items.findIndex(item => item.id === id);
  const nextIndex = currentIndex + offset;
  if (currentIndex < 0 || nextIndex < 0 || nextIndex >= items.length) return null;
  const next = [...items];
  [next[currentIndex], next[nextIndex]] = [next[nextIndex], next[currentIndex]];
  return next;
}

quickLaunchNavigation.addEventListener('keydown', async event => {
  const categorySummary = event.target.closest('.quick-launch-group[data-category-id] > summary');
  const linkHandle = event.target.closest('.quick-launch-drag-handle[data-drag-kind="link"]');
  if (!['ArrowUp', 'ArrowDown'].includes(event.key) || (!categorySummary && !linkHandle)) return;
  event.preventDefault();
  event.stopPropagation();
  const offset = event.key === 'ArrowUp' ? -1 : 1;
  if (categorySummary) {
    const group = customQuickLaunchGroups.find(item => item.id === categorySummary.closest('.quick-launch-group').dataset.categoryId);
    const next = reorderQuickLaunchItems(customQuickLaunchGroups, group?.id, offset);
    if (next) await saveCustomQuickLaunchOrder('category', null, next, group.id);
    return;
  }
  const categoryId = linkHandle.closest('.quick-launch-group').dataset.categoryId;
  const category = customQuickLaunchGroups.find(item => item.id === categoryId);
  const itemId = linkHandle.closest('[data-link-id]').dataset.linkId;
  const next = reorderQuickLaunchItems(category?.links || [], itemId, offset);
  if (next) await saveCustomQuickLaunchOrder('link', categoryId, next, itemId);
});

quickLaunchNavigation.addEventListener('dragstart', event => {
  const handle = event.target.closest('.quick-launch-drag-handle[data-drag-kind="link"]');
  const category = event.target.closest('.quick-launch-group[data-category-id]');
  const summary = event.target.closest('.quick-launch-group[data-category-id] > summary');
  if (!handle && (!category || (!summary && event.target !== category) || event.target.closest('.quick-launch-menu'))) return;
  quickLaunchDragging = handle
    ? { kind: 'link', categoryId: category.dataset.categoryId, id: handle.closest('[data-link-id]').dataset.linkId, element: handle.closest('[data-link-id]') }
    : { kind: 'category', categoryId: category.dataset.categoryId, id: category.dataset.categoryId, element: category };
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', quickLaunchDragging.id);
  quickLaunchDragging.element.classList.add('is-dragging');
});

quickLaunchNavigation.addEventListener('dragover', event => {
  if (!quickLaunchDragging) return;
  const targetCategory = event.target.closest('.quick-launch-group[data-category-id]');
  if (!targetCategory || targetCategory.dataset.categoryId === quickLaunchDragging.categoryId && quickLaunchDragging.kind === 'category') return;
  let target;
  let parent;
  if (quickLaunchDragging.kind === 'category') {
    if (event.target.closest('.quick-launch-menu')) return;
    target = targetCategory;
    parent = quickLaunchNavigation;
  } else {
    const targetLink = event.target.closest('.quick-launch-custom[data-link-id]');
    if (!targetLink || targetCategory.dataset.categoryId !== quickLaunchDragging.categoryId) return;
    target = targetLink;
    parent = targetLink.parentElement;
  }
  if (target === quickLaunchDragging.element || parent !== quickLaunchDragging.element.parentElement && quickLaunchDragging.kind === 'link') return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  target.classList.add('is-drop-target');
  const bounds = target.getBoundingClientRect();
  parent.insertBefore(quickLaunchDragging.element, event.clientY >= bounds.top + bounds.height * .45 ? target.nextSibling : target);
});

quickLaunchNavigation.addEventListener('dragleave', event => {
  event.target.closest('.is-drop-target')?.classList.remove('is-drop-target');
});

quickLaunchNavigation.addEventListener('drop', async event => {
  if (!quickLaunchDragging) return;
  event.preventDefault();
  const drag = quickLaunchDragging;
  drag.element.classList.remove('is-dragging');
  quickLaunchNavigation.querySelectorAll('.is-drop-target').forEach(element => element.classList.remove('is-drop-target'));
  quickLaunchDragging = null;
  if (drag.kind === 'category') {
    const order = [...quickLaunchNavigation.querySelectorAll('.quick-launch-group[data-category-id]')]
      .map(element => customQuickLaunchGroups.find(group => group.id === element.dataset.categoryId))
      .filter(Boolean);
    await saveCustomQuickLaunchOrder('category', null, order, drag.id);
    return;
  }
  const category = customQuickLaunchGroups.find(group => group.id === drag.categoryId);
  const list = quickLaunchNavigation.querySelector('.quick-launch-group[data-category-id="' + CSS.escape(drag.categoryId) + '"] .quick-launch-sites--custom');
  if (!category || !list) return;
  const order = [...list.querySelectorAll('.quick-launch-custom[data-link-id]')]
    .map(element => category.links.find(item => item.id === element.dataset.linkId))
    .filter(Boolean);
  await saveCustomQuickLaunchOrder('link', drag.categoryId, order, drag.id);
});

quickLaunchNavigation.addEventListener('dragend', () => {
  quickLaunchDragging?.element.classList.remove('is-dragging');
  quickLaunchNavigation.querySelectorAll('.is-drop-target').forEach(element => element.classList.remove('is-drop-target'));
  quickLaunchDragging = null;
});

quickLaunchNavigation.addEventListener('error', event => {
  if (!event.target.matches('.quick-launch-brand img')) return;
  event.target.previousElementSibling.hidden = false;
  event.target.remove();
}, true);

quickLaunchNavigation.addEventListener('input', event => {
  if (!event.target.matches('.quick-launch-filter input')) return;
  const query = event.target.value.trim().toLowerCase();
  const menu = event.target.closest('.quick-launch-menu');
  const personal = menu.querySelector('.quick-launch-personal');
  let matches = 0;
  let matchesPersonal = false;
  menu.querySelectorAll('[data-quick-entry]').forEach(entry => {
    const link = entry.querySelector('a');
    const visible = link.title.toLowerCase().includes(query);
    entry.hidden = !visible;
    if (!visible) return;
    matches++;
    if (entry.parentElement === personal) matchesPersonal = true;
  });
  if (personal) personal.hidden = !matchesPersonal;
  menu.querySelector('.quick-launch-count').textContent = matches;
  menu.querySelector('.quick-launch-empty').hidden = matches !== 0;
  menu.querySelector('.quick-launch-scroll').scrollTop = 0;
  sizeQuickLaunchMenu();
});

document.addEventListener('click', event => {
  const navigation = document.getElementById('quickLaunch');
  if (!navigation) return;
  const selected = event.target.closest('.quick-launch-group');
  navigation.querySelectorAll('details[open]').forEach(group => {
    if (group !== selected || event.target.closest('.quick-launch-menu a')) group.open = false;
  });
});

function quickLaunchSummary(group) {
  if (Number.isInteger(group)) return quickLaunchNavigation.querySelectorAll('.quick-launch-group')[group]?.querySelector('summary');
  return [...quickLaunchNavigation.querySelectorAll('.quick-launch-group')]
    .find(element => element.dataset.categoryId === group)?.querySelector('summary');
}

function openQuickLaunchDialog(group, item = null) {
  const dialog = document.getElementById('quickLaunchDialog');
  const copy = quickLaunchCopy();
  quickLaunchReturnFocus = quickLaunchSummary(group);
  editingQuickLink = { group, id: item?.id || null };
  document.getElementById('quickLaunchDialogTitle').textContent = item ? copy.editTitle : copy.addTitle;
  document.getElementById('quickLaunchNameLabel').textContent = copy.name;
  document.getElementById('quickLaunchUrlLabel').textContent = copy.url;
  document.getElementById('quickLaunchSave').textContent = copy.save;
  document.getElementById('quickLaunchCancel').textContent = copy.cancel;
  document.getElementById('quickLaunchName').value = item?.name || '';
  document.getElementById('quickLaunchUrl').value = item?.url || '';
  document.getElementById('quickLaunchError').hidden = true;
  document.querySelectorAll('#quickLaunch details[open]').forEach(open => { open.open = false; });
  dialog.showModal();
  document.getElementById('quickLaunchName').focus();
}

document.getElementById('quickLaunchCancel').addEventListener('click', () => {
  document.getElementById('quickLaunchDialog').close();
});

document.getElementById('quickLaunchDialog').addEventListener('close', () => {
  const focus = quickLaunchReturnFocus;
  quickLaunchReturnFocus = null;
  editingQuickLink = null;
  if (focus?.isConnected) focus.focus();
});

function openQuickLaunchCategoryDialog(id = null) {
  const category = customQuickLaunchGroups.find(group => group.id === id);
  if (id && !category) return;
  const [addTitle, editTitle, , nameLabel] = QUICK_LAUNCH_CATEGORY_COPY[currentLang] || QUICK_LAUNCH_CATEGORY_COPY.en;
  const copy = quickLaunchCopy();
  editingQuickLaunchGroup = category?.id || null;
  quickLaunchReturnFocus = category ? quickLaunchSummary(category.id) : quickLaunchNavigation.querySelector('.quick-launch-new');
  document.getElementById('quickLaunchCategoryTitle').textContent = category ? editTitle : addTitle;
  document.getElementById('quickLaunchCategoryNameLabel').textContent = nameLabel;
  document.getElementById('quickLaunchCategoryCancel').textContent = copy.cancel;
  document.getElementById('quickLaunchCategorySave').textContent = copy.save;
  document.getElementById('quickLaunchCategoryName').value = category?.name || '';
  document.getElementById('quickLaunchCategoryError').hidden = true;
  quickLaunchNavigation.querySelectorAll('details[open]').forEach(group => { group.open = false; });
  document.getElementById('quickLaunchCategoryDialog').showModal();
  document.getElementById('quickLaunchCategoryName').focus();
}

document.getElementById('quickLaunchCategoryCancel').addEventListener('click', () => {
  document.getElementById('quickLaunchCategoryDialog').close();
});

document.getElementById('quickLaunchCategoryDialog').addEventListener('close', () => {
  const focus = quickLaunchReturnFocus;
  quickLaunchReturnFocus = null;
  editingQuickLaunchGroup = null;
  if (focus?.isConnected) focus.focus();
});

document.getElementById('quickLaunchCategoryForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (quickLaunchBusy) return;
  const [, , , , invalid, duplicate] = QUICK_LAUNCH_CATEGORY_COPY[currentLang] || QUICK_LAUNCH_CATEGORY_COPY.en;
  const error = document.getElementById('quickLaunchCategoryError');
  const name = document.getElementById('quickLaunchCategoryName').value.trim();
  if (!name || name.length > 50) {
    error.textContent = invalid;
    error.hidden = false;
    return;
  }
  const id = editingQuickLaunchGroup || crypto.randomUUID();
  if (editingQuickLaunchGroup && !customQuickLaunchGroups.some(group => group.id === id)) {
    error.textContent = quickLaunchCopy().failed;
    error.hidden = false;
    return;
  }
  if (customQuickLaunchGroups.some(group => group.id !== id && group.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
    error.textContent = duplicate;
    error.hidden = false;
    return;
  }
  const next = editingQuickLaunchGroup
    ? customQuickLaunchGroups.map(group => group.id === id ? { ...group, name } : group)
    : [...customQuickLaunchGroups, { id, name, links: [] }];
  quickLaunchBusy = true;
  document.getElementById('quickLaunchCategorySave').disabled = true;
  try {
    await extApi.storage.local.set({ customQuickLaunchGroups: next });
    customQuickLaunchGroups = next;
    renderQuickLaunch();
    quickLaunchReturnFocus = quickLaunchSummary(id);
    document.getElementById('quickLaunchCategoryDialog').close();
    quickLaunchReturnFocus?.focus();
  } catch {
    error.textContent = quickLaunchCopy().failed;
    error.hidden = false;
  } finally {
    quickLaunchBusy = false;
    document.getElementById('quickLaunchCategorySave').disabled = false;
  }
});

async function removeQuickLaunchCategory(id) {
  const category = customQuickLaunchGroups.find(group => group.id === id);
  if (!category || quickLaunchBusy) return;
  const [, , removeTitle, , , , confirmText] = QUICK_LAUNCH_CATEGORY_COPY[currentLang] || QUICK_LAUNCH_CATEGORY_COPY.en;
  if (!await showConfirm({ message: `${category.name} (${category.links.length}) — ${confirmText}`, okLabel: removeTitle })) return;
  const next = customQuickLaunchGroups.filter(group => group.id !== id);
  try {
    await extApi.storage.local.set({ customQuickLaunchGroups: next });
    customQuickLaunchGroups = next;
    renderQuickLaunch();
    quickLaunchNavigation.querySelector('.quick-launch-new')?.focus();
  } catch {
    showToast(quickLaunchCopy().failed);
  }
}

document.getElementById('quickLaunchForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!editingQuickLink || quickLaunchBusy) return;
  const copy = quickLaunchCopy();
  const error = document.getElementById('quickLaunchError');
  const name = document.getElementById('quickLaunchName').value.trim();
  const rawUrl = document.getElementById('quickLaunchUrl').value.trim();
  let url;
  try { url = new URL(rawUrl); } catch {}
  if (!name || !url || !['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) {
    error.textContent = copy.invalid;
    error.hidden = false;
    return;
  }
  const { group, id } = editingQuickLink;
  const category = typeof group === 'string' ? customQuickLaunchGroups.find(entry => entry.id === group) : null;
  if (typeof group === 'string' && !category) {
    error.textContent = copy.failed;
    error.hidden = false;
    return;
  }
  const links = category ? category.links : customQuickLinks.filter(item => item.group === group);
  if (links.some(item => item.id !== id && item.url === url.href)) {
    error.textContent = copy.duplicate;
    error.hidden = false;
    return;
  }
  if (!category && !id && links.length >= 30) {
    error.textContent = copy.limit;
    error.hidden = false;
    return;
  }
  const entry = { id: id || crypto.randomUUID(), name, url: url.href };
  const next = category
    ? customQuickLaunchGroups.map(item => item.id === group ? {
      ...item, links: id ? item.links.map(link => link.id === id ? entry : link) : [...item.links, entry],
    } : item)
    : id
      ? customQuickLinks.map(item => item.id === id ? { ...entry, group } : item)
      : [...customQuickLinks, { ...entry, group }];
  quickLaunchBusy = true;
  document.getElementById('quickLaunchSave').disabled = true;
  try {
    if (category) {
      await extApi.storage.local.set({ customQuickLaunchGroups: next });
      customQuickLaunchGroups = next;
    } else {
      await extApi.storage.local.set({ customQuickLinks: next });
      customQuickLinks = next;
    }
    renderQuickLaunch();
    quickLaunchReturnFocus = quickLaunchSummary(group);
    document.getElementById('quickLaunchDialog').close();
    quickLaunchReturnFocus?.focus();
  } catch {
    error.textContent = copy.failed;
    error.hidden = false;
  } finally {
    quickLaunchBusy = false;
    document.getElementById('quickLaunchSave').disabled = false;
  }
});

quickLaunchNavigation.addEventListener('click', async event => {
  const button = event.target.closest('[data-quick-action]');
  if (!button) return;
  const action = button.dataset.quickAction;
  const categoryId = button.dataset.categoryId || button.closest('.quick-launch-group')?.dataset.categoryId;
  if (action === 'open-all') {
    const category = customQuickLaunchGroups.find(group => group.id === categoryId);
    if (!category || category.links.length === 0) return;
    const [, , , , , , , , , openFailed] = QUICK_LAUNCH_CATEGORY_COPY[currentLang] || QUICK_LAUNCH_CATEGORY_COPY.en;
    const results = await Promise.allSettled(category.links.map(link => extApi.tabs.create({ url: link.url, active: false })));
    const failed = results.filter(result => result.status === 'rejected').length;
    if (failed) showToast(openFailed);
    return;
  }
  if (action === 'add-category') {
    openQuickLaunchCategoryDialog();
    return;
  }
  if (action === 'edit-category') {
    openQuickLaunchCategoryDialog(categoryId);
    return;
  }
  if (action === 'remove-category') {
    await removeQuickLaunchCategory(categoryId);
    return;
  }
  if (action === 'add') {
    openQuickLaunchDialog(categoryId || Number(button.dataset.group));
    return;
  }
  const category = customQuickLaunchGroups.find(group => group.id === categoryId);
  const item = category
    ? category.links.find(link => link.id === button.dataset.id)
    : customQuickLinks.find(link => link.id === button.dataset.id);
  if (!item) return;
  if (action === 'edit') {
    openQuickLaunchDialog(categoryId || item.group, item);
    return;
  }
  if (action !== 'remove') return;
  const copy = quickLaunchCopy();
  if (!await showConfirm({ message: copy.removeConfirm, okLabel: copy.remove })) return;
  const next = category
    ? customQuickLaunchGroups.map(group => group.id === categoryId ? { ...group, links: group.links.filter(link => link.id !== item.id) } : group)
    : customQuickLinks.filter(link => link.id !== item.id);
  try {
    if (category) {
      await extApi.storage.local.set({ customQuickLaunchGroups: next });
      customQuickLaunchGroups = next;
    } else {
      await extApi.storage.local.set({ customQuickLinks: next });
      customQuickLinks = next;
    }
    renderQuickLaunch();
  } catch {
    showToast(copy.failed);
  }
});

extApi.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local') return;
  let changed = false;
  if (changes.customQuickLinks) {
    const next = sanitizeQuickLinks(changes.customQuickLinks.newValue);
    if (JSON.stringify(next) !== JSON.stringify(customQuickLinks)) {
      customQuickLinks = next;
      changed = true;
    }
  }
  if (changes.customQuickLaunchGroups) {
    const next = sanitizeCustomQuickLaunchGroups(changes.customQuickLaunchGroups.newValue);
    if (JSON.stringify(next) !== JSON.stringify(customQuickLaunchGroups)) {
      customQuickLaunchGroups = next;
      changed = true;
    }
  }
  if (changed) renderQuickLaunch();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (document.getElementById('quickLaunchDialog').open || document.getElementById('quickLaunchCategoryDialog').open) return;
  const group = document.querySelector('#quickLaunch details[open]');
  if (!group) return;
  group.open = false;
  group.querySelector('summary').focus();
});
