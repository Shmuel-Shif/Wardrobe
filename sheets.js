/**
 * sheets.js — Bottom Sheets עם גרירה, spring ו-blur
 */
(function () {
  'use strict';

  const SPRING = 'cubic-bezier(0.34, 1.2, 0.64, 1)';
  const DRAG_CLOSE = 120;

  const sheets = new Map();

  function initSheet(overlay) {
    if (!overlay || sheets.has(overlay.id)) return;

    const sheet = overlay.querySelector('.bottom-sheet');
    if (!sheet) return;

    const handle = sheet.querySelector('.sheet-handle') || sheet;

    const data = {
      overlay,
      sheet,
      handle,
      startY: 0,
      currentY: 0,
      dragging: false,
      height: 0
    };

    const onStart = (y) => {
      data.dragging = true;
      data.startY = y;
      data.currentY = 0;
      data.height = sheet.offsetHeight;
      sheet.style.transition = 'none';
      overlay.classList.add('sheet-dragging');
    };

    const onMove = (y) => {
      if (!data.dragging) return;
      const dy = Math.max(0, y - data.startY);
      data.currentY = dy;
      sheet.style.transform = `translateY(${dy}px)`;
      const opacity = Math.max(0.2, 1 - dy / (data.height || 400));
      overlay.style.setProperty('--sheet-overlay-opacity', opacity);
    };

    const onEnd = () => {
      if (!data.dragging) return;
      data.dragging = false;
      sheet.style.transition = `transform 0.45s ${SPRING}`;
      overlay.classList.remove('sheet-dragging');

      if (data.currentY > DRAG_CLOSE) {
        close(overlay.id);
      } else {
        sheet.style.transform = '';
        overlay.style.removeProperty('--sheet-overlay-opacity');
      }
    };

    const touch = (el, start, move, end) => {
      el.addEventListener('touchstart', e => {
        if (e.target.closest('input, select, textarea, button')) return;
        start(e.touches[0].clientY);
      }, { passive: true });
      el.addEventListener('touchmove', e => {
        if (!data.dragging) return;
        move(e.touches[0].clientY);
      }, { passive: true });
      el.addEventListener('touchend', end, { passive: true });
    };

    touch(handle, onStart, onMove, onEnd);
    touch(sheet, onStart, onMove, onEnd);

    overlay.addEventListener('click', e => {
      if (e.target === overlay) close(overlay.id);
    });

    sheets.set(overlay.id, data);
  }

  function open(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    initSheet(overlay);

    overlay.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      overlay.classList.add('visible');
      const sheet = overlay.querySelector('.bottom-sheet');
      if (sheet) {
        sheet.style.transform = '';
        sheet.style.transition = `transform 0.5s ${SPRING}`;
      }
    });

    if (navigator.vibrate) navigator.vibrate(8);
  }

  function close(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;

    overlay.classList.remove('visible');
    const sheet = overlay.querySelector('.bottom-sheet');
    if (sheet) {
      sheet.style.transition = `transform 0.35s ${SPRING}`;
      sheet.style.transform = '';
    }
    overlay.style.removeProperty('--sheet-overlay-opacity');

    setTimeout(() => {
      overlay.hidden = true;
      document.body.classList.remove('modal-open');
    }, 380);
  }

  function initAll() {
    document.querySelectorAll('.modal-overlay').forEach(initSheet);
  }

  window.SheetManager = { initAll, open, close };
})();
