/* ============================================================
   product.js — 상품 상세 페이지 인터랙션
   ============================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------
     갤러리 썸네일 클릭 → 메인 이미지 교체
  ---------------------------------------------------------- */
  const mainImg  = document.getElementById('pdp-main-img');
  const thumbs   = document.querySelectorAll('.pdp-gallery__thumb');

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => {
      const src = thumb.dataset.src;
      if (!src || !mainImg) return;

      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.src = src;
        mainImg.style.opacity = '1';
      }, 150);

      thumbs.forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-pressed', 'false');
      });
      thumb.classList.add('is-active');
      thumb.setAttribute('aria-pressed', 'true');
    });
  });


  /* ----------------------------------------------------------
     색상 옵션 선택 토글
  ---------------------------------------------------------- */
  const optionBtns = document.querySelectorAll('.pdp-option__btn');

  optionBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      optionBtns.forEach(b => {
        b.classList.remove('is-selected');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-selected');
      btn.setAttribute('aria-pressed', 'true');
    });
  });


  /* ----------------------------------------------------------
     수량 +/-
  ---------------------------------------------------------- */
  const qtyVal   = document.getElementById('qty-val');
  const qtyMinus = document.getElementById('qty-minus');
  const qtyPlus  = document.getElementById('qty-plus');

  if (qtyVal && qtyMinus && qtyPlus) {
    let qty = 1;

    qtyMinus.addEventListener('click', () => {
      if (qty <= 1) return;
      qty--;
      qtyVal.textContent = qty;
    });

    qtyPlus.addEventListener('click', () => {
      qty++;
      qtyVal.textContent = qty;
    });
  }


  /* ----------------------------------------------------------
     아코디언
  ---------------------------------------------------------- */
  const triggers = document.querySelectorAll('.pdp-accordion__trigger');

  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      const body   = trigger.nextElementSibling;

      // 다른 항목 닫기
      triggers.forEach(t => {
        t.setAttribute('aria-expanded', 'false');
        const b = t.nextElementSibling;
        if (b) b.hidden = true;
      });

      // 현재 항목 토글
      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        if (body) body.hidden = false;
      }
    });
  });

})();
