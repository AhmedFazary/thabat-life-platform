import React from 'react';
import { CheckCircle2, Circle, User, Wallet, Target, ArrowLeft, Plus, CalendarRange } from 'lucide-react';
import QuickCapture from './QuickCapture';
import TaskList from './TaskList';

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
    weeklyChartData,
    setStatsPeriod,
    dataLoading,
    hasCachedData,
    toggleHabitDay,
    cycleTaskStatus,
    addTask,
    deleteWorkTask,
    addQuickItem,
    removeQuickItem,
    showToast,
    playSuccessSound,
  } = ctx;

  // أول تحميل من غير كاش: بنرسم الهيكل فورًا بدل ما نعلّق الشاشة
  if (dataLoading && !hasCachedData) {
    return (
      <div className="space-y-4">
        <div className="h-16 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-14 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="h-3 w-28 animate-pulse rounded bg-slate-200" />
            <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-10 animate-pulse rounded-xl bg-slate-100" />
          </div>
        ))}
        <p className="text-center text-[11px] text-slate-400">بنجهّز بياناتك…</p>
      </div>
    );
  }

  // نسبة الأسبوع: متوسط إنجاز العادات على أيام الأسبوع
  const weekPercent = (() => {
    const rows = weeklyChartData || [];
    if (!rows.length) return 0;
    const sum = rows.reduce((acc, r) => acc + (Number(r['نسبة_الإنجاز']) || 0), 0);
    return Math.round(sum / rows.length);
  })();

  const openTasks = (data.workTasks || [])
    .filter((t) => t.status !== 'done')
    .slice()
    .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3))
    .slice(0, 3);

  // أهم 3 عادات: اللي لسه مكملتش النهاردة الأول، وبعدها الأطول استمرارًا
  const rankedHabits = [...(data.habits || [])]
    .sort((a, b) => {
      const doneA = a.week?.[selectedDay] ? 1 : 0;
      const doneB = b.week?.[selectedDay] ? 1 : 0;
      if (doneA !== doneB) return doneA - doneB;
      return (b.streak || 0) - (a.streak || 0);
    })
    .slice(0, 3);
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

      {/* شريط الأسبوع: رقم واحد ويفتح الإحصائيات على الأسبوعي */}
      <button
        onClick={() => {
          if (setStatsPeriod) setStatsPeriod('week');
          setActiveTab('stats');
        }}
        className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-right shadow-sm"
      >
        <CalendarRange className="h-4 w-4 shrink-0 text-emerald-600" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-bold text-slate-700">إنجاز الأسبوع</span>
            <span className="text-sm font-extrabold text-emerald-700">{weekPercent}%</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${weekPercent}%` }} />
          </div>
        </div>
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </button>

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

      {/* 1) مهام النهاردة */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Target className="h-4 w-4 text-emerald-600" />
            أهم مهام النهاردة
          </h3>
          <button onClick={() => setActiveTab('work')} className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline">
            كل المهام <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        <TaskList
          tasks={data.workTasks || []}
          onToggle={cycleTaskStatus}
          onDelete={deleteWorkTask}
          onAdd={addTask}
          compact
          compactLimit={3}
          onlyGroups={['overdue', 'today']}
          emptyHint="مفيش مهام النهاردة. اضغط «مهمة» واكتب واحدة."
        />
      </div>

      {/* 2) العادة الوحيدة اللي لسه مكملتش */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            أهم عاداتك
          </h3>
          <button onClick={() => setActiveTab('habits')} className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline">
            العادات ({todayHabitsDone}/{(data.habits || []).length}) <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        {rankedHabits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 p-4 text-center text-xs font-bold text-emerald-800">
            ضيف أول عادة من تاب «عاداتي»
          </div>
        ) : (
          <div className="space-y-2">
            {rankedHabits.map((h) => {
              const done = Boolean(h.week?.[selectedDay]);
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabitDay(h.id, selectedDay)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-right transition active:scale-[0.99] ${
                    done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                    ) : (
                      <Circle className="h-6 w-6 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0">
                      <div className={`truncate text-sm font-bold ${done ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
                        {h.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {h.time || 'أي وقت'} • {h.streak || 0} يوم استمرار
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${done ? 'bg-emerald-100 text-emerald-700' : 'bg-emerald-600 text-white'}`}>
                    {done ? 'تمت' : 'تم'}
                  </span>
                </button>
              );
            })}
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
