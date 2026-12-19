// وقت العادة اليومية: بيتخزن 'HH:MM' بنظام 24 ساعة، وبيتعرض بلغة التطبيق.
// القيم القديمة (نص زي «صباحاً») بتفضل زي ما هي وبتتعرض من غير تغيير.
export function parseHabitTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || '').trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!Number.isFinite(hour) || !Number.isFinite(minute) || hour > 23 || minute > 59) return null;
  return { hour, minute };
}

export function composeHabitTime(hour, minute, period) {
  const h12 = Math.min(12, Math.max(1, Number(hour) || 12));
  const m = Math.min(59, Math.max(0, Number(minute) || 0));
  const h24 = (h12 % 12) + (period === 'pm' ? 12 : 0);
  return `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function splitHabitTime(value) {
  const parsed = parseHabitTime(value);
  if (!parsed) return { hour: '', minute: '', period: 'am' };
  return {
    hour: String(parsed.hour % 12 === 0 ? 12 : parsed.hour % 12),
    minute: String(parsed.minute).padStart(2, '0'),
    period: parsed.hour >= 12 ? 'pm' : 'am',
  };
}

export function formatHabitTime(value, locale) {
  const parsed = parseHabitTime(value);
  if (!parsed) return String(value || '').trim();
  return new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(2026, 0, 1, parsed.hour, parsed.minute));
}
