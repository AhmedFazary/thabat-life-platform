import React, { useState } from 'react';
import { Lock, KeyRound, LogOut, ShieldAlert } from 'lucide-react';

/**
 * شاشة فتح قفل الخصوصية.
 * بتظهر قبل أي عرض للبيانات لما يكون المستند المحفوظ مشفر.
 * مفيش أي كتابة على Firestore من الشاشة دي: لو الكلمة غلط بنعرض رسالة ونخلي المستخدم يعيد المحاولة.
 */
export default function PrivacyLockScreen({ email, busy, error, onUnlock, onLogout }) {
  const [passphrase, setPassphrase] = useState('');
  const [showPassphrase, setShowPassphrase] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    onUnlock(passphrase);
  };

  return (
    <div
      dir="rtl"
      data-testid="privacy-lock-screen"
      className="flex min-h-screen items-center justify-center bg-slate-50 p-4"
    >
      <div className="w-full max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Lock className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">أدخل كلمة قفل الخصوصية</h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              بياناتك على السحابة مشفرة بالكامل{email ? ` لحساب ${email}` : ''}. مفيش حاجة بتتعرض قبل ما القفل يتفتح.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">كلمة قفل الخصوصية</label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-300 px-3 focus-within:border-emerald-500">
              <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                data-testid="privacy-lock-passphrase"
                type={showPassphrase ? 'text' : 'password'}
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                placeholder="الكلمة اللي حددتها وقت تفعيل القفل"
                className="w-full bg-transparent py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassphrase((v) => !v)}
                className="shrink-0 text-[11px] font-semibold text-slate-500 hover:text-slate-700"
              >
                {showPassphrase ? 'إخفاء' : 'إظهار'}
              </button>
            </div>
          </div>

          {error && (
            <p
              data-testid="privacy-lock-error"
              className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium leading-relaxed text-rose-600"
            >
              {error}
            </p>
          )}

          <button
            data-testid="privacy-lock-submit"
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {busy ? 'جاري فتح القفل...' : 'فتح القفل'}
          </button>
        </form>

        <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            كلمة القفل مش محفوظة عندنا ولا في السحابة. لو نسيتها، البيانات المشفرة مفيش طريقة لاسترجاعها.
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
}
