import React, { useEffect, useRef, useState } from 'react';
import { Receipt, X, Check } from 'lucide-react';
import { PAYMENT_METHODS, normalizeDigits } from '../lib/financeParse';
import { TRANSACTION_TYPES, ledgerDate } from '../lib/financeLedger';
import { useLanguage } from '../i18n';
import {dateKey} from '../lib/activity';

// Stored category values stay Arabic (saved data must not change); only labels are translated.
const CATEGORIES = ['طعام', 'مواصلات', 'فواتير', 'تسوق', 'صحة', 'ترفيه', 'أخرى'];
const CATEGORY_KEYS = { 'طعام': 'expcat.food', 'مواصلات': 'expcat.transport', 'فواتير': 'expcat.bills', 'تسوق': 'expcat.shopping', 'صحة': 'expcat.health', 'ترفيه': 'expcat.fun', 'أخرى': 'expcat.other' };

const FIELD =
  'w-full rounded-2xl border border-line bg-card px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink-muted focus:border-primary-500 focus:ring-2 focus:ring-primary-100';
const LABEL = 'mb-1.5 block text-[13px] font-medium text-ink-muted';

/**
 * شيت «مصروف من رسالة»: بيتفتح لما تيجي رسالة من المشاركة في الموبايل،
 * وبيعرض اللي اتقرأ منها قبل الحفظ — مفيش حفظ من غير ما تشوفه وتأكّد.
 */
export default function SharedExpenseSheet({ open, initial, onClose, onSave, showToast, mode = 'share' }) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('EGP');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('expense');
  const [method, setMethod] = useState('cash');
  const [category, setCategory] = useState('أخرى');
  const [raw, setRaw] = useState('');
  const [parsedOk, setParsedOk] = useState(true);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef(null);
  const restoreFocusRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const editing = mode === 'edit';

  useEffect(() => {
    if (!open || !initial) return;
    setAmount(initial.amount ? String(initial.amount) : '');
    setCurrency(initial.currency || 'EGP');
    setTitle(initial.title || initial.merchant || '');
    setDate(ledgerDate(initial.date) || (editing ? '' : dateKey()));
    setType(initial.type || 'expense');
    setMethod(initial.method || 'cash');
    setCategory(initial.category || (editing ? '' : 'أخرى'));
    setRaw(initial.raw || '');
    setParsedOk(Boolean(initial.ok));
  }, [open, initial, editing]);

  useEffect(() => {
    if (!open) return undefined;
    restoreFocusRef.current = document.activeElement;
    const onKey = (e) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    const id = setTimeout(() => cardRef.current?.focus(), 30);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(id);
      const back = restoreFocusRef.current;
      if (back && typeof back.focus === 'function') back.focus();
    };
  }, [open]);

  // التواريخ والأرقام جوه نص الرسالة ماتتقطعش على سطرين
  const renderRaw = (text) =>
    String(text || '').split(/(\d{1,4}[\/\-.]\d{1,2}[\/\-.]\d{2,4}|\d+(?:\.\d{1,2})?)/g).map((part, i) =>
      /^\d/.test(part) ? (
        <span key={i} className="whitespace-nowrap">{part}</span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );

  // الظل السفلي بيظهر بس لما المحتوى يطول ويعوز تمرير
  const scrollRef = useRef(null);
  const [scrollable, setScrollable] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const el = scrollRef.current;
    if (!el) return undefined;
    const check = () => setScrollable(el.scrollHeight - el.clientHeight > 4);
    check();
    const later = setTimeout(check, 350);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    if (ro) ro.observe(el);
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      clearTimeout(later);
      if (ro) ro.disconnect();
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [open]);

  if (!open) return null;

  const save = () => {
    const decimal = normalizeDigits(amount).replace(/٫/g,'.').trim();
    const value = /^\d+(?:\.\d{1,2})?$/.test(decimal) ? Number(decimal) : 0;
    if (!Number.isFinite(value) || value <= 0) {
      showToast?.(t('share.toast.amount'));
      return;
    }
    if (!ledgerDate(date)) { showToast?.(t('share.toast.date')); return; }
    setBusy(true);
    onSave({
      title: title.trim() || TRANSACTION_TYPES.find(item=>item.id===type)?.labelKey ? t(TRANSACTION_TYPES.find(item=>item.id===type).labelKey) : t('finance.type.fallback'),
      amount: value,
      currency,
      type,
      method,
      category,
      date,
      source: 'رسالة',
      raw,
    });
    setBusy(false);
  };

  const heading = editing ? t('share.heading.edit') : type === 'income' ? t('share.heading.income') : type === 'transfer' ? t('share.heading.transfer') : t('share.heading.expense');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-sm sm:p-6"
      data-testid="shared-expense-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        data-testid="shared-expense-sheet"
        className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-card font-sans shadow-2xl outline-none sm:max-h-[88vh]"
      >
        <div className="flex items-start gap-3 px-5 pb-1 pt-3">
          <button type="button" onClick={onClose} aria-label={t('share.close')} data-testid="shared-close" className="hit rounded-full p-2 text-ink-muted transition hover:bg-sand-100">
            <X className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1 text-right">
            <h3 className="text-[17px] font-bold text-ink">{heading}</h3>
            <p className="mt-0.5 text-[13px] text-ink-muted">
              {editing ? t('share.sub.edit') : parsedOk ? t('share.sub.review') : t('share.sub.noAmount')}
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="max-h-[calc(85vh-4rem)] overflow-y-auto px-5 pb-14 pt-3 sm:max-h-[calc(88vh-4rem)]" ref={scrollRef} data-testid="share-scroll">
          {!editing && <div className="rounded-2xl border border-line bg-sand-50 p-3">
            <div className="flex items-center gap-2 text-[12px] font-bold text-ink-muted">
              <Receipt className="h-3.5 w-3.5" />
              {t('share.rawText')}
            </div>
            <p className="mt-1 whitespace-pre-wrap break-words text-[12px] leading-relaxed text-ink" data-testid="shared-raw">
              {raw ? renderRaw(raw) : '—'}
            </p>
          </div>}

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL} htmlFor="shared-amount">{t('share.amount')}</label>
              <input
                id="shared-amount"
                data-testid="shared-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className={FIELD}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="shared-currency">{t('share.currency')}</label>
              <select id="shared-currency" data-testid="shared-currency" value={currency} onChange={(e) => setCurrency(e.target.value)} className={FIELD}>
                <option value="EGP">{t('share.cur.EGP')}</option>
                <option value="USD">{t('share.cur.USD')}</option>
                <option value="SAR">{t('share.cur.SAR')}</option>
                <option value="AED">{t('share.cur.AED')}</option>
              </select>
            </div>
          </div>

          <div className="mt-3">
            <label className={LABEL} htmlFor="shared-title">{t('share.description')}</label>
            <input
              id="shared-title"
              data-testid="shared-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('share.descPlaceholder')}
              className={FIELD}
            />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <label className={LABEL} htmlFor="shared-category">{t('share.category')}</label>
              <select id="shared-category" data-testid="shared-category" value={category} onChange={(e) => setCategory(e.target.value)} className={FIELD}>
                {editing && <option value="">{t('share.noCategory')}</option>}
                {category && !CATEGORIES.includes(category) && <option value={category}>{category}</option>}
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{t(CATEGORY_KEYS[c])}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={LABEL} htmlFor="shared-date">{t('share.date')}</label>
              <input id="shared-date" data-testid="shared-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
            </div>
          </div>

          <div className="mt-3">
            <div id="shared-type-label" className={LABEL}>{t('share.type')}</div>
            <div role="group" aria-labelledby="shared-type-label" className="flex flex-wrap gap-2">
              {TRANSACTION_TYPES.filter(item => editing || item.id !== 'saving').map(({id,labelKey})=>(
                <button key={id} type="button" aria-pressed={type===id} onClick={()=>setType(id)} className={`min-h-11 flex-1 whitespace-nowrap rounded-2xl border px-3 py-2 text-sm font-bold ${type===id?'border-primary-600 bg-primary-600 text-white':'border-line bg-card text-ink'}`}>{t(labelKey)}</button>
              ))}
            </div>
            <div className="mt-3">
              <label className={LABEL} htmlFor="shared-method">{t('share.method')}</label>
              <select id="shared-method" data-testid="shared-method" value={method} onChange={(e) => setMethod(e.target.value)} className={FIELD}>
                {PAYMENT_METHODS.map((m) => <option key={m.id} value={m.id}>{t(m.labelKey)}</option>)}
              </select>
            </div>
          </div>

          <button
            type="button"
            data-testid="shared-save"
            disabled={busy}
            onClick={save}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-600 py-3 text-[15px] font-bold text-white transition disabled:opacity-50"
          >
            <Check className="h-4 w-4" />
            {editing ? t('share.saveEdit') : t('share.saveNew')}
          </button>
          </div>
          {scrollable && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-card via-card/95 to-transparent" />
          )}
        </div>
      </div>
    </div>
  );
}
