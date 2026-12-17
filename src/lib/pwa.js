/**
 * تجهيز التطبيق للتثبيت على الموبايل (PWA).
 * بنسجّل الـ Service Worker، وبنمسك حدث beforeinstallprompt عشان نظهر زرار «ثبّت التطبيق».
 */

let deferredPrompt = null;
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => {
    try {
      fn({ canInstall: Boolean(deferredPrompt), installed: isStandalone() });
    } catch {
      // مش مشكلة
    }
  });
}

export function initPwa() {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    notify();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notify();
  });

  // التسجيل في البناء الإنتاجي بس (في التطوير فيت بيعمل HMR وخلاص)
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // لو التسجيل فشل، التطبيق بيكمل عادي من غير كاش
      });
    });
  }
}

export function subscribeInstallState(fn) {
  listeners.add(fn);
  fn({ canInstall: Boolean(deferredPrompt), installed: isStandalone() });
  return () => listeners.delete(fn);
}

export function canPromptInstall() {
  return Boolean(deferredPrompt);
}

export async function promptInstall() {
  if (!deferredPrompt) return 'unavailable';
  try {
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    deferredPrompt = null;
    notify();
    return choice?.outcome === 'accepted' ? 'accepted' : 'dismissed';
  } catch {
    deferredPrompt = null;
    notify();
    return 'error';
  }
}

export function isStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    window.navigator.standalone === true
  );
}

export function isIOS() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iOSDevice = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Macintosh') && 'ontouchend' in document);
  return iOSDevice;
}
