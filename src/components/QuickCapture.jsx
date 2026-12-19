import React, { useState } from 'react';
import { Sparkles, Check, X } from 'lucide-react';
import { normalizeArabicDigits } from '../constants/data';
import { useLanguage } from '../i18n';

export const CAPTURE_TYPES = [
  { id: 'task', labelKey: 'capture.type.task' },
  { id: 'habit', labelKey: 'capture.type.habit' },
  { id: 'expense', labelKey: 'capture.type.expense' },
  { id: 'goal', labelKey: 'capture.type.goal' },
  { id: 'note', labelKey: 'capture.type.note' },
];


const PREFIX_MAP = {
  'مهمة': 'task',
  'تاسك': 'task',
  'عادة': 'habit',
  'مصروف': 'expense',
  'فلوس': 'expense',
  'هدف': 'goal',
  'ملاحظة': 'note',
  'نوتة': 'note',
  task: 'task',
  todo: 'task',
  habit: 'habit',
  expense: 'expense',
  spent: 'expense',
  goal: 'goal',
  note: 'note',
};

export function extractAmount(text) {
  const normalized = normalizeArabicDigits(text || '');
  const match = normalized.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const value = parseFloat(match[1]);
  return Number.isFinite(value) ? value : null;
}

// تصنيف مرن ومتسامح: البادئة الصريحة أهم حاجة، وبعدها كلمات دالة على النوع
export function guessCapture(raw) {
  const text = (raw || '').trim();
  if (!text) return { type: 'note', text: '', amount: null };

  const prefixed = text.match(/^\s*(\S+?)\s*[:：]\s*(.+)$/);
  if (prefixed && PREFIX_MAP[prefixed[1].toLowerCase()]) {
    const body = prefixed[2].trim();
    return { type: PREFIX_MAP[prefixed[1].toLowerCase()], text: body, amount: extractAmount(body) };
  }

  const amount = extractAmount(text);
  const moneyWord = /جنيه|ج\.م|جنية|ريال|دولار|يورو|egp|usd|sar|aed|دفعت|صرفت|اشتريت|شريت|فاتورة|مصروف|مصاريف|حساب|تمن|بتمن|كلفني|حولت|قهوة|كافيه|أكل|اكل|فطار|فطور|غدا|غداء|عشاء|ساندوتش|سوبرماركت|صيدلية|بنزين|تاكسي|أوبر|اوبر|مطعم|spent|paid|bought|bill|cost|expense|pounds|coffee|lunch|dinner|breakfast|groceries|snack|taxi|uber|fuel|petrol|pharmacy/i;
  const goalWord = /هدفي|هدف|عايز أوصل|عاوز أوصل|أوصل لـ|اوصل ل|أخطط|خطط ل|بحلم|نفسي أوصل|my goal|i want to reach|i dream/i;
  const habitWord = /عادة|كل يوم|يومي|يومياً|يوميا|كل أسبوع|أسبوعياً|اسبوعيا|كل صباح|كل ليلة|بشرب|بقرأ|بروح الجيم|every day|daily|every morning|every night|every week|habit/i;
  const taskWord = /مهمة|لازم|ضروري|اعمل|أعمل|أعمل|أكمل|اكمل|خلص|أخلص|راجع|ذاكر|اتصل|أبعت|ابعت|روح|احجز|أحجز|اشتري|سلّم|سلم|فكّرني|فكرني|must|need to|call|email|book|buy|finish|review|submit|remind me/i;

  if (amount && moneyWord.test(text)) return { type: 'expense', text, amount };
  if (goalWord.test(text)) return { type: 'goal', text, amount: null };
  if (habitWord.test(text)) return { type: 'habit', text, amount: null };
  if (taskWord.test(text)) return { type: 'task', text, amount: null };
  if (amount && /^[\d\s.,]+(جنيه|ج\.م|ريال|دولار)?$/.test(text)) return { type: 'expense', text, amount };
  // "قهوة 35" أو "35 قهوة": مبلغ لوحده في أول أو آخر كلام قصير = مصروف.
  // لو فيه وحدة وقت أو عدد ("نمت 8 ساعات") بيفضل ملاحظة.
  const unitWord = /دقيقة|دقايق|ساعة|ساعات|يوم|أيام|اسبوع|أسبوع|شهر|مرة|مرات|كيلو|متر|سنة|سنين|minute|hour|day|week|month|time|times|km|kilo/i;
  const shortCapture = text.split(/\s+/).filter(Boolean).length <= 5;
  const edgeAmount = /^[\d٠-٩]|[\d٠-٩]\s*(جنيه|ج\.م|ريال|دولار|يورو|egp|usd|pounds?)?\s*$/i;
  if (amount && shortCapture && edgeAmount.test(text) && !unitWord.test(text)) return { type: 'expense', text, amount };
  return { type: 'note', text, amount: null };
}

export default function QuickCapture({ addQuickItem, removeQuickItem, showToast, playSuccessSound }) {
  const [text, setText] = useState('');
  const [last, setLast] = useState(null);
  // لو المستخدم ناوى يحوّلها لمصروف ومفيش مبلغ، بنسأله عليه بدل ما نسجّل صفر
  const { t } = useLanguage();
  const LABEL = CAPTURE_TYPES.reduce((acc, item) => ({ ...acc, [item.id]: t(item.labelKey) }), {});
  const [pendingExpense, setPendingExpense] = useState(null);
  const [expenseAmount, setExpenseAmount] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    const guess = guessCapture(value);
    const id = addQuickItem(guess.type, guess.text, guess.amount);
    if (!id) return;
    setLast({ id, ...guess });
    setText('');
    playSuccessSound();
    showToast(t('capture.saved', { type: LABEL[guess.type] }));
  };

  const reassign = (type) => {
    if (!last || type === last.type) return;
    // مصروف من غير مبلغ = مفيش مصروف. بنطلب المبلغ الأول.
    if (type === 'expense' && !(Number(last.amount) > 0)) {
      setPendingExpense(type);
      setExpenseAmount('');
      return;
    }
    removeQuickItem(last.type, last.id);
    const id = addQuickItem(type, last.text, last.amount);
    setLast({ ...last, id, type });
    playSuccessSound();
    showToast(t('capture.moved', { type: LABEL[type] }));
  };

  const confirmExpenseMove = () => {
    const amount = Number(String(expenseAmount).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast(t('capture.amountPositive'));
      return;
    }
    removeQuickItem(last.type, last.id);
    const id = addQuickItem('expense', last.text, amount);
    setLast({ ...last, id, type: 'expense', amount });
    setPendingExpense(null);
    setExpenseAmount('');
    playSuccessSound();
    showToast(t('capture.savedExpense'));
  };

  return (
    <div className="rounded-2xl border border-primary-200 bg-card p-3 shadow-sm sm:p-4">
      <form onSubmit={submit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Sparkles className="absolute right-3 top-2.5 h-4 w-4 text-primary-600" />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('capture.placeholder')}
            aria-label={t('capture.aria')}
            className="w-full rounded-xl border border-line-strong py-2 pr-9 pl-3 text-sm focus:border-primary-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!text.trim()}
          className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white hover:bg-primary-500 disabled:opacity-50"
        >
          {t('capture.submit')}
        </button>
      </form>

      {last && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
          <span className="text-[11px] font-medium text-ink-muted">
            {t('capture.wrong', { type: LABEL[last.type] })}
          </span>
          {pendingExpense && (
            <span className="flex w-full items-center gap-1.5 rounded-xl bg-accent-50 p-2">
              <input
                type="number"
                inputMode="decimal"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder={t('capture.amountQ')}
                aria-label={t('capture.amountAria')}
                className="w-24 rounded-lg border border-accent-200 px-2 py-1 text-[11px]"
              />
              <button
                type="button"
                onClick={confirmExpenseMove}
                className="rounded-lg bg-accent-700 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                {t('capture.recordExpense')}
              </button>
              <button
                type="button"
                onClick={() => { setPendingExpense(null); setExpenseAmount(''); }}
                className="rounded-lg border border-accent-200 px-2 py-1 text-[11px] text-accent-700"
              >
                {t('common.cancel')}
              </button>
            </span>
          )}
          {!pendingExpense && CAPTURE_TYPES.filter((item) => item.id !== last.type).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => reassign(item.id)}
              className="rounded-lg border border-line bg-sand-50 px-2 py-1 text-[11px] font-medium text-ink hover:border-primary-400 hover:text-primary-700"
            >
              {t(item.labelKey)}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setLast(null)}
            aria-label={t('capture.done')}
            className="mr-auto rounded-lg p-1 text-primary-600 hover:bg-primary-50"
          >
            <Check className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
