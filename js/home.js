/* =====================================================
   HOME — Hero Slider & Thumbnails
   ===================================================== */

const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

function renderHero() {
    const media = $('#hero-media');
    const thumbs = $('#hero-thumbs');
    if (!media || !thumbs) return;

    if (!state.slides.length) {
        media.innerHTML = '';
        thumbs.innerHTML = '';
        const title = $('#hero-title');
        const tagline = $('#hero-tagline');
        const cta = $('#hero-cta');
        if (title) title.textContent = 'ChikDol';
        if (tagline) tagline.textContent = t('admin.noSlides');
        if (cta) cta.classList.add('hidden');
        const indexEl = $('#hero-index');
        const totalEl = $('#hero-total');
        if (indexEl) indexEl.textContent = '00';
        if (totalEl) totalEl.textContent = '00';
        stopHero();
        return;
    }

    const cta = $('#hero-cta');
    if (cta) cta.classList.remove('hidden');

    state.slideIndex = clamp(state.slideIndex, 0, state.slides.length - 1);

    media.innerHTML = state.slides.map(function (slide, index) {
        return '<img src="' + esc(slide.image) + '" alt="" class="' + (index === state.slideIndex ? 'is-active' : '') +
            '" loading="' + (index === 0 ? 'eager' : 'lazy') + '" onerror="this.onerror=null;this.src=\'' + FALLBACK('ChikDol', 1800, 1000) + '\'">';
    }).join('');

    thumbs.innerHTML = state.slides.map(function (slide, index) {
        const active = index === state.slideIndex;
        return '<button class="thumb ' + (active ? 'is-active' : '') + '" type="button" role="tab" data-act="slide" data-index="' + index +
            '" aria-label="Slide ' + (index + 1) + '" aria-selected="' + (active ? 'true' : 'false') + '">' +
            '<img src="' + esc(slide.image) + '" alt="" loading="lazy" onerror="this.onerror=null;this.src=\'' + FALLBACK('ChikDol', 480, 270) + '\'">' +
            '</button>';
    }).join('');

    applyHeroSlide();
}

function applyHeroSlide() {
    if (!state.slides.length) return;
    const slide = state.slides[state.slideIndex];
    const group = getGroup(slide.groupId);
    const title = $('#hero-title');
    const tagline = $('#hero-tagline');
    const cta = $('#hero-cta');

    if (title) title.textContent = group ? group.name : 'ChikDol';
    if (tagline) tagline.textContent = L(slide.tagline) || (group ? L(group.tagline) : '');
    if (cta) {
        if (group) {
            cta.href = 'group.html?id=' + group.id;
            cta.dataset.act = 'open-group';
            cta.dataset.id = group.id;
            cta.classList.remove('hidden');
        } else {
            cta.classList.add('hidden');
        }
    }

    $$('#hero-media img').forEach(function (img, index) {
        img.classList.toggle('is-active', index === state.slideIndex);
    });
    $$('#hero-thumbs .thumb').forEach(function (btn, index) {
        btn.classList.toggle('is-active', index === state.slideIndex);
        btn.setAttribute('aria-selected', index === state.slideIndex ? 'true' : 'false');
    });

    const indexEl = $('#hero-index');
    const totalEl = $('#hero-total');
    if (indexEl) indexEl.textContent = String(state.slideIndex + 1).padStart(2, '0');
    if (totalEl) totalEl.textContent = String(state.slides.length).padStart(2, '0');

    const copy = $('#hero-copy');
    if (copy) {
        copy.classList.remove('swap');
        void copy.offsetWidth;
        copy.classList.add('swap');
    }
}

function startHero() {
    stopHero();
    if (reduceMotion || state.slides.length < 2) return;
    state.heroTimer = window.setInterval(function () {
        state.slideIndex = (state.slideIndex + 1) % state.slides.length;
        applyHeroSlide();
    }, 6500);
}

function stopHero() {
    if (state.heroTimer) {
        window.clearInterval(state.heroTimer);
        state.heroTimer = null;
    }
}

function goToSlide(index) {
    if (!state.slides.length) return;
    state.slideIndex = clamp(index, 0, state.slides.length - 1);
    applyHeroSlide();
    startHero();
}
