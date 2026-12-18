import React, { useState } from 'react';
import { CheckCircle2, ArrowLeft, Sparkles } from 'lucide-react';
import { generateSmartGoalSteps } from '../constants/data';
import { useLanguage } from '../i18n';

export default function OnboardingModal({ open, initialName, onComplete }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialName || '');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalArea, setGoalArea] = useState('التعلم والتطوير');
  const [habitTitle, setHabitTitle] = useState('');
  const [habitTime, setHabitTime] = useState(() => t('onb.defaultTime'));
  const [includeSample, setIncludeSample] = useState(true);

  if (!open) return null;

  const handleFinish = () => {
    const cleanName = name.trim() || initialName || t('onb.defaultName');
    const cleanGoal = goalTitle.trim();
    const cleanHabit = habitTitle.trim();

    const firstGoal = cleanGoal
      ? {
          id: 'g_' + Date.now(),
          area: goalArea,
          title: cleanGoal,
          steps: generateSmartGoalSteps(cleanGoal, goalArea),
          comment: '',
        }
      : null;

    const firstHabit = cleanHabit
      ? {
          id: 'h_' + Date.now(),
          title: cleanHabit,
          category: 'تطوير',
          time: habitTime.trim() || t('onb.defaultTime'),
          streak: 0,
          subHabits: [],
          week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
        }
      : null;

    onComplete({ name: cleanName, firstGoal, firstHabit, includeSample });
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-line bg-card p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-600 text-lg font-extrabold text-white">
            {t('brand.glyphOnboarding')}
          </div>
          <h2 className="text-xl font-bold text-ink">{t('onb.title')}</h2>
          <p className="text-xs text-ink-muted">{t('onb.step', { step })}</p>
          <div className="flex gap-1.5 pt-1">
            {[1, 2, 3].map((n) => (
              <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? 'bg-primary-600' : 'bg-sand-200'}`} />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-ink">{t('onb.q1')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('onb.namePlaceholder')}
              className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm focus:border-primary-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-bold text-white hover:bg-primary-500"
            >
              <span>{t('common.next')}</span>
              <ArrowLeft className="h-4 w-4 ltr:rotate-180" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-ink">{t('onb.q2')}</label>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder={t('onb.goalPlaceholder')}
              className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm focus:border-primary-500 focus:outline-none"
            />
            <select
              value={goalArea}
              onChange={(e) => setGoalArea(e.target.value)}
              className="w-full rounded-xl border border-line-strong px-3 py-2.5 text-sm"
            >
              <option value="الدين والعبادات">{t('onb.area.faith')}</option>
              <option value="التعلم والتطوير">{t('onb.area.learning')}</option>
              <option value="الشغل والمشاريع">{t('onb.area.work')}</option>
              <option value="المال والادخار">{t('onb.area.money')}</option>
              <option value="الصحة واللياقة">{t('onb.area.health')}</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-line px-4 py-3 text-sm text-ink-muted"
              >
                {t('common.back')}
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-primary-600 py-3 text-sm font-bold text-white hover:bg-primary-500"
              >
                {t('common.next')}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-ink">{t('onb.q3')}</label>
            <input
              type="text"
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              placeholder={t('onb.habitPlaceholder')}
              className="w-full rounded-xl border border-line-strong px-4 py-3 text-sm focus:border-primary-500 focus:outline-none"
            />
            <input
              type="text"
              value={habitTime}
              onChange={(e) => setHabitTime(e.target.value)}
              placeholder={t('onb.timePlaceholder')}
              className="w-full rounded-xl border border-line-strong px-4 py-2.5 text-sm"
            />
            <label className="flex items-start gap-2.5 rounded-xl border border-primary-200 bg-primary-50/70 p-3 text-xs text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={includeSample}
                onChange={(e) => setIncludeSample(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary-600"
              />
              <span>{t('onb.sample')}</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-line px-4 py-3 text-sm text-ink-muted"
              >
                {t('common.back')}
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-bold text-white hover:bg-primary-500"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t('onb.enter')}</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onComplete({ name: name.trim() || initialName || t('onb.defaultName'), firstGoal: null, firstHabit: null, includeSample: false })}
          className="w-full text-center text-xs text-ink-muted hover:text-ink-muted"
        >
          {t('onb.skip')}
        </button>
      </div>
    </div>
  );
}
