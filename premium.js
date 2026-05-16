/**
 * premium.js — חוויית משתמש פרימיום
 */
(function () {
  'use strict';

  const LS = {
    settings: 'closetai_settings',
    stats: 'closetai_stats',
    achievements: 'closetai_achievements'
  };

  const INSPRO_CATS = ['הכל', 'טרנדים', 'ערב', 'יומיומי', 'עבודה', 'חורף'];
  const INSPRO_EXTRA = [
    { id: 'i9', title: 'נשיות חזקה', desc: 'כוח ואלגנטיות', image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&q=80', likes: 278, cat: 'טרנדים' },
    { id: 'i10', title: 'קלאסיקה מודרנית', desc: 'נצחי עם טוויסט', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&q=80', likes: 334, cat: 'עבודה' }
  ];

  let api = null;
  let inspoPage = 0;
  let inspoCat = 'הכל';

  const defaultSettings = {
    darkMode: false,
    textSize: 'רגיל',
    notifications: true
  };

  const defaultStats = {
    streak: 3,
    lastVisit: null,
    uploads: 0,
    looksCreated: 0,
    opens: 0
  };

  function getSettings() {
    return { ...defaultSettings, ...JSON.parse(localStorage.getItem(LS.settings) || '{}') };
  }

  function saveSettings(s) {
    localStorage.setItem(LS.settings, JSON.stringify(s));
    applySettings(s);
  }

  function getStats() {
    const s = { ...defaultStats, ...JSON.parse(localStorage.getItem(LS.stats) || '{}') };
    const today = new Date().toDateString();
    if (s.lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      s.streak = s.lastVisit === yesterday ? (s.streak || 0) + 1 : 1;
      s.lastVisit = today;
      localStorage.setItem(LS.stats, JSON.stringify(s));
    }
    return s;
  }

  function bumpStat(key) {
    const s = getStats();
    s[key] = (s[key] || 0) + 1;
    localStorage.setItem(LS.stats, JSON.stringify(s));
  }

  function applySettings(s) {
    document.documentElement.dataset.theme = s.darkMode ? 'dark' : '';
    document.documentElement.classList.remove('text-lg', 'text-xl');
    if (s.textSize === 'גדול') document.documentElement.classList.add('text-lg');
    if (s.textSize === 'ענק') document.documentElement.classList.add('text-xl');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = s.darkMode ? '#1a1618' : '#8b5e83';
  }

  function init(apiRef) {
    api = apiRef;
    SheetManager.initAll();
    GestureManager.initTouchFeedback();
    applySettings(getSettings());
    trackVisit();

    patchModals();
    bindPremiumUI();
    initGestures();
    initOffline();
    initInstallBanner();
    enhanceUpload();

    api.renderHome = wrapRenderHome(api.renderHome);
    api.renderWardrobe = wrapRenderWardrobe(api.renderWardrobe);
    api.renderInspiration = wrapRenderInspiration();
    api.renderProfile = wrapRenderProfile(api.renderProfile);
    api.saveLook = wrapSaveLook(api.saveLook);
    api.handleAddClothing = wrapAddClothing(api.handleAddClothing);
  }

  function trackVisit() {
    bumpStat('opens');
  }

  function patchModals() {
    api.openModal = id => SheetManager.open(id);
    api.closeModal = id => SheetManager.close(id);
  }

  function initGestures() {
    const main = document.getElementById('main-content');
    GestureManager.initPullToRefresh(main, async () => {
      api.showToast('מרעננת...');
      await api.renderHome();
      api.showToast('עודכן!', 'success');
    });

    GestureManager.initNavSwipe(
      () => api.getState().currentPage,
      page => api.navigateTo(page)
    );

    GestureManager.initSwipeBack(
      () => api.getState().subPage,
      () => closeSubPage()
    );
  }

  function bindPremiumUI() {
    document.getElementById('btn-back')?.addEventListener('click', closeSubPage);
    document.getElementById('btn-settings')?.addEventListener('click', () => openSubPage('settings', 'הגדרות'));
    document.getElementById('btn-settings-nav')?.addEventListener('click', () => openSubPage('settings', 'הגדרות'));
    document.getElementById('btn-stylist-home')?.addEventListener('click', () => openSubPage('stylist', 'סטייליסט אישי'));

    document.querySelectorAll('.quick-action[data-action="stylist"]').forEach(b => {
      b.addEventListener('click', () => openSubPage('stylist', 'סטייליסט אישי'));
    });

    document.getElementById('btn-build-stylist')?.addEventListener('click', runStylist);
    document.getElementById('btn-apply-stylist-look')?.addEventListener('click', applyStylistLook);

    document.getElementById('wardrobe-search')?.addEventListener('input', () => api.renderWardrobe());
    document.getElementById('wardrobe-sort')?.addEventListener('change', () => api.renderWardrobe());
    document.getElementById('wardrobe-season-filter')?.addEventListener('change', () => api.renderWardrobe());
    document.getElementById('wardrobe-color-filter')?.addEventListener('change', () => api.renderWardrobe());

    document.getElementById('btn-export-looks')?.addEventListener('click', exportLooks);
    document.getElementById('btn-backup-data')?.addEventListener('click', backupData);

    document.getElementById('toggle-dark')?.addEventListener('click', function () {
      const s = getSettings();
      s.darkMode = !s.darkMode;
      this.classList.toggle('on', s.darkMode);
      saveSettings(s);
      api.showToast(s.darkMode ? 'מצב כהה פעיל' : 'מצב בהיר פעיל');
    });

    document.getElementById('toggle-notifications')?.addEventListener('click', function () {
      const s = getSettings();
      s.notifications = !s.notifications;
      this.classList.toggle('on', s.notifications);
      saveSettings(s);
    });

    document.getElementById('setting-text-size')?.addEventListener('change', e => {
      const s = getSettings();
      s.textSize = e.target.value;
      saveSettings(s);
    });

    document.getElementById('btn-outfit-today')?.addEventListener('click', () => {
      api.navigateTo('look');
      const outfit = api.getOutfitOfDay();
      if (outfit?.zones) api.getDragDrop().loadLook(outfit.zones);
    });
  }

  function openSubPage(id, title) {
    api.getState().subPage = id;
    document.querySelectorAll('.page:not(.page-sub)').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.page-sub').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + id)?.classList.add('active');
    document.getElementById('top-bar-back')?.classList.add('visible');
    document.getElementById('top-bar-title').textContent = title;
    document.getElementById('bottom-nav').style.transform = 'translateY(100%)';

    if (id === 'stylist') initStylistChips();
    if (id === 'settings') renderSettings();
    api.updateFabVisibility();
  }

  function closeSubPage() {
    api.getState().subPage = null;
    document.querySelectorAll('.page-sub').forEach(p => p.classList.remove('active'));
    const page = api.getState().currentPage;
    document.getElementById('page-' + page)?.classList.add('active');
    document.getElementById('top-bar-back')?.classList.remove('visible');
    document.getElementById('top-bar-title').textContent = api.getPageTitle(page);
    document.getElementById('bottom-nav').style.transform = '';
    api.updateFabVisibility();
  }

  function initStylistChips() {
    const wrap = document.getElementById('stylist-chips');
    if (!wrap || wrap.dataset.ready) return;
    wrap.dataset.ready = '1';
    wrap.innerHTML = StylistEngine.EVENT_RULES.map(ev =>
      `<button type="button" class="chip" data-event="${ev}">${ev}</button>`
    ).join('');
    wrap.querySelectorAll('.chip').forEach(c => {
      c.addEventListener('click', () => {
        wrap.querySelectorAll('.chip').forEach(x => x.classList.remove('active'));
        c.classList.add('active');
        api.getState().stylistEvent = c.dataset.event;
        GestureManager.haptic(8);
      });
    });
    wrap.querySelector('.chip')?.classList.add('active');
    api.getState().stylistEvent = StylistEngine.EVENT_RULES[0];
  }

  function runStylist() {
    const event = api.getState().stylistEvent || 'קז\'ואל';
    const clothes = api.getState().clothes;
    const outfit = StylistEngine.buildOutfit(clothes, event);
    api.getState().lastStylistOutfit = outfit;

    const result = document.getElementById('stylist-result');
    result.hidden = false;
    document.getElementById('stylist-result-title').textContent = outfit.title;
    document.getElementById('stylist-result-desc').textContent = outfit.description;

    const thumbs = document.getElementById('stylist-thumbs');
    thumbs.innerHTML = outfit.items.map(i => `
      <div class="stylist-item-thumb">
        <img src="${i.image}" alt="${i.name}">
        <span>${i.name}</span>
      </div>`).join('');

    result.classList.add('glass');
    api.showToast('הלוק מוכן!', 'success');
    GestureManager.haptic(20);
    checkAchievement('stylist');
  }

  function applyStylistLook() {
    const outfit = api.getState().lastStylistOutfit;
    if (!outfit?.zones?.length) {
      api.showToast('בני לוק קודם', 'error');
      return;
    }
    closeSubPage();
    api.navigateTo('look');
    api.getDragDrop().loadLook(outfit.zones);
  }

  function wrapRenderHome(orig) {
    return async function () {
      await orig();
      renderHomeWidgets();
    };
  }

  function renderHomeWidgets() {
    const state = api.getState();
    const weather = api.getDemoWeather();
    const outfit = api.getOutfitOfDay();

    const wIcon = document.getElementById('home-weather-icon');
    const wTemp = document.getElementById('home-weather-temp');
    const wDesc = document.getElementById('home-weather-desc');
    if (wIcon) { wIcon.textContent = weather.icon; wTemp.textContent = weather.temp + '°'; wDesc.textContent = weather.desc; }

    const oTitle = document.getElementById('outfit-day-title');
    const oDesc = document.getElementById('outfit-day-desc');
    const oPrev = document.getElementById('outfit-day-preview');
    if (oTitle) oTitle.textContent = outfit.title;
    if (oDesc) oDesc.textContent = outfit.description;
    if (oPrev) {
      oPrev.innerHTML = (outfit.items || []).slice(0, 4).map(i =>
        `<img src="${i.image}" alt="${i.name}" loading="lazy">`
      ).join('');
    }

    const recent = document.getElementById('recent-uploads');
    const uploaded = [...state.clothes].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0, 6);
    if (recent) {
      recent.innerHTML = uploaded.length
        ? uploaded.map(c => `<img src="${c.image}" alt="${c.name}" loading="lazy">`).join('')
        : '<span style="font-size:0.8rem;color:var(--text-muted)">עדיין לא הועלו בגדים</span>';
    }
  }

  function wrapRenderWardrobe(orig) {
    return function () {
      const state = api.getState();
      const query = document.getElementById('wardrobe-search')?.value?.trim() || '';
      const sort = document.getElementById('wardrobe-sort')?.value || 'שם';
      const season = document.getElementById('wardrobe-season-filter')?.value || 'הכל';
      const color = document.getElementById('wardrobe-color-filter')?.value || 'הכל';

      let list = StylistEngine.filterClothes(state.clothes, { query, season, color });
      if (state.currentCategory !== 'הכל') {
        list = list.filter(c => c.category === state.currentCategory);
      }
      state._wardrobeFiltered = StylistEngine.sortClothes(list, sort);
      orig();
    };
  }

  function wrapRenderInspiration() {
    return function () {
      const container = document.getElementById('inspiration-masonry');
      if (!container) return;
      inspoPage = 0;
      container.innerHTML = '';
      const sentinel = document.getElementById('inspo-sentinel');
      if (sentinel) delete sentinel.dataset.obs;
      renderInspoTabs();
      loadMoreInspo();
      setupInspoInfinite();
    };
  }

  function renderInspoTabs() {
    const wrap = document.getElementById('inspo-category-tabs');
    if (!wrap) return;
    wrap.innerHTML = INSPRO_CATS.map(c =>
      `<button type="button" class="category-tab ${c === inspoCat ? 'active' : ''}" data-inspo-cat="${c}">${c}</button>`
    ).join('');
    wrap.querySelectorAll('[data-inspo-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        inspoCat = btn.dataset.inspoCat;
        inspoPage = 0;
        document.getElementById('inspiration-masonry').innerHTML = '';
        renderInspoTabs();
        api.renderInspiration();
      });
    });
  }

  function setupInspoInfinite() {
    const sentinel = document.getElementById('inspo-sentinel');
    if (!sentinel || sentinel.dataset.obs) return;
    sentinel.dataset.obs = '1';
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadMoreInspo();
    }, { rootMargin: '100px' });
    obs.observe(sentinel);
  }

  function loadMoreInspo() {
    const all = [...api.getInspirationData(), ...INSPRO_EXTRA];
    const filtered = inspoCat === 'הכל' ? all : all.filter(i => (i.cat || 'טרנדים') === inspoCat || inspoCat === 'הכל');
    const chunk = filtered.slice(inspoPage * 4, inspoPage * 4 + 4);
    if (!chunk.length) return;
    inspoPage++;
    const container = document.getElementById('inspiration-masonry');
    const state = api.getState();
    chunk.forEach((item, i) => {
      const card = document.createElement('article');
      card.className = 'inspo-card depth-card';
      card.style.animationDelay = i * 0.05 + 's';
      card.innerHTML = `
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <div class="inspo-actions">
          <button type="button" class="inspo-btn like-btn ${state.inspirationLikes.has(item.id) ? 'liked' : ''}" data-id="${item.id}">♥</button>
          <button type="button" class="inspo-btn save-btn ${state.inspirationSaved.has(item.id) ? 'saved' : ''}" data-id="${item.id}">🔖</button>
        </div>
        <div class="inspo-card-body"><h4>${item.title}</h4><p>${item.desc}</p></div>`;
            container.appendChild(card);
      card.querySelector('.like-btn')?.addEventListener('click', e => {
        api.toggleInspoLike(item.id, e.currentTarget);
        e.currentTarget.classList.add('liked');
      });
      card.querySelector('.save-btn')?.addEventListener('click', e => {
        api.toggleInspoSave(item.id, e.currentTarget);
      });
    });
  }

  function wrapRenderProfile(orig) {
    return function () {
      orig();
      const stats = getStats();
      const state = api.getState();
      document.getElementById('stat-streak').textContent = stats.streak || 1;
      document.getElementById('stat-uploads').textContent = state.clothes.length;
      document.getElementById('stat-sessions').textContent = stats.opens || 1;
      renderAchievements();
    };
  }

  function renderAchievements() {
    const state = api.getState();
    const unlocked = JSON.parse(localStorage.getItem(LS.achievements) || '[]');
    const defs = [
      { id: 'first_cloth', icon: '👗', label: 'בגד ראשון', cond: state.clothes.length >= 1 },
      { id: 'first_look', icon: '✨', label: 'לוק ראשון', cond: state.looks.length >= 1 },
      { id: 'stylist', icon: '🤖', label: 'סטייליסט', cond: unlocked.includes('stylist') },
      { id: 'streak3', icon: '🔥', label: 'רצף 3 ימים', cond: getStats().streak >= 3 },
      { id: 'closet10', icon: '🗂️', label: '10 בגדים', cond: state.clothes.length >= 10 },
      { id: 'inspo5', icon: '💡', label: '5 שמירות', cond: state.inspirationSaved.size >= 5 }
    ];
    const grid = document.getElementById('achievements-grid');
    if (!grid) return;
    grid.innerHTML = defs.map(d => `
      <div class="achievement glass ${d.cond ? 'unlocked' : ''}" data-id="${d.id}">
        <span class="ach-icon">${d.icon}</span>
        <span>${d.label}</span>
      </div>`).join('');
  }

  function checkAchievement(id) {
    const u = JSON.parse(localStorage.getItem(LS.achievements) || '[]');
    if (!u.includes(id)) {
      u.push(id);
      localStorage.setItem(LS.achievements, JSON.stringify(u));
      api.showToast('הישג חדש נפתח! 🎉', 'success');
      renderAchievements();
    }
  }

  function renderSettings() {
    const s = getSettings();
    document.getElementById('toggle-dark')?.classList.toggle('on', s.darkMode);
    document.getElementById('toggle-notifications')?.classList.toggle('on', s.notifications);
    const sel = document.getElementById('setting-text-size');
    if (sel) sel.value = s.textSize;
  }

  function wrapSaveLook(orig) {
    return async function () {
      await orig();
      bumpStat('looksCreated');
      checkAchievement('first_look');
    };
  }

  function wrapAddClothing(orig) {
    return function (e) {
      orig(e);
      bumpStat('uploads');
      checkAchievement('first_cloth');
    };
  }

  function updateLookScore() {
    const panel = document.getElementById('look-score-panel');
    if (!panel) return;
    const zones = api.getDragDrop().getPlacedItems();
    if (!zones.length) {
      panel.classList.remove('visible');
      return;
    }
    const result = StylistEngine.scoreLook(api.getState().clothes, zones);
    panel.classList.add('visible');
    const ring = document.getElementById('score-ring');
    ring.style.setProperty('--score', result.score);
    document.getElementById('score-value').textContent = result.score;
    document.getElementById('score-colors').textContent = result.colors;
    document.getElementById('score-harmony').textContent = result.harmony;
    document.getElementById('score-tips').innerHTML = result.tips.map(t => `<li>${t}</li>`).join('');
  }

  function enhanceUpload() {
    const orig = api.handleImageUpload;
    api.handleImageUpload = async function (e) {
      await orig(e);
      const preview = document.getElementById('preview-image');
      if (preview && !preview.hidden) {
        preview.classList.add('cropped');
        const badge = document.getElementById('bg-removed-badge');
        if (badge) {
          badge.hidden = false;
          setTimeout(() => { badge.textContent = 'רקע הוסר (דמו)'; }, 600);
        }
      }
    };
  }

  function exportLooks() {
    const data = JSON.stringify(api.getState().looks, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'לוקים-ארון-ai.json';
    a.click();
    api.showToast('הלוקים יוצאו בהצלחה');
  }

  function backupData() {
    const backup = {
      clothes: api.getState().clothes,
      looks: api.getState().looks,
      settings: getSettings(),
      stats: getStats()
    };
    localStorage.setItem('closetai_backup', JSON.stringify(backup));
    api.showToast('גיבוי נשמר במכשיר', 'success');
  }

  function initOffline() {
    const screen = document.getElementById('screen-offline');
    const update = () => {
      screen?.classList.toggle('visible', !navigator.onLine);
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
  }

  function initInstallBanner() {
    const banner = document.getElementById('install-banner');
    window.addEventListener('beforeinstallprompt', () => {
      setTimeout(() => banner?.classList.add('visible'), 3000);
    });
    document.getElementById('install-banner-btn')?.addEventListener('click', () => {
      api.openModal('modal-install');
      banner?.classList.remove('visible');
    });
    document.getElementById('install-banner-dismiss')?.addEventListener('click', () => {
      banner?.classList.remove('visible');
    });
  }

  window.PremiumModule = {
    init,
    updateLookScore,
    getSettings,
    openSubPage,
    closeSubPage
  };
})();
