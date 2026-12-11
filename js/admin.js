/* =====================================================
   ADMIN — Dashboard CRUD (Slides, Groups, Members, Feedback) & Image Compression
   ===================================================== */

function renderAdmin() {
    if (state.role !== 'admin') return;
    renderAdminTabs();
    renderAdminSlides();
    renderAdminGroups();
    renderAdminMembers();
    renderAdminNews();
    renderAdminSchedule();
    renderAdminMVs();
    renderAdminMusic();
    renderAdminGallery();
    renderAdminInbox();
}

function renderAdminTabs() {
    $$('.admin-tab').forEach(function (tab) {
        tab.classList.toggle('is-active', tab.dataset.tab === state.adminTab);
    });
    ['slides', 'groups', 'members', 'news', 'schedule', 'mv', 'music', 'gallery', 'inbox'].forEach(function (name) {
        const panel = $('#admin-panel-' + name);
        if (panel) panel.classList.toggle('hidden', state.adminTab !== name);
    });
}

function renderAdminSlides() {
    const list = $('#admin-slide-list');
    if (!list) return;

    if (!state.slides.length) {
        list.innerHTML = '<div class="empty-state">' + t('admin.noSlides') + '</div>';
        return;
    }

    list.innerHTML = state.slides.map(function (slide, index) {
        const group = getGroup(slide.groupId);
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="slide-row">' +
            '<img class="slide-thumb" src="' + esc(slide.image) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK('Slide', 320, 180) + '\'">' +
            '<div style="flex:1;min-width:0">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : '—') + '</span>' +
            '<span style="font-size:9.5px;letter-spacing:.14em;color:var(--muted)">' + String(index + 1).padStart(2, '0') + '</span>' +
            '</div>' +
            '<p style="margin:7px 0 0;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,.8)">' + esc(L(slide.tagline)) + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="slide-move" data-index="' + index + '" data-dir="-1" ' + (index === 0 ? 'disabled' : '') + ' aria-label="Up">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="slide-move" data-index="' + index + '" data-dir="1" ' + (index === state.slides.length - 1 ? 'disabled' : '') + ' aria-label="Down">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="slide-edit" data-index="' + index + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="slide-delete" data-index="' + index + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function renderAdminGroups() {
    const list = $('#admin-group-list');
    if (!list) return;

    if (!state.groups.length) {
        list.innerHTML = '<div class="empty-state">' + t('admin.noGroups') + '</div>';
        return;
    }

    list.innerHTML = state.groups.map(function (group) {
        const count = state.members.filter(function (member) { return member.groupId === group.id; }).length;
        return '<div class="entity-row">' +
            '<img class="entity-thumb" src="' + esc(group.cover) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(group.name, 320, 180) + '\'">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<strong style="color:#fff;font-size:13.5px">' + esc(group.name) + '</strong>' +
            '<span class="group-chip" style="border-color:' + group.accent + '66;color:' + group.accent + '"><span class="dot" style="background:' + group.accent + '"></span>' + esc(group.accent) + '</span>' +
            '</div>' +
            '<p style="margin:6px 0 0;font-size:11px;color:var(--muted)">' + esc(t('group.debut')) + ': ' + esc(fmtMonthYear(group.debut)) + ' &middot; ' + count + ' ' + t('group.people') + '</p>' +
            '<p style="margin:6px 0 0;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,.8)">' + esc(L(group.tagline)) + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="group-edit" data-id="' + group.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="group-delete" data-id="' + group.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function renderAdminMembers() {
    const list = $('#admin-member-list');
    if (!list) return;

    if (!state.members.length) {
        list.innerHTML = '<div class="empty-state">' + t('admin.noMembers') + '</div>';
        return;
    }

    list.innerHTML = state.members.map(function (member) {
        const group = getGroup(member.groupId);
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="entity-row">' +
            '<img class="entity-thumb is-portrait" src="' + esc(member.image) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(member.stageName, 240, 320) + '\'">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<strong style="color:#fff;font-size:13.5px">' + esc(member.stageName) + '</strong>' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : '—') + '</span>' +
            '</div>' +
            '<p style="margin:6px 0 0;font-size:11px;color:var(--muted)">' + esc(member.realName || '—') + (member.age ? ' &middot; ' + esc(member.age) + ' ' + t('admin.years') : '') + '</p>' +
            '<p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.65)">' + esc(L(member.jiko) || '—') + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="member-edit" data-id="' + member.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="member-delete" data-id="' + member.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function renderAdminInbox() {
    const list = $('#admin-inbox-list');
    if (!list) return;

    if (!state.feedback.length) {
        list.innerHTML = '<div class="empty-state">' + t('admin.emptyInbox') + '</div>';
        return;
    }

    list.innerHTML = state.feedback.map(function (item) {
        return '<div class="inbox-item">' +
            '<div class="inbox-meta" style="justify-content:space-between">' +
            '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0">' +
            '<strong style="color:#fff;font-size:12.5px">' + esc(item.name) + '</strong>' +
            (item.oshi ? '<span class="chip">' + esc(item.oshi) + '</span>' : '') +
            '<span>' + esc(fmtStamp(item.at)) + '</span>' +
            '</div>' +
            '<button class="icon-mini" type="button" data-act="feedback-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div>' +
            '<p class="inbox-msg">' + esc(item.message) + '</p>' +
            '</div>';
    }).join('');
}

function setAdminTab(tab) {
    state.adminTab = ['slides', 'groups', 'members', 'news', 'schedule', 'mv', 'music', 'gallery', 'inbox'].indexOf(tab) !== -1 ? tab : 'slides';
    renderAdminTabs();
}

function setSlidePreview(src) {
    const img = $('#slide-preview');
    const empty = $('#slide-preview-empty');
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

function openSlideModal(index) {
    if (!requireAdmin()) return;
    const isEdit = typeof index === 'number' && !!state.slides[index];
    state.editingSlide = isEdit ? index : null;

    const group = state.groups[0] || null;
    const slide = isEdit ? state.slides[index] : {
        groupId: group ? group.id : '',
        image: group ? group.hero : '',
        tagline: { id: '', en: '' }
    };

    const title = $('#slide-modal-title');
    if (title) title.textContent = isEdit ? t('admin.slideTitleEdit') : t('admin.slideTitleAdd');

    const select = $('#slide-group');
    if (select) {
        select.innerHTML = state.groups.map(function (g) {
            return '<option value="' + g.id + '">' + esc(g.name) + '</option>';
        }).join('');
        select.value = slide.groupId;
    }

    const taglineId = $('#slide-tagline-id');
    const taglineEn = $('#slide-tagline-en');
    const image = $('#slide-image');
    if (taglineId) taglineId.value = (slide.tagline && slide.tagline.id) || '';
    if (taglineEn) taglineEn.value = (slide.tagline && slide.tagline.en) || '';
    if (image) image.value = slide.image || '';

    const file = $('#slide-file');
    if (file) file.value = '';

    setSlidePreview(slide.image || '');

    const deleteBtn = $('#slide-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('slide');
}

function saveSlide(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const groupId = $('#slide-group') ? $('#slide-group').value : '';
    const group = getGroup(groupId);
    const image = $('#slide-image') ? $('#slide-image').value.trim() : '';
    const taglineId = $('#slide-tagline-id') ? $('#slide-tagline-id').value.trim() : '';
    const taglineEn = $('#slide-tagline-en') ? $('#slide-tagline-en').value.trim() : '';

    if (!group) return;
    if (!image) {
        toast(t('admin.imageRequired'), 'error');
        const input = $('#slide-image');
        if (input) input.focus();
        return;
    }

    const previous = state.slides.slice();
    const slide = {
        id: state.editingSlide !== null ? state.slides[state.editingSlide].id : 'sld_' + Date.now(),
        groupId: group.id,
        image: image,
        tagline: {
            id: taglineId || group.tagline.id,
            en: taglineEn || group.tagline.en
        }
    };

    if (state.editingSlide !== null) state.slides[state.editingSlide] = slide;
    else state.slides.push(slide);

    if (!store.set(STORAGE.slides, state.slides)) {
        state.slides = previous;
        toast(t('toast.storageFull'), 'error', 6000);
        return;
    }

    closeModals();
    renderAdminSlides();
    toast(t('toast.slideSaved'), 'success');
}

function moveSlide(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= state.slides.length) return;

    const previous = state.slides.slice();
    const next = state.slides.slice();
    const temp = next[index];
    next[index] = next[target];
    next[target] = temp;
    state.slides = next;

    if (!store.set(STORAGE.slides, state.slides)) {
        state.slides = previous;
        toast(t('toast.storageFull'), 'error');
        return;
    }
    renderAdminSlides();
}

function requestDeleteSlide(index) {
    if (state.slides.length <= 1) {
        toast(t('toast.minSlides'), 'error');
        return;
    }
    openConfirm(t('admin.confirmSlide'), t('admin.confirmSlideText'), function () {
        const previous = state.slides.slice();
        state.slides.splice(index, 1);
        if (!store.set(STORAGE.slides, state.slides)) {
            state.slides = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        state.slideIndex = clamp(state.slideIndex, 0, state.slides.length - 1);
        renderAdminSlides();
        toast(t('toast.deleted'), 'success');
    });
}

function defaultGroupDraft() {
    return {
        id: '', name: '', accent: '#e11d2f', debut: todayISO(),
        cover: ASSET('photo-1470229722913-7c0e2dbbafd3', 1600),
        hero: ASSET('photo-1492684223066-81342ee5ff30', 1800),
        tagline: { id: '', en: '' },
        bio: { id: '', en: '' },
        socials: { x: '', instagram: '', tiktok: '', youtube: '' }
    };
}

function openGroupModal(id) {
    if (!requireAdmin()) return;
    const group = id ? getGroup(id) : null;
    const isEdit = !!group;
    state.editingGroup = isEdit ? group.id : null;

    const draft = group || defaultGroupDraft();
    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#group-form-name', draft.name);
    setValue('#group-form-accent', draft.accent || '#e11d2f');
    setValue('#group-form-debut', draft.debut || todayISO());
    setValue('#group-form-tagline-id', draft.tagline ? draft.tagline.id : '');
    setValue('#group-form-tagline-en', draft.tagline ? draft.tagline.en : '');
    setValue('#group-form-bio-id', draft.bio ? draft.bio.id : '');
    setValue('#group-form-bio-en', draft.bio ? draft.bio.en : '');
    setValue('#group-form-cover', draft.cover);
    setValue('#group-form-hero', draft.hero);
    setValue('#group-form-x', draft.socials ? draft.socials.x : '');
    setValue('#group-form-instagram', draft.socials ? draft.socials.instagram : '');
    setValue('#group-form-tiktok', draft.socials ? draft.socials.tiktok : '');
    setValue('#group-form-youtube', draft.socials ? draft.socials.youtube : '');

    ['#group-form-cover-file', '#group-form-hero-file'].forEach(function (selector) {
        const input = $(selector);
        if (input) input.value = '';
    });

    setMediaPreview('group-form-cover-preview', 'group-form-cover-empty', draft.cover || '');
    setMediaPreview('group-form-hero-preview', 'group-form-hero-empty', draft.hero || '');

    const title = $('#group-form-title');
    if (title) title.textContent = isEdit ? t('admin.groupTitleEdit') : t('admin.groupTitleAdd');
    const deleteBtn = $('#group-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('group-edit');
}

function saveGroup(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const nameInput = $('#group-form-name');
    const name = nameInput ? nameInput.value.trim() : '';
    if (!name) {
        toast(t('toast.nameRequired'), 'error');
        if (nameInput) nameInput.focus();
        return;
    }

    const accentInput = $('#group-form-accent');
    const debutInput = $('#group-form-debut');
    const coverInput = $('#group-form-cover');
    const heroInput = $('#group-form-hero');
    const taglineId = $('#group-form-tagline-id');
    const taglineEn = $('#group-form-tagline-en');
    const bioId = $('#group-form-bio-id');
    const bioEn = $('#group-form-bio-en');

    const cover = coverInput ? coverInput.value.trim() : '';
    const hero = heroInput ? heroInput.value.trim() : '';
    const socials = {};
    [['x', '#group-form-x'], ['instagram', '#group-form-instagram'], ['tiktok', '#group-form-tiktok'], ['youtube', '#group-form-youtube']].forEach(function (pair) {
        const input = $(pair[1]);
        const value = input ? input.value.trim() : '';
        if (value) socials[pair[0]] = value;
    });

    const group = {
        id: state.editingGroup || 'grp_' + Date.now(),
        name: name,
        accent: (accentInput && accentInput.value) || '#e11d2f',
        debut: (debutInput && debutInput.value) || todayISO(),
        cover: cover || FALLBACK(name, 1600, 900),
        hero: hero || cover || FALLBACK(name, 1800, 1000),
        tagline: {
            id: taglineId ? taglineId.value.trim() : '',
            en: taglineEn ? taglineEn.value.trim() : ''
        },
        bio: {
            id: bioId ? bioId.value.trim() : '',
            en: bioEn ? bioEn.value.trim() : ''
        },
        socials: socials
    };

    const previous = state.groups.slice();
    if (state.editingGroup) {
        const index = state.groups.findIndex(function (item) { return item.id === state.editingGroup; });
        if (index === -1) {
            toast(t('toast.deleted'), 'error');
            return;
        }
        state.groups[index] = group;
    } else {
        state.groups.push(group);
    }

    if (!store.set(STORAGE.groups, state.groups)) {
        state.groups = previous;
        toast(t('toast.storageFull'), 'error', 6000);
        return;
    }

    state.editingGroup = null;
    closeModals();
    renderAdmin();
    toast(t('toast.groupSaved'), 'success');
}

function removeMembersFromSchedule(memberIds) {
    if (!memberIds || !memberIds.length) return;
    state.schedule.forEach(function (item) {
        if (!Array.isArray(item.members)) return;
        const next = item.members.filter(function (id) { return memberIds.indexOf(id) === -1; });
        item.members = next.length ? next : null;
    });
    store.set(STORAGE.schedule, state.schedule);
}

function requestDeleteGroup(id) {
    const group = getGroup(id);
    if (!group) return;

    openConfirm(t('admin.confirmGroup'), t('admin.confirmGroupText'), function () {
        const previousGroups = state.groups.slice();
        const previousMembers = state.members.slice();
        const previousSlides = state.slides.slice();

        const memberIds = state.members.filter(function (member) { return member.groupId === id; }).map(function (member) { return member.id; });
        state.groups = state.groups.filter(function (item) { return item.id !== id; });
        state.members = state.members.filter(function (member) { return member.groupId !== id; });
        state.slides = state.slides.filter(function (slide) { return slide.groupId !== id; });

        const savedGroups = store.set(STORAGE.groups, state.groups);
        const savedMembers = store.set(STORAGE.members, state.members);
        const savedSlides = store.set(STORAGE.slides, state.slides);

        if (!savedGroups || !savedMembers || !savedSlides) {
            state.groups = previousGroups;
            state.members = previousMembers;
            state.slides = previousSlides;
            store.set(STORAGE.groups, previousGroups);
            store.set(STORAGE.members, previousMembers);
            store.set(STORAGE.slides, previousSlides);
            toast(t('toast.storageFull'), 'error', 6000);
            return;
        }

        removeMembersFromSchedule(memberIds);
        state.slideIndex = clamp(state.slideIndex, 0, state.slides.length - 1);
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

function defaultMemberDraft(groupId) {
    return {
        id: '', groupId: groupId || '', stageName: '', realName: '',
        age: '', height: '', birthday: '01-01', zodiac: '',
        hobby: { id: '', en: '' },
        jiko: { id: '', en: '' },
        image: FALLBACK('Member', 700, 933)
    };
}

function openMemberEditModal(id) {
    if (!requireAdmin()) return;
    if (!state.groups.length) {
        toast(t('admin.groupRequired'), 'error');
        return;
    }

    const member = id ? getMember(id) : null;
    const isEdit = !!member;
    state.editingMember = isEdit ? member.id : null;

    const select = $('#member-form-group');
    if (select) {
        select.innerHTML = state.groups.map(function (group) {
            return '<option value="' + group.id + '">' + esc(group.name) + '</option>';
        }).join('');
        select.value = member && getGroup(member.groupId) ? member.groupId : state.groups[0].id;
    }

    const draft = member || defaultMemberDraft(state.groups[0].id);
    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#member-form-stage', draft.stageName);
    setValue('#member-form-real', draft.realName);
    setValue('#member-form-age', draft.age);
    setValue('#member-form-height', draft.height);
    setValue('#member-form-birthday', draft.birthday);
    setValue('#member-form-zodiac', draft.zodiac);
    setValue('#member-form-hobby-id', draft.hobby ? draft.hobby.id : '');
    setValue('#member-form-hobby-en', draft.hobby ? draft.hobby.en : '');
    setValue('#member-form-jiko-id', draft.jiko ? draft.jiko.id : '');
    setValue('#member-form-jiko-en', draft.jiko ? draft.jiko.en : '');
    setValue('#member-form-image', draft.image);

    const file = $('#member-form-file');
    if (file) file.value = '';

    setMediaPreview('member-form-preview', 'member-form-preview-empty', draft.image || '');

    const title = $('#member-form-title');
    if (title) title.textContent = isEdit ? t('admin.memberTitleEdit') : t('admin.memberTitleAdd');
    const deleteBtn = $('#member-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('member-edit');
}

function normalizeBirthday(value) {
    const match = /^(\d{1,2})-(\d{1,2})$/.exec(String(value || '').trim());
    if (!match) return null;
    const month = Number(match[1]);
    const day = Number(match[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return null;
    return String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function saveMember(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const select = $('#member-form-group');
    const groupId = select ? select.value : '';
    if (!getGroup(groupId)) {
        toast(t('admin.groupRequired'), 'error');
        return;
    }

    const stageInput = $('#member-form-stage');
    const stageName = stageInput ? stageInput.value.trim() : '';
    if (!stageName) {
        toast(t('toast.nameRequired'), 'error');
        if (stageInput) stageInput.focus();
        return;
    }

    const birthdayInput = $('#member-form-birthday');
    const birthday = normalizeBirthday(birthdayInput ? birthdayInput.value : '');
    if (!birthday) {
        toast(t('toast.birthdayFormat'), 'error');
        if (birthdayInput) birthdayInput.focus();
        return;
    }

    const ageInput = $('#member-form-age');
    const ageValue = ageInput ? ageInput.value.trim() : '';
    const member = {
        id: state.editingMember || 'mem_' + Date.now(),
        groupId: groupId,
        stageName: stageName,
        realName: $('#member-form-real') ? $('#member-form-real').value.trim() : '',
        age: ageValue ? Number(ageValue) : '',
        height: $('#member-form-height') ? $('#member-form-height').value.trim() : '',
        birthday: birthday,
        zodiac: $('#member-form-zodiac') ? $('#member-form-zodiac').value.trim() : '',
        hobby: {
            id: $('#member-form-hobby-id') ? $('#member-form-hobby-id').value.trim() : '',
            en: $('#member-form-hobby-en') ? $('#member-form-hobby-en').value.trim() : ''
        },
        jiko: {
            id: $('#member-form-jiko-id') ? $('#member-form-jiko-id').value.trim() : '',
            en: $('#member-form-jiko-en') ? $('#member-form-jiko-en').value.trim() : ''
        },
        image: ($('#member-form-image') && $('#member-form-image').value.trim()) || FALLBACK(stageName, 700, 933)
    };

    const previous = state.members.slice();
    if (state.editingMember) {
        const index = state.members.findIndex(function (item) { return item.id === state.editingMember; });
        if (index === -1) {
            toast(t('toast.deleted'), 'error');
            return;
        }
        state.members[index] = member;
    } else {
        state.members.push(member);
    }

    if (!store.set(STORAGE.members, state.members)) {
        state.members = previous;
        toast(t('toast.storageFull'), 'error', 6000);
        return;
    }

    state.editingMember = null;
    closeModals();
    renderAdmin();
    toast(t('toast.memberSaved'), 'success');
}

function requestDeleteMember(id) {
    const member = getMember(id);
    if (!member) return;

    openConfirm(t('admin.confirmMember'), t('admin.confirmMemberText'), function () {
        const previous = state.members.slice();
        state.members = state.members.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.members, state.members)) {
            state.members = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        removeMembersFromSchedule([id]);
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

function requestDeleteFeedback(id) {
    openConfirm(t('admin.confirmFeedback'), t('admin.confirmFeedbackText'), function () {
        const previous = state.feedback.slice();
        state.feedback = state.feedback.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.feedback, state.feedback)) {
            state.feedback = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdminInbox();
        syncRoleUI();
        toast(t('toast.deleted'), 'success');
    });
}

/* ---------- ADMIN: NEWS ---------- */
function splitLines(text) {
    return String(text || '')
        .split(/\r?\n/)
        .map(function (line) { return line.trim(); })
        .filter(Boolean);
}

function renderAdminNews() {
    const list = $('#admin-news-list');
    if (!list) return;

    if (!state.news.length) {
        list.innerHTML = '<div class="empty-state">' + t('news.empty') + '</div>';
        return;
    }

    list.innerHTML = state.news.map(function (item) {
        const group = item.groupId ? getGroup(item.groupId) : null;
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="entity-row">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="chip chip-cat">' + esc(t('cat.' + item.category)) + '</span>' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : t('news.allGroups')) + '</span>' +
            '<span style="font-size:11px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</span>' +
            '</div>' +
            '<p style="margin:8px 0 0;font-size:13.5px;font-weight:700;color:#fff">' + esc(L(item.title)) + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="news-edit" data-id="' + item.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="news-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function openNewsCreateModal(id) {
    if (!requireAdmin()) return;
    const item = id ? state.news.find(function (n) { return n.id === id; }) : null;
    const isEdit = !!item;
    state.editingNews = isEdit ? item.id : null;

    const catSelect = $('#news-form-category');
    if (catSelect) {
        const categories = ['Event', 'Release', 'Birthday', 'Announcement', 'Theater'];
        catSelect.innerHTML = categories.map(function (cat) {
            return '<option value="' + cat + '">' + esc(t('cat.' + cat)) + '</option>';
        }).join('');
        catSelect.value = isEdit && item.category ? item.category : 'Event';
    }

    const groupSelect = $('#news-form-group');
    if (groupSelect) {
        const options = ['<option value="">' + esc(t('news.allGroups')) + '</option>'];
        state.groups.forEach(function (group) {
            options.push('<option value="' + group.id + '">' + esc(group.name) + '</option>');
        });
        groupSelect.innerHTML = options.join('');
        groupSelect.value = isEdit && item.groupId ? item.groupId : '';
    }

    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#news-form-date', isEdit ? item.date : todayISO());
    setValue('#news-form-title-id', isEdit && item.title ? item.title.id : '');
    setValue('#news-form-title-en', isEdit && item.title ? item.title.en : '');
    setValue('#news-form-body-id', isEdit && item.body && Array.isArray(item.body.id) ? item.body.id.join('\n') : '');
    setValue('#news-form-body-en', isEdit && item.body && Array.isArray(item.body.en) ? item.body.en.join('\n') : '');
    setValue('#news-form-details-id', isEdit && item.details && Array.isArray(item.details.id) ? item.details.id.join('\n') : '');
    setValue('#news-form-details-en', isEdit && item.details && Array.isArray(item.details.en) ? item.details.en.join('\n') : '');
    setValue('#news-form-closing-id', isEdit && item.closing && Array.isArray(item.closing.id) ? item.closing.id.join('\n') : '');
    setValue('#news-form-closing-en', isEdit && item.closing && Array.isArray(item.closing.en) ? item.closing.en.join('\n') : '');

    const deleteBtn = $('#news-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('news-create');
}

function saveNews(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const catSelect = $('#news-form-category');
    const groupSelect = $('#news-form-group');
    const dateInput = $('#news-form-date');
    const titleIdInput = $('#news-form-title-id');
    const titleEnInput = $('#news-form-title-en');
    const bodyIdInput = $('#news-form-body-id');
    const bodyEnInput = $('#news-form-body-en');
    const detailsIdInput = $('#news-form-details-id');
    const detailsEnInput = $('#news-form-details-en');
    const closingIdInput = $('#news-form-closing-id');
    const closingEnInput = $('#news-form-closing-en');

    const titleId = titleIdInput ? titleIdInput.value.trim() : '';
    const titleEn = titleEnInput ? titleEnInput.value.trim() : '';
    const bodyIdLines = splitLines(bodyIdInput ? bodyIdInput.value : '');
    const bodyEnLines = splitLines(bodyEnInput ? bodyEnInput.value : '');

    if ((!titleId && !titleEn) || (!bodyIdLines.length && !bodyEnLines.length)) {
        toast(t('news.required'), 'error');
        if (!titleId && !titleEn && titleIdInput) titleIdInput.focus();
        else if (bodyIdInput) bodyIdInput.focus();
        return;
    }

    const detailsIdLines = splitLines(detailsIdInput ? detailsIdInput.value : '');
    const detailsEnLines = splitLines(detailsEnInput ? detailsEnInput.value : '');
    const closingIdLines = splitLines(closingIdInput ? closingIdInput.value : '');
    const closingEnLines = splitLines(closingEnInput ? closingEnInput.value : '');

    const item = {
        id: state.editingNews || 'news_' + Date.now(),
        category: (catSelect && catSelect.value) || 'Event',
        date: (dateInput && dateInput.value) || todayISO(),
        groupId: (groupSelect && groupSelect.value) ? groupSelect.value : null,
        title: {
            id: titleId || titleEn,
            en: titleEn || titleId
        },
        body: {
            id: bodyIdLines.length ? bodyIdLines : bodyEnLines,
            en: bodyEnLines.length ? bodyEnLines : bodyIdLines
        },
        details: (detailsIdLines.length || detailsEnLines.length) ? {
            id: detailsIdLines.length ? detailsIdLines : detailsEnLines,
            en: detailsEnLines.length ? detailsEnLines : detailsIdLines
        } : null,
        closing: {
            id: closingIdLines.length ? closingIdLines : closingEnLines,
            en: closingEnLines.length ? closingEnLines : closingIdLines
        }
    };

    const previous = state.news.slice();
    if (state.editingNews) {
        const index = state.news.findIndex(function (n) { return n.id === state.editingNews; });
        if (index !== -1) state.news[index] = item;
        else state.news.unshift(item);
    } else {
        state.news.unshift(item);
    }

    if (!store.set(STORAGE.news, state.news)) {
        state.news = previous;
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    const syncPromise = typeof awaitSharedSync === 'function' ? awaitSharedSync() : Promise.resolve(true);
    syncPromise.then(function (synced) {
        state.editingNews = null;
        closeModals();
        renderAdmin();
        if (synced) {
            toast(t('toast.newsSaved'), 'success');
        } else {
            toast('Tersimpan lokal, tapi gagal sinkron ke server (cek koneksi/API).', 'error', 5000);
        }
    });
    

    state.editingNews = null;
    closeModals();
    renderAdmin();
    toast(t('toast.newsSaved'), 'success');
}

function requestDeleteNews(id) {
    openConfirm(t('common.delete') + '?', '', function () {
        const previous = state.news.slice();
        state.news = state.news.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.news, state.news)) {
            state.news = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

/* ---------- ADMIN: SCHEDULE ---------- */
function renderAdminSchedule() {
    const list = $('#admin-schedule-list');
    if (!list) return;

    if (!state.schedule.length) {
        list.innerHTML = '<div class="empty-state">' + t('schedule.empty') + '</div>';
        return;
    }

    const sorted = state.schedule.slice().sort(function (a, b) { return a.date.localeCompare(b.date); });
    list.innerHTML = sorted.map(function (item) {
        const group = item.groupId ? getGroup(item.groupId) : null;
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="entity-row">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : t('schedule.allGroups')) + '</span>' +
            '<span class="chip">' + esc(t('schedule.event')) + '</span>' +
            '<span style="font-size:11px;color:var(--muted)">' + esc(fmtDate(item.date)) + ' &middot; ' + esc(fmtTimeRange(item.start, item.end)) + '</span>' +
            '</div>' +
            '<p style="margin:8px 0 0;font-size:13.5px;font-weight:700;color:#fff">' + esc(L(item.title)) + '</p>' +
            '<p style="margin:4px 0 0;font-size:11.5px;color:var(--muted)">' + esc(item.venue) + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="schedule-edit" data-id="' + item.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="schedule-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function openScheduleCreateModal(id) {
    if (!requireAdmin()) return;
    const item = id ? state.schedule.find(function (e) { return e.id === id; }) : null;
    const isEdit = !!item;
    state.editingSchedule = isEdit ? item.id : null;

    const groupSelect = $('#sched-form-group');
    if (groupSelect) {
        const options = ['<option value="">' + esc(t('schedule.allGroups')) + '</option>'];
        state.groups.forEach(function (group) {
            options.push('<option value="' + group.id + '">' + esc(group.name) + '</option>');
        });
        groupSelect.innerHTML = options.join('');
        groupSelect.value = isEdit ? (item.groupId || '') : (state.groups[0] ? state.groups[0].id : '');
    }

    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#sched-form-date', isEdit ? item.date : todayISO());
    setValue('#sched-form-title-id', isEdit && item.title ? item.title.id : '');
    setValue('#sched-form-title-en', isEdit && item.title ? item.title.en : '');
    setValue('#sched-form-start', isEdit ? item.start : '15:00');
    setValue('#sched-form-end', isEdit ? item.end : '17:00');
    setValue('#sched-form-venue', isEdit ? item.venue : '');
    setValue('#sched-form-status', isEdit ? item.status : 'soon');

    const deleteBtn = $('#schedule-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('schedule-create');
}

function saveSchedule(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const groupSelect = $('#sched-form-group');
    const dateInput = $('#sched-form-date');
    const titleIdInput = $('#sched-form-title-id');
    const titleEnInput = $('#sched-form-title-en');
    const startInput = $('#sched-form-start');
    const endInput = $('#sched-form-end');
    const venueInput = $('#sched-form-venue');
    const statusSelect = $('#sched-form-status');

    const titleId = titleIdInput ? titleIdInput.value.trim() : '';
    const titleEn = titleEnInput ? titleEnInput.value.trim() : '';
    const date = dateInput ? dateInput.value.trim() : '';
    const venue = venueInput ? venueInput.value.trim() : '';

    if ((!titleId && !titleEn) || !date || !venue) {
        toast(t('schedule.required'), 'error');
        if (!titleId && !titleEn && titleIdInput) titleIdInput.focus();
        else if (!date && dateInput) dateInput.focus();
        else if (venueInput) venueInput.focus();
        return;
    }

    const item = {
        id: state.editingSchedule || 'evt_' + Date.now(),
        date: date,
        start: (startInput && startInput.value) || '15:00',
        end: (endInput && endInput.value) || '17:00',
        type: 'Event',
        groupId: (groupSelect && groupSelect.value) ? groupSelect.value : null,
        title: {
            id: titleId || titleEn,
            en: titleEn || titleId
        },
        venue: venue,
        status: (statusSelect && statusSelect.value === 'soldout') ? 'soldout' : 'soon',
        members: null
    };

    const previous = state.schedule.slice();
    if (state.editingSchedule) {
        const index = state.schedule.findIndex(function (e) { return e.id === state.editingSchedule; });
        if (index !== -1) state.schedule[index] = item;
        else state.schedule.push(item);
    } else {
        state.schedule.push(item);
    }

    if (!store.set(STORAGE.schedule, state.schedule)) {
        state.schedule = previous;
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    state.editingSchedule = null;
    closeModals();
    renderAdmin();
    toast(t('toast.scheduleSaved'), 'success');
}

function requestDeleteSchedule(id) {
    openConfirm(t('common.delete') + '?', '', function () {
        const previous = state.schedule.slice();
        state.schedule = state.schedule.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.schedule, state.schedule)) {
            state.schedule = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

/* ---------- ADMIN: MV ---------- */
function renderAdminMVs() {
    const list = $('#admin-mv-list');
    if (!list) return;

    if (!state.mvs.length) {
        list.innerHTML = '<div class="empty-state">' + t('mv.empty') + '</div>';
        return;
    }

    list.innerHTML = state.mvs.map(function (item) {
        const group = getGroup(item.groupId);
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="entity-row">' +
            '<img class="entity-thumb" src="' + esc(item.thumbnail) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 320, 180) + '\'">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<strong style="color:#fff;font-size:13.5px">' + esc(item.title) + '</strong>' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : '—') + '</span>' +
            '</div>' +
            '<p style="margin:6px 0 0;font-size:11px;color:var(--muted)">' + esc(fmtDate(item.date)) + (item.duration ? ' &middot; ' + esc(item.duration) : '') + '</p>' +
            '<p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.65)">' + esc(item.desc ? L(item.desc) : item.videoUrl) + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="mv-edit" data-id="' + item.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="mv-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function openMVCreateModal(id) {
    if (!requireAdmin()) return;
    if (!state.groups.length) {
        toast(t('admin.groupRequired'), 'error');
        return;
    }

    const item = id ? state.mvs.find(function (m) { return m.id === id; }) : null;
    const isEdit = !!item;
    state.editingMV = isEdit ? item.id : null;

    const select = $('#mv-form-group');
    if (select) {
        select.innerHTML = state.groups.map(function (group) {
            return '<option value="' + group.id + '">' + esc(group.name) + '</option>';
        }).join('');
        select.value = isEdit && getGroup(item.groupId) ? item.groupId : state.groups[0].id;
    }

    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#mv-form-date', isEdit ? item.date : todayISO());
    setValue('#mv-form-title', isEdit ? item.title : '');
    setValue('#mv-form-duration', isEdit ? item.duration : '03:50');
    setValue('#mv-form-video', isEdit ? item.videoUrl : '');
    setValue('#mv-form-thumb', isEdit ? item.thumbnail : '');
    setValue('#mv-form-file', '');
    setValue('#mv-form-desc-id', isEdit && item.desc ? item.desc.id : '');
    setValue('#mv-form-desc-en', isEdit && item.desc ? item.desc.en : '');

    setMediaPreview('mv-form-preview', 'mv-form-preview-empty', isEdit ? item.thumbnail : '');

    const deleteBtn = $('#mv-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('mv-create');
}

function saveMV(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const groupSelect = $('#mv-form-group');
    const dateInput = $('#mv-form-date');
    const titleInput = $('#mv-form-title');
    const durationInput = $('#mv-form-duration');
    const videoInput = $('#mv-form-video');
    const thumbInput = $('#mv-form-thumb');
    const descIdInput = $('#mv-form-desc-id');
    const descEnInput = $('#mv-form-desc-en');

    const groupId = groupSelect ? groupSelect.value : '';
    const group = getGroup(groupId);
    const title = titleInput ? titleInput.value.trim() : '';
    const videoUrl = videoInput ? videoInput.value.trim() : '';

    if (!group || !title || !videoUrl) {
        toast(t('mv.required'), 'error');
        if (!title && titleInput) titleInput.focus();
        else if (!videoUrl && videoInput) videoInput.focus();
        return;
    }

    let thumb = thumbInput ? thumbInput.value.trim() : '';
    if (!thumb) {
        const ytId = extractYouTubeId(videoUrl);
        if (ytId) {
            thumb = 'https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg';
        } else {
            thumb = group.cover || FALLBACK(title, 800, 450);
        }
    }

    const descId = descIdInput ? descIdInput.value.trim() : '';
    const descEn = descEnInput ? descEnInput.value.trim() : '';

    const item = {
        id: state.editingMV || 'mv_' + Date.now(),
        groupId: group.id,
        title: title,
        date: (dateInput && dateInput.value) || todayISO(),
        duration: (durationInput && durationInput.value.trim()) || '03:50',
        videoUrl: videoUrl,
        thumbnail: thumb,
        desc: {
            id: descId || descEn,
            en: descEn || descId
        }
    };

    const previous = state.mvs.slice();
    if (state.editingMV) {
        const index = state.mvs.findIndex(function (m) { return m.id === state.editingMV; });
        if (index !== -1) state.mvs[index] = item;
        else state.mvs.unshift(item);
    } else {
        state.mvs.unshift(item);
    }

    if (!store.set(STORAGE.mvs, state.mvs)) {
        state.mvs = previous;
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    state.editingMV = null;
    closeModals();
    renderAdmin();
    toast(t('toast.mvSaved'), 'success');
}

function requestDeleteMV(id) {
    openConfirm(t('common.delete') + '?', '', function () {
        const previous = state.mvs.slice();
        state.mvs = state.mvs.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.mvs, state.mvs)) {
            state.mvs = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

/* ---------- ADMIN: MUSIC ---------- */
function renderAdminMusic() {
    const list = $('#admin-music-list');
    if (!list) return;

    if (!state.music.length) {
        list.innerHTML = '<div class="empty-state">' + t('music.empty') + '</div>';
        return;
    }

    list.innerHTML = state.music.map(function (item) {
        const group = getGroup(item.groupId);
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<div class="entity-row">' +
            '<img class="entity-thumb" style="width:64px;aspect-ratio:1/1" src="' + esc(item.cover) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 240, 240) + '\'">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<strong style="color:#fff;font-size:13.5px">' + esc(item.title) + '</strong>' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : '—') + '</span>' +
            '</div>' +
            '<p style="margin:6px 0 0;font-size:11px;color:var(--muted)">' + esc(item.album || 'Single') + ' &middot; ' + esc(fmtDate(item.date)) + (item.duration ? ' &middot; ' + esc(item.duration) : '') + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="music-edit" data-id="' + item.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="music-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function openMusicCreateModal(id) {
    if (!requireAdmin()) return;
    if (!state.groups.length) {
        toast(t('admin.groupRequired'), 'error');
        return;
    }

    const item = id ? state.music.find(function (m) { return m.id === id; }) : null;
    const isEdit = !!item;
    state.editingMusic = isEdit ? item.id : null;

    const select = $('#music-form-group');
    if (select) {
        select.innerHTML = state.groups.map(function (group) {
            return '<option value="' + group.id + '">' + esc(group.name) + '</option>';
        }).join('');
        select.value = isEdit && getGroup(item.groupId) ? item.groupId : state.groups[0].id;
    }

    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#music-form-title', isEdit ? item.title : '');
    setValue('#music-form-album', isEdit ? item.album : '');
    setValue('#music-form-date', isEdit ? item.date : todayISO());
    setValue('#music-form-duration', isEdit ? item.duration : '03:45');
    setValue('#music-form-audio', isEdit ? item.audioUrl : '');
    setValue('#music-form-cover', isEdit ? item.cover : '');
    setValue('#music-form-file', '');
    setValue('#music-form-lyrics-id', isEdit && item.lyrics ? item.lyrics.id : '');
    setValue('#music-form-lyrics-en', isEdit && item.lyrics ? item.lyrics.en : '');

    setMediaPreview('music-form-preview', 'music-form-preview-empty', isEdit ? item.cover : '');

    const deleteBtn = $('#music-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('music-create');
}

function saveMusic(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const groupSelect = $('#music-form-group');
    const titleInput = $('#music-form-title');
    const albumInput = $('#music-form-album');
    const dateInput = $('#music-form-date');
    const durationInput = $('#music-form-duration');
    const audioInput = $('#music-form-audio');
    const coverInput = $('#music-form-cover');
    const lyricsIdInput = $('#music-form-lyrics-id');
    const lyricsEnInput = $('#music-form-lyrics-en');

    const groupId = groupSelect ? groupSelect.value : '';
    const group = getGroup(groupId);
    const title = titleInput ? titleInput.value.trim() : '';

    if (!group || !title) {
        toast(t('music.required'), 'error');
        if (titleInput) titleInput.focus();
        return;
    }

    const cover = (coverInput && coverInput.value.trim()) || group.cover || FALLBACK(title, 400, 400);
    const lyricsId = lyricsIdInput ? lyricsIdInput.value.trim() : '';
    const lyricsEn = lyricsEnInput ? lyricsEnInput.value.trim() : '';

    const item = {
        id: state.editingMusic || 'msc_' + Date.now(),
        groupId: group.id,
        title: title,
        album: (albumInput && albumInput.value.trim()) || 'Digital Single',
        date: (dateInput && dateInput.value) || todayISO(),
        duration: (durationInput && durationInput.value.trim()) || '03:45',
        cover: cover,
        audioUrl: (audioInput && audioInput.value.trim()) || '',
        lyrics: {
            id: lyricsId || lyricsEn,
            en: lyricsEn || lyricsId
        }
    };

    const previous = state.music.slice();
    if (state.editingMusic) {
        const index = state.music.findIndex(function (m) { return m.id === state.editingMusic; });
        if (index !== -1) state.music[index] = item;
        else state.music.unshift(item);
    } else {
        state.music.unshift(item);
    }

    if (!store.set(STORAGE.music, state.music)) {
        state.music = previous;
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    state.editingMusic = null;
    closeModals();
    renderAdmin();
    toast(t('toast.musicSaved'), 'success');
}

function requestDeleteMusic(id) {
    openConfirm(t('common.delete') + '?', '', function () {
        const previous = state.music.slice();
        state.music = state.music.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.music, state.music)) {
            state.music = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
}

/* ---------- ADMIN: GALLERY ---------- */
function renderAdminGallery() {
    const list = $('#admin-gallery-list');
    if (!list) return;

    if (!state.gallery.length) {
        list.innerHTML = '<div class="empty-state">' + t('gallery.empty') + '</div>';
        return;
    }

    list.innerHTML = state.gallery.map(function (item) {
        const member = getMember(item.memberId);
        const group = getGroup(item.groupId || (member && member.groupId));
        const accent = group ? group.accent : 'rgba(255,255,255,.5)';
        const memberName = member ? member.stageName : 'Member';
        return '<div class="entity-row">' +
            '<img class="entity-thumb is-portrait" src="' + esc(item.image) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(memberName, 240, 320) + '\'">' +
            '<div class="entity-body">' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">' +
            '<strong style="color:#fff;font-size:13.5px">' + esc(memberName) + '</strong>' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : '—') + '</span>' +
            '</div>' +
            '<p style="margin:6px 0 0;font-size:11px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</p>' +
            '<p style="margin:6px 0 0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.65)">' + esc(item.caption ? L(item.caption) : '—') + '</p>' +
            '</div>' +
            '<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end">' +
            '<button class="icon-mini" type="button" data-act="gallery-edit" data-id="' + item.id + '" aria-label="Edit">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l4.2-.9 9.3-9.3-3.3-3.3-9.3 9.3zM14.2 4.5l3.3 3.3"/></svg></button>' +
            '<button class="icon-mini" type="button" data-act="gallery-delete" data-id="' + item.id + '" aria-label="Hapus">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg></button>' +
            '</div></div>';
    }).join('');
}

function openGalleryCreateModal(id) {
    if (!requireAdmin()) return;
    if (!state.members.length) {
        toast(t('members.empty'), 'error');
        return;
    }

    const item = id ? state.gallery.find(function (g) { return g.id === id; }) : null;
    const isEdit = !!item;
    state.editingGallery = isEdit ? item.id : null;

    const select = $('#gallery-form-member');
    if (select) {
        select.innerHTML = state.members.map(function (member) {
            const group = getGroup(member.groupId);
            return '<option value="' + member.id + '">' + esc(member.stageName + (group ? ' — ' + group.name : '')) + '</option>';
        }).join('');
        select.value = isEdit && getMember(item.memberId) ? item.memberId : state.members[0].id;
    }

    const setValue = function (selector, value) {
        const el = $(selector);
        if (el) el.value = value == null ? '' : value;
    };

    setValue('#gallery-form-date', isEdit ? item.date : todayISO());
    setValue('#gallery-form-caption-id', isEdit && item.caption ? item.caption.id : '');
    setValue('#gallery-form-caption-en', isEdit && item.caption ? item.caption.en : '');
    setValue('#gallery-form-image', isEdit ? item.image : '');
    setValue('#gallery-form-file', '');

    setMediaPreview('gallery-form-preview', 'gallery-form-preview-empty', isEdit ? item.image : '');

    const deleteBtn = $('#gallery-delete-btn');
    if (deleteBtn) deleteBtn.classList.toggle('hidden', !isEdit);

    openModal('gallery-create');
}

function saveGallery(event) {
    event.preventDefault();
    if (!requireAdmin()) return;

    const memberSelect = $('#gallery-form-member');
    const dateInput = $('#gallery-form-date');
    const captionIdInput = $('#gallery-form-caption-id');
    const captionEnInput = $('#gallery-form-caption-en');
    const imageInput = $('#gallery-form-image');

    const memberId = memberSelect ? memberSelect.value : '';
    const member = getMember(memberId);
    const image = imageInput ? imageInput.value.trim() : '';
    const captionId = captionIdInput ? captionIdInput.value.trim() : '';
    const captionEn = captionEnInput ? captionEnInput.value.trim() : '';

    if (!member || !image || (!captionId && !captionEn)) {
        toast(t('gallery.required'), 'error');
        if (!captionId && !captionEn && captionIdInput) captionIdInput.focus();
        else if (!image && imageInput) imageInput.focus();
        return;
    }

    const item = {
        id: state.editingGallery || 'gal_' + Date.now(),
        memberId: member.id,
        groupId: member.groupId,
        date: (dateInput && dateInput.value) || todayISO(),
        image: image,
        caption: {
            id: captionId || captionEn,
            en: captionEn || captionId
        }
    };

    const previous = state.gallery.slice();
    if (state.editingGallery) {
        const index = state.gallery.findIndex(function (g) { return g.id === state.editingGallery; });
        if (index !== -1) state.gallery[index] = item;
        else state.gallery.unshift(item);
    } else {
        state.gallery.unshift(item);
    }

    if (!store.set(STORAGE.gallery, state.gallery)) {
        state.gallery = previous;
        toast(t('toast.storageFull'), 'error', 5000);
        return;
    }

    state.editingGallery = null;
    closeModals();
    renderAdmin();
    toast(t('toast.gallerySaved'), 'success');
}

function requestDeleteGallery(id) {
    openConfirm(t('common.delete') + '?', '', function () {
        const previous = state.gallery.slice();
        state.gallery = state.gallery.filter(function (item) { return item.id !== id; });
        if (!store.set(STORAGE.gallery, state.gallery)) {
            state.gallery = previous;
            toast(t('toast.storageFull'), 'error');
            return;
        }
        renderAdmin();
        toast(t('toast.deleted'), 'success');
    });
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

function handleSlideFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
        toast(t('toast.imageError'), 'error');
        return;
    }
    downscaleImage(file, 1600, 0.82).then(function (dataUrl) {
        const imageInput = $('#slide-image');
        if (imageInput) imageInput.value = dataUrl;
        setSlidePreview(dataUrl);
    }).catch(function () {
        toast(t('toast.imageError'), 'error');
    });
}

function handleEntityFile(input, inputId, previewId, emptyId, maxWidth) {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
        toast(t('toast.imageError'), 'error');
        return;
    }
    downscaleImage(file, maxWidth, 0.82).then(function (dataUrl) {
        const imageInput = $('#' + inputId);
        if (imageInput) imageInput.value = dataUrl;
        setMediaPreview(previewId, emptyId, dataUrl);
    }).catch(function () {
        toast(t('toast.imageError'), 'error');
    });
}
