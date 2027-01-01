/* ================================================================
   tab-out — Dashboard App (Pure Extension Edition)

   This file is the brain of the dashboard. Now that the dashboard
   IS the extension page (not inside an iframe), it can call
   extApi.tabs and extApi.storage directly — no postMessage bridge needed.

   What this file does:
   1. Reads open browser tabs directly via extApi.tabs.query()
   2. Groups tabs by domain with a landing pages category
   3. Renders domain cards, banners, and stats
   4. Handles all user actions (close tabs, save for later, focus tab)
   5. Stores "Saved for Later" tabs in extApi.storage.local (no server)
   ================================================================ */

'use strict';

const extApi = globalThis.browser || globalThis.chrome;
if (!extApi) {
  throw new Error('tab-home requires a browser extension API.');
}
const USE_CHROME_FAVICON_CACHE = extApi === globalThis.chrome;
const MIN_FAVORITE_ICON_PIXELS = 64;


/* No hard cap on favorites. The favorites column scrolls when content
   overflows. SLOT_UPPER_BOUND is just a defensive ceiling on slot indices
   — nobody should ever hit it, but it prevents pathological inputs from
   creating a grid with billions of empty cells. */
const SLOT_UPPER_BOUND = 10000;


/* ----------------------------------------------------------------
   I18N — String table with simple t() lookup

   Values can be strings or functions (for pluralization / interpolation).
   Add a key once in both languages. Missing keys fall back to English.
   ---------------------------------------------------------------- */
const STRINGS = {
  en: {
    workspaceTitle: "Your tabs, in order.",
    workspaceDescription: "Keep your favorite sites close and find the tabs you need.",
    favorites: 'Favorites',
    add: 'Add', save: 'Save', cancel: 'Cancel', confirmOk: 'Confirm',
    uploadLogo: 'Upload logo (or paste image)', reset: 'Reset', auto: 'Auto',
    urlLabel: 'URL', titleLabel: 'Title',
    titlePlaceholder: 'Title (optional)',
    favoritesEmpty: 'Nothing pinned yet. Click + to add a URL, or star a tab on the right.',
    addAFavorite: 'Add a favorite',
    edit: 'Edit', remove: 'Remove', moreActions: 'More',
    rightNow: 'Right now', openTabs: 'Open tabs', pinned: 'Pinned',
    nTabsCount: (n) => `${n} tab${n !== 1 ? 's' : ''}`,
    homepages: 'Homepages',
    nDomains: (n) => `${n} domain${n !== 1 ? 's' : ''}`,
    nCategories: (n) => `${n} categor${n !== 1 ? 'ies' : 'y'}`,
    categoryView: 'Category',
    domainView: 'Domain',
    categoryAi: 'AI Tools',
    categoryDev: 'Development',
    categoryDocs: 'Docs & Work',
    categorySearch: 'Search & Research',
    categorySocial: 'Social',
    categoryMedia: 'Video & Media',
    categoryCommerce: 'Shopping',
    categoryFinance: 'Finance',
    categoryLocal: 'Local Files',
    categoryOther: 'Other',
    searchTabsPlaceholder: 'Search tabs',
    noMatchingTabsTitle: 'No matching tabs',
    noMatchingTabsSubtitle: 'Try another title, domain, or URL.',
    collapseGroup: 'Collapse group',
    expandGroup: 'Expand group',
    categoryAuto: 'Auto',
    categoryOverrideTip: 'Set category',
    inboxZeroTitle: 'Inbox zero, but for tabs.',
    inboxZeroSubtitle: "You're free.",
    categorySettings: 'Category settings',
    categorySettingsTitle: 'Category settings',
    categorySettingsEmpty: 'No manual category rules yet.',
    clearCategoryOverrides: 'Clear all',
    resetToAuto: 'Auto',
    confirmClearCategoryOverrides: 'Clear all manual category rules?',
    exportConfig: 'Export config',
    importConfig: 'Import config',
    importExport: 'Import/export',
    importConfigConfirm: 'Import this config and replace current extension settings?',
    importConfigSuccess: 'Config imported',
    importConfigInvalid: 'Invalid config file',
    exportConfigSuccess: 'Config exported',
    nTabsOpen: (n) => `${n} tab${n !== 1 ? 's' : ''} open`,
    dupeBadge: (n) => `duplicate x ${n}`,
    closeAllN: (n) => `Close all ${n} tab${n !== 1 ? 's' : ''}`,
    closeDupes: 'Close duplicates',
    plusN: (n) => `+${n} more`,
    statTabs: 'Open tabs',
    addToFav: 'Add to favorites', removeFromFav: 'Remove from favorites',
    pinTip: 'Pin tab', unpinTip: 'Unpin tab',
    closeThisTab: 'Close this tab',
    nWolfyTabsOpen: 'tab-home tabs open', keepOne: 'Keep one',
    addedToFavorites: 'Added to favorites', removedFromFavorites: 'Removed from favorites',
    confirmRemoveFav: 'Remove this from favorites?',
    alreadyAdded: 'Already in favorites',
    saveFailed: 'Save failed (storage may be full)',
    favoriteUpdated: 'Favorite updated', tabClosed: 'Tab closed',
    allTabsClosed: 'All tabs closed. Fresh start.',
    closedExtras: 'Closed duplicate tab-home tabs',
    closedDupes: 'Closed duplicate tabs',
    closedNFromX: (n, name) => `Closed ${n} tab${n !== 1 ? 's' : ''} from ${name}`,
    tabs: 'tabs',
    langToggle: '中',
  },
  zh: {
    workspaceTitle: "让标签页井井有条",
    workspaceDescription: "把常用网站放在手边，随时找到需要的标签页。",
    favorites: '收藏',
    add: '添加', save: '保存', cancel: '取消', confirmOk: '确定',
    uploadLogo: '上传图标（或粘贴图片）', reset: '重置', auto: '自动',
    urlLabel: '网址', titleLabel: '标题',
    titlePlaceholder: '标题（可选）',
    favoritesEmpty: '还没有收藏。点击 + 添加链接，或在右侧给标签页标星。',
    addAFavorite: '添加收藏',
    edit: '编辑', remove: '删除', moreActions: '更多',
    rightNow: '正在打开', openTabs: '当前标签', pinned: '已固定',
    nTabsCount: (n) => `${n} 个标签`,
    homepages: '主页',
    nDomains: (n) => `${n} 个域名`,
    nCategories: (n) => `${n} 个分类`,
    categoryView: '分类',
    domainView: '域名',
    categoryAi: 'AI 工具',
    categoryDev: '开发',
    categoryDocs: '文档与工作',
    categorySearch: '搜索与研究',
    categorySocial: '社交',
    categoryMedia: '视频与媒体',
    categoryCommerce: '购物',
    categoryFinance: '金融',
    categoryLocal: '本地文件',
    categoryOther: '其他',
    searchTabsPlaceholder: '搜索标签',
    noMatchingTabsTitle: '没有匹配的标签',
    noMatchingTabsSubtitle: '试试其他标题、域名或 URL。',
    collapseGroup: '折叠分组',
    expandGroup: '展开分组',
    categoryAuto: '自动',
    categoryOverrideTip: '设置分类',
    inboxZeroTitle: '标签页清空了',
    inboxZeroSubtitle: '现在很干净。',
    categorySettings: '分类设置',
    categorySettingsTitle: '分类设置',
    categorySettingsEmpty: '还没有手动分类规则。',
    clearCategoryOverrides: '清空全部',
    resetToAuto: '恢复自动',
    confirmClearCategoryOverrides: '确定清空全部手动分类规则吗？',
    exportConfig: '导出配置',
    importConfig: '导入配置',
    importExport: '导入/导出',
    importConfigConfirm: '导入此配置并替换当前扩展设置吗？',
    importConfigSuccess: '配置已导入',
    importConfigInvalid: '配置文件无效',
    exportConfigSuccess: '配置已导出',
    nTabsOpen: (n) => `已打开 ${n} 个`,
    dupeBadge: (n) => `重复 x ${n}`,
    closeAllN: (n) => `关闭全部 ${n} 个`,
    closeDupes: '关闭重复',
    plusN: (n) => `还有 ${n} 个`,
    statTabs: '已打开',
    addToFav: '加入收藏', removeFromFav: '移除收藏',
    pinTip: '固定此标签', unpinTip: '取消固定',
    closeThisTab: '关闭此标签',
    nWolfyTabsOpen: '个 tab-home 标签页', keepOne: '只保留一个',
    addedToFavorites: '已加入收藏', removedFromFavorites: '已从收藏移除',
    confirmRemoveFav: '确定要取消收藏此网址吗？',
    alreadyAdded: '已经收藏过了',
    saveFailed: '保存失败（存储可能已满）',
    favoriteUpdated: '收藏已更新', tabClosed: '标签已关闭',
    allTabsClosed: '所有标签已关闭。重新开始。',
    closedExtras: '已关闭重复的 tab-home',
    closedDupes: '已关闭重复的标签页',
    closedNFromX: (n, name) => `已从 ${name} 关闭 ${n} 个标签`,
    tabs: '个',
    langToggle: 'EN',
  },
};

Object.assign(STRINGS, {
  es: {
    workspaceTitle: "Tus pestañas, en orden.",
    workspaceDescription: "Ten a mano tus sitios favoritos y encuentra las pestañas que necesitas.",
    favorites: 'Favoritos',
    add: 'Añadir', save: 'Guardar', cancel: 'Cancelar', confirmOk: 'Confirmar',
    uploadLogo: 'Subir icono (o pegar imagen)', reset: 'Restablecer', auto: 'Automático',
    urlLabel: 'URL', titleLabel: 'Título',
    titlePlaceholder: 'Título (opcional)',
    favoritesEmpty: 'Aún no hay favoritos. Haz clic en + para añadir una URL, o marca una pestaña a la derecha.',
    addAFavorite: 'Añadir favorito',
    edit: 'Editar', remove: 'Eliminar', moreActions: 'Más',
    rightNow: 'Ahora', openTabs: 'Pestañas abiertas', pinned: 'Fijadas',
    nTabsCount: (n) => `${n} pestaña${n !== 1 ? 's' : ''}`,
    homepages: 'Páginas de inicio',
    nDomains: (n) => `${n} dominio${n !== 1 ? 's' : ''}`,
    nCategories: (n) => `${n} categoría${n !== 1 ? 's' : ''}`,
    categoryView: 'Categoría',
    domainView: 'Dominio',
    categoryAi: 'Herramientas IA',
    categoryDev: 'Desarrollo',
    categoryDocs: 'Docs y trabajo',
    categorySearch: 'Búsqueda e investigación',
    categorySocial: 'Social',
    categoryMedia: 'Vídeo y medios',
    categoryCommerce: 'Compras',
    categoryFinance: 'Finanzas',
    categoryLocal: 'Archivos locales',
    categoryOther: 'Otros',
    searchTabsPlaceholder: 'Buscar pestañas',
    noMatchingTabsTitle: 'No hay pestañas coincidentes',
    noMatchingTabsSubtitle: 'Prueba otro título, dominio o URL.',
    collapseGroup: 'Contraer grupo',
    expandGroup: 'Expandir grupo',
    categoryAuto: 'Automático',
    categoryOverrideTip: 'Asignar categoría',
    inboxZeroTitle: 'Cero pestañas pendientes.',
    inboxZeroSubtitle: 'Todo limpio.',
    categorySettings: 'Ajustes de categorías',
    categorySettingsTitle: 'Ajustes de categorías',
    categorySettingsEmpty: 'Aún no hay reglas manuales.',
    clearCategoryOverrides: 'Borrar todo',
    resetToAuto: 'Automático',
    confirmClearCategoryOverrides: '¿Borrar todas las reglas manuales?',
    exportConfig: 'Exportar configuración',
    importConfig: 'Importar configuración',
    importExport: 'Importar/exportar',
    importConfigConfirm: '¿Importar esta configuración y reemplazar los ajustes actuales?',
    importConfigSuccess: 'Configuración importada',
    importConfigInvalid: 'Archivo de configuración no válido',
    exportConfigSuccess: 'Configuración exportada',
    nTabsOpen: (n) => `${n} pestaña${n !== 1 ? 's' : ''} abierta${n !== 1 ? 's' : ''}`,
    dupeBadge: (n) => `duplicada x ${n}`,
    closeAllN: (n) => `Cerrar ${n} pestaña${n !== 1 ? 's' : ''}`,
    closeDupes: 'Cerrar duplicadas',
    plusN: (n) => `+${n} más`,
    statTabs: 'Pestañas abiertas',
    addToFav: 'Añadir a favoritos', removeFromFav: 'Quitar de favoritos',
    pinTip: 'Fijar pestaña', unpinTip: 'Desfijar pestaña',
    closeThisTab: 'Cerrar esta pestaña',
    nWolfyTabsOpen: 'pestañas de tab-home abiertas', keepOne: 'Conservar una',
    addedToFavorites: 'Añadido a favoritos', removedFromFavorites: 'Quitado de favoritos',
    confirmRemoveFav: '¿Quitar de favoritos?',
    alreadyAdded: 'Ya está en favoritos',
    saveFailed: 'Error al guardar (el almacenamiento puede estar lleno)',
    favoriteUpdated: 'Favorito actualizado', tabClosed: 'Pestaña cerrada',
    allTabsClosed: 'Todas las pestañas cerradas. Nuevo comienzo.',
    closedExtras: 'Pestañas tab-home duplicadas cerradas',
    closedDupes: 'Pestañas duplicadas cerradas',
    closedNFromX: (n, name) => `Cerradas ${n} pestaña${n !== 1 ? 's' : ''} de ${name}`,
    tabs: 'pestañas',
    langToggle: 'ES',
  },
  ko: {
    workspaceTitle: "탭을 한눈에 정리하세요",
    workspaceDescription: "즐겨찾는 사이트와 필요한 탭을 빠르게 찾아보세요.",
    favorites: '즐겨찾기',
    add: '추가', save: '저장', cancel: '취소', confirmOk: '확인',
    uploadLogo: '아이콘 업로드(또는 이미지 붙여넣기)', reset: '초기화', auto: '자동',
    urlLabel: 'URL', titleLabel: '제목',
    titlePlaceholder: '제목(선택)',
    favoritesEmpty: '아직 즐겨찾기가 없습니다. +를 눌러 URL을 추가하거나 오른쪽 탭에 별표를 누르세요.',
    addAFavorite: '즐겨찾기 추가',
    edit: '편집', remove: '삭제', moreActions: '더보기',
    rightNow: '지금', openTabs: '열린 탭', pinned: '고정됨',
    nTabsCount: (n) => `${n}개 탭`,
    homepages: '홈페이지',
    nDomains: (n) => `${n}개 도메인`,
    nCategories: (n) => `${n}개 분류`,
    categoryView: '분류',
    domainView: '도메인',
    categoryAi: 'AI 도구',
    categoryDev: '개발',
    categoryDocs: '문서 및 업무',
    categorySearch: '검색 및 리서치',
    categorySocial: '소셜',
    categoryMedia: '비디오 및 미디어',
    categoryCommerce: '쇼핑',
    categoryFinance: '금융',
    categoryLocal: '로컬 파일',
    categoryOther: '기타',
    searchTabsPlaceholder: '탭 검색',
    noMatchingTabsTitle: '일치하는 탭 없음',
    noMatchingTabsSubtitle: '다른 제목, 도메인 또는 URL을 시도하세요.',
    collapseGroup: '그룹 접기',
    expandGroup: '그룹 펼치기',
    categoryAuto: '자동',
    categoryOverrideTip: '분류 설정',
    inboxZeroTitle: '탭 정리 완료',
    inboxZeroSubtitle: '깔끔합니다.',
    categorySettings: '분류 설정',
    categorySettingsTitle: '분류 설정',
    categorySettingsEmpty: '아직 수동 분류 규칙이 없습니다.',
    clearCategoryOverrides: '전체 지우기',
    resetToAuto: '자동',
    confirmClearCategoryOverrides: '모든 수동 분류 규칙을 지울까요?',
    exportConfig: '설정 내보내기',
    importConfig: '설정 가져오기',
    importExport: '가져오기/내보내기',
    importConfigConfirm: '이 설정을 가져와 현재 확장 설정을 바꿀까요?',
    importConfigSuccess: '설정을 가져왔습니다',
    importConfigInvalid: '잘못된 설정 파일',
    exportConfigSuccess: '설정을 내보냈습니다',
    nTabsOpen: (n) => `${n}개 탭 열림`,
    dupeBadge: (n) => `중복 x ${n}`,
    closeAllN: (n) => `${n}개 탭 모두 닫기`,
    closeDupes: '중복 닫기',
    plusN: (n) => `+${n}개 더`,
    statTabs: '열린 탭',
    addToFav: '즐겨찾기에 추가', removeFromFav: '즐겨찾기에서 제거',
    pinTip: '탭 고정', unpinTip: '고정 해제',
    closeThisTab: '이 탭 닫기',
    nWolfyTabsOpen: '개의 tab-home 탭 열림', keepOne: '하나만 남기기',
    addedToFavorites: '즐겨찾기에 추가됨', removedFromFavorites: '즐겨찾기에서 제거됨',
    confirmRemoveFav: '즐겨찾기에서 제거할까요?',
    alreadyAdded: '이미 즐겨찾기에 있습니다',
    saveFailed: '저장 실패(저장공간이 가득 찼을 수 있음)',
    favoriteUpdated: '즐겨찾기 업데이트됨', tabClosed: '탭 닫힘',
    allTabsClosed: '모든 탭을 닫았습니다. 새로 시작합니다.',
    closedExtras: '중복 tab-home 탭을 닫았습니다',
    closedDupes: '중복 탭을 닫았습니다',
    closedNFromX: (n, name) => `${name}에서 ${n}개 탭 닫음`,
    tabs: '탭',
    langToggle: 'KO',
  },
  ja: {
    workspaceTitle: "タブをすっきり整理",
    workspaceDescription: "お気に入りのサイトも、必要なタブも、すぐに見つかります。",
    favorites: 'お気に入り',
    add: '追加', save: '保存', cancel: 'キャンセル', confirmOk: '確認',
    uploadLogo: 'アイコンをアップロード（または画像を貼り付け）', reset: 'リセット', auto: '自動',
    urlLabel: 'URL', titleLabel: 'タイトル',
    titlePlaceholder: 'タイトル（任意）',
    favoritesEmpty: 'まだお気に入りはありません。+ で URL を追加するか、右側のタブに星を付けてください。',
    addAFavorite: 'お気に入りを追加',
    edit: '編集', remove: '削除', moreActions: 'その他',
    rightNow: '現在', openTabs: '開いているタブ', pinned: '固定済み',
    nTabsCount: (n) => `${n} 個のタブ`,
    homepages: 'ホームページ',
    nDomains: (n) => `${n} 個のドメイン`,
    nCategories: (n) => `${n} 個の分類`,
    categoryView: '分類',
    domainView: 'ドメイン',
    categoryAi: 'AI ツール',
    categoryDev: '開発',
    categoryDocs: 'ドキュメントと仕事',
    categorySearch: '検索と調査',
    categorySocial: 'ソーシャル',
    categoryMedia: '動画とメディア',
    categoryCommerce: 'ショッピング',
    categoryFinance: '金融',
    categoryLocal: 'ローカルファイル',
    categoryOther: 'その他',
    searchTabsPlaceholder: 'タブを検索',
    noMatchingTabsTitle: '一致するタブがありません',
    noMatchingTabsSubtitle: '別のタイトル、ドメイン、URL を試してください。',
    collapseGroup: 'グループを折りたたむ',
    expandGroup: 'グループを展開',
    categoryAuto: '自動',
    categoryOverrideTip: '分類を設定',
    inboxZeroTitle: 'タブが空になりました',
    inboxZeroSubtitle: 'すっきりしました。',
    categorySettings: '分類設定',
    categorySettingsTitle: '分類設定',
    categorySettingsEmpty: '手動分類ルールはまだありません。',
    clearCategoryOverrides: 'すべてクリア',
    resetToAuto: '自動',
    confirmClearCategoryOverrides: 'すべての手動分類ルールをクリアしますか？',
    exportConfig: '設定をエクスポート',
    importConfig: '設定をインポート',
    importExport: 'インポート/エクスポート',
    importConfigConfirm: 'この設定をインポートして現在の拡張設定を置き換えますか？',
    importConfigSuccess: '設定をインポートしました',
    importConfigInvalid: '設定ファイルが無効です',
    exportConfigSuccess: '設定をエクスポートしました',
    nTabsOpen: (n) => `${n} 個のタブを開いています`,
    dupeBadge: (n) => `重複 x ${n}`,
    closeAllN: (n) => `${n} 個のタブを閉じる`,
    closeDupes: '重複を閉じる',
    plusN: (n) => `+${n} 件`,
    statTabs: '開いているタブ',
    addToFav: 'お気に入りに追加', removeFromFav: 'お気に入りから削除',
    pinTip: 'タブを固定', unpinTip: '固定を解除',
    closeThisTab: 'このタブを閉じる',
    nWolfyTabsOpen: '個の tab-home タブが開いています', keepOne: '1つだけ残す',
    addedToFavorites: 'お気に入りに追加しました', removedFromFavorites: 'お気に入りから削除しました',
    confirmRemoveFav: 'お気に入りから削除しますか？',
    alreadyAdded: 'すでにお気に入りです',
    saveFailed: '保存に失敗しました（容量不足の可能性）',
    favoriteUpdated: 'お気に入りを更新しました', tabClosed: 'タブを閉じました',
    allTabsClosed: 'すべてのタブを閉じました。新しく始めましょう。',
    closedExtras: '重複した tab-home タブを閉じました',
    closedDupes: '重複タブを閉じました',
    closedNFromX: (n, name) => `${name} から ${n} 個のタブを閉じました`,
    tabs: 'タブ',
    langToggle: 'JA',
  },
  ru: {
    workspaceTitle: "Ваши вкладки в порядке",
    workspaceDescription: "Держите любимые сайты под рукой и быстро находите нужные вкладки.",
    favorites: 'Избранное',
    add: 'Добавить', save: 'Сохранить', cancel: 'Отмена', confirmOk: 'Подтвердить',
    uploadLogo: 'Загрузить иконку (или вставить изображение)', reset: 'Сброс', auto: 'Авто',
    urlLabel: 'URL', titleLabel: 'Название',
    titlePlaceholder: 'Название (необязательно)',
    favoritesEmpty: 'Избранного пока нет. Нажмите +, чтобы добавить URL, или отметьте вкладку справа.',
    addAFavorite: 'Добавить в избранное',
    edit: 'Изменить', remove: 'Удалить', moreActions: 'Еще',
    rightNow: 'Сейчас', openTabs: 'Открытые вкладки', pinned: 'Закрепленные',
    nTabsCount: (n) => `${n} вклад.`,
    homepages: 'Домашние страницы',
    nDomains: (n) => `${n} домен.`,
    nCategories: (n) => `${n} катег.`,
    categoryView: 'Категория',
    domainView: 'Домен',
    categoryAi: 'AI-инструменты',
    categoryDev: 'Разработка',
    categoryDocs: 'Документы и работа',
    categorySearch: 'Поиск и исследование',
    categorySocial: 'Соцсети',
    categoryMedia: 'Видео и медиа',
    categoryCommerce: 'Покупки',
    categoryFinance: 'Финансы',
    categoryLocal: 'Локальные файлы',
    categoryOther: 'Другое',
    searchTabsPlaceholder: 'Искать вкладки',
    noMatchingTabsTitle: 'Нет подходящих вкладок',
    noMatchingTabsSubtitle: 'Попробуйте другой заголовок, домен или URL.',
    collapseGroup: 'Свернуть группу',
    expandGroup: 'Развернуть группу',
    categoryAuto: 'Авто',
    categoryOverrideTip: 'Задать категорию',
    inboxZeroTitle: 'Вкладки очищены',
    inboxZeroSubtitle: 'Теперь чисто.',
    categorySettings: 'Настройки категорий',
    categorySettingsTitle: 'Настройки категорий',
    categorySettingsEmpty: 'Ручных правил пока нет.',
    clearCategoryOverrides: 'Очистить все',
    resetToAuto: 'Авто',
    confirmClearCategoryOverrides: 'Очистить все ручные правила категорий?',
    exportConfig: 'Экспорт настроек',
    importConfig: 'Импорт настроек',
    importExport: 'Импорт/экспорт',
    importConfigConfirm: 'Импортировать эту конфигурацию и заменить текущие настройки расширения?',
    importConfigSuccess: 'Настройки импортированы',
    importConfigInvalid: 'Недопустимый файл настроек',
    exportConfigSuccess: 'Настройки экспортированы',
    nTabsOpen: (n) => `${n} вклад. открыто`,
    dupeBadge: (n) => `дубликат x ${n}`,
    closeAllN: (n) => `Закрыть ${n} вклад.`,
    closeDupes: 'Закрыть дубликаты',
    plusN: (n) => `+${n} еще`,
    statTabs: 'Открытые вкладки',
    addToFav: 'Добавить в избранное', removeFromFav: 'Убрать из избранного',
    pinTip: 'Закрепить вкладку', unpinTip: 'Открепить вкладку',
    closeThisTab: 'Закрыть эту вкладку',
    nWolfyTabsOpen: 'вклад. tab-home открыто', keepOne: 'Оставить одну',
    addedToFavorites: 'Добавлено в избранное', removedFromFavorites: 'Удалено из избранного',
    confirmRemoveFav: 'Удалить из избранного?',
    alreadyAdded: 'Уже в избранном',
    saveFailed: 'Ошибка сохранения (возможно, хранилище заполнено)',
    favoriteUpdated: 'Избранное обновлено', tabClosed: 'Вкладка закрыта',
    allTabsClosed: 'Все вкладки закрыты. Новый старт.',
    closedExtras: 'Дубликаты tab-home закрыты',
    closedDupes: 'Дубликаты вкладок закрыты',
    closedNFromX: (n, name) => `Закрыто ${n} вклад. из ${name}`,
    tabs: 'вклад.',
    langToggle: 'RU',
  },
  de: {
    workspaceTitle: "Alle Tabs im Überblick",
    workspaceDescription: "Halte deine Lieblingsseiten griffbereit und finde schnell den richtigen Tab.",
    favorites: 'Favoriten',
    add: 'Hinzufügen', save: 'Speichern', cancel: 'Abbrechen', confirmOk: 'Bestätigen',
    uploadLogo: 'Icon hochladen (oder Bild einfügen)', reset: 'Zurücksetzen', auto: 'Auto',
    urlLabel: 'URL', titleLabel: 'Titel',
    titlePlaceholder: 'Titel (optional)',
    favoritesEmpty: 'Noch nichts angeheftet. Klicke auf +, um eine URL hinzuzufügen, oder markiere rechts einen Tab.',
    addAFavorite: 'Favorit hinzufügen',
    edit: 'Bearbeiten', remove: 'Entfernen', moreActions: 'Mehr',
    rightNow: 'Jetzt', openTabs: 'Offene Tabs', pinned: 'Angeheftet',
    nTabsCount: (n) => `${n} Tab${n !== 1 ? 's' : ''}`,
    homepages: 'Startseiten',
    nDomains: (n) => `${n} Domain${n !== 1 ? 's' : ''}`,
    nCategories: (n) => `${n} Kategorie${n !== 1 ? 'n' : ''}`,
    categoryView: 'Kategorie',
    domainView: 'Domain',
    categoryAi: 'AI-Tools',
    categoryDev: 'Entwicklung',
    categoryDocs: 'Docs & Arbeit',
    categorySearch: 'Suche & Recherche',
    categorySocial: 'Social',
    categoryMedia: 'Video & Medien',
    categoryCommerce: 'Shopping',
    categoryFinance: 'Finanzen',
    categoryLocal: 'Lokale Dateien',
    categoryOther: 'Sonstiges',
    searchTabsPlaceholder: 'Tabs suchen',
    noMatchingTabsTitle: 'Keine passenden Tabs',
    noMatchingTabsSubtitle: 'Versuche einen anderen Titel, eine Domain oder URL.',
    collapseGroup: 'Gruppe einklappen',
    expandGroup: 'Gruppe ausklappen',
    categoryAuto: 'Auto',
    categoryOverrideTip: 'Kategorie festlegen',
    inboxZeroTitle: 'Tab-Inbox leer',
    inboxZeroSubtitle: 'Alles sauber.',
    categorySettings: 'Kategorie-Einstellungen',
    categorySettingsTitle: 'Kategorie-Einstellungen',
    categorySettingsEmpty: 'Noch keine manuellen Kategorieregeln.',
    clearCategoryOverrides: 'Alle löschen',
    resetToAuto: 'Auto',
    confirmClearCategoryOverrides: 'Alle manuellen Kategorieregeln löschen?',
    exportConfig: 'Konfiguration exportieren',
    importConfig: 'Konfiguration importieren',
    importExport: 'Import/Export',
    importConfigConfirm: 'Diese Konfiguration importieren und aktuelle Erweiterungseinstellungen ersetzen?',
    importConfigSuccess: 'Konfiguration importiert',
    importConfigInvalid: 'Ungültige Konfigurationsdatei',
    exportConfigSuccess: 'Konfiguration exportiert',
    nTabsOpen: (n) => `${n} Tab${n !== 1 ? 's' : ''} offen`,
    dupeBadge: (n) => `Duplikat x ${n}`,
    closeAllN: (n) => `${n} Tab${n !== 1 ? 's' : ''} schließen`,
    closeDupes: 'Duplikate schließen',
    plusN: (n) => `+${n} weitere`,
    statTabs: 'Offene Tabs',
    addToFav: 'Zu Favoriten hinzufügen', removeFromFav: 'Aus Favoriten entfernen',
    pinTip: 'Tab anheften', unpinTip: 'Tab lösen',
    closeThisTab: 'Diesen Tab schließen',
    nWolfyTabsOpen: 'tab-home Tabs offen', keepOne: 'Einen behalten',
    addedToFavorites: 'Zu Favoriten hinzugefügt', removedFromFavorites: 'Aus Favoriten entfernt',
    confirmRemoveFav: 'Aus Favoriten entfernen?',
    alreadyAdded: 'Bereits in Favoriten',
    saveFailed: 'Speichern fehlgeschlagen (Speicher evtl. voll)',
    favoriteUpdated: 'Favorit aktualisiert', tabClosed: 'Tab geschlossen',
    allTabsClosed: 'Alle Tabs geschlossen. Frischer Start.',
    closedExtras: 'Doppelte tab-home Tabs geschlossen',
    closedDupes: 'Doppelte Tabs geschlossen',
    closedNFromX: (n, name) => `${n} Tab${n !== 1 ? 's' : ''} von ${name} geschlossen`,
    tabs: 'Tabs',
    langToggle: 'DE',
  },
  fr: {
    workspaceTitle: "Vos onglets, bien rangés",
    workspaceDescription: "Gardez vos sites favoris à portée de main et retrouvez les onglets dont vous avez besoin.",
    favorites: 'Favoris',
    add: 'Ajouter', save: 'Enregistrer', cancel: 'Annuler', confirmOk: 'Confirmer',
    uploadLogo: 'Importer une icône (ou coller une image)', reset: 'Réinitialiser', auto: 'Auto',
    urlLabel: 'URL', titleLabel: 'Titre',
    titlePlaceholder: 'Titre (facultatif)',
    favoritesEmpty: 'Aucun favori pour le moment. Cliquez sur + pour ajouter une URL, ou étoilez un onglet à droite.',
    addAFavorite: 'Ajouter un favori',
    edit: 'Modifier', remove: 'Supprimer', moreActions: 'Plus',
    rightNow: 'Maintenant', openTabs: 'Onglets ouverts', pinned: 'Épinglés',
    nTabsCount: (n) => `${n} onglet${n !== 1 ? 's' : ''}`,
    homepages: 'Pages d’accueil',
    nDomains: (n) => `${n} domaine${n !== 1 ? 's' : ''}`,
    nCategories: (n) => `${n} catégorie${n !== 1 ? 's' : ''}`,
    categoryView: 'Catégorie',
    domainView: 'Domaine',
    categoryAi: 'Outils IA',
    categoryDev: 'Développement',
    categoryDocs: 'Docs et travail',
    categorySearch: 'Recherche',
    categorySocial: 'Social',
    categoryMedia: 'Vidéo et médias',
    categoryCommerce: 'Achats',
    categoryFinance: 'Finance',
    categoryLocal: 'Fichiers locaux',
    categoryOther: 'Autre',
    searchTabsPlaceholder: 'Rechercher des onglets',
    noMatchingTabsTitle: 'Aucun onglet correspondant',
    noMatchingTabsSubtitle: 'Essayez un autre titre, domaine ou URL.',
    collapseGroup: 'Réduire le groupe',
    expandGroup: 'Développer le groupe',
    categoryAuto: 'Auto',
    categoryOverrideTip: 'Définir la catégorie',
    inboxZeroTitle: 'Plus aucun onglet',
    inboxZeroSubtitle: 'C’est propre.',
    categorySettings: 'Paramètres des catégories',
    categorySettingsTitle: 'Paramètres des catégories',
    categorySettingsEmpty: 'Aucune règle manuelle pour le moment.',
    clearCategoryOverrides: 'Tout effacer',
    resetToAuto: 'Auto',
    confirmClearCategoryOverrides: 'Effacer toutes les règles manuelles ?',
    exportConfig: 'Exporter la config',
    importConfig: 'Importer la config',
    importExport: 'Importer/exporter',
    importConfigConfirm: 'Importer cette configuration et remplacer les paramètres actuels ?',
    importConfigSuccess: 'Configuration importée',
    importConfigInvalid: 'Fichier de configuration invalide',
    exportConfigSuccess: 'Configuration exportée',
    nTabsOpen: (n) => `${n} onglet${n !== 1 ? 's' : ''} ouvert${n !== 1 ? 's' : ''}`,
    dupeBadge: (n) => `doublon x ${n}`,
    closeAllN: (n) => `Fermer ${n} onglet${n !== 1 ? 's' : ''}`,
    closeDupes: 'Fermer les doublons',
    plusN: (n) => `+${n} de plus`,
    statTabs: 'Onglets ouverts',
    addToFav: 'Ajouter aux favoris', removeFromFav: 'Retirer des favoris',
    pinTip: 'Épingler l’onglet', unpinTip: 'Désépingler',
    closeThisTab: 'Fermer cet onglet',
    nWolfyTabsOpen: 'onglets tab-home ouverts', keepOne: 'En garder un',
    addedToFavorites: 'Ajouté aux favoris', removedFromFavorites: 'Retiré des favoris',
    confirmRemoveFav: 'Retirer des favoris ?',
    alreadyAdded: 'Déjà dans les favoris',
    saveFailed: 'Échec de l’enregistrement (stockage peut-être plein)',
    favoriteUpdated: 'Favori mis à jour', tabClosed: 'Onglet fermé',
    allTabsClosed: 'Tous les onglets sont fermés. Nouveau départ.',
    closedExtras: 'Onglets tab-home en double fermés',
    closedDupes: 'Onglets en double fermés',
    closedNFromX: (n, name) => `${n} onglet${n !== 1 ? 's' : ''} fermé${n !== 1 ? 's' : ''} depuis ${name}`,
    tabs: 'onglets',
    langToggle: 'FR',
  },
});

const LANG_ORDER = ['zh', 'en', 'es', 'ko', 'ja', 'ru', 'de', 'fr'];
const LANG_LABELS = {
  zh: '中',
  en: 'EN',
  es: 'ES',
  ko: 'KO',
  ja: 'JA',
  ru: 'RU',
  de: 'DE',
  fr: 'FR',
};

let currentLang = 'en';

function t(key, ...args) {
  const v = (STRINGS[currentLang] && STRINGS[currentLang][key]) ?? STRINGS.en[key] ?? key;
  return typeof v === 'function' ? v(...args) : v;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function normalizeFavoriteUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:', 'file:'].includes(parsed.protocol)) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

function sanitizeFavorite(item) {
  if (!item || typeof item !== 'object') return null;
  const url = normalizeFavoriteUrl(item.url);
  if (!url) return null;
  const favorite = {
    id: typeof item.id === 'string' && item.id ? item.id.slice(0, 128) : crypto.randomUUID(),
    url,
    title: String(item.title || '').trim().slice(0, 300),
    addedAt: typeof item.addedAt === 'string' ? item.addedAt : new Date().toISOString(),
  };
  if (Number.isInteger(item.slot) && item.slot >= 0 && item.slot < SLOT_UPPER_BOUND) {
    favorite.slot = item.slot;
  }
  if (typeof item.customLogo === 'string' && item.customLogo.startsWith('data:image/') && item.customLogo.length <= 300000) {
    favorite.customLogo = item.customLogo;
  }
  if (typeof item.iconUrl === 'string' && (item.iconUrl.startsWith('data:image/') || /^https?:\/\//i.test(item.iconUrl))) {
    favorite.iconUrl = item.iconUrl.slice(0, 300000);
  }
  return favorite;
}

async function loadLang() {
  try {
    const { lang } = await extApi.storage.local.get('lang');
    if (LANG_ORDER.includes(lang)) currentLang = lang;
  } catch {}
}

async function saveLang(lang) {
  if (!LANG_ORDER.includes(lang)) return;
  currentLang = lang;
  try { await extApi.storage.local.set({ lang }); } catch {}
}

function nextLang() {
  const idx = LANG_ORDER.indexOf(currentLang);
  return LANG_ORDER[(idx === -1 ? 0 : idx + 1) % LANG_ORDER.length];
}


/* ----------------------------------------------------------------
   THEME — 'light' or 'dark', stored in extApi.storage.local
   ---------------------------------------------------------------- */
const ICON_SUN  = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" /></svg>`;
const ICON_MOON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" /></svg>`;

async function loadTheme() {
  try {
    const { theme } = await extApi.storage.local.get('theme');
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t;
  } catch {
    document.documentElement.dataset.theme = 'light';
  }
  paintThemeToggle();
}

function paintThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const isDark = document.documentElement.dataset.theme === 'dark';
  btn.innerHTML = isDark ? ICON_SUN : ICON_MOON;
}

async function toggleTheme() {
  const cur  = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  paintThemeToggle();
  try { await extApi.storage.local.set({ theme: next }); } catch {}
}


/* ----------------------------------------------------------------
   OPEN-TABS VIEW MODE - 'category' or 'domain'
   ---------------------------------------------------------------- */
let openTabsViewMode = 'category';
let openTabsSearchQuery = '';
let collapsedGroupIds = new Set();
let categoryOverrides = {};

async function loadOpenTabsViewMode() {
  try {
    const { openTabsView } = await extApi.storage.local.get('openTabsView');
    openTabsViewMode = openTabsView === 'domain' ? 'domain' : 'category';
  } catch {
    openTabsViewMode = 'category';
  }
  paintOpenTabsViewToggle();
}

async function saveOpenTabsViewMode(mode) {
  openTabsViewMode = mode === 'domain' ? 'domain' : 'category';
  paintOpenTabsViewToggle();
  try { await extApi.storage.local.set({ openTabsView: openTabsViewMode }); } catch {}
}

async function loadCollapsedGroupIds() {
  try {
    const { collapsedTabGroups = [] } = await extApi.storage.local.get('collapsedTabGroups');
    collapsedGroupIds = new Set(Array.isArray(collapsedTabGroups) ? collapsedTabGroups : []);
  } catch {
    collapsedGroupIds = new Set();
  }
}

async function saveCollapsedGroupIds() {
  try { await extApi.storage.local.set({ collapsedTabGroups: [...collapsedGroupIds] }); } catch {}
}

async function loadCategoryOverrides() {
  try {
    const { tabCategoryOverrides = {} } = await extApi.storage.local.get('tabCategoryOverrides');
    categoryOverrides = tabCategoryOverrides && typeof tabCategoryOverrides === 'object' ? tabCategoryOverrides : {};
  } catch {
    categoryOverrides = {};
  }
}

async function saveCategoryOverrides() {
  try { await extApi.storage.local.set({ tabCategoryOverrides: categoryOverrides }); } catch {}
}

function paintOpenTabsViewToggle() {
  const categoryBtn = document.getElementById('categoryViewBtn');
  const domainBtn   = document.getElementById('domainViewBtn');
  if (categoryBtn) {
    categoryBtn.classList.toggle('active', openTabsViewMode === 'category');
    categoryBtn.setAttribute('aria-pressed', openTabsViewMode === 'category' ? 'true' : 'false');
  }
  if (domainBtn) {
    domainBtn.classList.toggle('active', openTabsViewMode === 'domain');
    domainBtn.setAttribute('aria-pressed', openTabsViewMode === 'domain' ? 'true' : 'false');
  }
}

function tabMatchesSearch(tab, query) {
  if (!query) return true;
  const hostname = getHostnameForTab(tab);
  const label = cleanTitle(smartTitle(stripTitleNoise(tab.title || ''), tab.url), hostname);
  const haystack = `${hostname} ${tab.title || ''} ${label} ${tab.url || ''}`.toLowerCase();
  return haystack.includes(query);
}

/**
 * applyStaticI18n()
 *
 * Updates the static labels in index.html that aren't otherwise
 * rebuilt by renderStaticDashboard. Called on init and on language switch.
 */
function applyStaticI18n() {
  document.documentElement.lang = currentLang;
  renderQuickLaunch();
  document.getElementById('workspacesToggle').textContent = workspaceCopy().title;
  document.getElementById('undoCleanup').textContent = workspaceCopy().undo;

  const set = (selector, key, attr = 'textContent') => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (attr === 'textContent') el.textContent = t(key);
    else el.setAttribute(attr, t(key));
  };

  // Header language button cycles through LANG_ORDER.
  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.textContent = LANG_LABELS[currentLang] || currentLang.toUpperCase();
    langBtn.title = `${LANG_LABELS[currentLang] || currentLang.toUpperCase()} -> ${LANG_LABELS[nextLang()] || nextLang().toUpperCase()}`;
  }
  set('#configToggle', 'importExport');
  set('#configToggle', 'importExport', 'title');
  set('#workspaceTitle', 'workspaceTitle');
  set('#workspaceDescription', 'workspaceDescription');

  // Favorites column
  set('.favorites-column .section-header h2', 'favorites');
  set('#favoritesAddToggle', 'addAFavorite', 'title');
  set('#favoritesAddToggle', 'addAFavorite', 'aria-label');
  set('#favoritesUrlLabel', 'urlLabel');
  set('#favoritesTitleLabel', 'titleLabel');
  set('#favoritesUrlInput', 'titlePlaceholder' /*unused below for url*/, 'placeholder'); // overridden next line
  const urlInput = document.getElementById('favoritesUrlInput');
  if (urlInput) urlInput.placeholder = 'https://...';
  set('#favoritesTitleInput', 'titlePlaceholder', 'placeholder');
  set('#favoritesLogoPlaceholder', 'auto');
  set('label[for="favoritesLogoInput"]', 'uploadLogo');
  set('.favorites-logo-reset', 'reset');
  set('#favoritesFormSubmit', 'add');
  set('.favorites-form-cancel', 'cancel');
  set('#favoritesFormDelete', 'remove');
  set('#favoritesEmpty', 'favoritesEmpty');

  // Open tabs section default title (overwritten by render when tabs exist)
  set('#openTabsSectionTitle', 'rightNow');
  set('#categoryViewBtn', 'categoryView');
  set('#domainViewBtn', 'domainView');
  set('#openTabsSearchInput', 'searchTabsPlaceholder', 'placeholder');
  set('#openTabsSearchInput', 'searchTabsPlaceholder', 'aria-label');

  // Footer stat
  set('.stat-label', 'statTabs');

  // tab-out duplicate banner — only the suffix and button label
  // (the count number lives in #tabOutDupeCount and is set by JS)
  const cleanupText = document.querySelector('.tab-cleanup-text');
  if (cleanupText) {
    // Rebuild: <strong id="tabOutDupeCount">N</strong> + suffix
    const strong = document.getElementById('tabOutDupeCount');
    const suffix = currentLang === 'zh' ? ` ${t('nWolfyTabsOpen')}` : ` ${t('nWolfyTabsOpen')}`;
    cleanupText.innerHTML = '';
    if (strong) cleanupText.appendChild(strong);
    cleanupText.appendChild(document.createTextNode(suffix));
  }
  set('.tab-cleanup-btn', 'keepOne');
}
