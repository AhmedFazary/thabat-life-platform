import React, { useState } from 'react';
import { CheckCircle2, ArrowLeft, Sparkles } from 'lucide-react';
import { generateSmartGoalSteps } from '../constants/data';

export default function OnboardingModal({ open, initialName, onComplete }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(initialName || '');
  const [goalTitle, setGoalTitle] = useState('');
  const [goalArea, setGoalArea] = useState('التعلم والتطوير');
  const [habitTitle, setHabitTitle] = useState('');
  const [habitTime, setHabitTime] = useState('صباحاً');
  const [includeSample, setIncludeSample] = useState(true);

  if (!open) return null;

  const handleFinish = () => {
    const cleanName = name.trim() || initialName || 'مستخدم';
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
          time: habitTime.trim() || 'صباحاً',
          streak: 0,
          subHabits: [],
          week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
        }
      : null;

    onComplete({ name: cleanName, firstGoal, firstHabit, includeSample });
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-lg font-extrabold text-white">
            مَ
          </div>
          <h2 className="text-xl font-bold text-slate-900">ابدأ رحلتك في مَسار</h2>
          <p className="text-xs text-slate-500">خطوة {step} من 3 — أقل من دقيقة</p>
          <div className="flex gap-1.5 pt-1">
            {[1, 2, 3].map((n) => (
              <div key={n} className={`h-1.5 flex-1 rounded-full ${step >= n ? 'bg-emerald-600' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">1. تحب نناديك بإيه؟</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اكتب اسمك..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500"
            >
              <span>التالي</span>
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">2. اكتب أهم هدف عايز توصله</label>
            <input
              type="text"
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="مثلاً: حفظ القرآن أو إتقان الإنجليزية..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={goalArea}
              onChange={(e) => setGoalArea(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
            >
              <option value="الدين والعبادات">الدين والعبادات</option>
              <option value="التعلم والتطوير">التعلم والتطوير</option>
              <option value="الشغل والمشاريع">الشغل والمشاريع</option>
              <option value="المال والادخار">المال والادخار</option>
              <option value="الصحة واللياقة">الصحة واللياقة</option>
            </select>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500"
              >
                التالي
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">3. اختار عادة يومية واحدة تبدأ بيها</label>
            <input
              type="text"
              value={habitTitle}
              onChange={(e) => setHabitTitle(e.target.value)}
              placeholder="مثلاً: قراءة 10 صفحات يومياً..."
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <input
              type="text"
              value={habitTime}
              onChange={(e) => setHabitTime(e.target.value)}
              placeholder="الوقت المفضل (مثلاً: صباحاً)"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm"
            />
            <label className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={includeSample}
                onChange={(e) => setIncludeSample(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-600"
              />
              <span>إضافة بيانات تجريبية خفيفة عشان الرئيسية تبقى جاهزة فوراً (تقدر تمسحها بضغطة واحدة في أي وقت).</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600"
              >
                رجوع
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500"
              >
                <Sparkles className="h-4 w-4" />
                <span>ادخل لمَسار</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => onComplete({ name: name.trim() || initialName || 'مستخدم', firstGoal: null, firstHabit: null, includeSample: false })}
          className="w-full text-center text-xs text-slate-400 hover:text-slate-600"
        >
          تخطي الإعداد الآن
        </button>
      </div>
    </div>
  );
}
