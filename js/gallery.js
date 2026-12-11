/* =====================================================
   GALLERY — Member Photos Grid & Lightbox Modal
   ===================================================== */

function renderGallery() {
    const groupFilters = $('#gallery-filters');
    const memberSelect = $('#gallery-member-select');
    const grid = $('#gallery-grid');
    if (!grid) return;

    if (groupFilters) {
        const options = [{ id: 'all', name: t('gallery.allGroups') }].concat(
            state.groups.map(function (g) { return { id: g.id, name: g.name }; })
        );
        groupFilters.innerHTML = options.map(function (option) {
            return '<button class="filter-chip ' + (state.galleryGroupFilter === option.id ? 'is-active' : '') +
                '" type="button" data-act="gallery-group-filter" data-filter="' + option.id + '">' + esc(option.name) + '</button>';
        }).join('');
    }

    const availableMembers = state.members.filter(function (member) {
        return state.galleryGroupFilter === 'all' || member.groupId === state.galleryGroupFilter;
    });

    if (memberSelect) {
        const options = ['<option value="all">' + esc(t('gallery.allMembers')) + '</option>'];
        availableMembers.forEach(function (member) {
            const group = getGroup(member.groupId);
            options.push('<option value="' + member.id + '">' + esc(member.stageName + (group ? ' (' + group.name + ')' : '')) + '</option>');
        });
        memberSelect.innerHTML = options.join('');
        const validMember = availableMembers.some(function (m) { return m.id === state.galleryMemberFilter; });
        if (!validMember && state.galleryMemberFilter !== 'all') {
            state.galleryMemberFilter = 'all';
        }
        memberSelect.value = state.galleryMemberFilter;
    }

    const list = state.gallery.filter(function (item) {
        const member = getMember(item.memberId);
        const groupId = item.groupId || (member && member.groupId);
        const groupOk = state.galleryGroupFilter === 'all' || groupId === state.galleryGroupFilter;
        const memberOk = state.galleryMemberFilter === 'all' || item.memberId === state.galleryMemberFilter;
        return groupOk && memberOk;
    });

    if (!list.length) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">' + t('gallery.empty') + '</div>';
        return;
    }

    grid.innerHTML = list.map(function (item) {
        const member = getMember(item.memberId);
        const group = getGroup(item.groupId || (member && member.groupId));
        const memberName = member ? member.stageName : 'Member';
        const caption = item.caption ? L(item.caption) : '';
        return '<button class="member-card" type="button" data-act="gallery-open" data-id="' + item.id + '">' +
            '<div class="member-frame">' +
            '<span class="spark tl" aria-hidden="true">&#10022;</span>' +
            '<span class="spark br" aria-hidden="true">&#10022;</span>' +
            '<div class="member-mat"><img src="' + esc(item.image) + '" alt="' + esc(memberName) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(memberName, 600, 800) + '\'"></div>' +
            '</div>' +
            '<div class="member-name">' + esc(memberName) + '</div>' +
            '<div class="member-group"><span class="dot" style="background:' + (group ? group.accent : '#fff') + '"></span>' + esc(group ? group.name : '') + ' &middot; ' + esc(fmtDate(item.date)) + '</div>' +
            (caption ? '<div class="gallery-caption">' + esc(caption) + '</div>' : '') +
            '</button>';
    }).join('');
}

function openGalleryModal(id) {
    const item = state.gallery.find(function (g) { return g.id === id; });
    const body = $('#modal-gallery-view-body');
    if (!item || !body) return;

    const member = getMember(item.memberId);
    const group = getGroup(item.groupId || (member && member.groupId));
    const accent = group ? group.accent : '#ff2d46';
    const memberName = member ? member.stageName : 'Member';
    const caption = item.caption ? L(item.caption) : '';

    body.innerHTML =
        '<button class="modal-x" type="button" data-act="close-modal" aria-label="Tutup">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="modal-split">' +
        '<div class="member-frame">' +
        '<span class="spark tl" aria-hidden="true">&#10022;</span>' +
        '<span class="spark br" aria-hidden="true">&#10022;</span>' +
        '<div class="member-mat"><img src="' + esc(item.image) + '" alt="' + esc(memberName) + '" onerror="this.onerror=null;this.src=\'' + FALLBACK(memberName, 600, 800) + '\'"></div>' +
        '</div>' +
        '<div>' +
        '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
        (group ? '<span class="chip" style="border-color:' + accent + '66;color:' + accent + '">' + esc(group.name) + '</span>' : '') +
        '<span style="font-size:11.5px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</span>' +
        '</div>' +
        '<h2 class="display" style="margin:12px 0 0;font-size:clamp(1.8rem,4vw,2.3rem);line-height:1;letter-spacing:-.02em">' + esc(memberName) + '</h2>' +
        (member && member.realName ? '<p style="margin:6px 0 0;font-size:12.5px;color:var(--muted)">' + esc(member.realName) + '</p>' : '') +
        (caption ? '<p class="jiko-box" style="margin:20px 0 0">"' + esc(caption) + '"</p>' : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:24px">' +
        (member ? '<button class="btn btn-primary" type="button" data-act="member" data-id="' + member.id + '">' + esc(t('gallery.viewMember')) + '</button>' : '') +
        (group ? '<a class="btn btn-ghost" href="group.html?id=' + group.id + '" data-act="open-group" data-id="' + group.id + '">' + esc(t('members.viewGroup')) + '</a>' : '') +
        '</div>' +
        '</div></div>';

    openModal('gallery-view');
}
