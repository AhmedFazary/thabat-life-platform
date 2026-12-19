import React from 'react';
import { CheckCircle2, Circle, Wallet, Target, ArrowLeft, CalendarRange } from 'lucide-react';
import QuickCapture from './QuickCapture';
import TaskList from './TaskList';
import { DayCard } from './ActivityCards';
import { habitDoneOn } from '../lib/activity';
import { useLanguage, displayTime } from '../i18n';
import { formatMonthLabel } from './Pickers';
import { formatHabitTime } from '../lib/habitTime';
import { pluralCount } from '../i18n/strings.js';

export default function DashboardTab({ ctx }) {
  const { t, locale, lang } = useLanguage();
  const {
    data,
    setActiveTab,
    todayKey,
    todayDayId,
    habitStreaks,
    todayHabitsDone,
    financeSummary,
    runningTotals,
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
        <p className="text-center text-[11px] text-ink-muted">{t('dash.loading')}</p>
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
  const monthExpenses = financeSummary.expenses;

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
            <span className="text-[11px] font-bold text-ink">{t('dash.weekProgress')}</span>
            <span className="text-sm font-extrabold text-primary-700">{weekPercent===null?"—":`${weekPercent}%`}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
            <div className="h-full rounded-full bg-primary-500" style={{ width: weekPercent===null?"0%":`${weekPercent}%` }} />
          </div>
        </div>
        <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-ink-muted ltr:rotate-180" />
      </button>

      {/* 1) مهام النهاردة */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Target className="h-4 w-4 text-primary-600" />
            {t('dash.topTasks')}
          </h3>
          <button onClick={() => setActiveTab('work')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
            {t('dash.allTasks')} <ArrowLeft className="h-3 w-3 ltr:rotate-180" />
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
          emptyHint={t('dash.noTasks')}
        />
      </div>

      {/* 2) العادة الوحيدة اللي لسه مكملتش */}
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <CheckCircle2 className="h-4 w-4 text-primary-600" />
            {t('dash.topHabits')}
          </h3>
          <button onClick={() => setActiveTab('habits')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
            {t('dash.habitsCount',{done:todayHabitsDone,total:(data.habits || []).length})} <ArrowLeft className="h-3 w-3 ltr:rotate-180" />
          </button>
        </div>
        {rankedHabits.length === 0 ? (
          <div className="rounded-xl border border-dashed border-primary-300 bg-primary-50/60 p-4 text-center text-xs font-bold text-primary-800">
            {t('dash.addHabit')}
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
                        {displayTime(formatHabitTime(h.time, locale), lang) || t('dash.anyTime')} • {pluralCount(lang, habitStreaks[h.id]?.count || 0, 'day')}
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold ${done ? 'bg-primary-100 text-primary-700' : 'bg-primary-600 text-white'}`}>
                    {done ? t('matrix.done') : t('dash.markDone')}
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
            {t('dash.moneyMonth',{month:formatMonthLabel(locale, selectedMonth)})}
          </h3>
          <button onClick={() => setActiveTab('finance')} className="flex items-center gap-1 text-[11px] font-semibold text-primary-700 hover:underline">
            {t('dash.details')} <ArrowLeft className="h-3 w-3 ltr:rotate-180" />
          </button>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-ink">
            {Number(financeSummary?.balance || 0).toLocaleString(locale)}
          </span>
          <span className="text-xs text-ink-muted">{t('dash.balanceUnit')}</span>
        </div>
        <p className="mt-1 text-[11px] text-ink-muted">
          {t('dash.spent',{amount:monthExpenses.toLocaleString(locale)})}
        </p>
        {runningTotals?.hasAnchor && (
          <p className="mt-1 text-[11px] font-medium text-primary-700">
            {t('dash.monthStart',{month:formatMonthLabel(locale, selectedMonth), amount:Number(runningTotals.carried||0).toLocaleString(locale)})}
          </p>
        )}
      </div>
    </div>
  );
}
