/**
 * dragdrop.js — גרירה ושחרור למובייל (יצירת לוק)
 */

const ZONE_CATEGORY_MAP = {
  top: ['חולצות', 'שמלות'],
  bottom: ['חצאיות', 'שמלות'],
  shoes: ['נעליים'],
  accessory: ['תיקים', 'אקססוריז']
};

const ZONE_POSITIONS = {
  top: { top: '20%', left: '50%', transform: 'translateX(-50%)' },
  bottom: { top: '48%', left: '50%', transform: 'translateX(-50%)' },
  shoes: { bottom: '10%', left: '50%', transform: 'translateX(-50%)' },
  accessory: { top: '10%', left: '50%', transform: 'translateX(-50%)' }
};

class LookDragDrop {
  constructor(options) {
    this.paletteEl = options.paletteEl;
    this.placedEl = options.placedEl;
    this.zonesEl = options.zonesEl;
    this.clothes = options.clothes || [];
    this.onPlacedChange = options.onPlacedChange || (() => {});

    this.placed = {};
    this.dragState = null;
    this.ghost = null;

    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
  }

  /** רינדור פלטת בגדים */
  renderPalette(clothes) {
    this.clothes = clothes;
    this.paletteEl.innerHTML = '';

    if (!clothes.length) {
      this.paletteEl.innerHTML = '<p style="padding:12px;color:#6b6b6b;font-size:0.85rem;white-space:nowrap">אין בגדים — הוסיפי לארון</p>';
      return;
    }

    clothes.forEach(item => {
      const el = document.createElement('div');
      el.className = 'palette-item';
      el.dataset.id = item.id;
      el.innerHTML = `<img src="${item.image}" alt="${item.name}" draggable="false">`;
      el.addEventListener('touchstart', this._onTouchStart, { passive: false });
      this.paletteEl.appendChild(el);
    });
  }

  /** התחלת גרירה */
  _onTouchStart(e) {
    const target = e.target.closest('.palette-item');
    if (!target) return;

    const id = target.dataset.id;
    const item = this.clothes.find(c => c.id === id);
    if (!item) return;

    e.preventDefault();
    const touch = e.touches[0];

    this.dragState = {
      item,
      sourceEl: target,
      startX: touch.clientX,
      startY: touch.clientY,
      fromPalette: true
    };

    target.classList.add('dragging');
    this._createGhost(item, touch.clientX, touch.clientY);

    document.addEventListener('touchmove', this._onTouchMove, { passive: false });
    document.addEventListener('touchend', this._onTouchEnd);
    document.addEventListener('touchcancel', this._onTouchEnd);
  }

  /** גרירת פריט ממוקם */
  enablePlacedDrag(el, item, zone) {
    el.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.dragState = {
        item,
        zone,
        sourceEl: el,
        startX: touch.clientX,
        startY: touch.clientY,
        fromPalette: false
      };
      el.style.opacity = '0.4';
      this._createGhost(item, touch.clientX, touch.clientY);
      document.addEventListener('touchmove', this._onTouchMove, { passive: false });
      document.addEventListener('touchend', this._onTouchEnd);
    }, { passive: false });
  }

  _createGhost(item, x, y) {
    this.ghost = document.createElement('div');
    this.ghost.className = 'drag-ghost';
    this.ghost.innerHTML = `<img src="${item.image}" alt="">`;
    this.ghost.style.left = x + 'px';
    this.ghost.style.top = y + 'px';
    document.body.appendChild(this.ghost);
  }

  _onTouchMove(e) {
    if (!this.dragState || !this.ghost) return;
    e.preventDefault();

    const touch = e.touches[0];
    this.ghost.style.left = touch.clientX + 'px';
    this.ghost.style.top = touch.clientY + 'px';

    this._highlightZone(touch.clientX, touch.clientY);
  }

  _onTouchEnd(e) {
    if (!this.dragState) return;

    const touch = e.changedTouches[0];
    const zone = this._getZoneAt(touch.clientX, touch.clientY);
    const { item, sourceEl, fromPalette, zone: oldZone } = this.dragState;

    if (zone && this._canPlaceInZone(item, zone)) {
      if (fromPalette) {
        sourceEl.style.opacity = '0.5';
      } else {
        sourceEl.remove();
        delete this.placed[oldZone];
      }
      this._placeItem(item, zone);
      this._vibrate(30);
    } else if (!fromPalette) {
      sourceEl.style.opacity = '1';
    }

    if (sourceEl) {
      sourceEl.classList.remove('dragging');
      if (fromPalette) sourceEl.style.opacity = '';
    }

    this._clearHighlight();
    this._removeGhost();
    this.dragState = null;

    document.removeEventListener('touchmove', this._onTouchMove);
    document.removeEventListener('touchend', this._onTouchEnd);
    document.removeEventListener('touchcancel', this._onTouchEnd);

    this.onPlacedChange(this.getPlacedItems());
  }

  _getZoneAt(x, y) {
    const zones = this.zonesEl.querySelectorAll('.drop-zone');
    for (const z of zones) {
      const rect = z.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return z.dataset.zone;
      }
    }
    return null;
  }

  _highlightZone(x, y) {
    this._clearHighlight();
    const zone = this._getZoneAt(x, y);
    if (zone) {
      const el = this.zonesEl.querySelector(`[data-zone="${zone}"]`);
      el?.classList.add('highlight');
    }
  }

  _clearHighlight() {
    this.zonesEl.querySelectorAll('.drop-zone').forEach(z => z.classList.remove('highlight'));
  }

  _canPlaceInZone(item, zone) {
    const allowed = ZONE_CATEGORY_MAP[zone] || [];
    return allowed.includes(item.category);
  }

  _placeItem(item, zone) {
    this.placed[zone] = item;

    const existing = this.placedEl.querySelector(`[data-zone="${zone}"]`);
    if (existing) existing.remove();

    const el = document.createElement('div');
    el.className = 'placed-item';
    el.dataset.zone = zone;
    el.dataset.id = item.id;
    const pos = ZONE_POSITIONS[zone];
    Object.assign(el.style, pos);
    el.innerHTML = `<img src="${item.image}" alt="${item.name}">`;

    this.placedEl.appendChild(el);
    this.enablePlacedDrag(el, item, zone);

    el.animate([
      { transform: pos.transform + ' scale(0.5)', opacity: 0 },
      { transform: pos.transform + ' scale(1)', opacity: 1 }
    ], { duration: 350, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
  }

  _removeGhost() {
    this.ghost?.remove();
    this.ghost = null;
  }

  _vibrate(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }

  getPlacedItems() {
    return Object.entries(this.placed).map(([zone, item]) => ({ zone, ...item }));
  }

  clear() {
    this.placed = {};
    this.placedEl.innerHTML = '';
  }

  loadLook(items) {
    this.clear();
    items.forEach(({ zone, id }) => {
      const item = this.clothes.find(c => c.id === id);
      if (item && zone) this._placeItem(item, zone);
    });
  }
}

window.LookDragDrop = LookDragDrop;
