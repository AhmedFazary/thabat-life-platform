import React from 'react';
import { CheckCircle2, Circle, Calendar } from 'lucide-react';
import { useLanguage } from '../i18n';
import { MonthPicker, formatMonthLabel, formatDateLabel } from './Pickers';

export default function CalendarTab({ ctx }) {
  const { t, locale } = useLanguage();
  const {
    session, data, setData, setActiveTab, showToast, openProfileModal,
    selectedDay, setSelectedDay, todayHabitsDone, habitsPercent, prayersDoneCount, prayersPercent,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    expandedHabits, setExpandedHabits,
    addHabit, toggleHabitDay, deleteHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
    newBadHabitTitle, setNewBadHabitTitle, newBadHabitSince, setNewBadHabitSince, newBadHabitNote, setNewBadHabitNote,
    badStepInputs, setBadStepInputs, updateBadHabitComment,
    addBadHabit, incrementCleanDay, resetBadHabit, deleteBadHabit, addBadHabitStep, toggleBadHabitStep,
    goalScope, setGoalScope, newGoalTitle, setNewGoalTitle, newGoalArea, setNewGoalArea,
    goalInputRef, goalFormError, setGoalFormError, addGoal, deleteGoal,
    goalStepInputs, setGoalStepInputs, addCustomGoalStep, toggleGoalStep, deleteGoalStep, updateGoalComment,
    selectedMonth, setSelectedMonth, selectedDateKey, setSelectedDateKey, todayKey,
    newMonthPlanItem, setNewMonthPlanItem, addMonthlyPlanItem, toggleMonthlyPlanItem,
    monthDaysList, activeDayLog, activeDayHabitIds, activeDayPercent, monthlySummaryStats,
    toggleCalendarHabit, newCalTask, setNewCalTask, addCalendarTask, toggleCalendarTask, updateCalendarComment,
    googleEvents, handleConnectGoogleCalendar,
    mathLevel, setMathLevel, mathProblem, mathAnswer, setMathAnswer, mathFeedback, mathFeedbackType, mathTimer, mathActive,
    startMathRound, checkMath,
    memoryLevel, setMemoryLevel, memorySeq, memoryVisible, memoryInput, setMemoryInput, memoryResult, memoryFeedbackType,
    startMemoryRound, checkMemory,
    riddleLevel, setRiddleLevel, riddleIdx, setRiddleIdx, riddleUserAns, setRiddleUserAns,
    riddleFeedback, riddleFeedbackType, showRiddleHint, setShowRiddleHint, currentRiddleList, currentRiddle, checkRiddle,
    gregorianStr, hijriStr, timeStr, prayerTimes, prayerStatus, fetchLivePrayers, togglePrayer, toggleExtraWorship,
    newWorshipName, setNewWorshipName, addCustomWorship,
    customMinutes, setTimerPreset, formatTimer, timerSeconds, timerRunning, setTimerRunning,
    newTaskTitle, setNewTaskTitle, newTaskProject, setNewTaskProject, newTaskPriority, setNewTaskPriority,
    addWorkTask, cycleTaskStatus, deleteWorkTask,
    financeSummary, smsText, setSmsText, handleParseBankSms,
    newTxTitle, setNewTxTitle, newTxAmount, setNewTxAmount, newTxType, setNewTxType,
    handleAddTransaction, monthTransactions, deleteTransaction, financePieData,
    exportBackup, handleImport,
  } = ctx;

  return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm">
              <div>
                <h4 className="text-sm font-bold text-ink">{t('cal.google.title')}</h4>
                <p className="text-xs text-ink-muted">{t('cal.google.note')}</p>
              </div>
              <button
                type="button"
                onClick={handleConnectGoogleCalendar}
                className="rounded-xl border border-primary-200 bg-primary-50 px-4 py-2 text-xs font-bold text-primary-700 hover:bg-primary-100"
              >
                {googleEvents.length ? t('cal.google.refresh') : t('cal.google.connect')}
              </button>
            </div>
            {googleEvents.length > 0 && (
              <div className="rounded-2xl border border-primary-200 bg-primary-50/60 p-4 space-y-2">
                <div className="text-xs font-bold text-primary-800">{t('cal.google.today')}</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {googleEvents.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between rounded-xl bg-card px-3 py-2 text-xs border border-primary-100">
                      <span className="font-medium text-ink">{ev.title}</span>
                      <span className="text-primary-600 font-mono">{ev.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">{t('cal.plan.title', { month: formatMonthLabel(locale, selectedMonth) })}</h3>
                  <p className="text-xs text-ink-muted">{gregorianStr} {hijriStr ? `• ${hijriStr}` : ''}</p>
                </div>
                <MonthPicker ariaLabel={t('finance.monthAria')} value={selectedMonth} onChange={(month) => { if (month) setSelectedMonth(month); }} />
              </div>
              <form onSubmit={addMonthlyPlanItem} className="mb-3 flex flex-col gap-2 sm:flex-row">
                <input type="text" value={newMonthPlanItem} onChange={(e) => setNewMonthPlanItem(e.target.value)} placeholder={t('cal.plan.placeholder')} className="flex-1 rounded-xl border border-line-strong px-4 py-2 text-sm" />
                <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">{t('cal.plan.add')}</button>
              </form>
              <div className="flex flex-wrap gap-2">
                {(data.monthlyPlans?.[selectedMonth] || []).map((mp) => (
                  <button key={mp.id} onClick={() => toggleMonthlyPlanItem(mp.id)} className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium ${mp.done ? 'border-primary-300 bg-primary-50 line-through text-ink-muted' : 'border-line bg-sand-50'}`}>
                    {mp.done ? <CheckCircle2 className="h-4 w-4 text-primary-600" /> : <Circle className="h-4 w-4 text-ink-muted" />}
                    <span>{mp.text}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm lg:col-span-2">
                <h3 className="mb-3 text-lg font-bold">{t('cal.daily.title')}</h3>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                  {monthDaysList.map((d) => {
                    const isSelected = d.key === selectedDateKey;
                    const bg = d.pct === 100 ? 'bg-primary-500 border-primary-600 text-white' : d.pct >= 50 ? 'bg-primary-100 border-primary-300 text-primary-900' : d.pct > 0 ? 'bg-accent-50 border-accent-200 text-accent-700' : 'bg-sand-50 border-line text-ink';
                    return (
                      <button key={d.key} onClick={() => setSelectedDateKey(d.key)} className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 transition ${bg} ${isSelected ? 'ring-2 ring-primary-500 ring-offset-1' : ''}`}>
                        {d.isToday && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary-500" title={t('cal.today')} />}
                        <span className="text-sm font-bold">{d.dayNum}</span>
                        <span className="mt-0.5 text-[10px] font-semibold">{d.pct}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <div>
                    <div className="text-xs text-ink-muted">{t('cal.dayLog')}</div>
                    <h4 className="font-bold text-ink">{formatDateLabel(locale, selectedDateKey)}</h4>
                  </div>
                  <span className="rounded-xl bg-primary-100 px-3 py-1 text-sm font-bold text-primary-700">{t('cal.dayPct', { pct: activeDayPercent })}</span>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-ink">{t('cal.dayHabits')}</div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {data.habits.map((h) => {
                      const done = activeDayHabitIds.includes(h.id);
                      return (
                        <button key={h.id} disabled={selectedDateKey>todayKey} onClick={() => toggleCalendarHabit(h.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${done ? 'border-primary-200 bg-primary-50 line-through text-ink-muted' : 'border-line bg-sand-50'}`}>
                          {done ? <CheckCircle2 className="h-4 w-4 text-primary-600" /> : <Circle className="h-4 w-4 text-ink-muted" />}
                          <span>{h.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={addCalendarTask} className="flex gap-2">
                  <input type="text" value={newCalTask} onChange={(e) => setNewCalTask(e.target.value)} placeholder={t('cal.taskPlaceholder')} className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-xl bg-primary-600 px-3 py-2 text-xs font-bold text-white">{t('common.add')}</button>
                </form>
                <div className="space-y-1.5">
                  {activeDayLog.tasks.map((t) => (
                    <button key={t.id} disabled={selectedDateKey>todayKey} onClick={() => toggleCalendarTask(t.id)} className={`flex w-full items-center gap-2 rounded-xl border p-2 text-right text-xs ${t.done ? 'border-primary-200 bg-primary-50 line-through text-ink-muted' : 'border-line bg-sand-50'}`}>
                      {t.done ? <CheckCircle2 className="h-4 w-4 text-primary-600" /> : <Circle className="h-4 w-4 text-ink-muted" />}
                      <span>{t.text}</span>
                    </button>
                  ))}
                </div>

                <textarea rows={2} value={activeDayLog.comment} onChange={(e) => updateCalendarComment(e.target.value)} placeholder={t('cal.commentPlaceholder')} className="w-full rounded-xl border border-line-strong p-2.5 text-xs" />
              </div>
            </div>

            {/* End-of-Month Summary Report */}
            <div className="rounded-2xl border border-primary-200 bg-primary-50/50 p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-primary-900">{t('cal.summary.title', { month: formatMonthLabel(locale, selectedMonth) })}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
                <div className="rounded-xl bg-card p-3 border border-primary-100">
                  <div className="text-xs text-ink-muted">{t('cal.summary.avg')}</div>
                  <div className="mt-1 text-xl font-bold text-primary-600">{monthlySummaryStats.avgPct}%</div>
                </div>
                <div className="rounded-xl bg-card p-3 border border-primary-100">
                  <div className="text-xs text-ink-muted">{t('cal.summary.active')}</div>
                  <div className="mt-1 text-xl font-bold text-primary-600">{t('cal.summary.days', { n: monthlySummaryStats.activeDaysCount })}</div>
                </div>
                <div className="rounded-xl bg-card p-3 border border-primary-100">
                  <div className="text-xs text-ink-muted">{t('cal.summary.tasks')}</div>
                  <div className="mt-1 text-xl font-bold text-primary-600">{monthlySummaryStats.totalDoneTasks}</div>
                </div>
                <div className="rounded-xl bg-card p-3 border border-primary-100">
                  <div className="text-xs text-ink-muted">{t('cal.summary.best')}</div>
                  <div className="mt-1 text-sm font-bold text-accent-700">{formatDateLabel(locale, monthlySummaryStats.bestDay.key)} ({monthlySummaryStats.bestDay.pct}%)</div>
                </div>
              </div>
              {monthlySummaryStats.commentsList.length > 0 && (
                <div className="rounded-xl bg-card p-3 border border-primary-100 text-xs space-y-1">
                  <div className="font-bold text-ink">{t('cal.summary.comments')}</div>
                  {monthlySummaryStats.commentsList.map((c) => (
                    <div key={c.date} className="text-ink-muted">• <strong>{c.date}:</strong> {c.text}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
  );
}
