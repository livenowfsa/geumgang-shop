// main.js

/* ----------------------------------------------------------
   NAV: 스크롤 시 shadow
   ---------------------------------------------------------- */
const nav = document.querySelector('.nav');

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 0);
});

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
const track  = document.querySelector('.hero__track');
const dots   = document.querySelectorAll('.hero__dot');
const slides = document.querySelectorAll('.hero__slide');
const total  = slides.length;
let current  = 0;
let autoTimer;

function goTo(index) {
  current = (index + total) % total;
  track.style.transform = `translateX(-${current * 100}%)`;
  dots.forEach(d => d.classList.remove('is-active'));
  dots[current].classList.add('is-active');
}

function startAuto() {
  autoTimer = setInterval(() => goTo(current + 1), 5000);
}

function resetAuto() {
  clearInterval(autoTimer);
  startAuto();
}

// 화살표
document.querySelector('.hero__arrow--prev').addEventListener('click', () => { goTo(current - 1); resetAuto(); });
document.querySelector('.hero__arrow--next').addEventListener('click', () => { goTo(current + 1); resetAuto(); });

// dots
dots.forEach(dot => {
  dot.addEventListener('click', () => { goTo(+dot.dataset.dot); resetAuto(); });
});

// 터치 스와이프 (모바일)
let touchStartX = 0;
track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
track.addEventListener('touchend', e => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); resetAuto(); }
});

startAuto();

/* ----------------------------------------------------------
   CURATING SLIDER (수동)
   ---------------------------------------------------------- */
const curTrack   = document.querySelector('.curating__track');
const curTotal   = document.querySelectorAll('.curating__slide').length;
const curCurrent = document.querySelector('.curating__current');
let curIdx = 0;

function curGoTo(index) {
  curIdx = (index + curTotal) % curTotal;
  curTrack.style.transform = `translateX(-${curIdx * 100}%)`;
  curCurrent.textContent = String(curIdx + 1).padStart(2, '0');
}

document.querySelector('.curating__arrow--prev').addEventListener('click', () => curGoTo(curIdx - 1));
document.querySelector('.curating__arrow--next').addEventListener('click', () => curGoTo(curIdx + 1));

// 터치 스와이프
let curTouchX = 0;
curTrack.addEventListener('touchstart', e => { curTouchX = e.touches[0].clientX; }, { passive: true });
curTrack.addEventListener('touchend', e => {
  const diff = curTouchX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) curGoTo(diff > 0 ? curIdx + 1 : curIdx - 1);
});

/* ----------------------------------------------------------
   TRANSLATE BUTTON: KO ↔ EN
   ---------------------------------------------------------- */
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
