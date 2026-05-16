/**
 * gestures.js — מחוות מגע: swipe, pull-to-refresh, feedback
 */
(function () {
  'use strict';

  const NAV_PAGES = ['home', 'wardrobe', 'look', 'inspiration', 'profile'];

  function haptic(ms = 10) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }

  function initTouchFeedback() {
    document.addEventListener('touchstart', e => {
      const t = e.target.closest('.btn, .nav-item, .quick-action, .category-tab, .clothing-card, .inspo-card, .chip, .menu-item, .fab');
      if (t) t.classList.add('touch-active');
    }, { passive: true });
    document.addEventListener('touchend', () => {
      document.querySelectorAll('.touch-active').forEach(el => el.classList.remove('touch-active'));
    }, { passive: true });
  }

  function initPullToRefresh(container, onRefresh) {
    if (!container) return;

    const indicator = container.querySelector('.pull-refresh');
    const spinner = indicator?.querySelector('.pull-spinner');
    let startY = 0;
    let pulling = false;

    container.addEventListener('touchstart', e => {
      if (container.scrollTop <= 0) startY = e.touches[0].clientY;
    }, { passive: true });

    container.addEventListener('touchmove', e => {
      const diff = e.touches[0].clientY - startY;
      if (diff > 0 && container.scrollTop <= 0 && diff < 140) {
        pulling = true;
        const p = Math.min(diff / 80, 1);
        if (indicator) {
          indicator.style.setProperty('--pull', p);
          indicator.classList.toggle('pulling', diff > 24);
          indicator.classList.toggle('ready', diff > 72);
        }
        if (diff > 10 && diff < 100) e.preventDefault();
      }
    }, { passive: false });

    container.addEventListener('touchend', async () => {
      if (!pulling) return;
      const ready = indicator?.classList.contains('ready');
      indicator?.classList.remove('pulling', 'ready');
      indicator?.style.removeProperty('--pull');

      if (ready) {
        indicator?.classList.add('refreshing');
        spinner?.classList.add('spin');
        haptic(12);
        await onRefresh();
        indicator?.classList.remove('refreshing');
        spinner?.classList.remove('spin');
      }
      pulling = false;
    }, { passive: true });
  }

  function initNavSwipe(getPage, navigateTo) {
    const main = document.getElementById('main-content');
    if (!main) return;

    let sx = 0, sy = 0, tracking = false;

    main.addEventListener('touchstart', e => {
      if (document.querySelector('.page-sub.active')) return;
      if (document.querySelector('.modal-overlay.visible')) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    main.addEventListener('touchend', e => {
      if (!tracking) return;
      tracking = false;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx)) return;

      const cur = getPage();
      const idx = NAV_PAGES.indexOf(cur);
      if (idx < 0) return;

      /* RTL: החלקה ימינה = עמוד הבא בניווט */
      if (dx > 70 && idx < NAV_PAGES.length - 1) {
        navigateTo(NAV_PAGES[idx + 1]);
        haptic(8);
      } else if (dx < -70 && idx > 0) {
        navigateTo(NAV_PAGES[idx - 1]);
        haptic(8);
      }
    }, { passive: true });
  }

  function initSwipeBack(getSubPage, onBack) {
    const main = document.getElementById('main-content');
    if (!main) return;

    let sx = 0;
    main.addEventListener('touchstart', e => {
      if (!getSubPage()) return;
      sx = e.touches[0].clientX;
    }, { passive: true });

    main.addEventListener('touchend', e => {
      if (!getSubPage()) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (dx < -80) {
        onBack();
        haptic(10);
      }
    }, { passive: true });
  }

  window.GestureManager = {
    initTouchFeedback,
    initPullToRefresh,
    initNavSwipe,
    initSwipeBack,
    haptic,
    NAV_PAGES
  };
})();
