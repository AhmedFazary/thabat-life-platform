/**
 * بديل وهمي لـ src/firebase.js — للتجربة المحلية بس (مفيش أي اتصال بـ Firebase حقيقي).
 * مفيش أي اتصال بـ Firebase حقيقي: البيانات بتتخزن في localStorage بتاع المتصفح.
 * بيستخدم عن طريق vite.mock.config.js (بيستبدل استيرادات src/*\/firebase).
 */

const DOC_KEY = 'masar-test:doc';
const WRITES_KEY = 'masar-test:writes';
const LOGOUT_KEY = 'masar-test:logged-out';

const CALLS_KEY = 'masar-test:calls';
const PHOTO = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4IiBoZWlnaHQ9IjgiPjxyZWN0IHdpZHRoPSI4IiBoZWlnaHQ9IjgiIGZpbGw9IiMxMGI5ODEiLz48L3N2Zz4=';

// مفتاح للاختبار: حساب من غير صورة جوجل
const NO_PHOTO = (() => {
  try {
    return localStorage.getItem('masar-test:no-photo') === '1';
  } catch {
    return false;
  }
})();

const TEST_USER = {
  uid: 'test-uid-123',
  displayName: 'أحمد تجريبي',
  email: 'test@masar.local',
  photoURL: NO_PHOTO ? '' : PHOTO,
  providerData: [{ providerId: 'password' }],
};

function recordCall(kind, payload) {
  let calls = [];
  try {
    calls = JSON.parse(localStorage.getItem(CALLS_KEY) || '[]');
  } catch {
    calls = [];
  }
  calls.push({ kind, payload, at: Date.now() });
  localStorage.setItem(CALLS_KEY, JSON.stringify(calls));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readDoc() {
  const raw = localStorage.getItem(DOC_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export const isFirebaseConfigured = true;

export function subscribeAuth(callback) {
  const loggedOut = localStorage.getItem(LOGOUT_KEY) === '1';
  const id = setTimeout(() => callback(loggedOut ? null : TEST_USER), 5);
  return () => clearTimeout(id);
}

export async function loadCloudUserData() {
  // تأخير قابل للضبط من الاختبار لمحاكاة شبكة بطيئة
  const ms = Number(localStorage.getItem('masar-test:load-delay') || 20);
  await delay(Number.isFinite(ms) ? ms : 20);
  return readDoc();
}

export async function saveCloudUserData(uid, data, options = {}) {
  await delay(10);
  const existing = readDoc();
  const next = options.replace === true ? { ...data } : { ...(existing || {}), ...data };
  localStorage.setItem(DOC_KEY, JSON.stringify(next));
  const writes = Number(localStorage.getItem(WRITES_KEY) || 0) + 1;
  localStorage.setItem(WRITES_KEY, String(writes));
}

export async function logoutFirebase() {
  localStorage.setItem(LOGOUT_KEY, '1');
}

export async function loginWithGoogle() {
  recordCall('loginWithGoogle', {});
  localStorage.removeItem(LOGOUT_KEY);
  return { user: TEST_USER };
}

export async function registerWithEmail(name, email) {
  recordCall('registerWithEmail', { name, email });
  localStorage.removeItem(LOGOUT_KEY);
  return TEST_USER;
}

export async function loginWithEmail(email) {
  recordCall('loginWithEmail', { email });
  localStorage.removeItem(LOGOUT_KEY);
  return TEST_USER;
}

export async function updateUserAccount({ name, email }) {
  recordCall('updateUserAccount', { name, email, hasPasswordField: false });
}

export async function sendResetEmail() {}

export async function sendPasswordReset(email) {
  recordCall('sendPasswordReset', { email });
  if (!email || !email.includes('@')) {
    const err = new Error('invalid-email');
    err.code = 'auth/invalid-email';
    throw err;
  }
}

// في الواقع: إعادة مصادقة بكلمة السر الحالية ثم إيميل تأكيد. الوهمي بيتحقق من كلمة سر ثابتة.
export const MOCK_CURRENT_PASSWORD = 'Current#123';

export async function requestPasswordChangeWithEmailConfirmation(currentPassword) {
  recordCall('requestPasswordChange', { currentPassword });
  if (currentPassword !== MOCK_CURRENT_PASSWORD) {
    const err = new Error('wrong-password');
    err.code = 'auth/wrong-password';
    throw err;
  }
  recordCall('passwordResetEmailSent', { email: TEST_USER.email });
  return TEST_USER.email;
}

export function currentUserPhoto() {
  return TEST_USER.photoURL || '';
}

export async function connectGoogleCalendar() {
  return null;
}

export async function fetchTodayGoogleCalendarEvents() {
  return [];
}

// ---- المتصدرون في الاختبار: مخزنين في localStorage زي بقية المستند ----
const LEAGUE_KEY = 'masar-test:league';
const readLeague = () => { try { return JSON.parse(localStorage.getItem(LEAGUE_KEY) || '{}'); } catch { return {}; } };
const writeLeague = (value) => localStorage.setItem(LEAGUE_KEY, JSON.stringify(value));

export async function publishLeagueEntry(uid, week, entry) {
  const all = readLeague();
  all[week] = { ...(all[week] || {}), [uid]: { ...entry, uid } };
  writeLeague(all);
}

export async function fetchLeagueEntries(week) {
  const all = readLeague();
  return Object.values(all[week] || {}).sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0));
}

export async function removeLeagueEntry(uid, week) {
  const all = readLeague();
  if (all[week]) delete all[week][uid];
  writeLeague(all);
}
