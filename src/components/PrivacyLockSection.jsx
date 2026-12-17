import React, { useState } from 'react';
import {
  Lock,
  Unlock,
  ShieldCheck,
  ShieldAlert,
  Download,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';
import { MIN_PASSPHRASE_LENGTH, validateNewPassphrase } from '../lib/privacyLock';

/**
 * قسم "قفل الخصوصية" في الإعدادات / الملف الشخصي.
 * - بيوضح الحالة (مقفول / مفتوح).
 * - تفعيل: كلمة قفل 12 حرف على الأقل + تأكيدها + تحذير واضح + تصدير نسخة احتياطية قبل التفعيل.
 * - إلغاء: لازم كلمة القفل، وبعدها البيانات بترجع تتحفظ عادية.
 */
export default function PrivacyLockSection({
  status,
  busy,
  cryptoAvailable,
  onEnable,
  onDisable,
  onExportBackup,
}) {
  const [mode, setMode] = useState('idle'); // idle | enable | disable
  const [passphrase, setPassphrase] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);

  const locked = status === 'unlocked';
  const isBusy = working || busy;

  const reset = () => {
    setMode('idle');
    setPassphrase('');
    setConfirmation('');
    setAcknowledged(false);
    setError('');
  };

  const submitEnable = async (e) => {
    e.preventDefault();
    setError('');
    const validation = validateNewPassphrase(passphrase, confirmation);
    if (validation) {
      setError(validation);
      return;
    }
    if (!acknowledged) {
      setError('لازم تأكد إنك فهمت إن نسيان الكلمة معناه فقدان البيانات نهائيًا.');
      return;
    }
    setWorking(true);
    try {
      await onEnable(passphrase);
      setPassphrase('');
      setConfirmation('');
      setAcknowledged(false);
      setMode('idle');
    } catch (err) {
      setError(err?.message || 'تعذر تفعيل القفل. البيانات زي ما هي، جرّب تاني.');
    } finally {
      setWorking(false);
    }
  };

  const submitDisable = async (e) => {
    e.preventDefault();
    setError('');
    if (!passphrase) {
      setError('اكتب كلمة قفل الخصوصية لإلغاء القفل.');
      return;
    }
    setWorking(true);
    try {
      await onDisable(passphrase);
      setPassphrase('');
      setMode('idle');
    } catch (err) {
      setError(err?.message || 'تعذر إلغاء القفل. جرّب تاني.');
    } finally {
      setWorking(false);
    }
  };

  return (
    <section
      data-testid="privacy-lock-section"
      className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <div
            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
              locked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {locked ? <ShieldCheck className="h-5 w-5" /> : <Unlock className="h-5 w-5" />}
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">قفل الخصوصية</h4>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
              تشفير كامل للبيانات في متصفحك (AES-GCM) قبل الحفظ في السحابة. اختياري، ولو مش مفعّل بياناتك بتتحفظ عادية زي الأول.
            </p>
          </div>
        </div>
        <span
          data-testid="privacy-lock-status"
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            locked ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
          }`}
        >
          {locked ? 'مقفول' : 'مفتوح'}
        </span>
      </div>

      {!cryptoAvailable && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
          المتصفح ده مش بيدعم Web Crypto، فقفل الخصوصية مش متاح فيه. جرّب متصفح حديث على HTTPS أو localhost.
        </p>
      )}

      {mode === 'idle' && (
        <div className="flex flex-wrap gap-2">
          {!locked ? (
            <button
              data-testid="privacy-lock-open-enable"
              type="button"
              disabled={!cryptoAvailable}
              onClick={() => {
                setMode('enable');
                setError('');
              }}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>تفعيل قفل الخصوصية</span>
            </button>
          ) : (
            <button
              data-testid="privacy-lock-open-disable"
              type="button"
              onClick={() => {
                setMode('disable');
                setError('');
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <Unlock className="h-3.5 w-3.5" />
              <span>إلغاء قفل الخصوصية</span>
            </button>
          )}
        </div>
      )}

      {mode === 'enable' && (
        <form onSubmit={submitEnable} className="space-y-3" data-testid="privacy-lock-enable-form">
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] leading-relaxed text-rose-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              <strong className="font-bold">تحذير مهم:</strong> كلمة قفل الخصوصية مش بتتحفظ عندنا ولا في السحابة. لو نسيتها،
              بياناتك المشفرة مش هتقدر تتفتح تاني ومفيش استرجاع — يعني فقدان البيانات نهائيًا. صدّر نسخة احتياطية الأول.
            </span>
          </div>

          <button
            data-testid="privacy-lock-export"
            type="button"
            onClick={onExportBackup}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5" />
            <span>تصدير نسخة احتياطية (غير مشفرة) قبل التفعيل</span>
          </button>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">
              كلمة قفل الخصوصية ({MIN_PASSPHRASE_LENGTH} حرف على الأقل)
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-emerald-500">
              <KeyRound className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                data-testid="privacy-lock-new-passphrase"
                type="password"
                value={passphrase}
                onChange={(e) => setPassphrase(e.target.value)}
                autoComplete="new-password"
                spellCheck={false}
                className="w-full bg-transparent py-2 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">تأكيد كلمة القفل</label>
            <input
              data-testid="privacy-lock-confirm-passphrase"
              type="password"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              autoComplete="new-password"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          <label className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-600">
            <input
              data-testid="privacy-lock-ack"
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-600"
            />
            <span>فاهم إن نسيان كلمة القفل معناه فقدان البيانات نهائيًا، ومفيش طريقة لاسترجاعها.</span>
          </label>

          {error && (
            <p data-testid="privacy-lock-error" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              data-testid="privacy-lock-enable-submit"
              type="submit"
              disabled={isBusy}
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
            >
              {isBusy ? 'جاري التشفير والحفظ...' : 'تفعيل القفل الآن'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {mode === 'disable' && (
        <form onSubmit={submitDisable} className="space-y-3" data-testid="privacy-lock-disable-form">
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              بعد إلغاء القفل، بياناتك هتتحفظ <strong className="font-bold">غير مشفرة</strong> في السحابة زي الأول. محتاج كلمة القفل
              الحالية عشان تأكد إن ده انت.
            </span>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">كلمة قفل الخصوصية الحالية</label>
            <input
              data-testid="privacy-lock-disable-passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              autoComplete="current-password"
              spellCheck={false}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
            />
          </div>

          {error && (
            <p data-testid="privacy-lock-error" className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}

          <div className="flex gap-2">
            <button
              data-testid="privacy-lock-disable-submit"
              type="submit"
              disabled={isBusy}
              className="flex-1 rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-60"
            >
              {isBusy ? 'جاري إلغاء القفل...' : 'تأكيد إلغاء القفل'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
