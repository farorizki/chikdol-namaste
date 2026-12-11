/* =====================================================
   MEMBERS — Member Directory & Group Filter
   ===================================================== */

function renderMembers() {
    const filters = $('#member-filters');
    const grid = $('#member-grid');
    if (!grid) return;

    if (filters) {
        const options = [{ id: 'all', name: t('members.all') }].concat(state.groups.map(function (g) { return { id: g.id, name: g.name }; }));
        filters.innerHTML = options.map(function (option) {
            return '<button class="filter-chip ' + (state.memberFilter === option.id ? 'is-active' : '') +
                '" type="button" data-act="member-filter" data-filter="' + option.id + '">' + esc(option.name) + '</button>';
        }).join('');
    }

    const list = state.members.filter(function (member) {
        return state.memberFilter === 'all' || member.groupId === state.memberFilter;
    });

    grid.innerHTML = list.length
        ? list.map(memberCard).join('')
        : '<div class="empty-state" style="grid-column:1/-1">' + t('members.empty') + '</div>';
}
