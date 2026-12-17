import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  verifyBeforeUpdateEmail,
  onAuthStateChanged,
} from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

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

export async function resetPasswordByEmail(email) {
  await sendPasswordResetEmail(auth, email.trim().toLowerCase());
}

export async function requestSecurePasswordChange(currentPassword) {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Not authenticated');
  if (!currentPassword) {
    const e = new Error('missing-old-password');
    e.code = 'custom/missing-old-password';
    throw e;
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  // Sends a one-time reset/confirmation link to the verified email address
  await sendPasswordResetEmail(auth, user.email);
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
