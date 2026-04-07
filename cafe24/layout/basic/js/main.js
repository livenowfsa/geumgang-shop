// main.js

/* ----------------------------------------------------------
   LAZY BACKGROUND IMAGES
   - .hero__slide[data-bg] : 화면 밖(수평)이므로 requestIdleCallback으로 지연 로드
   - 그 외 [data-bg]       : IntersectionObserver로 뷰포트 진입 시 로드
   ---------------------------------------------------------- */
(function () {
  const allLazy = document.querySelectorAll('[data-bg]');
  if (!allLazy.length) return;

  // 히어로 슬라이드 2–6: 슬라이더 밖에 있으므로 IO 대신 idle 시 로드
  const heroLazy = document.querySelectorAll('.hero__slide[data-bg]');
  const loadHeroSlides = () => {
    heroLazy.forEach(el => {
      el.style.backgroundImage = `url('${el.dataset.bg}')`;
    });
  };
  if ('requestIdleCallback' in window) {
    requestIdleCallback(loadHeroSlides, { timeout: 2000 });
  } else {
    setTimeout(loadHeroSlides, 300);
  }

  // 나머지 [data-bg]: IntersectionObserver
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.backgroundImage = `url('${el.dataset.bg}')`;
      obs.unobserve(el);
    });
  }, { rootMargin: '200px 0px' });

  allLazy.forEach(el => {
    if (!el.closest('.hero__track')) io.observe(el);
  });
}());

/* ----------------------------------------------------------
   NAV: 스크롤 시 shadow
   ---------------------------------------------------------- */
const nav = document.querySelector('.nav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 0);
});

/* ----------------------------------------------------------
   NAV: 검색창 (전체 바 전환)
   ---------------------------------------------------------- */
(function () {
  const nav        = document.querySelector('.nav');
  const searchBtns = document.querySelectorAll('.nav__icon-btn[aria-label="검색"]');
  const searchBar  = document.querySelector('.nav__search-bar');
  const searchInput = document.querySelector('.nav__search-input');
  const searchClose = document.querySelector('.nav__search-close');
  if (!searchBtns.length || !searchBar) return;

  function openSearch() {
    nav.classList.add('is-search');
    searchBar.setAttribute('aria-hidden', 'false');
    // transition 끝난 후 focus
    setTimeout(() => searchInput.focus(), 180);
  }

  function closeSearch() {
    nav.classList.remove('is-search');
    searchBar.setAttribute('aria-hidden', 'true');
    searchInput.value = '';
  }

  searchBtns.forEach(btn => btn.addEventListener('click', e => { e.stopPropagation(); openSearch(); }));
  searchClose.addEventListener('click', closeSearch);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeSearch();
  });

  document.addEventListener('click', e => {
    if (nav.classList.contains('is-search') &&
        !e.target.closest('.nav__search-bar') &&
        !e.target.closest('.nav__icon-btn[aria-label="검색"]')) {
      closeSearch();
    }
  });
}());

/* ----------------------------------------------------------
   NAV: 햄버거 토글
   ---------------------------------------------------------- */
const hamburger = document.querySelector('.nav__hamburger');
const drawer    = document.querySelector('.nav__drawer');

hamburger.addEventListener('click', () => {
  const isOpen = hamburger.classList.toggle('is-open');
  drawer.classList.toggle('is-open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
  drawer.setAttribute('aria-hidden', !isOpen);
});

// 드로어 링크 클릭 시 닫기
drawer.querySelectorAll('.nav__drawer-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('is-open');
    drawer.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', false);
    drawer.setAttribute('aria-hidden', true);
  });
});

/* ----------------------------------------------------------
   HERO SLIDER
   ---------------------------------------------------------- */
(function () {
  const track  = document.querySelector('.hero__track');
  if (!track) return;

  const dots   = document.querySelectorAll('.hero__dot');
  const slides = document.querySelectorAll('.hero__slide');
  const total  = slides.length;
  let current  = 0;
  let autoTimer;

  const FADE_OUT_MS = 900;

  function goTo(index) {
    const prevIdx = current;
    current = (index + total) % total;

    // 도트 즉시 업데이트
    dots.forEach(d => d.classList.remove('is-active'));
    dots[current].classList.add('is-active');

    // 다음 슬라이드를 아래 레이어에 즉시 노출 (빈 배경 차단)
    slides[current].classList.add('is-next');

    // 현재 슬라이드 최상위에서 fade out
    slides[prevIdx].classList.add('is-leaving');
    slides[prevIdx].classList.remove('is-active');

    // fade out 완료 후 상태 정리
    setTimeout(() => {
      slides[prevIdx].classList.remove('is-leaving');
      slides[current].classList.remove('is-next');
      slides[current].classList.add('is-active');
    }, FADE_OUT_MS);
  }

  function startAuto() {
    autoTimer = setInterval(() => goTo(current + 1), 7000);
  }

  function resetAuto() {
    clearInterval(autoTimer);
    startAuto();
  }

  document.querySelector('.hero__arrow--prev').addEventListener('click', () => { goTo(current - 1); resetAuto(); });
  document.querySelector('.hero__arrow--next').addEventListener('click', () => { goTo(current + 1); resetAuto(); });

  dots.forEach(dot => {
    dot.addEventListener('click', () => { goTo(+dot.dataset.dot); resetAuto(); });
  });

  let touchStartX = 0;
  track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); resetAuto(); }
  });

  startAuto();
}());

/* ----------------------------------------------------------
   CURATING SLIDER (무한 우측 자동 슬라이드)
   ---------------------------------------------------------- */
(function () {
  const curTrack   = document.querySelector('.curating__track');
  if (!curTrack) return;

  const slides     = Array.from(curTrack.querySelectorAll('.curating__slide'));
  const curTotal   = slides.length;
  const curCurrent = document.querySelector('.curating__current');
  let curIdx  = 0;
  let isAnimating = false;

  // --- 핫스팟 초기화 ---
  function initHotspots() {
    // 모바일: 핫스팟 X위치에 따라 툴팁 좌/우 정렬
    document.querySelectorAll('.curating__hs-wrap').forEach(wrap => {
      const x = parseFloat(wrap.style.getPropertyValue('--hs-x')) || 50;
      if (x < 50) wrap.setAttribute('data-tip-dir', 'left');
    });

    document.querySelectorAll('.curating__hs-wrap').forEach(wrap => {
      let leaveTimer;

      const show = () => {
        clearTimeout(leaveTimer);
        document.querySelectorAll('.curating__hs-wrap').forEach(w => { if (w !== wrap) w.classList.remove('is-active'); });
        wrap.classList.add('is-active');
      };
      const hide = () => { leaveTimer = setTimeout(() => wrap.classList.remove('is-active'), 150); };

      wrap.addEventListener('mouseenter', show);
      wrap.addEventListener('mouseleave', hide);

      const tooltip = wrap.querySelector('.curating__hotspot-tooltip');
      if (tooltip) {
        tooltip.addEventListener('mouseenter', () => clearTimeout(leaveTimer));
        tooltip.addEventListener('mouseleave', hide);
      }

      wrap.querySelector('.curating__hotspot').addEventListener('touchend', e => {
        e.preventDefault();
        e.stopPropagation();
        const isActive = wrap.classList.contains('is-active');
        document.querySelectorAll('.curating__hs-wrap').forEach(w => w.classList.remove('is-active'));
        if (!isActive) wrap.classList.add('is-active');
      });
    });
  }
  initHotspots();

  // --- 슬라이드 이동 (복제 없이 래핑) ---
  function curGoTo(index) {
    if (isAnimating) return;
    const prevIdx = curIdx;
    curIdx = ((index % curTotal) + curTotal) % curTotal;
    // 이동 전: 이전+다음 슬라이드 모두 보이게
    slides[prevIdx].classList.add('is-current');
    slides[curIdx].classList.add('is-current');
    curTrack.style.transform = `translateX(-${curIdx * 100}%)`;
    curCurrent.textContent = String(curIdx + 1).padStart(2, '0');
    isAnimating = true;
  }
  slides[0].classList.add('is-current');

  curTrack.addEventListener('transitionend', () => {
    // 이동 완료 후: 현재 슬라이드만 남기기
    slides.forEach((s, i) => s.classList.toggle('is-current', i === curIdx));
    isAnimating = false;
  });

  // --- 화살표 ---
  const prevBtn = document.querySelector('.curating__arrow--prev');
  const nextBtn = document.querySelector('.curating__arrow--next');
  if (prevBtn) prevBtn.addEventListener('click', () => { curGoTo(curIdx - 1); });
  if (nextBtn) nextBtn.addEventListener('click', () => { curGoTo(curIdx + 1); });

  // 찜 버튼 (이벤트 위임)
  curTrack.addEventListener('click', e => {
    const btn = e.target.closest('.tooltip__wish');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    btn.classList.toggle('is-wished');
    btn.setAttribute('aria-label', btn.classList.contains('is-wished') ? '찜 해제' : '찜하기');
  });

  // 바깥 클릭 시 닫기
  document.addEventListener('click', e => {
    if (!e.target.closest('.curating__hs-wrap')) {
      document.querySelectorAll('.curating__hs-wrap').forEach(w => w.classList.remove('is-active'));
    }
  });

  // 터치 스와이프
  let curTouchX = 0, curTouchY = 0;
  curTrack.addEventListener('touchstart', e => {
    if (e.target.closest('.curating__hs-wrap')) return;
    curTouchX = e.touches[0].clientX;
    curTouchY = e.touches[0].clientY;
  }, { passive: true });
  curTrack.addEventListener('touchend', e => {
    if (e.target.closest('.curating__hs-wrap')) return;
    const diffX = curTouchX - e.changedTouches[0].clientX;
    const diffY = curTouchY - e.changedTouches[0].clientY;
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 10) {
      curGoTo(diffX > 0 ? curIdx + 1 : curIdx - 1);
    }
  });
}());

/* ----------------------------------------------------------
   COLLECTION SLIDER
   ---------------------------------------------------------- */
(function () {
  const viewport     = document.querySelector('.collection__slider-viewport');
  if (!viewport) return;

  const track        = viewport.querySelector('.collection__slider-track');
  const cards        = track.querySelectorAll('.card');
  const prevBtn      = document.querySelector('.collection__arrow--prev');
  const nextBtn      = document.querySelector('.collection__arrow--next');
  const progressBar  = document.querySelector('.collection__progress-bar');

  function getVisible() {
    return window.innerWidth < 768 ? 2 : 4;
  }

  function getGap() {
    return parseFloat(getComputedStyle(track).columnGap) || 32;
  }

  function setCardWidths() {
    const visible = getVisible();
    const gap     = getGap();
    const cardW   = (viewport.offsetWidth - gap * (visible - 1)) / visible;
    cards.forEach(card => { card.style.flex = `0 0 ${cardW}px`; });
  }

  function updateArrows() {
    const sl    = viewport.scrollLeft;
    const maxSl = viewport.scrollWidth - viewport.clientWidth;
    prevBtn.disabled = sl <= 1;
    nextBtn.disabled = sl >= maxSl - 1;
  }

  let rafId = null;
  function updateProgress() {
    if (!progressBar) return;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      const sl    = viewport.scrollLeft;
      const maxSl = viewport.scrollWidth - viewport.clientWidth;
      const pct   = maxSl > 0 ? (sl / maxSl) * 100 : 0;
      progressBar.style.width = pct + '%';
      rafId = null;
    });
  }

  function scrollByOne(dir) {
    const gap   = getGap();
    const cardW = parseFloat(cards[0].style.flex.split(' ')[2]) || cards[0].offsetWidth;
    viewport.scrollBy({ left: dir * (cardW + gap), behavior: 'smooth' });
  }

  prevBtn.addEventListener('click', () => scrollByOne(-1));
  nextBtn.addEventListener('click', () => scrollByOne(1));
  viewport.addEventListener('scroll', () => { updateArrows(); updateProgress(); }, { passive: true });

  setCardWidths();
  updateArrows();
  updateProgress();
  window.addEventListener('resize', () => { setCardWidths(); updateArrows(); updateProgress(); });
}());

/* ----------------------------------------------------------
   WISHLIST (찜하기)
   ---------------------------------------------------------- */
document.querySelectorAll('.card__wish').forEach(btn => {
  btn.addEventListener('click', () => {
    const wished = btn.classList.toggle('is-wished');
    btn.setAttribute('aria-label', wished ? '찜 해제' : '찜하기');
  });
});

/* ----------------------------------------------------------
   STORY FILTER (story.html) — 인라인 탭 필터
   ---------------------------------------------------------- */
(function () {
  const tabs  = document.querySelectorAll('.story-filter-tab');
  if (!tabs.length) return;
  const cards = document.querySelectorAll('.story-card[data-type]');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const type = tab.dataset.type;
      cards.forEach(card => {
        card.classList.toggle('is-hidden', !!type && card.dataset.type !== type);
      });
    });
  });
}());

/* ----------------------------------------------------------
   TRANSLATE BUTTON: KO ↔ EN (임시 비활성화)
   ---------------------------------------------------------- */
/*
const langBtn   = document.querySelector('.nav__lang');
let   isEnglish = false;

langBtn.addEventListener('click', () => {
  // 위젯이 아직 초기화 안 됐을 수 있으므로 재시도
  const tryTranslate = (attempt = 0) => {
    const select = document.querySelector('.goog-te-combo');
    if (!select && attempt < 10) {
      setTimeout(() => tryTranslate(attempt + 1), 300);
      return;
    }
    if (!select) return;

    if (!isEnglish) {
      select.value = 'en';
      select.dispatchEvent(new Event('change'));
      langBtn.textContent = 'EN';
      isEnglish = true;
    } else {
      // 원문 복원
      const restore = document.querySelector('.goog-te-menu-value') ||
                      document.querySelector('#\:1\.restore');
      if (restore) restore.click();
      // fallback: value 초기화
      select.value = '';
      select.dispatchEvent(new Event('change'));
      langBtn.textContent = 'KO';
      isEnglish = false;
    }
  };
  tryTranslate();
});
*/
