import React, { useState } from 'react';
import { Sparkles, Check, X } from 'lucide-react';
import { normalizeArabicDigits } from '../constants/data';

export const CAPTURE_TYPES = [
  { id: 'task', label: 'مهمة' },
  { id: 'habit', label: 'عادة' },
  { id: 'expense', label: 'مصروف' },
  { id: 'goal', label: 'هدف' },
  { id: 'note', label: 'ملاحظة' },
];

const LABEL = CAPTURE_TYPES.reduce((acc, t) => ({ ...acc, [t.id]: t.label }), {});

const PREFIX_MAP = {
  'مهمة': 'task',
  'تاسك': 'task',
  'عادة': 'habit',
  'مصروف': 'expense',
  'فلوس': 'expense',
  'هدف': 'goal',
  'ملاحظة': 'note',
  'نوتة': 'note',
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
  if (prefixed && PREFIX_MAP[prefixed[1]]) {
    const body = prefixed[2].trim();
    return { type: PREFIX_MAP[prefixed[1]], text: body, amount: extractAmount(body) };
  }

  const amount = extractAmount(text);
  const moneyWord = /جنيه|ج\.م|جنية|ريال|دولار|يورو|egp|usd|sar|aed|دفعت|صرفت|اشتريت|شريت|فاتورة|مصروف|مصاريف|حساب|تمن|بتمن|كلفني|حولت/i;
  const goalWord = /هدفي|هدف|عايز أوصل|عاوز أوصل|أوصل لـ|اوصل ل|أخطط|خطط ل|بحلم|نفسي أوصل/i;
  const habitWord = /عادة|كل يوم|يومي|يومياً|يوميا|كل أسبوع|أسبوعياً|اسبوعيا|كل صباح|كل ليلة|بشرب|بقرأ|بروح الجيم/i;
  const taskWord = /مهمة|لازم|ضروري|اعمل|أعمل|أعمل|أكمل|اكمل|خلص|أخلص|راجع|ذاكر|اتصل|أبعت|ابعت|روح|احجز|أحجز|اشتري|سلّم|سلم|فكّرني|فكرني/i;

  if (amount && moneyWord.test(text)) return { type: 'expense', text, amount };
  if (goalWord.test(text)) return { type: 'goal', text, amount: null };
  if (habitWord.test(text)) return { type: 'habit', text, amount: null };
  if (taskWord.test(text)) return { type: 'task', text, amount: null };
  if (amount && /^[\d\s.,]+(جنيه|ج\.م|ريال|دولار)?$/.test(text)) return { type: 'expense', text, amount };
  return { type: 'note', text, amount: null };
}

export default function QuickCapture({ addQuickItem, removeQuickItem, showToast, playSuccessSound }) {
  const [text, setText] = useState('');
  const [last, setLast] = useState(null);
  // لو المستخدم ناوى يحوّلها لمصروف ومفيش مبلغ، بنسأله عليه بدل ما نسجّل صفر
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
    showToast(`اتحفظت في ${LABEL[guess.type]}`);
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
    showToast(`اتنقلت لـ ${LABEL[type]}`);
  };

  const confirmExpenseMove = () => {
    const amount = Number(String(expenseAmount).replace(/[^0-9.]/g, ''));
    if (!Number.isFinite(amount) || amount <= 0) {
      showToast('اكتب مبلغ أكبر من صفر');
      return;
    }
    removeQuickItem(last.type, last.id);
    const id = addQuickItem('expense', last.text, amount);
    setLast({ ...last, id, type: 'expense', amount });
    setPendingExpense(null);
    setExpenseAmount('');
    playSuccessSound();
    showToast('اتحفظت في مصروف');
  };

  return (
    <div className="rounded-2xl border border-emerald-200 bg-white p-3 shadow-sm sm:p-4">
      <form onSubmit={submit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <Sparkles className="absolute right-3 top-2.5 h-4 w-4 text-emerald-500" />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب أي حاجة: مهمة، عادة، مصروف، هدف، أو ملاحظة..."
            aria-label="كتابة سريعة"
            className="w-full rounded-xl border border-slate-300 py-2 pr-9 pl-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={!text.trim()}
          className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
        >
          سجّل
        </button>
      </form>

      {last && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5">
          <span className="text-[11px] font-medium text-slate-500">
            اتحفظت في {LABEL[last.type]} — غلط؟
          </span>
          {pendingExpense && (
            <span className="flex w-full items-center gap-1.5 rounded-xl bg-amber-50 p-2">
              <input
                type="number"
                inputMode="decimal"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="المبلغ؟"
                aria-label="مبلغ المصروف"
                className="w-24 rounded-lg border border-amber-300 px-2 py-1 text-[11px]"
              />
              <button
                type="button"
                onClick={confirmExpenseMove}
                className="rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white"
              >
                سجّل المصروف
              </button>
              <button
                type="button"
                onClick={() => { setPendingExpense(null); setExpenseAmount(''); }}
                className="rounded-lg border border-amber-200 px-2 py-1 text-[11px] text-amber-800"
              >
                إلغاء
              </button>
            </span>
          )}
          {!pendingExpense && CAPTURE_TYPES.filter((t) => t.id !== last.type).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => reassign(t.id)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
            >
              {t.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setLast(null)}
            aria-label="تمام"
            className="mr-auto rounded-lg p-1 text-emerald-600 hover:bg-emerald-50"
          >
            <Check className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
