/* =====================================================
   MUSIC — Discography List & Audio Player Modal
   ===================================================== */

let musicSynthTimer = null;
let musicSynthCtx = null;

function stopMusicSynth() {
    if (musicSynthTimer) {
        window.clearInterval(musicSynthTimer);
        musicSynthTimer = null;
    }
    if (musicSynthCtx) {
        try { musicSynthCtx.close(); } catch (error) { /* ignore */ }
        musicSynthCtx = null;
    }
    const btn = $('#music-preview-btn');
    if (btn) {
        btn.dataset.playing = 'false';
        const span = btn.querySelector('span');
        if (span) span.textContent = t('music.playPreview');
    }
}

function toggleMusicSynth() {
    const btn = $('#music-preview-btn');
    if (btn && btn.dataset.playing === 'true') {
        stopMusicSynth();
        return;
    }
    stopMusicSynth();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    musicSynthCtx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
    let step = 0;

    function playNote() {
        if (!musicSynthCtx) return;
        const osc = musicSynthCtx.createOscillator();
        const gain = musicSynthCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime(0.12, musicSynthCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, musicSynthCtx.currentTime + 0.32);
        osc.connect(gain);
        gain.connect(musicSynthCtx.destination);
        osc.start();
        osc.stop(musicSynthCtx.currentTime + 0.34);
        step++;
    }

    playNote();
    musicSynthTimer = window.setInterval(playNote, 360);

    if (btn) {
        btn.dataset.playing = 'true';
        const span = btn.querySelector('span');
        if (span) span.textContent = t('music.stopPreview');
    }
}

function renderMusic() {
    const filters = $('#music-filters');
    const listEl = $('#music-list');
    if (!listEl) return;

    if (filters) {
        const options = [{ id: 'all', name: t('music.all') }].concat(
            state.groups.map(function (g) { return { id: g.id, name: g.name }; })
        );
        filters.innerHTML = options.map(function (option) {
            return '<button class="filter-chip ' + (state.musicFilter === option.id ? 'is-active' : '') +
                '" type="button" data-act="music-filter" data-filter="' + option.id + '">' + esc(option.name) + '</button>';
        }).join('');
    }

    const list = state.music.filter(function (item) {
        return state.musicFilter === 'all' || item.groupId === state.musicFilter;
    });

    if (!list.length) {
        listEl.innerHTML = '<li class="empty-state" style="list-style:none">' + t('music.empty') + '</li>';
        return;
    }

    listEl.innerHTML = list.map(function (item, index) {
        const group = getGroup(item.groupId);
        const accent = group ? group.accent : '#ff2d46';
        return '<li class="music-item" data-act="music-open" data-id="' + item.id + '" tabindex="0" role="button" aria-label="' + esc(item.title) + '">' +
            '<span class="music-num">' + String(index + 1).padStart(2, '0') + '</span>' +
            '<img class="music-cover" src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 300, 300) + '\'">' +
            '<div class="music-info">' +
            '<div class="s-chips">' +
            '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : 'ChikDol') + '</span>' +
            (item.album ? '<span class="type-label">' + esc(item.album) + '</span>' : '') +
            '</div>' +
            '<h3 class="music-title">' + esc(item.title) + '</h3>' +
            '<div class="music-sub">' +
            '<span>' + esc(fmtDate(item.date)) + '</span>' +
            '</div>' +
            '</div>' +
            (item.duration ? '<span class="music-duration">' + esc(item.duration) + '</span>' : '') +
            '<span class="round-btn" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
            '</li>';
    }).join('');
}

function openMusicPlayer(id) {
    const item = state.music.find(function (m) { return m.id === id; });
    const body = $('#modal-music-player-body');
    if (!item || !body) return;

    stopMusicSynth();

    const group = getGroup(item.groupId);
    const accent = group ? group.accent : '#ff2d46';
    const lyrics = item.lyrics ? L(item.lyrics) : '';
    const isAudioFile = /\.(mp3|wav|ogg|m4a)(\?.*)?$/i.test(item.audioUrl || '') || /^data:audio\//i.test(item.audioUrl || '');

    let audioControlHtml = '';
    if (isAudioFile) {
        audioControlHtml = '<audio src="' + esc(item.audioUrl) + '" controls autoplay style="width:100%;margin-top:18px"></audio>';
    } else {
        audioControlHtml = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px">' +
            '<button class="btn btn-primary" id="music-preview-btn" type="button" data-act="music-preview" data-playing="false">' +
            '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>' +
            '<span>' + esc(t('music.playPreview')) + '</span></button>' +
            (item.audioUrl ? '<a class="btn btn-ghost" href="' + esc(item.audioUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('music.openStream')) + '</a>' : '') +
            '</div>';
    }

    body.innerHTML =
        '<button class="modal-x" type="button" data-act="close-modal" aria-label="Tutup">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap">' +
        '<img src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" style="width:128px;height:128px;object-fit:cover;border:1px solid var(--line-strong);background:#000" onerror="this.onerror=null;this.src=\'' + FALLBACK(item.title, 300, 300) + '\'">' +
        '<div style="flex:1;min-width:200px">' +
        '<div class="s-chips">' +
        '<span class="group-chip" style="border-color:' + accent + '66;color:' + accent + '"><span class="dot" style="background:' + accent + '"></span>' + esc(group ? group.name : 'ChikDol') + '</span>' +
        (item.duration ? '<span class="chip">' + esc(item.duration) + '</span>' : '') +
        '</div>' +
        '<h2 class="display" style="margin:10px 0 0;font-size:clamp(1.4rem,3vw,1.9rem);line-height:1.15">' + esc(item.title) + '</h2>' +
        (item.album ? '<p style="margin:6px 0 0;font-size:13px;font-weight:600;color:#ff8b96">' + esc(item.album) + '</p>' : '') +
        '<p style="margin:5px 0 0;font-size:12px;color:var(--muted)">' + esc(fmtDate(item.date)) + '</p>' +
        '</div>' +
        '</div>' +
        audioControlHtml +
        (lyrics ? '<div style="margin-top:24px"><p class="eyebrow" style="margin-bottom:10px">' + esc(t('music.lyricsLabel')) + '</p><div class="lyrics-box">' + esc(lyrics) + '</div></div>' : '');

    openModal('music-player');
}
