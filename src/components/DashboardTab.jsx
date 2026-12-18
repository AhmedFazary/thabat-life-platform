import React from 'react';
import { CheckCircle2, Circle, Wallet, Target, ArrowLeft, CalendarRange } from 'lucide-react';
import QuickCapture from './QuickCapture';
import TaskList from './TaskList';
import { DayCard } from './ActivityCards';
import { habitDoneOn } from '../lib/activity';

export default function DashboardTab({ ctx }) {
  const {
    data,
    setActiveTab,
    todayKey,
    todayDayId,
    habitStreaks,
    todayHabitsDone,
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
        <div className="h-16 animate-pulse rounded-2xl border border-line bg-card" />
        <div className="h-14 animate-pulse rounded-2xl border border-line bg-card" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-2 rounded-2xl border border-line bg-card p-4">
            <div className="h-3 w-28 animate-pulse rounded bg-sand-200" />
            <div className="h-10 animate-pulse rounded-xl bg-sand-100" />
            <div className="h-10 animate-pulse rounded-xl bg-sand-100" />
          </div>
        ))}
        <p className="text-center text-[11px] text-ink-muted">بنجهّز بياناتك…</p>
      </div>
    );
  }

  // نسبة الأسبوع: متوسط إنجاز العادات على أيام الأسبوع
  const weekPercent = (() => {
    const rows = (weeklyChartData || []).filter((row) => row["نسبة_الإنجاز"] !== null);
    if (!rows.length) return null;
    const sum = rows.reduce((acc, r) => acc + (Number(r['نسبة_الإنجاز']) || 0), 0);
    return Math.round(sum / rows.length);
  })();

  // أهم 3 عادات: اللي لسه مكملتش النهاردة الأول، وبعدها الأطول استمرارًا
  const rankedHabits = [...(data.habits || [])]
    .sort((a, b) => {
      const doneA = habitDoneOn(data,a.id,todayKey) ? 1 : 0;
      const doneB = habitDoneOn(data,b.id,todayKey) ? 1 : 0;
      if (doneA !== doneB) return doneA - doneB;
      return (habitStreaks[b.id]?.count || 0) - (habitStreaks[a.id]?.count || 0);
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

      <DayCard ctx={ctx}/>

      {/* شريط الأسبوع: رقم واحد ويفتح الإحصائيات على الأسبوعي */}
      <button
        onClick={() => {
          if (setStatsPeriod) setStatsPeriod('week');
          setActiveTab('stats');
        }}
        className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-4 py-2.5 text-right shadow-sm"
      >
        <CalendarRange className="h-4 w-4 shrink-0 text-primary-600" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-bold text-ink">إنجاز الأسبوع</span>
            <span className="text-sm font-extrabold text-primary-700">{weekPercent===null?"—":`${weekPercent}%`}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
            <div className="h-full rounded-full bg-primary-500" style={{ width: `${weekPercent===null?"—":`${weekPercent}%`}` }} />
          </div>
        </div>
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
      </button>

      {/* 1) مهام النهاردة */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Target className="h-4 w-4 text-primary-600" />
            أهم مهام النهاردة
          </h3>
          <button onClick={() => setActiveTab('work')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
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
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <CheckCircle2 className="h-4 w-4 text-primary-600" />
            أهم عاداتك
          </h3>
          <button onClick={() => setActiveTab('habits')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
            العادات ({todayHabitsDone}/{(data.habits || []).length}) <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        {rankedHabits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-primary-300 bg-primary-50/60 p-4 text-center text-xs font-bold text-primary-800">
            ضيف أول عادة من تاب «عاداتي»
          </div>
        ) : (
          <div className="space-y-2">
            {rankedHabits.map((h) => {
              const done = habitDoneOn(data,h.id,todayKey);
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabitDay(h.id, todayDayId)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-3 text-right transition active:scale-[0.99] ${
                    done ? 'border-primary-300 bg-primary-50' : 'border-line bg-sand-100/70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-primary-600" />
                    ) : (
                      <Circle className="h-6 w-6 shrink-0 text-ink-muted" />
                    )}
                    <div className="min-w-0">
                      <div className={`truncate text-sm font-bold ${done ? 'text-ink-muted line-through' : 'text-ink'}`}>
                        {h.title}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {h.time || 'أي وقت'} • {habitStreaks[h.id]?.count || 0} يوم استمرار
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${done ? 'bg-primary-100 text-primary-700' : 'bg-primary-600 text-white'}`}>
                    {done ? 'تمت' : 'تم'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3) رقم فلوس واحد للشهر */}
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Wallet className="h-4 w-4 text-primary-600" />
            فلوس شهر {selectedMonth}
          </h3>
          <button onClick={() => setActiveTab('finance')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
            التفاصيل <ArrowLeft className="h-3 w-3" />
          </button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-ink">
            {Number(financeSummary?.balance || 0).toLocaleString('ar-EG-u-nu-latn')}
          </span>
          <span className="text-xs text-ink-muted">ج.م رصيد</span>
        </div>
        <p className="mt-1 text-[11px] text-ink-muted">
          صرفت {monthExpenses.toLocaleString('ar-EG-u-nu-latn')} ج.م الشهر ده
        </p>
      </div>
    </div>
  );
}
