import React, { useState } from 'react';
import { Sparkles, Target, Repeat, ArrowLeft, X } from 'lucide-react';
import { useLanguage } from '../i18n';

// إعداد أول مرة: 3 خطوات سريعة عشان الرئيسية تبدأ مليانة من أول يوم
export default function FirstRunSetup({ session, onFinish, onSkip, showToast }) {
  const { t, dir } = useLanguage();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(session?.name || '');
  const [goal, setGoal] = useState('');
  const [habit, setHabit] = useState('');
  const [busy, setBusy] = useState(false);

  const finish = () => {
    setBusy(true);
    onFinish({
      name: name.trim() || session?.name || t('onb.defaultName'),
      goal: goal.trim(),
      habit: habit.trim(),
    });
    setBusy(false);
  };

  const steps = [
    { id: 1, icon: Sparkles, title: t('first.step1.title'), hint: t('first.step1.hint') },
    { id: 2, icon: Target, title: t('first.step2.title'), hint: t('first.step2.hint') },
    { id: 3, icon: Repeat, title: t('first.step3.title'), hint: t('first.step3.hint') },
  ];

  return (
    <div dir={dir} className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-line bg-card p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-ink">{t('first.title')}</h2>
            <p className="mt-1 text-xs text-ink-muted">{t('first.sub')}</p>
          </div>
          <button onClick={onSkip} aria-label={t('first.skipAria')} className="hit rounded-lg text-ink-muted hover:bg-sand-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-1.5">
          {steps.map((s) => (
            <div key={s.id} className={`h-1.5 flex-1 rounded-full ${step >= s.id ? 'bg-primary-600' : 'bg-sand-200'}`} />
          ))}
        </div>

        <div className="mt-5 space-y-3">
          {step === 1 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">{t('first.nameLabel')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('first.namePlaceholder')}
                className="w-full rounded-xl border border-line-strong px-3 py-2.5 text-sm"
              />
            </div>
          )}
          {step === 2 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">{t('first.goalLabel')}</label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder={t('first.goalPlaceholder')}
                className="w-full rounded-xl border border-line-strong px-3 py-2.5 text-sm"
              />
            </div>
          )}
          {step === 3 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-ink-muted">{t('first.habitLabel')}</label>
              <input
                type="text"
                value={habit}
                onChange={(e) => setHabit(e.target.value)}
                placeholder={t('first.habitPlaceholder')}
                className="w-full rounded-xl border border-line-strong px-3 py-2.5 text-sm"
              />
            </div>
          )}
          <p className="text-[11px] text-ink-muted">
            {t('first.editable', { hint: steps.find((s) => s.id === step)?.hint })}
          </p>
        </div>

        <div className="mt-5 flex gap-2">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="rounded-xl border border-line px-4 py-2.5 text-sm text-ink-muted"
            >
              {t('common.back')}
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary-600 py-2.5 text-sm font-bold text-white"
            >
              {t('common.next')} <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
            </button>
          ) : (
            <button
              onClick={finish}
              disabled={busy}
              className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              {t('first.start')}
            </button>
          )}
        </div>

        <button onClick={onSkip} className="mt-3 w-full text-center text-[11px] text-ink-muted hover:underline">
          {t('first.skip')}
        </button>
      </div>
    </div>
  );
}
