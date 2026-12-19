import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  verifyBeforeUpdateEmail,
  onAuthStateChanged,
  sendPasswordResetEmail,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, deleteDoc, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDQN7XJCA9JYkCZ4nXVDTISmsDLfKxBqxY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'thabat-5573e.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'thabat-5573e',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'thabat-5573e.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '855900393190',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:855900393190:web:e3600e179a58d212437527',
};

export const isFirebaseConfigured = true;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// Basic sign-in only (no sensitive calendar scope at login)
const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return { user: result.user };
}

// Requested ONLY when the user clicks "اربط تقويم Google" inside the Calendar tab
export async function connectGoogleCalendar() {
  const calendarProvider = new GoogleAuthProvider();
  calendarProvider.addScope('https://www.googleapis.com/auth/calendar.readonly');
  const result = await signInWithPopup(auth, calendarProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  return credential?.accessToken || null;
}

export async function registerWithEmail(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  return cred.user;
}

export async function loginWithEmail(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function updateUserAccount({ name, email }) {
  if (!auth.currentUser) throw new Error('Not authenticated');
  if (name && name !== auth.currentUser.displayName) {
    await updateProfile(auth.currentUser, { displayName: name });
  }
  if (email && email !== auth.currentUser.email) {
    await verifyBeforeUpdateEmail(auth.currentUser, email);
  }
}

// نسيت كلمة السر: فايربيز بيبعت لينك مرة واحدة لتحديد كلمة سر جديدة.
// كلمة السر نفسها مش بتتبعت في أي رسالة، ومش بتتخزن عندنا في أي مكان.
export async function sendPasswordReset(email) {
  await sendPasswordResetEmail(auth, email, { url: `${window.location.origin}/` });
}

// تغيير كلمة السر من البروفايل:
// 1) نتأكد من كلمة السر الحالية بإعادة المصادقة (reauthenticateWithCredential).
// 2) نطلب من فايربيز تبعت لينك تأكيد على إيميل الحساب نفسه.
// 3) كلمة السر ما بتتغيرش غير لما صاحب الإيميل يفتح اللينك ويحدد كلمة السر الجديدة.
export async function requestPasswordChangeWithEmailConfirmation(currentPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('not-authenticated');
  const hasPasswordProvider = (user.providerData || []).some((p) => p.providerId === 'password');
  if (!hasPasswordProvider) {
    const err = new Error('google-account');
    err.code = 'app/google-account';
    throw err;
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await sendPasswordResetEmail(auth, user.email, { url: `${window.location.origin}/` });
  return user.email;
}

export function currentUserPhoto() {
  return auth.currentUser?.photoURL || '';
}

export async function logoutFirebase() {
  await signOut(auth);
}

export function subscribeAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function loadCloudUserData(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveCloudUserData(uid, data) {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  await setDoc(doc(db, 'users', uid), payload, { merge: true });
}

export async function fetchTodayGoogleCalendarEvents(accessToken, labels = {}) {
  if (!accessToken) return [];
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    start.toISOString()
  )}&timeMax=${encodeURIComponent(end.toISOString())}&singleEvents=true&orderBy=startTime`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) return [];
  const json = await res.json();
  return (json.items || []).map((ev) => ({
    id: ev.id,
    title: ev.summary || labels.untitled || 'حدث بدون عنوان',
    time: ev.start?.dateTime
      ? new Date(ev.start.dateTime).toLocaleTimeString(labels.locale || 'ar-EG', { hour: '2-digit', minute: '2-digit' })
      : labels.allDay || 'طوال اليوم',
  }));
}

// المتصدرون: مستند لكل مستخدم جوه الأسبوع، وفيه الحقول العامة بس (مفيش إيميل ولا أي حاجة من مستند المستخدم).
export async function publishLeagueEntry(uid, week, entry) {
  if (!uid || !week) return;
  await setDoc(doc(db, 'leaderboard', week, 'entries', uid), { ...entry, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function fetchLeagueEntries(week) {
  if (!week) return [];
  const snap = await getDocs(query(collection(db, 'leaderboard', week, 'entries'), orderBy('xp', 'desc'), limit(30)));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

export async function removeLeagueEntry(uid, week) {
  if (!uid || !week) return;
  await deleteDoc(doc(db, 'leaderboard', week, 'entries', uid));
}
