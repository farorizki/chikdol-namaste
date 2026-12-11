/* =====================================================
   APP — Event Bindings & Page Initialization
   ===================================================== */

function bindEvents() {
    const feedbackForm = $('#feedback-form');
    if (feedbackForm && typeof submitFeedback === 'function') {
        feedbackForm.addEventListener('submit', submitFeedback);
    }

    const newsForm = $('#news-form');
    if (newsForm && typeof saveNews === 'function') {
        newsForm.addEventListener('submit', saveNews);
    }

    const scheduleForm = $('#schedule-form');
    if (scheduleForm && typeof saveSchedule === 'function') {
        scheduleForm.addEventListener('submit', saveSchedule);
    }

    const mvForm = $('#mv-form');
    if (mvForm && typeof saveMV === 'function') {
        mvForm.addEventListener('submit', saveMV);
    }

    const musicForm = $('#music-form');
    if (musicForm && typeof saveMusic === 'function') {
        musicForm.addEventListener('submit', saveMusic);
    }

    const galleryForm = $('#gallery-form');
    if (galleryForm && typeof saveGallery === 'function') {
        galleryForm.addEventListener('submit', saveGallery);
    }

    const mvThumb = $('#mv-form-thumb');
    if (mvThumb && typeof setMediaPreview === 'function') {
        mvThumb.addEventListener('input', function () {
            setMediaPreview('mv-form-preview', 'mv-form-preview-empty', this.value.trim());
        });
    }

    const mvVideo = $('#mv-form-video');
    if (mvVideo && typeof extractYouTubeId === 'function' && typeof setMediaPreview === 'function') {
        mvVideo.addEventListener('input', function () {
            const thumbInput = $('#mv-form-thumb');
            if (thumbInput && !thumbInput.value.trim()) {
                const ytId = extractYouTubeId(this.value.trim());
                if (ytId) {
                    setMediaPreview('mv-form-preview', 'mv-form-preview-empty', 'https://img.youtube.com/vi/' + ytId + '/hqdefault.jpg');
                }
            }
        });
    }

    const mvFile = $('#mv-form-file');
    if (mvFile && typeof handleEntityFile === 'function') {
        mvFile.addEventListener('change', function () {
            handleEntityFile(this, 'mv-form-thumb', 'mv-form-preview', 'mv-form-preview-empty', 1200);
        });
    }

    const musicCover = $('#music-form-cover');
    if (musicCover && typeof setMediaPreview === 'function') {
        musicCover.addEventListener('input', function () {
            setMediaPreview('music-form-preview', 'music-form-preview-empty', this.value.trim());
        });
    }

    const musicFile = $('#music-form-file');
    if (musicFile && typeof handleEntityFile === 'function') {
        musicFile.addEventListener('change', function () {
            handleEntityFile(this, 'music-form-cover', 'music-form-preview', 'music-form-preview-empty', 600);
        });
    }

    const galleryImage = $('#gallery-form-image');
    if (galleryImage && typeof setMediaPreview === 'function') {
        galleryImage.addEventListener('input', function () {
            setMediaPreview('gallery-form-preview', 'gallery-form-preview-empty', this.value.trim());
        });
    }

    const galleryFile = $('#gallery-form-file');
    if (galleryFile && typeof handleEntityFile === 'function') {
        galleryFile.addEventListener('change', function () {
            handleEntityFile(this, 'gallery-form-image', 'gallery-form-preview', 'gallery-form-preview-empty', 900);
        });
    }

    const galleryMemberSelect = $('#gallery-member-select');
    if (galleryMemberSelect && typeof renderGallery === 'function') {
        galleryMemberSelect.addEventListener('change', function () {
            state.galleryMemberFilter = this.value || 'all';
            renderGallery();
        });
    }

    const slideForm = $('#slide-form');
    if (slideForm && typeof saveSlide === 'function') {
        slideForm.addEventListener('submit', saveSlide);
    }

    const slideImage = $('#slide-image');
    if (slideImage && typeof setSlidePreview === 'function') {
        slideImage.addEventListener('input', function () { setSlidePreview(this.value.trim()); });
    }

    const slideFile = $('#slide-file');
    if (slideFile && typeof handleSlideFile === 'function') {
        slideFile.addEventListener('change', function () { handleSlideFile(this); });
    }

    const slideGroup = $('#slide-group');
    if (slideGroup && typeof setSlidePreview === 'function') {
        slideGroup.addEventListener('change', function () {
            const group = getGroup(this.value);
            const imageInput = $('#slide-image');
            if (group && imageInput && !imageInput.value.trim()) {
                imageInput.value = group.hero;
                setSlidePreview(group.hero);
            }
        });
    }

    const groupForm = $('#group-form');
    if (groupForm && typeof saveGroup === 'function') {
        groupForm.addEventListener('submit', saveGroup);
    }

    const memberForm = $('#member-form');
    if (memberForm && typeof saveMember === 'function') {
        memberForm.addEventListener('submit', saveMember);
    }

    const groupCover = $('#group-form-cover');
    if (groupCover && typeof setMediaPreview === 'function') {
        groupCover.addEventListener('input', function () { setMediaPreview('group-form-cover-preview', 'group-form-cover-empty', this.value.trim()); });
    }

    const groupHero = $('#group-form-hero');
    if (groupHero && typeof setMediaPreview === 'function') {
        groupHero.addEventListener('input', function () { setMediaPreview('group-form-hero-preview', 'group-form-hero-empty', this.value.trim()); });
    }

    const groupCoverFile = $('#group-form-cover-file');
    if (groupCoverFile && typeof handleEntityFile === 'function') {
        groupCoverFile.addEventListener('change', function () {
            handleEntityFile(this, 'group-form-cover', 'group-form-cover-preview', 'group-form-cover-empty', 1600);
        });
    }

    const groupHeroFile = $('#group-form-hero-file');
    if (groupHeroFile && typeof handleEntityFile === 'function') {
        groupHeroFile.addEventListener('change', function () {
            handleEntityFile(this, 'group-form-hero', 'group-form-hero-preview', 'group-form-hero-empty', 1800);
        });
    }

    const memberImage = $('#member-form-image');
    if (memberImage && typeof setMediaPreview === 'function') {
        memberImage.addEventListener('input', function () { setMediaPreview('member-form-preview', 'member-form-preview-empty', this.value.trim()); });
    }

    const memberFile = $('#member-form-file');
    if (memberFile && typeof handleEntityFile === 'function') {
        memberFile.addEventListener('change', function () {
            handleEntityFile(this, 'member-form-image', 'member-form-preview', 'member-form-preview-empty', 700);
        });
    }

    const adminCode = $('#admin-code');
    if (adminCode) {
        adminCode.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                handleAdminLogin();
            }
        });
    }

    const confirmYes = $('#confirm-yes');
    if (confirmYes) {
        confirmYes.addEventListener('click', function () {
            const action = state.confirmAction;
            state.confirmAction = null;
            closeModals();
            if (typeof action === 'function') action();
        });
    }

    const langBtn = $('#lang-btn');
    if (langBtn) {
        langBtn.addEventListener('click', function (event) {
            event.preventDefault();
            toggleLangMenu();
        });
    }

    const schedMonth = $('#sched-month');
    if (schedMonth && typeof renderSchedule === 'function') {
        schedMonth.addEventListener('change', function () {
            state.schedMonth = this.value;
            renderSchedule();
        });
    }

    const schedYear = $('#sched-year');
    if (schedYear && typeof renderSchedule === 'function') {
        schedYear.addEventListener('change', function () {
            state.schedYear = this.value;
            if (state.schedMonth !== 'all' && state.schedMonth.slice(0, 4) !== this.value && this.value !== 'all') {
                state.schedMonth = 'all';
            }
            renderSchedule();
        });
    }

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    window.addEventListener('scroll', syncHeader, { passive: true });

    $$('.modal').forEach(function (modal) {
        modal.addEventListener('click', function (event) {
            if (event.target === modal) closeModals();
        });
    });

    const drawer = $('#drawer');
    if (drawer) {
        drawer.addEventListener('click', function (event) {
            if (event.target === drawer) closeDrawer();
        });
    }

    const hero = $('#hero');
    if (hero && typeof stopHero === 'function' && typeof startHero === 'function') {
        hero.addEventListener('mouseenter', stopHero);
        hero.addEventListener('mouseleave', function () {
            if (current.view === 'home') startHero();
        });
    }

    document.addEventListener('visibilitychange', function () {
        if (typeof stopHero !== 'function' || typeof startHero !== 'function') return;
        if (document.hidden) stopHero();
        else if (current.view === 'home') startHero();
    });
}

function handleDocumentClick(event) {
    if (!event.target.closest('#lang-wrap')) closeLangMenu();

    const target = event.target.closest('[data-act]');
    if (!target) return;

    const act = target.dataset.act;

    switch (act) {
        case 'lang':
            setLang(target.dataset.lang);
            break;
        case 'close-modal':
            closeModals();
            break;
        case 'open-profile':
            closeDrawer();
            renderProfile();
            openModal('profile');
            break;
        case 'open-drawer':
            openDrawer();
            break;
        case 'close-drawer':
            closeDrawer();
            break;
        case 'guest-login':
            setRole('guest');
            closeModals();
            toast(t('toast.guestWelcome'), 'success');
            break;
        case 'admin-login':
            handleAdminLogin();
            break;
        case 'logout':
            setRole('guest');
            closeModals();
            toast(t('toast.logout'), 'success');
            break;
        case 'slide':
            if (typeof goToSlide === 'function') goToSlide(Number(target.dataset.index));
            break;
        case 'open-group':
            if (target.dataset.id) store.sessionSet(STORAGE.lastGroup, target.dataset.id);
            closeModals();
            break;
        case 'open-article':
            if (target.dataset.id) store.sessionSet(STORAGE.lastArticle, target.dataset.id);
            break;
        case 'hero':
            if (state.slides.length) {
                const active = state.slides[state.slideIndex];
                if (active && active.groupId) {
                    store.sessionSet(STORAGE.lastGroup, active.groupId);
                    window.location.href = 'group.html?id=' + active.groupId;
                }
            }
            break;
        case 'member':
            openMember(target.dataset.id);
            break;
        case 'member-filter':
            state.memberFilter = target.dataset.filter || 'all';
            if (typeof renderMembers === 'function') renderMembers();
            break;
        case 'mv-add':
            if (typeof openMVCreateModal === 'function') openMVCreateModal(null);
            break;
        case 'mv-edit':
            if (typeof openMVCreateModal === 'function') openMVCreateModal(target.dataset.id);
            break;
        case 'mv-delete':
            if (typeof requestDeleteMV === 'function') requestDeleteMV(target.dataset.id);
            break;
        case 'mv-delete-current': {
            const mvId = state.editingMV;
            state.editingMV = null;
            closeModals();
            if (mvId && typeof requestDeleteMV === 'function') requestDeleteMV(mvId);
            break;
        }
        case 'mv-open':
            if (typeof openMVPlayer === 'function') openMVPlayer(target.dataset.id);
            break;
        case 'mv-filter':
            state.mvFilter = target.dataset.filter || 'all';
            if (typeof renderMV === 'function') renderMV();
            break;
        case 'music-add':
            if (typeof openMusicCreateModal === 'function') openMusicCreateModal(null);
            break;
        case 'music-edit':
            if (typeof openMusicCreateModal === 'function') openMusicCreateModal(target.dataset.id);
            break;
        case 'music-delete':
            if (typeof requestDeleteMusic === 'function') requestDeleteMusic(target.dataset.id);
            break;
        case 'music-delete-current': {
            const musicId = state.editingMusic;
            state.editingMusic = null;
            closeModals();
            if (musicId && typeof requestDeleteMusic === 'function') requestDeleteMusic(musicId);
            break;
        }
        case 'music-open':
            if (typeof openMusicPlayer === 'function') openMusicPlayer(target.dataset.id);
            break;
        case 'music-filter':
            state.musicFilter = target.dataset.filter || 'all';
            if (typeof renderMusic === 'function') renderMusic();
            break;
        case 'music-preview':
            if (typeof toggleMusicSynth === 'function') toggleMusicSynth();
            break;
        case 'gallery-add':
            if (typeof openGalleryCreateModal === 'function') openGalleryCreateModal(null);
            break;
        case 'gallery-edit':
            if (typeof openGalleryCreateModal === 'function') openGalleryCreateModal(target.dataset.id);
            break;
        case 'gallery-delete':
            if (typeof requestDeleteGallery === 'function') requestDeleteGallery(target.dataset.id);
            break;
        case 'gallery-delete-current': {
            const galId = state.editingGallery;
            state.editingGallery = null;
            closeModals();
            if (galId && typeof requestDeleteGallery === 'function') requestDeleteGallery(galId);
            break;
        }
        case 'gallery-open':
            if (typeof openGalleryModal === 'function') openGalleryModal(target.dataset.id);
            break;
        case 'gallery-group-filter':
            state.galleryGroupFilter = target.dataset.filter || 'all';
            if (typeof renderGallery === 'function') renderGallery();
            break;
        case 'schedule':
            if (typeof openSchedule === 'function') openSchedule(target.dataset.id);
            break;
        case 'schedule-add':
            if (typeof openScheduleCreateModal === 'function') openScheduleCreateModal(null);
            break;
        case 'schedule-edit':
            if (typeof openScheduleCreateModal === 'function') openScheduleCreateModal(target.dataset.id);
            break;
        case 'schedule-delete':
            if (typeof requestDeleteSchedule === 'function') requestDeleteSchedule(target.dataset.id);
            break;
        case 'schedule-delete-current': {
            const schedId = state.editingSchedule;
            state.editingSchedule = null;
            closeModals();
            if (schedId && typeof requestDeleteSchedule === 'function') requestDeleteSchedule(schedId);
            break;
        }
        case 'news-add':
            if (typeof openNewsCreateModal === 'function') openNewsCreateModal(null);
            break;
        case 'news-edit':
            if (typeof openNewsCreateModal === 'function') openNewsCreateModal(target.dataset.id);
            break;
        case 'news-delete':
            if (typeof requestDeleteNews === 'function') requestDeleteNews(target.dataset.id);
            break;
        case 'news-delete-current': {
            const newsId = state.editingNews;
            state.editingNews = null;
            closeModals();
            if (newsId && typeof requestDeleteNews === 'function') requestDeleteNews(newsId);
            break;
        }
        case 'sched-type':
            state.schedType = 'event';
            if (typeof renderSchedule === 'function') renderSchedule();
            break;
        case 'admin-tab':
            if (typeof setAdminTab === 'function') setAdminTab(target.dataset.tab);
            break;
        case 'slide-add':
            if (typeof openSlideModal === 'function') openSlideModal(null);
            break;
        case 'slide-edit':
            if (typeof openSlideModal === 'function') openSlideModal(Number(target.dataset.index));
            break;
        case 'slide-delete':
            if (typeof requestDeleteSlide === 'function') requestDeleteSlide(Number(target.dataset.index));
            break;
        case 'slide-move':
            if (typeof moveSlide === 'function') moveSlide(Number(target.dataset.index), Number(target.dataset.dir));
            break;
        case 'slide-delete-current':
            closeModals();
            if (state.editingSlide !== null && typeof requestDeleteSlide === 'function') {
                requestDeleteSlide(state.editingSlide);
            }
            break;
        case 'group-add':
            if (typeof openGroupModal === 'function') openGroupModal(null);
            break;
        case 'group-edit':
            if (typeof openGroupModal === 'function') openGroupModal(target.dataset.id);
            break;
        case 'group-delete':
            if (typeof requestDeleteGroup === 'function') requestDeleteGroup(target.dataset.id);
            break;
        case 'group-delete-current': {
            const groupId = state.editingGroup;
            state.editingGroup = null;
            closeModals();
            if (groupId && typeof requestDeleteGroup === 'function') requestDeleteGroup(groupId);
            break;
        }
        case 'member-add':
            if (typeof openMemberEditModal === 'function') openMemberEditModal(null);
            break;
        case 'member-edit':
            if (typeof openMemberEditModal === 'function') openMemberEditModal(target.dataset.id);
            break;
        case 'member-delete':
            if (typeof requestDeleteMember === 'function') requestDeleteMember(target.dataset.id);
            break;
        case 'member-delete-current': {
            const memberId = state.editingMember;
            state.editingMember = null;
            closeModals();
            if (memberId && typeof requestDeleteMember === 'function') requestDeleteMember(memberId);
            break;
        }
        case 'feedback-delete':
            if (typeof requestDeleteFeedback === 'function') requestDeleteFeedback(target.dataset.id);
            break;
        default:
            break;
    }
}

function handleKeydown(event) {
    if (event.key === 'Escape') {
        closeModals();
        closeDrawer();
        closeLangMenu();
        return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
        const action = event.target.closest('[data-act="schedule"]');
        if (action && typeof openSchedule === 'function') {
            event.preventDefault();
            openSchedule(action.dataset.id);
            return;
        }
        const musicAction = event.target.closest('[data-act="music-open"]');
        if (musicAction && typeof openMusicPlayer === 'function') {
            event.preventDefault();
            openMusicPlayer(musicAction.dataset.id);
            return;
        }
    }

    if (document.body.classList.contains('modal-open')) return;
    if (current.view !== 'home' || state.slides.length < 2 || typeof goToSlide !== 'function') return;

    if (event.key === 'ArrowRight') {
        goToSlide((state.slideIndex + 1) % state.slides.length);
    } else if (event.key === 'ArrowLeft') {
        goToSlide((state.slideIndex - 1 + state.slides.length) % state.slides.length);
    }
}

/* ---------- INIT ---------- */
async function init() {
    current.view = (document.body && document.body.dataset.view) || 'home';

    if (current.view === 'admin' && state.role !== 'admin') {
        store.sessionSet(STORAGE.needsLogin, true);
        window.location.href = 'index.html?login=admin';
        return;
    }

    const year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    applyI18n();
    bindEvents();

    if (typeof fetchServerState === 'function') {
        await fetchServerState({ timeoutMs: 8000, refresh: true });
    }

    if (typeof initScheduleDefaults === 'function') initScheduleDefaults();
    syncRoleUI();

    renderCurrent();
    syncHeader();

    if (current.view === 'home' && typeof startHero === 'function') {
        startHero();
    }

    if (typeof startLiveSync === 'function') {
        startLiveSync();
    }

    let needsLogin = store.sessionGet(STORAGE.needsLogin, false);
    try {
        const params = new URLSearchParams(window.location.search);
        if (params.get('login') === 'admin') {
            needsLogin = true;
            if (window.history && window.history.replaceState) {
                window.history.replaceState(null, '', window.location.pathname);
            }
        }
    } catch (error) { /* ignore */ }

    if (needsLogin) {
        store.sessionSet(STORAGE.needsLogin, false);
        toast(t('toast.adminOnly'), 'error');
        renderProfile();
        openModal('profile');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
