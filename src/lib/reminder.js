/**
 * تذكير يومي بفتح مَسار وتسجيل اليوم.
 *
 * اللي بيشتغل من غير سيرفر: ملف تقويم (ICS) بيتنزّل على الجهاز، والتقويم نفسه
 * بينبّه في الوقت المحدد حتى لو التطبيق مقفول.
 * التنبيه من التطبيق نفسه والتطبيق مقفول محتاج Push (FCM) + جدولة على السيرفر،
 * فالتوگل بيفضل مقفول لحد ما مفتاح FCM يتسجل.
 */
export const REMINDER_HOUR = 21;

export function supportsPush() {
  return typeof window !== 'undefined' && 'serviceWorker' in navigator && 'Notification' in window && 'PushManager' in window;
}

export function pushKey() {
  try { return String(import.meta.env?.VITE_FCM_VAPID_KEY || '').trim(); } catch { return ''; }
}

const pad = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

export function reminderIcs({hour = REMINDER_HOUR, from = new Date(), text = {}} = {}) {
  const first = new Date(from);
  first.setDate(first.getDate() + 1);
  first.setHours(hour, 0, 0, 0);
  const local = `${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}T${pad(hour)}0000`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Masar//Daily check-in//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:masar-daily-${first.getFullYear()}${pad(first.getMonth() + 1)}${pad(first.getDate())}@masar.app`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${local}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${text.summary || 'سجّل يومك في مَسار'}`,
    `DESCRIPTION:${text.description || 'افتح مَسار وعلّم اللي عملته النهاردة.'}`,
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${text.summary || 'سجّل يومك في مَسار'}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadReminderIcs({hour = REMINDER_HOUR, from = new Date(), text = {}} = {}) {
  if (typeof document === 'undefined') return false;
  const blob = new Blob([reminderIcs({hour, from, text})], {type:'text/calendar;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'masar-reminder.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}
