/* =====================================================
   NEWS — News List & Article Detail Reader
   ===================================================== */

function catChip(category) {
    const classes = { Theater: 'is-outline', Event: '', Release: 'is-cream', Birthday: '', Announcement: 'is-ghost' };
    return '<span class="chip chip-cat ' + (classes[category] || '') + '">' + esc(t('cat.' + category)) + '</span>';
}

function renderNews() {
    const list = $('#news-list');
    if (!list) return;
    if (!state.news.length) {
        list.innerHTML = '<div class="empty-state">' + t('news.empty') + '</div>';
        return;
    }
    list.innerHTML = state.news.map(function (item) {
        const group = item.groupId ? getGroup(item.groupId) : null;
        return '<a class="news-row" href="article.html?id=' + item.id + '" data-act="open-article" data-id="' + item.id + '">' +
            '<div class="news-meta">' + catChip(item.category) +
            '<span>' + esc(fmtDate(item.date)) + '</span>' +
            (group ? '<span class="group-chip"><span class="dot" style="background:' + group.accent + '"></span>' + esc(group.name) + '</span>' : '') +
            '</div>' +
            '<h2>' + esc(L(item.title)) + '</h2>' +
            '<span class="read-more">' + t('news.readMore') +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="13" height="13" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>' +
            '</span></a>';
    }).join('');
}

function renderArticle(id) {
    const body = $('#article-body');
    if (!body) return;
    const targetId = id || getParamId(STORAGE.lastArticle) || (state.news[0] && state.news[0].id);
    const item = state.news.find(function (n) { return n.id === targetId; });
    if (!item) {
        body.innerHTML = '<p>' + t('news.empty') + '</p>';
        return;
    }

    current.param = item.id;
    store.sessionSet(STORAGE.lastArticle, item.id);
    document.title = pageTitle('article', item.id);

    const group = item.groupId ? getGroup(item.groupId) : null;
    const paragraphs = L(item.body) || [];
    const details = item.details ? L(item.details) : null;
    const closing = item.closing ? L(item.closing) : [];

    body.innerHTML =
        '<div class="paper-meta">' +
        '<span class="chip" style="background:#17171b;border-color:#17171b;color:#fff">' + esc(t('cat.' + item.category)) + '</span>' +
        '<span>' + esc(fmtDate(item.date)) + '</span>' +
        (group ? '<span class="chip" style="border-color:rgba(0,0,0,.14);color:#3a3a42"><span style="display:inline-block;width:5px;height:5px;border-radius:99px;background:' + group.accent + '"></span>' + esc(group.name) + '</span>' : '') +
        '</div>' +
        '<h1>' + esc(L(item.title)) + '</h1>' +
        '<hr class="paper-divider">' +
        paragraphs.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        (details ? '<ul>' + details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' : '') +
        closing.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        '<hr class="paper-divider">' +
        '<a class="back-link on-paper" href="news.html" style="margin-top:20px">' +
        '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>' +
        '<span>' + t('news.back') + '</span></a>';
}
