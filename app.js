/**
 * app.js — לוגיקה ראשית של ארון AI
 */

(function () {
  'use strict';

  const CATEGORIES = ['הכל', 'חולצות', 'חצאיות', 'שמלות', 'נעליים', 'תיקים', 'אקססוריז'];

  const PAGE_TITLES = {
    home: 'בית',
    wardrobe: 'הארון שלי',
    look: 'יצירת לוק',
    inspiration: 'השראות',
    profile: 'פרופיל'
  };

  /** נתוני דמו — תמונות מ-Unsplash */
  const DEMO_CLOTHES = [
    { id: 'c1', name: 'חולצת משי לבנה', color: 'לבן', category: 'חולצות', season: 'כל העונות', event: 'עבודה', image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&q=80' },
    { id: 'c2', name: 'חצאית ג\'ינס כהה', color: 'כחול כהה', category: 'חצאיות', season: 'כל העונות', event: 'יומיומי', image: 'https://images.unsplash.com/photo-1583495256597-0f0704770b1a?w=400&q=80' },
    { id: 'c3', name: 'שמלת ערב שחורה', color: 'שחור', category: 'שמלות', season: 'כל העונות', event: 'ערב', image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&q=80' },
    { id: 'c4', name: 'עקבי עור בז\'', color: 'בז\'', category: 'נעליים', season: 'כל העונות', event: 'ערב', image: 'https://images.unsplash.com/photo-1543163521-1bf539c55ddc?w=400&q=80' },
    { id: 'c5', name: 'תיק עור חום', color: 'חום', category: 'תיקים', season: 'כל העונות', event: 'עבודה', image: 'https://images.unsplash.com/photo-1584917865442-de89fe238c44?w=400&q=80' },
    { id: 'c6', name: 'שרשרת זהב עדינה', color: 'זהב', category: 'אקססוריז', season: 'כל העונות', event: 'אירוע', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80' },
    { id: 'c7', name: 'סוודר סריג ורוד', color: 'ורוד', category: 'חולצות', season: 'חורף', event: 'יומיומי', image: 'https://images.unsplash.com/photo-1576871337620-0464bd98f8c9?w=400&q=80' },
    { id: 'c8', name: 'חצאית מידי בורדו', color: 'בורדו', category: 'חצאיות', season: 'סתיו', event: 'עבודה', image: 'https://images.unsplash.com/photo-1583495256597-0f0704770b1a?w=400&q=80' }
  ];

  const DEMO_LOOKS = [
    { id: 'l1', name: 'לוק משרד אלגנטי', items: [{ zone: 'top', id: 'c1' }, { zone: 'bottom', id: 'c2' }, { zone: 'shoes', id: 'c4' }], createdAt: Date.now() - 86400000 },
    { id: 'l2', name: 'ערב יוקרתי', items: [{ zone: 'top', id: 'c3' }, { zone: 'shoes', id: 'c4' }, { zone: 'accessory', id: 'c6' }], createdAt: Date.now() - 172800000 },
    { id: 'l3', name: 'יומיומי נוח', items: [{ zone: 'top', id: 'c7' }, { zone: 'bottom', id: 'c8' }], createdAt: Date.now() - 259200000 }
  ];

  const DEMO_INSPIRATION = [
    { id: 'i1', title: 'מינימליזם אביבי', desc: 'גוונים נייטרליים ושכבות קלילות', image: 'https://images.unsplash.com/photo-1483985988351-763728e1935b?w=400&q=80', likes: 234 },
    { id: 'i2', title: 'טוק יוקרתי', desc: 'שילובי עור ומשי לערב', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&q=80', likes: 512 },
    { id: 'i3', title: 'קז\'ואל שיק', desc: 'ג\'ינס + עקבים = מושלם', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&q=80', likes: 189 },
    { id: 'i4', title: 'צבעי אדמה', desc: 'חום, בז\' וזית לסתיו', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&q=80', likes: 367 },
    { id: 'i5', title: 'ספורט אלגנט', desc: 'אתלטי עם נגיעה מלוטשת', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&q=80', likes: 421 },
    { id: 'i6', title: 'קוקטייל ורוד', desc: 'גוון ורוד עוצמתי לערב', image: 'https://images.unsplash.com/photo-1525507119020-1d13af3d8c04?w=400&q=80', likes: 298 },
    { id: 'i7', title: 'שכבות חורף', desc: 'מעיל + סריג + אקססוריז', image: 'https://images.unsplash.com/photo-1539008835657-9e859df08ca2?w=400&q=80', likes: 156 },
    { id: 'i8', title: 'נופש ים', desc: 'שמלות קלילות וצבעי פסטל', image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&q=80', likes: 445 }
  ];

  /* ========== State ========== */
  let state = {
    user: null,
    clothes: [],
    looks: [],
    inspirationLikes: new Set(),
    inspirationSaved: new Set(),
    currentCategory: 'הכל',
    currentPage: 'home',
    subPage: null,
    authMode: 'login',
    onboardingSlide: 0,
    pendingImage: null,
    stylistEvent: null,
    lastStylistOutfit: null
  };

  let dragDrop = null;
  let deferredInstallPrompt = null;

  /* ========== DOM ========== */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  /* ========== Init ========== */
  async function init() {
    await FirebaseService.initFirebase();

    const hasOnboarding = FirebaseService.lsGet(FirebaseService.LS_KEYS.onboarding);
    const session = FirebaseService.auth.getCurrentUser();

    initDemoDataIfNeeded();

    state.clothes = FirebaseService.lsGet(FirebaseService.LS_KEYS.clothes, []);
    state.looks = FirebaseService.lsGet(FirebaseService.LS_KEYS.looks, []);
    const likes = FirebaseService.lsGet(FirebaseService.LS_KEYS.inspiration, { likes: [], saved: [] });
    state.inspirationLikes = new Set(likes.likes || []);
    state.inspirationSaved = new Set(likes.saved || []);

    bindEvents();
    initOnboardingSwipe();
    initPWA();

    dragDrop = new LookDragDrop({
      paletteEl: $('#clothing-palette'),
      placedEl: $('#placed-items'),
      zonesEl: $('#drop-zones'),
      clothes: state.clothes,
      onPlacedChange: () => {
        if (window.PremiumModule) PremiumModule.updateLookScore();
      }
    });

    updateFabVisibility();
    initClosetAPI();
    if (window.PremiumModule) PremiumModule.init(window.ClosetAppAPI);

    // Splash → המשך
    setTimeout(async () => {
      hideScreen('screen-splash');
      if (!hasOnboarding) {
        showScreen('screen-onboarding');
      } else if (!session) {
        showScreen('screen-auth');
      } else {
        state.user = session;
        enterApp();
      }
      updateFabVisibility();
    }, 2800);
  }

  function initDemoDataIfNeeded() {
    let clothes = FirebaseService.lsGet(FirebaseService.LS_KEYS.clothes);
    const looks = FirebaseService.lsGet(FirebaseService.LS_KEYS.looks);
    if (!clothes || clothes.length === 0) {
      FirebaseService.lsSet(FirebaseService.LS_KEYS.clothes, DEMO_CLOTHES);
    } else {
      /* מיגרציה: מכנסיים → חצאיות */
      const migrated = clothes.map(c =>
        c.category === 'מכנסיים' ? { ...c, category: 'חצאיות' } : c
      );
      if (JSON.stringify(migrated) !== JSON.stringify(clothes)) {
        FirebaseService.lsSet(FirebaseService.LS_KEYS.clothes, migrated);
      }
      clothes = migrated;
    }
    clothes = (clothes || DEMO_CLOTHES).map((c, i) => ({
      ...c,
      addedAt: c.addedAt || Date.now() - i * 86400000,
      lastUsed: c.lastUsed || Date.now() - i * 43200000
    }));
    FirebaseService.lsSet(FirebaseService.LS_KEYS.clothes, clothes);
    if (!looks || looks.length === 0) {
      FirebaseService.lsSet(FirebaseService.LS_KEYS.looks, DEMO_LOOKS);
    }
  }

  /** הצגת/הסתרת כפתורים צפים — רק במסכים הרלוונטיים */
  function updateFabVisibility() {
    const inMain = $('#screen-main')?.classList.contains('active');
    const fabWardrobe = $('#fab-add-clothing');
    const fabLook = $('#fab-save-look');

    if (!inMain) {
      fabWardrobe?.classList.remove('is-visible');
      fabWardrobe?.setAttribute('hidden', '');
      fabLook?.classList.remove('is-visible');
      fabLook?.setAttribute('hidden', '');
      return;
    }

    const onWardrobe = state.currentPage === 'wardrobe';
    const onLook = state.currentPage === 'look';

    if (onWardrobe) {
      fabWardrobe?.classList.add('is-visible');
      fabWardrobe?.removeAttribute('hidden');
    } else {
      fabWardrobe?.classList.remove('is-visible');
      fabWardrobe?.setAttribute('hidden', '');
    }

    if (onLook) {
      fabLook?.classList.add('is-visible');
      fabLook?.removeAttribute('hidden');
    } else {
      fabLook?.classList.remove('is-visible');
      fabLook?.setAttribute('hidden', '');
    }
  }

  /* ========== Navigation ========== */
  function showScreen(id) {
    $$('.screen').forEach(s => s.classList.remove('active', 'exit-left'));
    const screen = $('#' + id);
    screen?.classList.add('active');
  }

  function hideScreen(id) {
    const screen = $('#' + id);
    if (!screen) return;
    screen.classList.remove('active');
    screen.classList.add('exit-left');
    setTimeout(() => screen.classList.remove('exit-left'), 400);
  }

  function navigateTo(page) {
    if (state.subPage && window.PremiumModule) {
      PremiumModule.closeSubPage();
    }
    state.currentPage = page;
    $$('.page').forEach(p => p.classList.remove('active'));
    $('#page-' + page)?.classList.add('active');

    $$('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.page === page);
    });

    $('#top-bar-title').textContent = PAGE_TITLES[page] || '';

    updateFabVisibility();

    if (page === 'home') renderHome();
    if (page === 'wardrobe') renderWardrobe();
    if (page === 'look') renderLookBuilder();
    if (page === 'inspiration') renderInspiration();
    if (page === 'profile') renderProfile();
  }

  function enterApp() {
    showScreen('screen-main');
    updateFabVisibility();
    updateGreeting();
    navigateTo('home');
    showToast('ברוכה הבאה לארון AI!', 'success');
  }

  /* ========== Events ========== */
  function bindEvents() {
    // Onboarding
    $('#btn-onboarding-next')?.addEventListener('click', nextOnboardingSlide);
    $('#btn-onboarding-skip')?.addEventListener('click', finishOnboarding);
    $$('#onboarding-dots .dot').forEach((dot, i) => {
      dot.addEventListener('click', () => goToOnboardingSlide(i));
    });

    // Auth
    $$('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => setAuthMode(tab.dataset.mode));
    });
    $('#auth-form')?.addEventListener('submit', handleAuth);

    // Nav
    $$('.nav-item').forEach(item => {
      item.addEventListener('click', () => navigateTo(item.dataset.page));
    });

    $$('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });

    $$('.quick-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        if (action === 'add-clothing') openAddClothingModal();
        else if (action === 'create-look') navigateTo('look');
        else if (action === 'inspiration') navigateTo('inspiration');
        else if (action === 'wardrobe') navigateTo('wardrobe');
      });
    });

    $('#btn-apply-ai-look')?.addEventListener('click', () => navigateTo('look'));

    // Wardrobe FAB
    $('#fab-add-clothing')?.addEventListener('click', openAddClothingModal);
    $('#fab-save-look')?.addEventListener('click', () => openModal('modal-save-look'));

    // Modals
    $('#btn-cancel-look')?.addEventListener('click', () => closeModal('modal-save-look'));
    $('#btn-confirm-look')?.addEventListener('click', saveLook);
    $('#btn-camera')?.addEventListener('click', () => $('#clothing-file')?.click());
    $('#clothing-file')?.addEventListener('change', handleImageUpload);
    $('#clothing-form')?.addEventListener('submit', handleAddClothing);

    $$('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    // Profile
    $('#btn-logout')?.addEventListener('click', handleLogout);
    $('#btn-clear-data')?.addEventListener('click', handleClearData);

    // PWA
    $('#btn-install-pwa')?.addEventListener('click', () => openModal('modal-install'));
    $('#btn-install-confirm')?.addEventListener('click', installPWA);
    $('#btn-install-dismiss')?.addEventListener('click', () => closeModal('modal-install'));
  }

  /* ========== Onboarding ========== */
  function nextOnboardingSlide() {
    if (state.onboardingSlide < 2) {
      goToOnboardingSlide(state.onboardingSlide + 1);
    } else {
      finishOnboarding();
    }
  }

  function goToOnboardingSlide(index) {
    state.onboardingSlide = index;
    $$('.onboarding-slide').forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
    $$('#onboarding-dots .dot').forEach((d, i) => d.classList.toggle('active', i === index));
    $('#btn-onboarding-next').textContent = index === 2 ? 'בואי נתחיל' : 'המשיכי';
  }

  function finishOnboarding() {
    FirebaseService.lsSet(FirebaseService.LS_KEYS.onboarding, true);
    hideScreen('screen-onboarding');
    showScreen('screen-auth');
    updateFabVisibility();
  }

  function initOnboardingSwipe() {
    const track = $('#onboarding-track');
    if (!track) return;

    let startX = 0;
    track.parentElement?.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    track.parentElement?.addEventListener('touchend', e => {
      const diff = e.changedTouches[0].clientX - startX;
      if (diff < -50 && state.onboardingSlide < 2) goToOnboardingSlide(state.onboardingSlide + 1);
      if (diff > 50 && state.onboardingSlide > 0) goToOnboardingSlide(state.onboardingSlide - 1);
    }, { passive: true });
  }

  /* ========== Auth ========== */
  function setAuthMode(mode) {
    state.authMode = mode;
    $$('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.mode === mode));

    const nameField = $('#auth-name')?.closest('.field-group');
    const isRegister = mode === 'register';
    nameField?.classList.toggle('hidden-field', !isRegister);

    $('#auth-title').textContent = isRegister ? 'יצירת חשבון' : 'ברוכה הבאה';
    $('#auth-subtitle').textContent = isRegister ? 'הצטרפי לארון החכם שלך' : 'התחברי לחשבון שלך';
    $('#btn-auth-submit').textContent = isRegister ? 'הרשמה' : 'התחברות';
  }

  async function handleAuth(e) {
    e.preventDefault();
    const email = $('#auth-email').value.trim();
    const password = $('#auth-password').value;
    const name = $('#auth-name').value.trim() || 'משתמשת';

    try {
      if (state.authMode === 'register') {
        state.user = await FirebaseService.auth.signUp(email, password, name);
        showToast('נרשמת בהצלחה!', 'success');
      } else {
        state.user = await FirebaseService.auth.signIn(email, password);
        showToast('התחברת בהצלחה!', 'success');
      }
      hideScreen('screen-auth');
      enterApp();
    } catch (err) {
      showToast(err.message || 'שגיאה בהתחברות', 'error');
    }
  }

  async function handleLogout() {
    await FirebaseService.auth.signOut();
    state.user = null;
    $$('.screen').forEach(s => s.classList.remove('active'));
    showScreen('screen-auth');
    setAuthMode('login');
    updateFabVisibility();
    showToast('התנתקת בהצלחה');
  }

  function handleClearData() {
    if (confirm('לאפס את כל הנתונים המקומיים?')) {
      Object.values(FirebaseService.LS_KEYS).forEach(k => FirebaseService.lsRemove(k));
      initDemoDataIfNeeded();
      state.clothes = FirebaseService.lsGet(FirebaseService.LS_KEYS.clothes, []);
      state.looks = FirebaseService.lsGet(FirebaseService.LS_KEYS.looks, []);
      renderWardrobe();
      renderProfile();
      showToast('הנתונים אופסו');
    }
  }

  /* ========== Home ========== */
  function updateGreeting() {
    const hour = new Date().getHours();
    let timeText = 'ערב טוב';
    if (hour < 12) timeText = 'בוקר טוב';
    else if (hour < 17) timeText = 'צהריים טובים';

    $('#greeting-time').textContent = timeText;
    const name = state.user?.displayName?.split(' ')[0] || '';
    $('#greeting-name').textContent = name ? `${name}, מה נלבש היום?` : 'מה נלבש היום?';
  }

  async function renderHome() {
    showSkeletonHome();
    const weather = getDemoWeather();
    $('#weather-temp').textContent = weather.temp + '°';
    $('#weather-desc').textContent = weather.desc;
    $('#weather-icon').textContent = weather.icon;

    const rec = await AIService.getDailyLookRecommendation(state.clothes, weather);
    $('#ai-rec-title').textContent = rec.title;
    $('#ai-rec-desc').textContent = rec.description;

    renderRecentLooks();
  }

  function showSkeletonHome() {
    $('#ai-rec-title').textContent = 'טוען המלצה...';
    $('#ai-rec-desc').textContent = 'מנתחת את הארון שלך';
  }

  function getDemoWeather() {
    const conditions = [
      { temp: 24, desc: 'יום חם ונעים — מומלץ בד קל', icon: '☀️' },
      { temp: 18, desc: 'מעט ענן — שכבה קלה מומלצת', icon: '⛅' },
      { temp: 12, desc: 'קריר — זמן למעיל', icon: '🌤️' }
    ];
    return conditions[new Date().getDate() % 3];
  }

  function renderRecentLooks() {
    const container = $('#recent-looks');
    const looks = state.looks.slice(0, 5);

    if (!looks.length) {
      container.innerHTML = '<p style="color:#6b6b6b;font-size:0.85rem;padding:12px">עדיין אין לוקים — צרי את הראשון!</p>';
      return;
    }

    container.innerHTML = looks.map(look => {
      const img = getLookThumbnail(look);
      return `
        <article class="look-mini-card" data-look-id="${look.id}">
          <img src="${img}" alt="${look.name}" loading="lazy">
          <span>${look.name}</span>
        </article>`;
    }).join('');

    container.querySelectorAll('.look-mini-card').forEach(card => {
      card.addEventListener('click', () => {
        const look = state.looks.find(l => l.id === card.dataset.lookId);
        if (look) {
          navigateTo('look');
          dragDrop.loadLook(look.items);
        }
      });
    });
  }

  function getLookThumbnail(look) {
    const firstId = look.items?.[0]?.id;
    const item = state.clothes.find(c => c.id === firstId);
    return item?.image || 'https://images.unsplash.com/photo-1483985988351-763728e1935b?w=200&q=80';
  }

  /* ========== Wardrobe ========== */
  function renderWardrobe() {
    renderCategoryTabs();
    renderClothingGrid();
  }

  function renderCategoryTabs() {
    const container = $('#category-tabs');
    container.innerHTML = CATEGORIES.map(cat => `
      <button type="button" class="category-tab ${cat === state.currentCategory ? 'active' : ''}" data-cat="${cat}">${cat}</button>
    `).join('');

    container.querySelectorAll('.category-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.currentCategory = tab.dataset.cat;
        renderCategoryTabs();
        renderClothingGrid();
      });
    });
  }

  function renderClothingGrid() {
    const grid = $('#wardrobe-grid');
    const empty = $('#wardrobe-empty');
    const base = state._wardrobeFiltered || state.clothes;
    const filtered = state.currentCategory === 'הכל'
      ? base
      : base.filter(c => c.category === state.currentCategory);

    if (!filtered.length) {
      grid.innerHTML = '';
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    grid.innerHTML = filtered.map((item, i) => `
      <article class="clothing-card" style="animation-delay:${i * 0.05}s" data-id="${item.id}">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <div class="clothing-card-info">
          <h4>${item.name}</h4>
          <div class="clothing-card-meta">
            <span class="tag">${item.color}</span>
            <span class="tag">${item.season}</span>
            <span class="tag">${item.event}</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* ========== Look Builder ========== */
  function renderLookBuilder() {
    dragDrop.clothes = state.clothes;
    dragDrop.renderPalette(state.clothes);
  }

  async function saveLook() {
    const name = $('#look-name-input').value.trim();
    if (!name) {
      showToast('נא להזין שם ללוק', 'error');
      return;
    }

    const items = dragDrop.getPlacedItems().map(p => ({ zone: p.zone, id: p.id }));
    if (!items.length) {
      showToast('גררי לפחות פריט אחד ללוק', 'error');
      return;
    }

    const look = {
      id: 'l' + Date.now(),
      name,
      items,
      createdAt: Date.now()
    };

    state.looks.unshift(look);
    FirebaseService.lsSet(FirebaseService.LS_KEYS.looks, state.looks);
    closeModal('modal-save-look');
    $('#look-name-input').value = '';

    showSaveCelebration();
    showToast('הלוק נשמר בהצלחה!', 'success');
    dragDrop.clear();
    if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
  }

  function showSaveCelebration() {
    const el = $('#save-celebration');
    if (!el) return;
    el.removeAttribute('hidden');
    el.classList.add('visible');
    setTimeout(() => {
      el.classList.remove('visible');
      el.setAttribute('hidden', '');
    }, 1200);
  }

  /* ========== Inspiration ========== */
  function renderInspiration() {
    const container = $('#inspiration-masonry');
    container.innerHTML = DEMO_INSPIRATION.map((item, i) => `
      <article class="inspo-card" style="animation-delay:${i * 0.08}s">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <div class="inspo-actions">
          <button type="button" class="inspo-btn like-btn ${state.inspirationLikes.has(item.id) ? 'liked' : ''}" data-id="${item.id}" aria-label="אהבתי">♥</button>
          <button type="button" class="inspo-btn save-btn ${state.inspirationSaved.has(item.id) ? 'saved' : ''}" data-id="${item.id}" aria-label="שמירה">🔖</button>
        </div>
        <div class="inspo-card-body">
          <h4>${item.title}</h4>
          <p>${item.desc} · ${item.likes} אהבות</p>
        </div>
      </article>
    `).join('');

    container.querySelectorAll('.like-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleInspoLike(btn.dataset.id, btn));
    });
    container.querySelectorAll('.save-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleInspoSave(btn.dataset.id, btn));
    });
  }

  function toggleInspoLike(id, btn) {
    if (state.inspirationLikes.has(id)) state.inspirationLikes.delete(id);
    else state.inspirationLikes.add(id);
    btn.classList.toggle('liked');
    persistInspiration();
    showToast(state.inspirationLikes.has(id) ? 'נוסף למועדפים' : 'הוסר מהמועדפים');
  }

  function toggleInspoSave(id, btn) {
    if (state.inspirationSaved.has(id)) state.inspirationSaved.delete(id);
    else state.inspirationSaved.add(id);
    btn.classList.toggle('saved');
    persistInspiration();
    showToast(state.inspirationSaved.has(id) ? 'נשמר בהשראות' : 'הוסר מהשמורים');
  }

  function persistInspiration() {
    FirebaseService.lsSet(FirebaseService.LS_KEYS.inspiration, {
      likes: [...state.inspirationLikes],
      saved: [...state.inspirationSaved]
    });
  }

  /* ========== Profile ========== */
  function renderProfile() {
    const user = state.user || FirebaseService.auth.getCurrentUser() || { displayName: 'אורחת', email: '' };
    const initial = (user.displayName || 'א').charAt(0);
    $('#profile-avatar').textContent = initial;
    $('#profile-name').textContent = user.displayName || 'משתמשת';
    $('#profile-email').textContent = user.email || 'מצב אורח';
    $('#stat-clothes').textContent = state.clothes.length;
    $('#stat-looks').textContent = state.looks.length;
  }

  /* ========== Add Clothing ========== */
  function openAddClothingModal() {
    $('#clothing-form').reset();
    $('#preview-image').hidden = true;
    $('#ai-scanning').hidden = true;
    state.pendingImage = null;
    openModal('modal-add-clothing');
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    let dataUrl = await FirebaseService.store.uploadImage(file, `clothes/${Date.now()}`);
    $('#ai-scanning').hidden = false;
    try {
      const result = await AIService.analyzeClothingImage(dataUrl);
      if (result.processed?.dataUrl) dataUrl = result.processed.dataUrl;
      state.pendingImage = dataUrl;
      const preview = $('#preview-image');
      preview.src = dataUrl;
      preview.hidden = false;
      preview.classList.add('cropped');
      const badge = $('#bg-removed-badge');
      if (badge && result.processed?.bgRemoved) {
        badge.hidden = false;
        badge.textContent = 'רקע הוסר (דמו)';
      }
      $('#cloth-name').value = result.name;
      $('#cloth-color').value = result.color;
      $('#cloth-category').value = result.category;
      $('#cloth-season').value = result.season;
      $('#cloth-event').value = result.event;
      showToast(`זוהה: ${result.name} (${Math.round(result.confidence * 100)}% ביטחון)`, 'success');
    } catch {
      showToast('לא הצלחנו לזהות — מלאי ידנית', 'error');
    } finally {
      $('#ai-scanning').hidden = true;
    }
  }

  function handleAddClothing(e) {
    e.preventDefault();

    const item = {
      id: 'c' + Date.now(),
      name: $('#cloth-name').value.trim(),
      color: $('#cloth-color').value.trim() || 'לא ידוע',
      category: $('#cloth-category').value,
      season: $('#cloth-season').value,
      event: $('#cloth-event').value,
      image: state.pendingImage || 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=400&q=80',
      addedAt: Date.now(),
      lastUsed: Date.now()
    };

    state.clothes.unshift(item);
    FirebaseService.lsSet(FirebaseService.LS_KEYS.clothes, state.clothes);
    closeModal('modal-add-clothing');
    renderWardrobe();
    renderProfile();
    showToast('הבגד נוסף לארון!', 'success');
  }

  /* ========== PWA ========== */
  function initPWA() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      deferredInstallPrompt = e;
      $('#btn-install-pwa').hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      showToast('האפליקציה הותקנה!', 'success');
      $('#btn-install-pwa').hidden = true;
    });
  }

  async function installPWA() {
    if (!deferredInstallPrompt) {
      showToast('באייפון: שתפי → הוסף למסך הבית');
      closeModal('modal-install');
      return;
    }
    deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') showToast('מתקינה...', 'success');
    deferredInstallPrompt = null;
    closeModal('modal-install');
  }

  /* ========== UI Helpers ========== */
  function openModal(id) {
    const modal = $('#' + id);
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('visible'));
    document.body.classList.add('modal-open');
  }

  function closeModal(id) {
    const modal = $('#' + id);
    modal.classList.remove('visible');
    setTimeout(() => { modal.hidden = true; }, 400);
    document.body.classList.remove('modal-open');
  }

  function showToast(message, type = '') {
    const container = $('#toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' ' + type : '');
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function getOutfitOfDay() {
    const weather = getDemoWeather();
    const key = weather.temp >= 24 ? 'קז\'ואל' : 'עבודה';
    return StylistEngine.buildOutfit(state.clothes, key);
  }

  function initClosetAPI() {
    window.ClosetAppAPI = {
      getState: () => state,
      navigateTo,
      showToast,
      openModal,
      closeModal,
      renderHome,
      renderWardrobe,
      renderInspiration,
      renderProfile,
      saveLook,
      handleAddClothing,
      handleImageUpload,
      toggleInspoLike,
      toggleInspoSave,
      getDragDrop: () => dragDrop,
      getDemoWeather,
      getOutfitOfDay,
      getInspirationData: () => DEMO_INSPIRATION,
      getPageTitle: p => PAGE_TITLES[p] || '',
      updateFabVisibility
    };
  }

  /* ========== Boot ========== */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
