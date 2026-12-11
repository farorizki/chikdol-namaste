/* =====================================================
   MV — Music Videos Grid & Player Modal
   ===================================================== */

function renderMV() {
    const filters = $('#mv-filters');
    const grid = $('#mv-grid');
    if (!grid) return;

    if (filters) {
        const options = [{ id: 'all', name: t('mv.all') }].concat(
            state.groups.map(function (g) { return { id: g.id, name: g.name }; })
        );
        filters.innerHTML = options.map(function (option) {
            return '<button class="filter-chip ' + (state.mvFilter === option.id ? 'is-active' : '') +
                '" type="button" data-act="mv-filter" data-filter="' + option.id + '">' + esc(option.name) + '</button>';
        }).join('');
    }

    const list = state.mvs.filter(function (item) {
        return state.mvFilter === 'all' || item.groupId === state.mvFilter;
    });

    if (!list.length) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">' + t('mv.empty') + '</div>';
        return;
    }

    grid.innerHTML = list.map(function (item) {
        const group = getGroup(item.groupId);
        const accent = group ? group.accent : '#ff2d46';
        const desc = item.desc ? L(item.desc) : '';
        return '<button class="mv-card" type="button" data-act="mv-open" data-id="' + item.id + '">' +
            '<div class="mv-thumb">' +
            '<img src="' + esc(item.thumbnail) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 800, 450) + '\'">' +
            '<div class="mv-play"><span class="mv-play-btn" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>' +
            '</span></div>' +
            (item.duration ? '<span class="mv-duration">' + esc(item.duration) + '</span>' : '') +
            '</div>' +
            '<div class="mv-body">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : 'ChikDol') + '</span>' +
            '<span style="font-size:11px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</span>' +
            '</div>' +
            '<h2 class="mv-title">' + esc(item.title) + '</h2>' +
            (desc ? '<p class="mv-desc">' + esc(desc) + '</p>' : '') +
            '</div>' +
            '</button>';
    }).join('');
}

function openMVPlayer(id) {
    const item = state.mvs.find(function (m) { return m.id === id; });
    const body = $('#modal-mv-player-body');
    if (!item || !body) return;

    const group = getGroup(item.groupId);
    const accent = group ? group.accent : '#ff2d46';
    const ytId = extractYouTubeId(item.videoUrl);
    const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(item.videoUrl || '') || /^data:video\//i.test(item.videoUrl || '');
    const desc = item.desc ? L(item.desc) : '';

    let playerHtml = '';
    if (ytId) {
        playerHtml = '<div class="mv-player-frame">' +
            '<iframe src="https://www.youtube.com/embed/' + esc(ytId) + '?autoplay=1&rel=0" title="' + esc(item.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>' +
            '</div>';
    } else if (isDirectVideo) {
        playerHtml = '<div class="mv-player-frame">' +
            '<video src="' + esc(item.videoUrl) + '" poster="' + esc(item.thumbnail) + '" controls autoplay playsinline></video>' +
            '</div>';
    } else {
        playerHtml = '<div class="mv-player-frame" style="position:relative">' +
            '<img src="' + esc(item.thumbnail) + '" alt="' + esc(item.title) + '" style="width:100%;height:100%;object-fit:cover" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 800, 450) + '\'">' +
            '</div>';
    }

    body.innerHTML =
        '<button class="modal-x" type="button" data-act="close-modal" aria-label="Tutup">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">' +
        '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : 'ChikDol') + '</span>' +
        '<span style="font-size:11.5px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</span>' +
        (item.duration ? '<span class="chip">' + esc(item.duration) + '</span>' : '') +
        '</div>' +
        '<h2 class="display" style="margin:0 0 18px;font-size:clamp(1.35rem,3vw,1.85rem);line-height:1.15">' + esc(item.title) + '</h2>' +
        playerHtml +
        (desc ? '<p style="margin:18px 0 0;font-size:13px;line-height:1.75;color:rgba(255,255,255,.78)">' + esc(desc) + '</p>' : '') +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px">' +
        (item.videoUrl ? '<a class="btn btn-primary" href="' + esc(item.videoUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('mv.openExternal')) + '</a>' : '') +
        (group ? '<a class="btn btn-ghost" href="group.html?id=' + group.id + '" data-act="open-group" data-id="' + group.id + '">' + esc(t('members.viewGroup')) + '</a>' : '') +
        '</div>';

    openModal('mv-player');
}
