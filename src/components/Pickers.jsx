import React, { useEffect, useMemo, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { composeHabitTime, splitHabitTime } from '../lib/habitTime';

// Month and date pickers that follow the app language. Native month/date inputs follow the browser's language
// instead, so the app draws its own. Values keep the same shapes: 'YYYY-MM' and 'YYYY-MM-DD'.

const pad = (n) => String(n).padStart(2, '0');
const parseMonth = (value) => {
  const match = /^(\d{4})-(\d{2})/.exec(value || '');
  if (match) return { y: Number(match[1]), m: Number(match[2]) };
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1 };
};
const shiftMonth = ({ y, m }, delta) => {
  const index = y * 12 + (m - 1) + delta;
  return { y: Math.floor(index / 12), m: (index % 12) + 1 };
};
const monthLabel = (locale, y, m, style = 'long') => new Intl.DateTimeFormat(locale, { month: style, year: 'numeric' }).format(new Date(y, m - 1, 1));
// نفس تنسيق اسم الشهر المستخدم في المنتقي، عشان أي مكان يعرض شهر يطلع بنفس الشكل.
export const formatMonthLabel = (locale, value, style = 'long') => { const { y, m } = parseMonth(value); return monthLabel(locale, y, m, style); };
// نفس الفكرة ليوم كامل: 'YYYY-MM-DD' يتعرض باسم الشهر في لغة التطبيق.
export const formatDateLabel = (locale, value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || '');
  if (!match) return value || '';
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
};

function Dialog({ onClose, label, children }) {
  useEffect(() => {
    const onKey = (event) => { if (event.key === 'Escape') { event.stopImmediatePropagation(); onClose(); } };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={label} className="w-72 max-w-full rounded-2xl border border-line bg-card p-3 shadow-xl">{children}</div>
    </div>,
    document.body
  );
}

const ARROW = 'grid h-10 w-10 place-items-center rounded-lg border border-line bg-card text-primary-800 hover:bg-sand-100 disabled:opacity-40';

function useArrows() {
  const { dir } = useLanguage();
  return { Prev: dir === 'rtl' ? ChevronRight : ChevronLeft, Next: dir === 'rtl' ? ChevronLeft : ChevronRight };
}

export function MonthPicker({ value, onChange, ariaLabel, className = '', testId = 'month-picker' }) {
  const { t, locale } = useLanguage();
  const { Prev, Next } = useArrows();
  const [open, setOpen] = useState(false);
  const current = parseMonth(value);
  const [year, setYear] = useState(current.y);
  useEffect(() => { if (open) setYear(current.y); }, [open, current.y]);
  const apply = ({ y, m }) => onChange(`${y}-${pad(m)}`);
  const years = useMemo(() => {
    const base = new Date().getFullYear();
    const list = [];
    for (let y = Math.min(base - 10, current.y); y <= Math.max(base + 5, current.y); y += 1) list.push(y);
    return list;
  }, [current.y]);
  const monthNames = useMemo(() => Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat(locale, { month: 'long' }).format(new Date(2026, index, 1))), [locale]);
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <button type="button" className={ARROW} aria-label={t('picker.prevMonth')} onClick={() => apply(shiftMonth(current, -1))}><Prev size={16} /></button>
      <button type="button" data-testid={testId} aria-label={ariaLabel} aria-haspopup="dialog" onClick={() => flushSync(() => setOpen(true))} className="inline-flex min-h-10 min-w-[8.5rem] items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-card px-3 text-sm font-medium">
        <CalendarDays className="h-4 w-4 text-primary-600" />
        <span>{monthLabel(locale, current.y, current.m)}</span>
      </button>
      <button type="button" className={ARROW} aria-label={t('picker.nextMonth')} onClick={() => apply(shiftMonth(current, 1))}><Next size={16} /></button>
      {open && (
        <Dialog onClose={() => setOpen(false)} label={ariaLabel || t('picker.month')}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <select aria-label={t('picker.year')} data-testid="month-picker-year" value={year} onChange={(event) => setYear(Number(event.target.value))} className="min-h-10 flex-1 rounded-lg border border-line-strong bg-card px-2 text-sm font-bold">
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button type="button" className={ARROW} aria-label={t('picker.close')} onClick={() => setOpen(false)}><X size={16} /></button>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {monthNames.map((name, index) => {
              const selected = year === current.y && index + 1 === current.m;
              return (
                <button key={name} type="button" data-month={`${year}-${pad(index + 1)}`} aria-pressed={selected} onClick={() => { apply({ y: year, m: index + 1 }); setOpen(false); }} className={`min-h-10 rounded-lg px-1 text-xs font-bold ${selected ? 'bg-primary-600 text-white' : 'border border-line bg-sand-50 text-ink'}`}>{name}</button>
              );
            })}
          </div>
        </Dialog>
      )}
    </div>
  );
}

const keyOf = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

// منتقي وقت العادة: ساعة ودقيقة ص/م، وممكن يتمسح. التخزين 'HH:MM' 24 ساعة.
export function TimePicker({ value, onChange, ariaLabel, testId = 'time-picker' }) {
  const { t, lang } = useLanguage();
  const parts = splitHabitTime(value);
  const hours = Array.from({ length: 12 }, (_, index) => String(index + 1));
  const minutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, '0'));
  const apply = (patch) => {
    const hour = patch.hour ?? parts.hour;
    if (!hour) { onChange(''); return; }
    onChange(composeHabitTime(hour, patch.minute ?? parts.minute, patch.period ?? parts.period));
  };
  const box = 'min-w-0 rounded-xl border border-line-strong bg-card px-2 py-2 text-sm';
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5" data-testid={testId} dir="ltr">
      <select aria-label={`${ariaLabel} — ${t('habit.time.hour')}`} value={parts.hour} onChange={(event) => apply({ hour: event.target.value })} className={box}>
        <option value="">—</option>
        {hours.map((hour) => <option key={hour} value={hour}>{hour}</option>)}
      </select>
      <span className="text-ink-muted">:</span>
      <select aria-label={`${ariaLabel} — ${t('habit.time.minute')}`} value={parts.minute || '00'} disabled={!parts.hour} onChange={(event) => apply({ minute: event.target.value })} className={box}>
        {minutes.map((minute) => <option key={minute} value={minute}>{minute}</option>)}
      </select>
      <select aria-label={`${ariaLabel} — ${t('habit.time.period')}`} value={parts.period} disabled={!parts.hour} onChange={(event) => apply({ period: event.target.value })} className={box}>
        <option value="am">{lang === 'ar' ? 'ص' : 'AM'}</option>
        <option value="pm">{lang === 'ar' ? 'م' : 'PM'}</option>
      </select>
      {value ? (
        <button type="button" onClick={() => onChange('')} aria-label={t('habit.time.clear')} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-card text-ink-muted hover:bg-sand-100">
          <X size={14} />
        </button>
      ) : null}
    </div>
  );
}

export function DatePicker({ value, onChange, ariaLabel, id, className = '', testId, allowClear = false }) {
  const { t, locale, lang } = useLanguage();
  const { Prev, Next } = useArrows();
  const [open, setOpen] = useState(false);
  const selected = /^\d{4}-\d{2}-\d{2}$/.test(value || '') ? value : '';
  const [view, setView] = useState(() => parseMonth(selected));
  useEffect(() => { if (open) setView(parseMonth(selected)); }, [open, selected]);
  const weekStart = lang === 'ar' ? 6 : 1; // Saturday for Arabic, Monday for English
  const weekdays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const dayIndex = (weekStart + index) % 7; // 0 = Sunday
    return new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 0, 4 + dayIndex));
  }), [locale, weekStart]);
  const cells = useMemo(() => {
    const first = new Date(view.y, view.m - 1, 1).getDay();
    const lead = (first - weekStart + 7) % 7;
    const length = new Date(view.y, view.m, 0).getDate();
    return [...Array(lead).fill(null), ...Array.from({ length }, (_, index) => index + 1)];
  }, [view, weekStart]);
  const now = new Date();
  const todayKey = keyOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const text = selected ? new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${selected}T12:00:00`)) : t('picker.pickDate');
  const choose = (key) => { onChange(key); setOpen(false); };
  return (
    <>
      <button type="button" id={id} data-testid={testId} data-value={selected} aria-label={ariaLabel} aria-haspopup="dialog" onClick={() => flushSync(() => setOpen(true))} className={`inline-flex min-h-10 items-center justify-between gap-2 rounded-lg border border-line-strong bg-card px-3 text-start text-xs font-medium ${selected ? 'text-ink' : 'text-ink-muted'} ${className}`}>
        <span>{text}</span>
        <CalendarDays className="h-4 w-4 shrink-0 text-primary-600" />
      </button>
      {open && (
        <Dialog onClose={() => setOpen(false)} label={ariaLabel || t('picker.date')}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <button type="button" className={ARROW} aria-label={t('picker.prevMonth')} onClick={() => setView(shiftMonth(view, -1))}><Prev size={16} /></button>
            <span className="text-sm font-bold text-ink" aria-live="polite">{monthLabel(locale, view.y, view.m)}</span>
            <button type="button" className={ARROW} aria-label={t('picker.nextMonth')} onClick={() => setView(shiftMonth(view, 1))}><Next size={16} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-ink-muted">{weekdays.map((name) => <span key={name}>{name}</span>)}</div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map((day, index) => {
              if (!day) return <span key={`blank${index}`} />;
              const key = keyOf(view.y, view.m, day);
              const isSelected = key === selected;
              return (
                <button key={key} type="button" data-date={key} aria-pressed={isSelected} onClick={() => choose(key)} className={`grid h-9 place-items-center rounded-lg text-xs font-bold ${isSelected ? 'bg-primary-600 text-white' : key === todayKey ? 'border border-primary-400 text-primary-700' : 'text-ink hover:bg-sand-100'}`}>{day}</button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            <button type="button" onClick={() => choose(todayKey)} className="min-h-9 rounded-lg border border-line px-3 text-xs font-bold text-primary-700">{t('picker.today')}</button>
            {allowClear && selected ? <button type="button" onClick={() => choose('')} className="min-h-9 rounded-lg border border-line px-3 text-xs text-ink-muted">{t('picker.clear')}</button> : null}
            <button type="button" onClick={() => setOpen(false)} className="min-h-9 rounded-lg px-3 text-xs text-ink-muted">{t('picker.close')}</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
