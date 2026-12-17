import React, { useState } from 'react';
import { Sparkles, Target, Repeat, ArrowLeft, X } from 'lucide-react';

// إعداد أول مرة: 3 خطوات سريعة عشان الرئيسية تبدأ مليانة من أول يوم
export default function FirstRunSetup({ session, onFinish, onSkip, showToast }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(session?.name || '');
  const [goal, setGoal] = useState('');
  const [habit, setHabit] = useState('');
  const [busy, setBusy] = useState(false);

  const finish = () => {
    setBusy(true);
    onFinish({
      name: name.trim() || session?.name || 'مستخدم',
      goal: goal.trim(),
      habit: habit.trim(),
    });
    setBusy(false);
  };

  const steps = [
    { id: 1, icon: Sparkles, title: 'اسمك', hint: 'الاسم اللي هيظهر في الرئيسية' },
    { id: 2, icon: Target, title: 'هدف واحد', hint: 'أي هدف بسيط دلوقتي، وتقدر تغيره بعدين' },
    { id: 3, icon: Repeat, title: 'عادة واحدة', hint: 'عادة واحدة تعملها كل يوم' },
  ];

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">خطوتين وتبدأ</h2>
            <p className="mt-1 text-xs text-slate-500">3 خطوات سريعة عشان الرئيسية متبقاش فاضية من أول يوم</p>
          </div>
          <button onClick={onSkip} aria-label="تخطي" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-1.5">
          {steps.map((s) => (
            <div key={s.id} className={`h-1.5 flex-1 rounded-full ${step >= s.id ? 'bg-emerald-600' : 'bg-slate-200'}`} />
          ))}
        </div>

        <div className="mt-5 space-y-3">
          {step === 1 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">اسمك</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اكتب اسمك"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          )}
          {step === 2 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">هدف واحد تحبه</label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="مثلاً: أخلص مشروع التخرج"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          )}
          {step === 3 && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">عادة واحدة كل يوم</label>
              <input
                type="text"
                value={habit}
                onChange={(e) => setHabit(e.target.value)}
                placeholder="مثلاً: أقرأ 10 صفحات"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          )}
          <p className="text-[11px] text-slate-500">
            {steps.find((s) => s.id === step)?.hint} — كل ده قابل للتعديل أو الحذف في أي وقت.
          </p>
        </div>

        <div className="mt-5 flex gap-2">
          {step > 1 && (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-600"
            >
              رجوع
            </button>
          )}
          {step < 3 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white"
            >
              التالي <ArrowLeft className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={finish}
              disabled={busy}
              className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              ابدأ
            </button>
          )}
        </div>

        <button onClick={onSkip} className="mt-3 w-full text-center text-[11px] text-slate-500 hover:underline">
          سيبها، هبدأ لوحدي
        </button>
      </div>
    </div>
  );
}
