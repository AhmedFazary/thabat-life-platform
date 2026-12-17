import React from 'react';
import { CheckCircle2, Circle, User, Wallet, Target, ArrowLeft, Plus } from 'lucide-react';
import QuickCapture from './QuickCapture';

const PRIORITY_ORDER = { 'عالية': 0, 'متوسطة': 1, 'منخفضة': 2 };

export default function DashboardTab({ ctx }) {
  const {
    session,
    data,
    setActiveTab,
    openProfileModal,
    selectedDay,
    todayHabitsDone,
    habitsPercent,
    financeSummary,
    selectedMonth,
    toggleHabitDay,
    cycleTaskStatus,
    addQuickItem,
    removeQuickItem,
    showToast,
    playSuccessSound,
  } = ctx;

  const openTasks = (data.workTasks || [])
    .filter((t) => t.status !== 'done')
    .slice()
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3))
    .slice(0, 3);

  const nextHabit = (data.habits || []).find((h) => !h.week?.[selectedDay]);
  const monthExpenses = (data.transactionsByMonth?.[selectedMonth] || [])
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="space-y-4">
      <QuickCapture
        addQuickItem={addQuickItem}
        removeQuickItem={removeQuickItem}
        showToast={showToast}
        playSuccessSound={playSuccessSound}
      />

      <button
        onClick={openProfileModal}
        className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-right shadow-sm"
      >
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center">
          {data.profile?.avatar ? (
            <img src={data.profile.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <User className="h-5 w-5 text-emerald-600" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-slate-900">{session.name}</div>
          {(data.profile?.bio || '').trim() ? (
            <div className="truncate text-[11px] text-slate-500">{data.profile.bio.trim()}</div>
          ) : null}
        </div>
        <span className="shrink-0 text-[11px] font-bold text-emerald-700">الملف</span>
      </button>

      {/* 1) أهم 3 مهام النهارده */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target className="h-4 w-4 text-emerald-600" />
            أهم 3 مهام النهارده
          </h3>
          <button onClick={() => setActiveTab('work')} className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline">
            كل المهام <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        {openTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center">
            <p className="text-xs text-slate-500">مفيش مهام مفتوحة. اكتب مهمة في الكتابة السريعة فوق.</p>
            <button
              onClick={() => setActiveTab('work')}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-bold text-slate-700"
            >
              <Plus className="h-3 w-3" /> أضف مهمة
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {openTasks.map((t) => (
              <button
                key={t.id}
                onClick={() => cycleTaskStatus(t.id)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-right active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Circle className="h-5 w-5 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-slate-800">{t.title}</div>
                    <div className="text-[11px] text-slate-400">
                      {t.project} • {t.priority}
                    </div>
                  </div>
                </div>
                <CheckCircle2 className="h-4 w-4 shrink-0 text-slate-300" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 2) العادة الوحيدة اللي لسه مكملتش */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            العادة الجاية
          </h3>
          <button onClick={() => setActiveTab('habits')} className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline">
            العادات ({todayHabitsDone}/{(data.habits || []).length}) <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        {nextHabit ? (
          <button
            onClick={() => toggleHabitDay(nextHabit.id, selectedDay)}
            className="flex w-full items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-right active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Circle className="h-6 w-6 shrink-0 text-emerald-500" />
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-900">{nextHabit.title}</div>
                <div className="text-[11px] text-slate-500">{nextHabit.time || 'أي وقت'} • {nextHabit.streak || 0} يوم استمرار</div>
              </div>
            </div>
            <span className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white">تم</span>
          </button>
        ) : (
          <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 p-4 text-center text-xs font-bold text-emerald-800">
            خلّصت كل عادات النهارده — {habitsPercent}% مكتمل 🎉
          </div>
        )}
      </div>

      {/* 3) رقم فلوس واحد للشهر */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Wallet className="h-4 w-4 text-sky-600" />
            فلوس شهر {selectedMonth}
          </h3>
          <button onClick={() => setActiveTab('finance')} className="flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline">
            التفاصيل <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-slate-900">
            {Number(financeSummary?.balance || 0).toLocaleString('ar-EG-u-nu-latn')}
          </span>
          <span className="text-xs text-slate-500">ج.م رصيد</span>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          صرفت {monthExpenses.toLocaleString('ar-EG-u-nu-latn')} ج.م الشهر ده
        </p>
      </div>
    </div>
  );
}
