/* =====================================================
   GROUP — Idol Group Profile View
   ===================================================== */

function renderGroup(id) {
    const targetId = id || getParamId(STORAGE.lastGroup) || (state.groups[0] && state.groups[0].id);
    const group = getGroup(targetId);
    if (!group) {
        window.location.href = 'index.html';
        return;
    }

    current.param = group.id;
    store.sessionSet(STORAGE.lastGroup, group.id);
    document.title = pageTitle('group', group.id);

    const cover = $('#group-cover');
    if (cover) {
        cover.src = group.cover;
        cover.alt = group.name;
        cover.onerror = function () { this.onerror = null; this.src = FALLBACK(group.name, 1600, 900); };
    }

    const name = $('#group-name');
    const tagline = $('#group-tagline');
    const bio = $('#group-bio');
    const debut = $('#group-debut');
    const socials = $('#group-socials');
    const grid = $('#group-members');
    const members = state.members.filter(function (member) { return member.groupId === group.id; });

    if (name) name.textContent = group.name;
    if (tagline) tagline.textContent = L(group.tagline);
    if (bio) bio.textContent = L(group.bio);
    if (debut) debut.textContent = fmtMonthYear(group.debut);
    if (socials) socials.innerHTML = socialLinks(group.socials);
    if (grid) grid.innerHTML = members.map(memberCard).join('');

    const count = $('#group-count');
    if (count) count.textContent = members.length + ' ' + t('group.people');
}
