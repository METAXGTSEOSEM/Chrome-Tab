'use strict';

const MAX_WORKSPACE_TABS = 500;
let workspaceBusy = false;
let workspaceReturnFocus = null;

function workspaceTab(tab) {
  if (!tab || typeof tab.url !== 'string' || tab.incognito) return null;
  try {
    const parsed = new URL(tab.url);
    if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) return null;
    return { url: parsed.href, title: String(tab.title || parsed.hostname || parsed.href).slice(0, 300) };
  } catch {
    return null;
  }
}

function sanitizeWorkspaces(raw) {
  if (!Array.isArray(raw)) return [];
  const ids = new Set();
  return raw.slice(0, 100).flatMap(item => {
    if (!item || typeof item.id !== 'string' || ids.has(item.id) || !Array.isArray(item.tabs)) return [];
    const tabs = item.tabs.slice(0, MAX_WORKSPACE_TABS).map(workspaceTab).filter(Boolean);
    if (!tabs.length) return [];
    ids.add(item.id);
    return [{ id: item.id.slice(0, 128), name: String(item.name || '').slice(0, 80),
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : '', tabs }];
  });
}

async function getWorkspaceItems(key) {
  const data = await extApi.storage.local.get(key);
  return sanitizeWorkspaces(data[key]);
}

function workspaceCopy() {
  return currentLang === 'zh' ? {
    title: '工作区', save: '保存当前窗口', name: '工作区名称', hint: '仅保存普通窗口中的网页链接，不保存隐私窗口、固定标签或表单内容。',
    empty: '还没有工作区。给当前任务起个名字，保存后随时继续。',
    history: '最近清理', historyEmpty: '最近 10 次批量清理会保留在本机。',
    preview: '预览', restore: '恢复到新窗口', close: '关闭', remove: '删除', undo: '撤销上次清理',
    saved: '工作区已保存', restored: '已在新窗口打开链接', failed: '操作未完成，请检查本地存储或重试。',
    nothing: '没有可保存或关闭的普通标签；固定标签和隐私窗口已排除。',
    limit: '最多保存 100 个工作区，每个最多 500 个标签，请先整理。',
    disclaimer: '恢复会重新打开链接，不会恢复未提交表单、登录状态或页面内操作。',
    removeConfirm: '从本机删除这个工作区？', count: count => count + ' 个标签',
    confirm: (count, windows) => '关闭 ' + windows + ' 个窗口中选定的 ' + count + ' 个普通标签？固定标签和隐私窗口不会关闭。将先保存本地恢复副本。',
    closed: count => '已关闭 ' + count + ' 个标签，可从工作区的「最近清理」恢复。',
    window: '窗口', batch: '批量清理', partial: '部分标签仍打开。恢复副本已保留，请检查最近清理。'
  } : {
    title: 'Workspaces', save: 'Save current window', name: 'Workspace name', hint: 'Saves links from regular windows. Pinned tabs, private windows and form contents are excluded.',
    empty: 'No workspaces yet. Name your current task to pick it up later.',
    history: 'Recent cleanups', historyEmpty: 'The last 10 bulk cleanups are kept locally.',
    preview: 'Preview', restore: 'Open in new window', close: 'Close', remove: 'Delete', undo: 'Undo last cleanup',
    saved: 'Workspace saved', restored: 'Links opened in a new window', failed: 'Operation incomplete. Check local storage or try again.',
    nothing: 'No eligible tabs. Pinned tabs and private windows are excluded.',
    limit: 'Limit: 100 workspaces and 500 tabs per workspace. Organize your tabs first.',
    disclaimer: 'Restoring reopens links, not unsaved forms, login state or in-page actions.',
    removeConfirm: 'Delete this workspace from local storage?', count: count => count + ' tabs',
    confirm: (count, windows) => 'Close these ' + count + ' selected regular tabs across ' + windows + ' windows? Pinned tabs and private windows stay open. A local recovery copy will be saved first.',
    closed: count => 'Closed ' + count + ' tabs. Restore them from Recent cleanups in Workspaces.',
    window: 'Window', batch: 'Bulk cleanup', partial: 'Some tabs remain open. A recovery copy is retained in Recent cleanups.'
  };
}

async function renderWorkspacePanel() {
  const copy = workspaceCopy();
  document.getElementById('workspacePanelTitle').textContent = copy.title;
  document.getElementById('workspaceNameLabel').textContent = copy.name;
  document.getElementById('workspaceSaveButton').textContent = copy.save;
  document.getElementById('workspaceHint').textContent = copy.hint;
  document.getElementById('workspaceRecoveryHint').textContent = copy.disclaimer;
  document.getElementById('cleanupHeading').textContent = copy.history;
  document.getElementById('workspacePanelClose').textContent = copy.close;
  const [workspaces, cleanups] = await Promise.all([getWorkspaceItems('workspaces'), getWorkspaceItems('recentCleanups')]);
  for (const [id, items, empty] of [['workspaceList', workspaces, copy.empty], ['cleanupList', cleanups, copy.historyEmpty]]) {
    document.getElementById(id).innerHTML = items.length ? items.map(item => `
      <div class="workspace-row">
        <div class="workspace-row-name">${escapeHtml(item.name)}<small>${copy.count(item.tabs.length)}</small></div>
        <button type="button" class="action-btn" data-action="preview-workspace" data-store="${id === 'workspaceList' ? 'workspaces' : 'recentCleanups'}" data-id="${escapeHtml(item.id)}">${copy.preview}</button>
        ${id === 'workspaceList' ? `<button type="button" class="action-btn" data-action="delete-workspace" data-id="${escapeHtml(item.id)}">${copy.remove}</button>` : ''}
      </div>`).join('') : `<p class="workspace-note">${escapeHtml(empty)}</p>`;
  }
}

async function openWorkspacePanel() {
  workspaceReturnFocus = document.activeElement;
  await renderWorkspacePanel();
  document.getElementById('workspacePreview').hidden = true;
  document.getElementById('workspacePanel').hidden = false;
  document.getElementById('workspaceName').focus();
}

function closeWorkspacePanel() {
  document.getElementById('workspacePanel').hidden = true;
  workspaceReturnFocus?.focus();
}

async function restoreWorkspaceItem(key, id) {
  const items = await getWorkspaceItems(key);
  const item = items.find(entry => entry.id === id);
  if (!item) return;
  await extApi.windows.create({ url: item.tabs.map(tab => tab.url), focused: true });
  if (key === 'recentCleanups') {
    const latest = await getWorkspaceItems(key);
    await extApi.storage.local.set({ [key]: latest.filter(entry => entry.id !== id) });
  }
  showToast(workspaceCopy().restored);
  await renderWorkspacePanel();
}

async function closeTabsWithRecovery(tabIds) {
  if (workspaceBusy) return;
  workspaceBusy = true;
  const copy = workspaceCopy();
  try {
    const ids = new Set(tabIds);
    const eligible = tab => ids.has(tab.id) && !tab.pinned && !!workspaceTab(tab);
    const initial = (await extApi.tabs.query({})).filter(eligible);
    if (!initial.length) { showToast(copy.nothing); return; }
    if (initial.length > MAX_WORKSPACE_TABS) { showToast(copy.limit); return; }
    const windows = [...new Set(initial.map(tab => tab.windowId))];
    const details = windows.map(id => copy.window + ' ' + id + ': ' + initial.filter(tab => tab.windowId === id).length).join(' · ');
    if (!await showConfirm({ message: copy.confirm(initial.length, windows.length) + '\n' + details, okLabel: t('confirmOk') })) return;
    const original = new Map(initial.map(tab => [tab.id, tab.url]));
    const targets = (await extApi.tabs.query({})).filter(tab => eligible(tab) && original.get(tab.id) === tab.url);
    if (!targets.length) { showToast(copy.nothing); return; }
    const history = await getWorkspaceItems('recentCleanups');
    const record = { id: crypto.randomUUID(), name: copy.batch + ' · ' + new Date().toLocaleString(),
      createdAt: new Date().toISOString(), tabs: targets.map(workspaceTab) };
    await extApi.storage.local.set({ recentCleanups: [record, ...history].slice(0, 10) });
    let closed = 0;
    const recoveryTabs = [];
    for (const target of targets) {
      let latest;
      try { latest = await extApi.tabs.get(target.id); } catch { continue; }
      if (!eligible(latest) || latest.url !== target.url) continue;
      try {
        await extApi.tabs.remove(target.id);
        closed++;
        recoveryTabs.push(workspaceTab(target));
      } catch {
        recoveryTabs.push(workspaceTab(target));
      }
    }
    if (recoveryTabs.length) record.tabs = recoveryTabs;
    const latestHistory = await getWorkspaceItems('recentCleanups');
    await extApi.storage.local.set({ recentCleanups: recoveryTabs.length
      ? latestHistory.map(item => item.id === record.id ? record : item)
      : latestHistory.filter(item => item.id !== record.id) });
    await renderDashboard();
    await renderWorkspacePanel();
    showToast(closed === targets.length ? copy.closed(closed) : copy.partial);
  } catch (error) {
    console.error('[tab-home] bulk cleanup failed', error);
    showToast(copy.failed);
  } finally {
    workspaceBusy = false;
  }
}

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-action]');
  const action = button?.dataset.action;
  if (!['open-workspaces', 'close-workspaces', 'preview-workspace', 'restore-workspace', 'delete-workspace', 'undo-cleanup'].includes(action)) return;
  if (workspaceBusy) return;
  workspaceBusy = true;
  const copy = workspaceCopy();
  try {
    if (action === 'open-workspaces') await openWorkspacePanel();
    if (action === 'close-workspaces') closeWorkspacePanel();
    if (action === 'preview-workspace') {
      const key = button.dataset.store === 'recentCleanups' ? 'recentCleanups' : 'workspaces';
      const item = (await getWorkspaceItems(key)).find(entry => entry.id === button.dataset.id);
      if (!item) return;
      document.getElementById('workspacePreview').hidden = false;
      document.getElementById('workspacePreviewName').textContent = item.name;
      document.getElementById('workspacePreviewLinks').innerHTML = item.tabs.map(tab => `<li><strong>${escapeHtml(tab.title)}</strong><span>${escapeHtml(tab.url)}</span></li>`).join('');
      const restore = document.getElementById('workspaceRestore');
      restore.textContent = copy.restore;
      restore.dataset.store = key;
      restore.dataset.id = item.id;
      restore.focus();
    }
    if (action === 'restore-workspace') {
      await restoreWorkspaceItem(button.dataset.store === 'recentCleanups' ? 'recentCleanups' : 'workspaces', button.dataset.id);
      document.getElementById('workspacePreview').hidden = true;
    }
    if (action === 'undo-cleanup') {
      const [item] = await getWorkspaceItems('recentCleanups');
      if (!item) { showToast(copy.historyEmpty); return; }
      if (item && await showConfirm({ message: copy.restore + ' (' + copy.count(item.tabs.length) + ')?\n' + copy.disclaimer, okLabel: copy.restore })) {
        await restoreWorkspaceItem('recentCleanups', item.id);
      }
    }
    if (action === 'delete-workspace' && await showConfirm({ message: copy.removeConfirm, okLabel: copy.remove })) {
      const items = await getWorkspaceItems('workspaces');
      await extApi.storage.local.set({ workspaces: items.filter(item => item.id !== button.dataset.id) });
      await renderWorkspacePanel();
    }
  } catch (error) {
    console.error('[tab-home] workspace action failed', error);
    showToast(copy.failed);
  } finally {
    workspaceBusy = false;
  }
});

document.addEventListener('submit', async event => {
  if (event.target.id !== 'workspaceForm') return;
  event.preventDefault();
  if (workspaceBusy) return;
  workspaceBusy = true;
  const copy = workspaceCopy();
  try {
    const name = document.getElementById('workspaceName').value.trim();
    if (!name) return;
    const all = await extApi.tabs.query({ currentWindow: true });
    const tabs = all.filter(tab => !tab.pinned).map(workspaceTab).filter(Boolean);
    if (!tabs.length) { showToast(copy.nothing); return; }
    const items = await getWorkspaceItems('workspaces');
    if (tabs.length > MAX_WORKSPACE_TABS || items.length >= 100) { showToast(copy.limit); return; }
    const item = { id: crypto.randomUUID(), name: name.slice(0, 80), createdAt: new Date().toISOString(), tabs };
    await extApi.storage.local.set({ workspaces: [item, ...items] });
    document.getElementById('workspaceName').value = '';
    await renderWorkspacePanel();
    showToast(copy.saved);
  } catch (error) {
    console.error('[tab-home] save workspace failed', error);
    showToast(copy.failed);
  } finally {
    workspaceBusy = false;
  }
});

document.addEventListener('keydown', event => {
  const panel = document.getElementById('workspacePanel');
  if (panel.hidden) return;
  if (event.key === 'Escape' && document.getElementById('confirmModal').style.display === 'none') {
    closeWorkspacePanel();
  }
  if (event.key === 'Tab' && document.getElementById('confirmModal').style.display === 'none') {
    const controls = [...panel.querySelectorAll('button, input')].filter(element => element.getClientRects().length && !element.disabled);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  }
});
