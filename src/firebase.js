import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  updatePassword,
  verifyBeforeUpdateEmail,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.authDomain &&
    firebaseConfig.appId &&
    firebaseConfig.apiKey !== 'your_api_key_here'
);

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  // Basic sign-in only (no sensitive calendar scope at login)
  googleProvider = new GoogleAuthProvider();
}

export async function loginWithGoogle() {
  if (!auth || !googleProvider) throw new Error('Firebase not configured');
  const result = await signInWithPopup(auth, googleProvider);
  return { user: result.user };
}

// Requested ONLY when the user clicks "اربط تقويم Google" inside the Calendar tab
export async function connectGoogleCalendar() {
  if (!auth) throw new Error('Firebase not configured');
  const calendarProvider = new GoogleAuthProvider();
  calendarProvider.addScope('https://www.googleapis.com/auth/calendar.readonly');
  const result = await signInWithPopup(auth, calendarProvider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  return credential?.accessToken || null;
}

export async function registerWithEmail(name, email, password) {
  if (!auth) throw new Error('Firebase not configured');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: name });
  return cred.user;
}

export async function loginWithEmail(email, password) {
  if (!auth) throw new Error('Firebase not configured');
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function updateUserAccount({ name, email, password }) {
  if (!auth?.currentUser) throw new Error('Not authenticated');
  if (name && name !== auth.currentUser.displayName) {
    await updateProfile(auth.currentUser, { displayName: name });
  }
  if (email && email !== auth.currentUser.email) {
    await verifyBeforeUpdateEmail(auth.currentUser, email);
  }
  if (password && password.length >= 6) {
    await updatePassword(auth.currentUser, password);
  }
}

export async function logoutFirebase() {
  if (auth) await signOut(auth);
}

export function subscribeAuth(callback) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
}

export async function loadCloudUserData(uid) {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? snap.data() : null;
}

export async function saveCloudUserData(uid, data) {
  if (!db) return;
  await setDoc(doc(db, 'users', uid), { ...data, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function fetchTodayGoogleCalendarEvents(accessToken) {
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
    title: ev.summary || 'حدث بدون عنوان',
    time: ev.start?.dateTime
      ? new Date(ev.start.dateTime).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      : 'طوال اليوم',
  }));
}
