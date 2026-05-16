/**
 * firebase.js — חיבור Firebase עם נפילה ל-LocalStorage
 * הגדירי את פרטי הפרויקט שלך ב-FIREBASE_CONFIG
 */

const FIREBASE_CONFIG = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_PROJECT.appspot.com',
  messagingSenderId: 'YOUR_SENDER_ID',
  appId: 'YOUR_APP_ID'
};

/** האם Firebase מוגדר וזמין */
const isFirebaseConfigured = () => {
  return FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.includes('YOUR_');
};

let firebaseApp = null;
let auth = null;
let db = null;
let storage = null;
let useFirebase = false;

/**
 * אתחול Firebase — נטען רק אם הקונפיגורציה מלאה
 */
async function initFirebase() {
  if (!isFirebaseConfigured()) {
    console.info('[ארון AI] Firebase לא מוגדר — משתמשים באחסון מקומי');
    return false;
  }

  try {
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
    const { getAuth } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
    const { getFirestore } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
    const { getStorage } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js');

    firebaseApp = initializeApp(FIREBASE_CONFIG);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
    storage = getStorage(firebaseApp);
    useFirebase = true;
    return true;
  } catch (err) {
    console.warn('[ארון AI] שגיאת אתחול Firebase:', err);
    return false;
  }
}

/* ========== LocalStorage ========== */

const LS_KEYS = {
  user: 'closetai_user',
  clothes: 'closetai_clothes',
  looks: 'closetai_looks',
  inspiration: 'closetai_inspiration_likes',
  onboarding: 'closetai_onboarding_done',
  session: 'closetai_session'
};

function lsGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function lsRemove(key) {
  localStorage.removeItem(key);
}

/* ========== Authentication ========== */

const LocalAuth = {
  async signUp(email, password, displayName) {
    const users = lsGet('closetai_users', {});
    if (users[email]) {
      throw new Error('כתובת האימייל כבר רשומה במערכת');
    }
    users[email] = { password, displayName, createdAt: Date.now() };
    lsSet('closetai_users', users);
    const user = { uid: 'local_' + Date.now(), email, displayName };
    lsSet(LS_KEYS.session, user);
    return user;
  },

  async signIn(email, password) {
    const users = lsGet('closetai_users', {});
    const record = users[email];
    if (!record || record.password !== password) {
      throw new Error('אימייל או סיסמה שגויים');
    }
    const user = { uid: 'local_' + email, email, displayName: record.displayName };
    lsSet(LS_KEYS.session, user);
    return user;
  },

  async signOut() {
    lsRemove(LS_KEYS.session);
  },

  getCurrentUser() {
    return lsGet(LS_KEYS.session, null);
  }
};

const FirebaseAuth = {
  async signUp(email, password, displayName) {
    const { createUserWithEmailAndPassword, updateProfile } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName });
    return { uid: cred.user.uid, email, displayName };
  },

  async signIn(email, password) {
    const { signInWithEmailAndPassword } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return {
      uid: cred.user.uid,
      email: cred.user.email,
      displayName: cred.user.displayName || 'משתמשת'
    };
  },

  async signOut() {
    const { signOut } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js');
    await signOut(auth);
  },

  getCurrentUser() {
    return auth?.currentUser
      ? { uid: auth.currentUser.uid, email: auth.currentUser.email, displayName: auth.currentUser.displayName }
      : lsGet(LS_KEYS.session, null);
  }
};

/* ========== Firestore / Storage ========== */

const DataStore = {
  async getClothes(userId) {
    if (useFirebase && db) {
      const { collection, getDocs, query, where } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      const q = query(collection(db, 'clothes'), where('userId', '==', userId));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return lsGet(LS_KEYS.clothes, []);
  },

  async saveClothes(clothes) {
    if (useFirebase && db && auth?.currentUser) {
      /* סנכרון מלא — ליישום עתידי */
    }
    lsSet(LS_KEYS.clothes, clothes);
    return true;
  },

  async getLooks(userId) {
    if (useFirebase && db) {
      const { collection, getDocs, query, where } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js');
      const q = query(collection(db, 'looks'), where('userId', '==', userId));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() }));
    }
    return lsGet(LS_KEYS.looks, []);
  },

  async saveLooks(looks) {
    lsSet(LS_KEYS.looks, looks);
    return true;
  },

  async uploadImage(file, path) {
    if (useFirebase && storage) {
      const { ref, uploadBytes, getDownloadURL } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js');
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      return getDownloadURL(storageRef);
    }
    return fileToDataUrl(file);
  }
};

/** המרת קובץ ל-Data URL לאחסון מקומי */
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

window.FirebaseService = {
  initFirebase,
  isFirebaseConfigured,
  get useFirebase() { return useFirebase; },
  get auth() { return useFirebase ? FirebaseAuth : LocalAuth; },
  get store() { return DataStore; },
  LS_KEYS,
  lsGet,
  lsSet,
  lsRemove
};
