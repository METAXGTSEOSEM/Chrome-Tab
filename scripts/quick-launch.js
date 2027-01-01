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
    ['Google', 'https://www.google.com/'],
    ['Bing', 'https://www.bing.com/'],
    ['DuckDuckGo', 'https://duckduckgo.com/'],
    ['Brave Search', 'https://search.brave.com/'],
    ['Startpage', 'https://www.startpage.com/'],
    ['Ecosia', 'https://www.ecosia.org/'],
    ['Yahoo', 'https://search.yahoo.com/'],
    ['Baidu', 'https://www.baidu.com/'],
    ['Sogou', 'https://www.sogou.com/'],
    ['Yandex', 'https://yandex.com/'],
    ['Naver', 'https://www.naver.com/'],
    ['Google Scholar', 'https://scholar.google.com/'],
    ['Kagi', 'https://kagi.com/'],
    ['Qwant', 'https://www.qwant.com/'],
    ['Mojeek', 'https://www.mojeek.com/'],
  ],
  [
    ['Facebook', 'https://www.facebook.com/'],
    ['Instagram', 'https://www.instagram.com/'],
    ['Telegram', 'https://web.telegram.org/'],
    ['LinkedIn', 'https://www.linkedin.com/'],
    ['TikTok', 'https://www.tiktok.com/'],
    ['Pinterest', 'https://www.pinterest.com/'],
    ['X', 'https://x.com/'],
    ['Threads', 'https://www.threads.com/'],
    ['YouTube', 'https://www.youtube.com/'],
    ['Reddit', 'https://www.reddit.com/'],
    ['Discord', 'https://discord.com/app'],
    ['WhatsApp', 'https://web.whatsapp.com/'],
    ['LINE', 'https://line.me/'],
    ['Snapchat', 'https://web.snapchat.com/'],
    ['Weibo', 'https://weibo.com/'],
    ['Xiaohongshu', 'https://www.xiaohongshu.com/'],
    ['Bluesky', 'https://bsky.app/'],
    ['Mastodon', 'https://mastodon.social/'],
    ['Twitch', 'https://www.twitch.tv/'],
    ['Tumblr', 'https://www.tumblr.com/'],
    ['Douyin', 'https://www.douyin.com/'],
    ['Bilibili', 'https://www.bilibili.com/'],
  ],
  [
    ['ChatGPT', 'https://chatgpt.com/'],
    ['Claude', 'https://claude.ai/'],
    ['Gemini', 'https://gemini.google.com/'],
    ['Grok', 'https://grok.com/'],
    ['Perplexity', 'https://www.perplexity.ai/'],
    ['Microsoft Copilot', 'https://copilot.microsoft.com/'],
    ['DeepSeek', 'https://chat.deepseek.com/'],
    ['Qwen', 'https://chat.qwen.ai/'],
    ['Kimi', 'https://www.kimi.com/'],
    ['Doubao', 'https://www.doubao.com/'],
    ['Poe', 'https://poe.com/'],
    ['HuggingChat', 'https://huggingface.co/chat/'],
    ['Google AI Studio', 'https://aistudio.google.com/'],
    ['NotebookLM', 'https://notebooklm.google.com/'],
    ['Mistral Le Chat', 'https://chat.mistral.ai/'],
    ['Meta AI', 'https://www.meta.ai/'],
    ['Character.AI', 'https://character.ai/'],
    ['You.com', 'https://you.com/'],
  ],
];

const QUICK_LAUNCH_ICONS = [
  '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 19c.4-3.6 2.4-5.5 5.5-5.5s5.1 1.9 5.5 5.5M14 14.5c3.7-1.1 6.3.7 6.8 4.5"/>',
  '<path d="m12 2 1.8 5.8L20 10l-6.2 2.2L12 18l-1.8-5.8L4 10l6.2-2.2L12 2ZM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
];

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

let customQuickLinks = [];
let editingQuickLink = null;
let quickLaunchReturnFocus = null;
let quickLaunchBusy = false;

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

async function loadQuickLinks() {
  try {
    const { customQuickLinks: stored = [] } = await extApi.storage.local.get('customQuickLinks');
    customQuickLinks = sanitizeQuickLinks(stored);
  } catch {
    customQuickLinks = [];
  }
}

function renderQuickLaunch() {
  const navigation = document.getElementById('quickLaunch');
  if (!navigation) return;
  const labels = QUICK_LAUNCH_LABELS[currentLang] || QUICK_LAUNCH_LABELS.en;
  const copy = quickLaunchCopy();
  navigation.setAttribute('aria-label', labels[0]);
  navigation.innerHTML = QUICK_LAUNCH_GROUPS.map((items, index) => `
    <details class="quick-launch-group">
      <summary class="quick-launch-trigger">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${QUICK_LAUNCH_ICONS[index]}</svg>
        <span>${labels[index + 1]}</span>
        <svg class="quick-launch-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="quick-launch-menu">
        <div class="quick-launch-scroll">
          ${items.map(([name, url]) => `<a class="quick-launch-link" href="${url}" target="_blank" rel="noopener noreferrer"><span>${name}</span><span aria-hidden="true">↗</span></a>`).join('')}
          ${customQuickLinks.filter(item => item.group === index).map(item => `
            <div class="quick-launch-custom">
              <a class="quick-launch-link" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(item.url)}">${escapeHtml(item.name)}</a>
              <button type="button" data-quick-action="edit" data-id="${escapeHtml(item.id)}" aria-label="${copy.edit}: ${escapeHtml(item.name)}" title="${copy.edit}">✎</button>
              <button type="button" data-quick-action="remove" data-id="${escapeHtml(item.id)}" aria-label="${copy.remove}: ${escapeHtml(item.name)}" title="${copy.remove}">×</button>
            </div>`).join('')}
        </div>
        <button type="button" class="quick-launch-add" data-quick-action="add" data-group="${index}">+ ${copy.add}</button>
      </div>
    </details>`).join('');
}

document.addEventListener('click', event => {
  const navigation = document.getElementById('quickLaunch');
  if (!navigation) return;
  const selected = event.target.closest('.quick-launch-group');
  navigation.querySelectorAll('details[open]').forEach(group => {
    if (group !== selected || event.target.closest('.quick-launch-menu a')) group.open = false;
  });
});

function openQuickLaunchDialog(group, item = null) {
  const dialog = document.getElementById('quickLaunchDialog');
  const copy = quickLaunchCopy();
  quickLaunchReturnFocus = document.querySelectorAll('#quickLaunch summary')[group];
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
  if (customQuickLinks.some(item => item.group === group && item.id !== id && item.url === url.href)) {
    error.textContent = copy.duplicate;
    error.hidden = false;
    return;
  }
  if (!id && customQuickLinks.filter(item => item.group === group).length >= 30) {
    error.textContent = copy.limit;
    error.hidden = false;
    return;
  }
  const entry = { id: id || crypto.randomUUID(), group, name, url: url.href };
  const next = id
    ? customQuickLinks.map(item => item.id === id ? entry : item)
    : [...customQuickLinks, entry];
  quickLaunchBusy = true;
  document.getElementById('quickLaunchSave').disabled = true;
  try {
    await extApi.storage.local.set({ customQuickLinks: next });
    customQuickLinks = next;
    renderQuickLaunch();
    quickLaunchReturnFocus = document.querySelectorAll('#quickLaunch summary')[group];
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

document.getElementById('quickLaunch').addEventListener('click', async event => {
  const button = event.target.closest('[data-quick-action]');
  if (!button) return;
  const action = button.dataset.quickAction;
  if (action === 'add') {
    openQuickLaunchDialog(Number(button.dataset.group));
    return;
  }
  const item = customQuickLinks.find(link => link.id === button.dataset.id);
  if (!item) return;
  if (action === 'edit') {
    openQuickLaunchDialog(item.group, item);
    return;
  }
  if (action !== 'remove') return;
  const copy = quickLaunchCopy();
  if (!await showConfirm({ message: copy.removeConfirm, okLabel: copy.remove })) return;
  const next = customQuickLinks.filter(link => link.id !== item.id);
  try {
    await extApi.storage.local.set({ customQuickLinks: next });
    customQuickLinks = next;
    renderQuickLaunch();
  } catch {
    showToast(copy.failed);
  }
});

extApi.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.customQuickLinks) return;
  const next = sanitizeQuickLinks(changes.customQuickLinks.newValue);
  if (JSON.stringify(next) === JSON.stringify(customQuickLinks)) return;
  customQuickLinks = next;
  renderQuickLaunch();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (document.getElementById('quickLaunchDialog').open) return;
  const group = document.querySelector('#quickLaunch details[open]');
  if (!group) return;
  group.open = false;
  group.querySelector('summary').focus();
});
