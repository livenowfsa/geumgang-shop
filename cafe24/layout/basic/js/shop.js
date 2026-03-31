/* ============================================================
   shop.js — 상품 리스트 페이지 인터랙션
   ============================================================ */

(function () {
  'use strict';

  // ── 카테고리 탭 / 컬렉션 체크박스 필터 ────────────────────
  const allBtn  = document.querySelector('.shop-tabs__btn[data-cat="all"]');
  const checks  = document.querySelectorAll('.shop-tabs__check');
  const cards   = document.querySelectorAll('.shop-card');

  if (checks.length) {
    // 컬렉션 페이지: 체크박스 필터 모드
    function applyFilter() {
      const active = [...checks].filter(c => c.checked).map(c => c.dataset.cat);
      if (active.length === 0) {
        if (allBtn) allBtn.classList.add('is-active');
        cards.forEach(card => { card.style.display = ''; });
      } else {
        if (allBtn) allBtn.classList.remove('is-active');
        cards.forEach(card => {
          card.style.display = active.includes(card.dataset.cat) ? '' : 'none';
        });
      }
    }

    checks.forEach(c => c.addEventListener('change', applyFilter));

    if (allBtn) {
      allBtn.addEventListener('click', () => {
        checks.forEach(c => { c.checked = false; });
        applyFilter();
      });
    }
  } else {
    // 기존 탭 버튼 모드
    const tabBtns = document.querySelectorAll('.shop-tabs__btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
      });
    });
  }


  // ── 필터 드로어 ──────────────────────────────────────────
  const filterBtns = document.querySelectorAll('.shop-bar__filter-btn');
  const filterPanel = document.querySelector('.shop-filter-panel');
  const filterOverlay = document.querySelector('.shop-filter-overlay');
  const filterClose = document.querySelector('.shop-filter-panel__close');

  function openFilter(btn) {
    filterBtns.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-expanded', 'false'); });
    btn.classList.add('is-active');
    btn.setAttribute('aria-expanded', 'true');
    filterPanel.classList.add('is-open');
    filterPanel.setAttribute('aria-hidden', 'false');
    filterOverlay.classList.add('is-open');
  }

  function closeFilter() {
    filterBtns.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-expanded', 'false'); });
    filterPanel.classList.remove('is-open');
    filterPanel.setAttribute('aria-hidden', 'true');
    filterOverlay.classList.remove('is-open');
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.contains('is-active') ? closeFilter() : openFilter(btn);
    });
  });

  if (filterClose) filterClose.addEventListener('click', closeFilter);
  if (filterOverlay) filterOverlay.addEventListener('click', closeFilter);


  // ── RESET 버튼 ──────────────────────────────────────────
  const resetBtn = document.querySelector('.shop-filter-panel__reset');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      document.querySelectorAll('.shop-filter-panel__item input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
      });
    });
  }


  // ── 찜하기 버튼 ─────────────────────────────────────────
  document.querySelectorAll('.shop-card__wish').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      btn.classList.toggle('is-wished');
      btn.setAttribute('aria-label', btn.classList.contains('is-wished') ? '찜 해제' : '찜하기');
    });
  });


  // ── 페이지네이션 ─────────────────────────────────────────
  const pages = document.querySelectorAll('.shop-pagination__page');
  const prevBtn = document.querySelector('.shop-pagination__btn--prev');
  const nextBtn = document.querySelector('.shop-pagination__btn--next');

  function setActivePage(idx) {
    pages.forEach((p, i) => {
      p.classList.toggle('is-active', i === idx);
      p.setAttribute('aria-current', i === idx ? 'page' : 'false');
    });
    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === pages.length - 1;
  }

  pages.forEach((p, i) => p.addEventListener('click', () => setActivePage(i)));

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const cur = [...pages].findIndex(p => p.classList.contains('is-active'));
      if (cur > 0) setActivePage(cur - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const cur = [...pages].findIndex(p => p.classList.contains('is-active'));
      if (cur < pages.length - 1) setActivePage(cur + 1);
    });
  }

})();
