/**
 * جسر رسائل البنوك والمحافظ (Android فقط).
 *
 * على المتصفح الملف ده بيبقى لا شيء: كل الدوال بترجّع قيم آمنة، فالتطبيق
 * بيشتغل زي ما هو على الويب من غير أي فرق.
 *
 * على الأندرويد: الطبقة الأصلية (BankSmsPlugin + SmsReceiver) هي اللي بتقرا
 * رسايل المرسلين الماليين بس، وبتخزّنها في طابور محلي لحد ما التطبيق يفتح.
 * التحليل نفسه بيحصل هنا بنفس parser الموقع (parseSharedMessage) — مفيش أي
 * إرسال لأي سيرفر، ومفيش حفظ من غير تأكيد المستخدم.
 */
import { registerPlugin } from '@capacitor/core';

const BankSms = registerPlugin('BankSms');

export function isNativeShell() {
  if (typeof window === 'undefined') return false;
  try {
    return window.Capacitor?.isNativePlatform?.() === true;
  } catch {
    return false;
  }
}

/** 'granted' | 'denied' | 'prompt' | 'unavailable' */
export async function smsPermissionState() {
  if (!isNativeShell()) return 'unavailable';
  try {
    const res = await BankSms.check();
    return res?.state || 'prompt';
  } catch {
    return 'unavailable';
  }
}

/** بيسأل عن الإذن (READ_SMS + RECEIVE_SMS) ويرجّع الحالة النهائية. */
export async function requestSmsPermission() {
  if (!isNativeShell()) return 'unavailable';
  try {
    const res = await BankSms.request();
    return res?.state || 'prompt';
  } catch {
    return 'unavailable';
  }
}

/** بياخد الرسائل المالية المعلّقة (اللي وصلت والتطبيق مقفول) ويفضّي الطابور. */
export async function takePendingSms() {
  if (!isNativeShell()) return [];
  try {
    const res = await BankSms.getPending();
    return Array.isArray(res?.messages) ? res.messages : [];
  } catch {
    return [];
  }
}

/** اشتراك في الرسائل اللي بتوصل والتطبيق مفتوح. بيرجّع دالة إلغاء الاشتراك. */
export function onSmsReceived(handler) {
  if (!isNativeShell()) return () => {};
  let removed = false;
  let handle = null;
  BankSms.addListener('smsReceived', (payload) => {
    if (!removed) handler(payload);
  }).then((h) => {
    handle = h;
  });
  return () => {
    removed = true;
    try {
      handle?.remove?.();
    } catch {
      // مش مشكلة
    }
  };
}

/** فتح صفحة إعدادات التطبيق في الأندرويد (لو المستخدم رفض الإذن نهائيًا). */
export async function openAppSettings() {
  if (!isNativeShell()) return false;
  try {
    await BankSms.openSettings();
    return true;
  } catch {
    return false;
  }
}
