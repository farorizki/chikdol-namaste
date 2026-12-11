/* =====================================================
   SCHEDULE — Event Filters, List & Detail Modal
   ===================================================== */

function initScheduleDefaults() {
    if (state.schedMonth !== 'all' || state.schedYear !== 'all') return;
    const nowKey = localMonthKey(new Date());
    const months = Array.from(new Set(state.schedule.map(function (e) { return e.date.slice(0, 7); }))).sort();
    const chosen = months.find(function (m) { return m >= nowKey; }) || months[0] || 'all';
    state.schedMonth = chosen;
    state.schedYear = chosen !== 'all' ? chosen.slice(0, 4) : 'all';
}

function eventMatches(item) {
    const monthOk = state.schedMonth === 'all' || item.date.slice(0, 7) === state.schedMonth;
    const yearOk = state.schedYear === 'all' || item.date.slice(0, 4) === state.schedYear;
    return monthOk && yearOk;
}

function renderScheduleFilters() {
    const monthSelect = $('#sched-month');
    const yearSelect = $('#sched-year');
    const typeBox = $('#sched-types');

    const months = Array.from(new Set(state.schedule.map(function (e) { return e.date.slice(0, 7); }))).sort();
    const years = Array.from(new Set(state.schedule.map(function (e) { return e.date.slice(0, 4); }))).sort();

    if (monthSelect) {
        const options = ['<option value="all">' + esc(t('schedule.allMonths')) + '</option>'];
        months.forEach(function (key) {
            const parts = key.split('-').map(Number);
            const label = new Intl.DateTimeFormat(locale(), { month: 'long' }).format(new Date(parts[0], parts[1] - 1, 1));
            options.push('<option value="' + key + '">' + esc(label) + '</option>');
        });
        monthSelect.innerHTML = options.join('');
        monthSelect.value = months.indexOf(state.schedMonth) !== -1 ? state.schedMonth : 'all';
        if (monthSelect.value === 'all' && state.schedMonth !== 'all') state.schedMonth = 'all';
    }

    if (yearSelect) {
        const options = ['<option value="all">' + esc(t('schedule.allYears')) + '</option>'];
        years.forEach(function (year) {
            options.push('<option value="' + year + '">' + year + '</option>');
        });
        yearSelect.innerHTML = options.join('');
        yearSelect.value = years.indexOf(state.schedYear) !== -1 ? state.schedYear : 'all';
        if (yearSelect.value === 'all' && state.schedYear !== 'all') state.schedYear = 'all';
    }

    if (typeBox) {
        typeBox.style.gridTemplateColumns = '1fr';
        typeBox.innerHTML = '<button class="type-tab is-active" type="button" role="tab" data-act="sched-type" data-type="event" aria-selected="true">' + esc(t('schedule.event')) + '</button>';
    }
}

function renderSchedule() {
    renderScheduleFilters();
    const list = $('#schedule-list');
    if (!list) return;

    const events = state.schedule.filter(eventMatches).sort(function (a, b) { return a.date.localeCompare(b.date); });

    if (!events.length) {
        list.innerHTML = '<li class="empty-state" style="list-style:none">' + t('schedule.empty') + '</li>';
        return;
    }

    list.innerHTML = events.map(function (item) {
        const group = item.groupId ? getGroup(item.groupId) : null;
        const groupColor = group ? group.accent : 'rgba(255,255,255,.5)';
        return '<li class="schedule-item" data-act="schedule" data-id="' + item.id + '" tabindex="0" role="button" aria-label="' + esc(L(item.title)) + '">' +
            '<div class="s-date"><span class="d">' + item.date.slice(8, 10) + '</span><span class="m">' + fmtMonthShort(item.date) + '</span></div>' +
            '<div class="s-body">' +
            '<div class="s-chips">' +
            '<span class="group-chip" style="border-color:' + groupColor + '66;color:' + groupColor + '"><span class="dot" style="background:' + groupColor + '"></span>' + esc(group ? group.name : t('schedule.allGroups')) + '</span>' +
            '<span class="type-label">' + esc(t('schedule.event')) + '</span>' +
            '</div>' +
            '<h3 class="s-title">' + esc(L(item.title)) + '</h3>' +
            '<div class="s-meta">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' +
            '<span>' + esc(fmtTimeRange(item.start, item.end)) + '</span><span>&middot;</span><span>' + esc(item.venue) + '</span>' +
            '</div></div>' +
            '<span class="round-btn" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></span>' +
            '</li>';
    }).join('');
}

function getEventMembers(item) {
    if (Array.isArray(item.members) && item.members.length) {
        return item.members.map(getMember).filter(Boolean);
    }
    if (item.groupId) return state.members.filter(function (m) { return m.groupId === item.groupId; });
    return state.members.slice();
}

function purchasePeriods(iso) {
    const base = new Date(iso + 'T00:00:00');
    function at(offset, hour, minute) {
        const date = new Date(base);
        date.setDate(date.getDate() + offset);
        date.setHours(hour, minute, 0, 0);
        return date;
    }
    function stamp(date) {
        const day = new Intl.DateTimeFormat(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
        const time = new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
        return day + ' &bull; ' + time + ' WIB';
    }
    return [
        { label: 'FAR', start: stamp(at(-7, 21, 45)), end: stamp(at(-6, 18, 0)) },
        { label: 'OFC', start: stamp(at(-7, 21, 45)), end: stamp(at(-5, 18, 0)) },
        { label: 'General', start: stamp(at(-6, 18, 0)), end: stamp(at(-4, 18, 0)) }
    ];
}

function openSchedule(id) {
    const item = state.schedule.find(function (e) { return e.id === id; });
    const body = $('#modal-schedule-body');
    if (!item || !body) return;

    const group = item.groupId ? getGroup(item.groupId) : null;
    const groupColor = group ? group.accent : 'rgba(255,255,255,.5)';
    const members = getEventMembers(item);
    const periods = purchasePeriods(item.date);
    const statusText = item.status === 'soldout' ? t('schedule.soldout') : t('schedule.soon');

    body.innerHTML =
        '<button class="modal-x" type="button" data-act="close-modal" aria-label="Tutup">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div class="s-chips">' +
        '<span class="group-chip" style="border-color:' + groupColor + '66;color:' + groupColor + '"><span class="dot" style="background:' + groupColor + '"></span>' + esc(group ? group.name : t('schedule.allGroups')) + '</span>' +
        '<span class="type-label">' + esc(t('schedule.event')) + '</span>' +
        '</div>' +
        '<h2 class="display" style="margin:10px 0 0;font-size:clamp(1.4rem,3.2vw,1.9rem);line-height:1.15;letter-spacing:-.02em">' + esc(L(item.title)) + '</h2>' +
        '<p style="margin:9px 0 0;font-size:13px;font-weight:600;color:#ff8b96">' + esc(fmtDate(item.date)) + '</p>' +
        '<p style="margin:6px 0 0;font-size:12px;color:var(--muted)">' + esc(fmtTimeRange(item.start, item.end)) + ' &middot; ' + esc(item.venue) + '</p>' +

        '<div style="margin-top:24px">' +
        '<p class="eyebrow" style="margin-bottom:10px">' + t('schedule.period') + '</p>' +
        '<ul class="period-list">' + periods.map(function (period) {
            return '<li><span class="plabel">' + period.label + '</span><span style="color:rgba(255,255,255,.72)">' + period.start + ' &mdash; ' + period.end + '</span></li>';
        }).join('') + '</ul></div>' +

        '<div style="margin-top:22px">' +
        '<p class="eyebrow" style="margin-bottom:10px">' + t('schedule.members') + '</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' + members.map(function (member) {
            return '<span class="chip">' + esc(member.stageName) + '</span>';
        }).join('') + '</div></div>' +

        '<div class="rules-box" style="margin-top:24px">' +
        '<h4>' + t('schedule.rules') + '</h4>' +
        '<ul><li>' + t('schedule.rule1') + '</li><li>' + t('schedule.rule2') + '</li><li>' + t('schedule.rule3') + '</li></ul>' +
        '</div>' +

        '<div class="soldout" style="margin-top:18px">' + statusText + '</div>' +
        '<button class="btn btn-primary" type="button" disabled style="width:100%;margin-top:10px">' + t('schedule.buy') + '</button>';

    openModal('schedule');
}
