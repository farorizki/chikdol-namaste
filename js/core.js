/* =====================================================
   CORE — Helpers, Storage, State, Formatters, Shared UI, Modals & Auth
   ===================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const clone = (value) => JSON.parse(JSON.stringify(value));

const SHARED_STORAGE_MAP = {};
SHARED_STORAGE_MAP[STORAGE.slides] = 'slides';
SHARED_STORAGE_MAP[STORAGE.feedback] = 'feedback';
SHARED_STORAGE_MAP[STORAGE.groups] = 'groups';
SHARED_STORAGE_MAP[STORAGE.members] = 'members';
SHARED_STORAGE_MAP[STORAGE.news] = 'news';
SHARED_STORAGE_MAP[STORAGE.schedule] = 'schedule';
SHARED_STORAGE_MAP[STORAGE.mvs] = 'mvs';
SHARED_STORAGE_MAP[STORAGE.music] = 'music';
SHARED_STORAGE_MAP[STORAGE.gallery] = 'gallery';

const SYNC_CLIENT_ID = 'cli_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
const syncState = {
    version: 0,
    realtime: 'poll',
    available: null,
    pendingBatch: {},
    flushScheduled: false,
    flushChain: Promise.resolve(),
    eventSource: null,
    pollTimer: null
};

function isHttpOrigin() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function queueSharedSync(field, value) {
    syncState.pendingBatch[field] = clone(value);
    if (syncState.flushScheduled) return;
    syncState.flushScheduled = true;
    Promise.resolve().then(flushSharedSync);
}

function flushSharedSync() {
    syncState.flushScheduled = false;
    const batch = syncState.pendingBatch;
    syncState.pendingBatch = {};

    const keys = Object.keys(batch);
    if (!keys.length || !isHttpOrigin()) return Promise.resolve(true);

    const payloadText = JSON.stringify({
        clientId: SYNC_CLIENT_ID,
        data: batch
    });

    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeoutId = controller ? window.setTimeout(function () { controller.abort(); }, 20000) : null;

    syncState.flushChain = syncState.flushChain.then(function () {
        return fetch('/api/state', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: payloadText,
            cache: 'no-store',
            signal: controller ? controller.signal : undefined
        })
            .then(function (res) {
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.json();
            })
            .then(function (result) {
                if (timeoutId) window.clearTimeout(timeoutId);
                syncState.available = true;
                if (result && typeof result.version === 'number') {
                    syncState.version = result.version;
                }
                return true;
            })
            .catch(function (err) {
                if (timeoutId) window.clearTimeout(timeoutId);
                console.warn('ChikDol online sync failed:', err);
                return false;
            });
    });

    return syncState.flushChain;
}

function awaitSharedSync() {
    if (syncState.flushScheduled) {
        return Promise.resolve().then(flushSharedSync);
    }
    return syncState.flushChain;
}

const store = {
    get(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? fallback : JSON.parse(raw);
        } catch (error) { return fallback; }
    },
    set(key, value) {
        let localOk = false;
        try {
            localStorage.setItem(key, JSON.stringify(value));
            localOk = true;
        } catch (error) { localOk = false; }

        const sharedField = SHARED_STORAGE_MAP[key];
        if (sharedField && isHttpOrigin()) {
            queueSharedSync(sharedField, value);
            return true;
        }
        return localOk;
    },
    sessionGet(key, fallback) {
        try {
            const raw = sessionStorage.getItem(key);
            if (raw !== null) return JSON.parse(raw);
        } catch (error) { /* ignore */ }
        return this.get(key, fallback);
    },
    sessionSet(key, value) {
        let ok = false;
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
            ok = true;
        } catch (error) { /* ignore */ }
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) { /* ignore */ }
        return ok;
    }
};

/* ---------- STATE ---------- */
const state = {
    lang: store.get(STORAGE.lang, 'id'),
    role: store.sessionGet(SESSION_ROLE, 'guest'),
    slides: store.get(STORAGE.slides, null) || clone(DEFAULT_SLIDES),
    feedback: store.get(STORAGE.feedback, []),
    groups: store.get(STORAGE.groups, null),
    members: store.get(STORAGE.members, null),
    news: store.get(STORAGE.news, null),
    schedule: store.get(STORAGE.schedule, null),
    mvs: store.get(STORAGE.mvs, null),
    music: store.get(STORAGE.music, null),
    gallery: store.get(STORAGE.gallery, null),
    slideIndex: 0,
    memberFilter: 'all',
    mvFilter: 'all',
    musicFilter: 'all',
    galleryGroupFilter: 'all',
    galleryMemberFilter: 'all',
    schedMonth: 'all',
    schedYear: 'all',
    schedType: 'event',
    adminTab: 'slides',
    editingSlide: null,
    editingGroup: null,
    editingMember: null,
    confirmAction: null,
    heroTimer: null
};

if (!I18N[state.lang]) state.lang = 'id';
if (!Array.isArray(state.slides)) state.slides = clone(DEFAULT_SLIDES);
if (!Array.isArray(state.feedback)) state.feedback = [];
if (!Array.isArray(state.groups)) state.groups = clone(DEFAULT_GROUPS);
if (!Array.isArray(state.members)) state.members = clone(DEFAULT_MEMBERS);
if (!Array.isArray(state.news)) state.news = clone(NEWS);
if (!Array.isArray(state.schedule)) state.schedule = clone(SCHEDULE);
if (!Array.isArray(state.mvs)) state.mvs = clone(DEFAULT_MVS);
if (!Array.isArray(state.music)) state.music = clone(DEFAULT_MUSIC);
if (!Array.isArray(state.gallery)) state.gallery = clone(DEFAULT_GALLERY);
state.schedule.forEach(function (item) { item.type = 'Event'; });
if (state.role !== 'admin') state.role = 'guest';

const current = {
    view: (document.body && document.body.dataset.view) || 'home',
    param: null
};

const NAV_FOR_VIEW = {
    home: 'home',
    group: 'home',
    news: 'news',
    article: 'news',
    schedule: 'schedule',
    members: 'members',
    mv: 'mv',
    music: 'music',
    gallery: 'gallery',
    feedback: 'feedback',
    admin: 'admin'
};

/* ---------- URL PARAM HELPER ---------- */
function getParamId(storageFallbackKey) {
    try {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('id');
        if (fromQuery) return fromQuery;
    } catch (error) { /* ignore */ }

    const fromHash = window.location.hash.replace(/^#\/?(group\/|news\/|article\/)?/, '').trim();
    if (fromHash) return fromHash;

    if (storageFallbackKey) {
        return store.sessionGet(storageFallbackKey, null);
    }
    return null;
}

/* ---------- I18N + FORMATTERS ---------- */
const locale = function () { return state.lang === 'id' ? 'id-ID' : 'en-GB'; };

function t(key) {
    const parts = key.split('.');
    const walk = function (dict) {
        return parts.reduce(function (obj, part) {
            return obj && Object.prototype.hasOwnProperty.call(obj, part) ? obj[part] : undefined;
        }, dict);
    };
    let value = walk(I18N[state.lang]);
    if (value === undefined) value = walk(I18N.id);
    return value === undefined ? key : value;
}

function L(value) {
    if (value && typeof value === 'object' && !Array.isArray(value) && ('id' in value || 'en' in value)) {
        return value[state.lang] !== undefined ? value[state.lang] : value.id;
    }
    return value;
}

const getGroup = function (id) { return state.groups.find(function (g) { return g.id === id; }) || null; };
const getMember = function (id) { return state.members.find(function (m) { return m.id === id; }) || null; };

function fmtDate(iso, options) {
    const date = new Date(iso + 'T00:00:00');
    return new Intl.DateTimeFormat(locale(), Object.assign({ day: 'numeric', month: 'long', year: 'numeric' }, options || {})).format(date);
}

function fmtMonthShort(iso) {
    return new Intl.DateTimeFormat(locale(), { month: 'short' }).format(new Date(iso + 'T00:00:00')).replace('.', '').toUpperCase();
}

function fmtMonthYear(iso) {
    return new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(new Date(iso + 'T00:00:00'));
}

function fmtBirthday(mmdd) {
    const parts = mmdd.split('-').map(Number);
    return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'long' }).format(new Date(2000, parts[0] - 1, parts[1]));
}

function fmtTimeRange(start, end) {
    return start + ' - ' + end + ' WIB';
}

function fmtStamp(iso) {
    return new Intl.DateTimeFormat(locale(), {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    }).format(new Date(iso));
}

function localMonthKey(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

function todayISO() {
    const now = new Date();
    return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}

function extractYouTubeId(url) {
    const raw = String(url || '').trim();
    if (!raw) return null;
    const match = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(raw);
    return match ? match[1] : null;
}

/* ---------- UI PRIMITIVES ---------- */
function toast(message, type, ms) {
    const stack = $('#toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'success' ? ' success' : '');
    el.textContent = message;
    stack.appendChild(el);
    window.setTimeout(function () { el.remove(); }, ms || 3800);
}

function applyI18n() {
    document.documentElement.lang = state.lang;
    $$('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    syncLangUI();
}

function syncLangUI() {
    const label = $('#lang-label');
    if (label) label.textContent = state.lang.toUpperCase();
    $$('#lang-menu [data-lang]').forEach(function (btn) {
        const active = btn.dataset.lang === state.lang;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });
}

function syncHeader() {
    const header = $('#site-header');
    if (!header) return;
    header.classList.toggle('is-solid', window.scrollY > 24 || current.view !== 'home');
}

function updateNav(view) {
    const key = NAV_FOR_VIEW[view] || '';
    $$('[data-nav]').forEach(function (el) {
        el.classList.toggle('is-active', el.dataset.nav === key);
    });
}

function requireAdmin() {
    if (state.role === 'admin') return true;
    toast(t('toast.adminOnly'), 'error');
    renderProfile();
    openModal('profile');
    return false;
}

function syncRoleUI() {
    const isAdmin = state.role === 'admin';
    ['#nav-admin', '#drawer-admin'].forEach(function (sel) {
        const el = $(sel);
        if (el) el.classList.toggle('hidden', !isAdmin);
    });
    $$('[data-admin-only]').forEach(function (el) {
        el.classList.toggle('hidden', !isAdmin);
    });
    const dot = $('#role-dot');
    if (dot) dot.classList.toggle('is-admin', isAdmin);
    const badge = $('#nav-count');
    if (badge) {
        badge.textContent = String(state.feedback.length);
        badge.classList.toggle('hidden', state.feedback.length === 0);
    }
    const inboxBadge = $('#inbox-badge');
    if (inboxBadge) {
        inboxBadge.textContent = String(state.feedback.length);
        inboxBadge.classList.toggle('hidden', state.feedback.length === 0);
    }
    renderProfile();
}

function pageTitle(view, param) {
    if (view === 'home') return 'ChikDol — Indonesian Chika Idol Hub';
    if (view === 'group') {
        const group = getGroup(param);
        return group ? group.name + ' — ChikDol' : 'ChikDol';
    }
    if (view === 'article') {
        const item = state.news.find(function (n) { return n.id === param; });
        return item ? L(item.title) + ' — ChikDol' : 'News — ChikDol';
    }
    const labels = {
        news: 'News',
        schedule: 'Schedule',
        members: 'Member',
        mv: t('mv.title'),
        music: t('music.title'),
        gallery: t('gallery.title'),
        feedback: t('feedback.title'),
        admin: 'Admin'
    };
    return (labels[view] ? labels[view] + ' — ' : '') + 'ChikDol';
}

function renderView(view, param) {
    switch (view) {
        case 'home':
            if (typeof renderHero === 'function') renderHero();
            break;
        case 'group':
            if (typeof renderGroup === 'function') renderGroup(param);
            break;
        case 'news':
            if (typeof renderNews === 'function') renderNews();
            break;
        case 'article':
            if (typeof renderArticle === 'function') renderArticle(param);
            break;
        case 'schedule':
            if (typeof renderSchedule === 'function') renderSchedule();
            break;
        case 'members':
            if (typeof renderMembers === 'function') renderMembers();
            break;
        case 'mv':
            if (typeof renderMV === 'function') renderMV();
            break;
        case 'music':
            if (typeof renderMusic === 'function') renderMusic();
            break;
        case 'gallery':
            if (typeof renderGallery === 'function') renderGallery();
            break;
        case 'feedback':
            if (typeof renderFeedback === 'function') renderFeedback();
            break;
        case 'admin':
            if (typeof renderAdmin === 'function') renderAdmin();
            break;
        default:
            if (typeof renderHero === 'function') renderHero();
            break;
    }
}

function renderCurrent() {
    renderView(current.view, current.param);
    updateNav(current.view);
    document.title = pageTitle(current.view, current.param);
}

/* ---------- MODALS / DRAWER / LANGUAGE MENU ---------- */
function openModal(name) {
    const el = document.getElementById('modal-' + name);
    if (!el) return;
    el.classList.remove('hidden');
    document.body.classList.add('modal-open');
    window.setTimeout(function () {
        const focusable = el.querySelector('input, textarea, select, button:not(.modal-x)');
        if (focusable) focusable.focus({ preventScroll: true });
    }, 80);
}

function closeModals() {
    $$('.modal video, .modal audio').forEach(function (media) {
        try { media.pause(); } catch (error) { /* ignore */ }
    });
    const mvPlayer = $('#modal-mv-player-body');
    if (mvPlayer && !$('#modal-mv-player').classList.contains('hidden')) {
        mvPlayer.innerHTML = '';
    }
    if (typeof stopMusicSynth === 'function') {
        stopMusicSynth();
    }
    $$('.modal').forEach(function (el) { el.classList.add('hidden'); });
    document.body.classList.remove('modal-open');
}

function openDrawer() {
    const drawer = $('#drawer');
    if (drawer) drawer.classList.remove('hidden');
}

function closeDrawer() {
    const drawer = $('#drawer');
    if (drawer) drawer.classList.add('hidden');
}

function closeLangMenu() {
    const menu = $('#lang-menu');
    const btn = $('#lang-btn');
    if (menu) menu.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleLangMenu() {
    const menu = $('#lang-menu');
    const btn = $('#lang-btn');
    if (!menu) return;
    const shouldOpen = menu.classList.contains('hidden');
    menu.classList.toggle('hidden', !shouldOpen);
    if (btn) btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
}

function setLang(lang) {
    if (!I18N[lang]) { closeLangMenu(); return; }
    if (lang !== state.lang) {
        state.lang = lang;
        store.set(STORAGE.lang, lang);
        applyI18n();
        renderCurrent();
    }
    closeLangMenu();
}

function openConfirm(title, text, action) {
    const titleEl = $('#confirm-title');
    const textEl = $('#confirm-text');
    if (titleEl) titleEl.textContent = title;
    if (textEl) textEl.textContent = text;
    state.confirmAction = action;
    openModal('confirm');
}

/* ---------- ACCOUNT / ROLE ---------- */
function setRole(role) {
    state.role = role === 'admin' ? 'admin' : 'guest';
    store.sessionSet(SESSION_ROLE, state.role);
    syncRoleUI();
    if (state.role !== 'admin' && current.view === 'admin') {
        window.location.href = 'index.html';
        return;
    }
    if (current.view === 'admin' && typeof renderAdmin === 'function') {
        renderAdmin();
    }
}

function renderProfile() {
    const isAdmin = state.role === 'admin';
    const guestCard = $('#account-guest');
    const adminCard = $('#account-admin');
    if (guestCard) guestCard.classList.toggle('is-current', !isAdmin);
    if (adminCard) adminCard.classList.toggle('is-current', isAdmin);

    const guestState = $('#guest-state');
    if (guestState) guestState.textContent = isAdmin ? '' : t('profile.guestActive');

    const loginForm = $('#admin-login-form');
    const sessionBox = $('#admin-session');
    if (loginForm) loginForm.classList.toggle('hidden', isAdmin);
    if (sessionBox) sessionBox.classList.toggle('hidden', !isAdmin);
}

function handleAdminLogin() {
    const input = $('#admin-code');
    if (!input) return;
    if (String(input.value).trim() === ADMIN_CODE) {
        input.value = '';
        setRole('admin');
        toast(t('toast.adminWelcome'), 'success');
        closeModals();
    } else {
        input.value = '';
        toast(t('toast.wrongCode'), 'error');
        input.focus();
    }
}

/* ---------- SHARED MEMBER & GROUP UI ---------- */
function socialLinks(socials) {
    const labels = { x: 'X', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube' };
    return Object.keys(socials || {}).filter(function (key) { return labels[key]; }).map(function (key) {
        return '<a class="social-link" href="' + esc(socials[key]) + '" target="_blank" rel="noopener noreferrer">' + labels[key] + '</a>';
    }).join('');
}

function memberCard(member) {
    const group = getGroup(member.groupId);
    return '<button class="member-card" type="button" data-act="member" data-id="' + member.id + '">' +
        '<div class="member-frame">' +
        '<span class="spark tl" aria-hidden="true">&#10022;</span>' +
        '<span class="spark br" aria-hidden="true">&#10022;</span>' +
        '<div class="member-mat"><img src="' + esc(member.image) + '" alt="' + esc(member.stageName) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(member.stageName, 600, 800) + '\'"></div>' +
        '</div>' +
        '<div class="member-name">' + esc(member.stageName) + '</div>' +
        '<div class="member-group"><span class="dot" style="background:' + (group ? group.accent : '#fff') + '"></span>' + esc(group ? group.name : '') + '</div>' +
        '</button>';
}

function openMember(id) {
    const member = getMember(id);
    const body = $('#modal-member-body');
    if (!member || !body) return;

    const group = getGroup(member.groupId);
    const accent = group ? group.accent : '#ff2d46';

    body.innerHTML =
        '<button class="modal-x" type="button" data-act="close-modal" aria-label="Tutup">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="modal-split">' +
        '<div class="member-frame">' +
        '<span class="spark tl" aria-hidden="true">&#10022;</span>' +
        '<span class="spark br" aria-hidden="true">&#10022;</span>' +
        '<div class="member-mat"><img src="' + esc(member.image) + '" alt="' + esc(member.stageName) + '" onerror="this.onerror=null;this.src=\'' + FALLBACK(member.stageName, 600, 800) + '\'"></div>' +
        '</div>' +
        '<div>' +
        '<span class="chip" style="border-color:' + accent + '66;color:' + accent + '">' + esc(group ? group.name : '') + '</span>' +
        '<h2 class="display" style="margin:12px 0 0;font-size:clamp(1.8rem,4vw,2.4rem);line-height:1;letter-spacing:-.02em">' + esc(member.stageName) + '</h2>' +
        '<p style="margin:7px 0 0;font-size:12.5px;color:var(--muted)">' + esc(member.realName) + '</p>' +
        '<p class="jiko-box" style="margin:20px 0 0">"' + esc(L(member.jiko)) + '"</p>' +
        '<dl class="stat-grid" style="margin:20px 0 0">' +
        '<div class="stat-cell"><dt>' + t('members.age') + '</dt><dd>' + member.age + '</dd></div>' +
        '<div class="stat-cell"><dt>' + t('members.height') + '</dt><dd>' + esc(member.height) + '</dd></div>' +
        '<div class="stat-cell"><dt>' + t('members.birthday') + '</dt><dd>' + esc(fmtBirthday(member.birthday)) + '</dd></div>' +
        '<div class="stat-cell"><dt>' + t('members.zodiac') + '</dt><dd>' + esc(member.zodiac) + '</dd></div>' +
        '<div class="stat-cell" style="grid-column:1/-1"><dt>' + t('members.hobby') + '</dt><dd>' + esc(L(member.hobby)) + '</dd></div>' +
        '</dl>' +
        '<p class="eyebrow" style="margin:22px 0 10px">' + t('members.socials') + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' + (group ? socialLinks(group.socials) : '') + '</div>' +
        (group ? '<a class="btn btn-ghost" href="group.html?id=' + group.id + '" data-act="open-group" data-id="' + group.id + '" style="margin-top:22px">' + t('members.viewGroup') + '</a>' : '') +
        '</div></div>';

    openModal('member');
}

/* ---------- SHARED IMAGE PREVIEW & COMPRESSION ---------- */
function setMediaPreview(imgId, emptyId, src) {
    const img = $('#' + imgId);
    const empty = $('#' + emptyId);
    if (!img || !empty) return;
    if (src) {
        img.src = src;
        img.style.display = 'block';
        empty.style.display = 'none';
    } else {
        img.removeAttribute('src');
        img.style.display = 'none';
        empty.style.display = 'block';
    }
}

function downscaleImage(file, maxWidth, quality) {
    return new Promise(function (resolve, reject) {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = function () {
            const ratio = Math.min(1, maxWidth / image.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(image.width * ratio);
            canvas.height = Math.round(image.height * ratio);
            const context = canvas.getContext('2d');
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            try { resolve(canvas.toDataURL('image/jpeg', quality)); }
            catch (error) { reject(error); }
        };
        image.onerror = function () {
            URL.revokeObjectURL(url);
            reject(new Error('image'));
        };
        image.src = url;
    });
}

function handleEntityFile(input, inputId, previewId, emptyId, maxWidth) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
        toast(t('toast.imageError'), 'error');
        return;
    }
    downscaleImage(file, maxWidth || 1200, 0.82).then(function (dataUrl) {
        const imageInput = $('#' + inputId);
        if (imageInput) imageInput.value = dataUrl;
        setMediaPreview(previewId, emptyId, dataUrl);
    }).catch(function () {
        toast(t('toast.imageError'), 'error');
    });
}

/* ---------- ONLINE REAL-TIME SYNC ---------- */
const VIEW_SYNC_DEPS = {
    home: ['slides', 'groups'],
    group: ['groups', 'members'],
    news: ['news', 'groups'],
    article: ['news', 'groups'],
    schedule: ['schedule', 'groups', 'members'],
    members: ['members', 'groups'],
    mv: ['mvs', 'groups'],
    music: ['music', 'groups'],
    gallery: ['gallery', 'members', 'groups'],
    feedback: [],
    admin: ['slides', 'groups', 'members', 'news', 'schedule', 'mvs', 'music', 'gallery', 'feedback']
};

function applyRemoteData(remoteData, changedKeys) {
    if (!remoteData || typeof remoteData !== 'object') return false;
    let applied = false;
    Object.keys(SHARED_STORAGE_MAP).forEach(function (storageKey) {
        const field = SHARED_STORAGE_MAP[storageKey];
        if (changedKeys && changedKeys.indexOf(field) === -1) return;
        if (!Array.isArray(remoteData[field])) return;
        state[field] = remoteData[field];
        if (field === 'schedule') {
            state.schedule.forEach(function (item) { item.type = 'Event'; });
        }
        try {
            localStorage.setItem(storageKey, JSON.stringify(state[field]));
        } catch (error) { /* ignore localStorage quota overflow */ }
        applied = true;
    });
    return applied;
}

function viewAffectedByKeys(changedKeys) {
    if (!changedKeys || !changedKeys.length) return true;
    const deps = VIEW_SYNC_DEPS[current.view];
    if (!deps || !deps.length) return false;
    return changedKeys.some(function (k) { return deps.indexOf(k) !== -1; });
}

function refreshViewAfterSync(changedKeys) {
    syncRoleUI();
    if (!viewAffectedByKeys(changedKeys)) return;
    if (current.view === 'admin') {
        if (typeof renderAdmin === 'function') renderAdmin();
        return;
    }
    renderCurrent();
}

function fetchServerState(options) {
    if (!isHttpOrigin()) return Promise.resolve(false);
    const opts = options || {};
    const sinceParam = opts.since && syncState.version ? '?since=' + encodeURIComponent(syncState.version) : '';
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller && opts.timeoutMs
        ? window.setTimeout(function () { controller.abort(); }, opts.timeoutMs)
        : null;

    return fetch('/api/state' + sinceParam, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
    })
        .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then(function (payload) {
            if (timer) window.clearTimeout(timer);
            syncState.available = true;
            if (!payload) return false;
            if (payload.realtime) {
                syncState.realtime = payload.realtime;
            }
            if (payload.unchanged) return false;
            if (typeof payload.version === 'number') {
                syncState.version = payload.version;
            }
            if (payload.data) {
                const updated = applyRemoteData(payload.data, null);
                if (updated && opts.refresh) {
                    refreshViewAfterSync(null);
                }
                return updated;
            }
            return false;
        })
        .catch(function () {
            if (timer) window.clearTimeout(timer);
            return false;
        });
}

function startLiveSync() {
    if (!isHttpOrigin() || !syncState.available) return;

    if (syncState.realtime === 'sse' && typeof EventSource === 'function' && !syncState.eventSource) {
        try {
            const es = new EventSource('/api/events');
            syncState.eventSource = es;

            es.addEventListener('connected', function (event) {
                syncState.available = true;
                try {
                    const info = JSON.parse(event.data || '{}');
                    if (typeof info.version === 'number' && info.version !== syncState.version) {
                        fetchServerState({ refresh: true });
                    }
                } catch (err) { /* ignore */ }
            });

            es.addEventListener('update', function (event) {
                syncState.available = true;
                try {
                    const payload = JSON.parse(event.data || '{}');
                    if (payload.sourceClientId && payload.sourceClientId === SYNC_CLIENT_ID) {
                        if (typeof payload.version === 'number' && payload.version > syncState.version) {
                            syncState.version = payload.version;
                        }
                        return;
                    }
                    if (typeof payload.version === 'number' && syncState.version && payload.version > syncState.version + 1) {
                        fetchServerState({ refresh: true });
                        return;
                    }
                    if (typeof payload.version === 'number') {
                        syncState.version = payload.version;
                    }
                    if (payload.data && applyRemoteData(payload.data, payload.keys || null)) {
                        refreshViewAfterSync(payload.keys || null);
                    }
                } catch (err) { /* ignore */ }
            });
        } catch (err) {
            syncState.eventSource = null;
        }
    }

    if (!syncState.pollTimer) {
        const intervalMs = syncState.realtime === 'sse' ? 10000 : 3000;
        syncState.pollTimer = window.setInterval(function () {
            const sseOpen = syncState.realtime === 'sse' && syncState.eventSource && syncState.eventSource.readyState === 1;
            if (!sseOpen && !document.hidden) {
                fetchServerState({ since: true, refresh: true });
            }
        }, intervalMs);
    }

    window.addEventListener('focus', function () {
        fetchServerState({ since: true, refresh: true });
    });

    document.addEventListener('visibilitychange', function () {
        if (!document.hidden) {
            fetchServerState({ since: true, refresh: true });
        }
    });
}
