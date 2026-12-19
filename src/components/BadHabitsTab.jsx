import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Circle, Trash2, User, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { storedLabel, pluralCount } from '../i18n/strings.js';
import { PeriodNav } from './ActivityCards';
import { formatMonthLabel, formatDateLabel } from './Pickers';
import { badHabitMonthStats, dateFromKey, dateKey } from '../lib/activity';

// جدول شهر لكل عادة سيئة: يوم بيوم، علامة لكل يوم، وملخص بيتحسب من الأيام نفسها.
function BadHabitMonth({ habitId, days, todayKey, onToggle }) {
  const { t, locale, lang } = useLanguage();
  const currentMonth = todayKey.slice(0, 7);
  const [month, setMonth] = useState(currentMonth);
  const stats = badHabitMonthStats(days, month, todayKey);
  const weekStart = lang === 'ar' ? 6 : 1;
  const offset = (dateFromKey(`${month}-01`).getDay() - weekStart + 7) % 7;
  const weekdays = useMemo(
    () => Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2026, 0, 4 + ((weekStart + index) % 7)))),
    [locale, weekStart]
  );
  const cells = [...Array(offset).fill(''), ...Array.from({ length: stats.daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)];
  const move = (by) => {
    const [year, monthNumber] = month.split('-').map(Number);
    const next = dateKey(new Date(year, monthNumber - 1 + by, 1, 12)).slice(0, 7);
    if (next > currentMonth) return;
    setMonth(next);
  };
  return (
    <div className="space-y-2 border-t border-line pt-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-ink">{t('bad.month.title')}</span>
      </div>
      <PeriodNav value={formatMonthLabel(locale, month)} unit={t('bad.month.unit')} prev={() => move(-1)} next={() => move(1)} atLatest={month >= currentMonth} />
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-ink-muted">
        {weekdays.map((name, index) => <span key={`${name}-${index}`}>{name}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1" data-testid="bad-month-grid">
        {cells.map((key, index) => {
          if (!key) return <span key={`empty-${index}`} />;
          const mark = days?.[key];
          const future = key > todayKey;
          const label = mark === 'clean' ? t('bad.month.clean') : mark === 'slip' ? t('bad.month.slips') : t('bad.month.none');
          const tone = mark === 'clean'
            ? 'border-primary-600 bg-primary-600 text-white'
            : mark === 'slip'
              ? 'border-danger-200 bg-danger-50 text-danger-700'
              : 'border-line bg-card text-ink-muted';
          return (
            <button
              key={key}
              type="button"
              disabled={key !== todayKey}
              onClick={() => { if (key === todayKey) onToggle(habitId, key); }}
              aria-pressed={Boolean(mark)}
              aria-label={`${formatDateLabel(locale, key)}: ${label}`}
              data-date={key}
              data-mark={mark || ''}
              className={`flex h-10 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border text-[11px] font-bold leading-none ${tone} ${future ? 'opacity-40' : ''} ${key !== todayKey ? 'cursor-default' : ''}`}
            >
              <span>{Number(key.slice(8, 10))}</span>
              {mark === 'clean' && <Check size={11} />}
              {mark === 'slip' && <X size={11} />}
            </button>
          );
        })}
      </div>
      <div data-testid="bad-month-summary" className="rounded-xl border border-line bg-sand-50 p-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold">
          <span className="text-primary-700">{t('bad.month.clean')} <b>{stats.clean}</b></span>
          <span className="text-danger-600">{t('bad.month.slips')} <b>{stats.slips}</b></span>
          <span className="text-ink-muted">{stats.isCurrent ? t('bad.month.partial', { n: stats.elapsed }) : t('bad.month.full', { n: stats.daysInMonth })}</span>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{t('bad.month.legend')}</p>
      </div>
    </div>
  );
}

export default function BadHabitsTab({ ctx }) {
  const { t, lang } = useLanguage();
  const {
    session, data, setData, todayKey, setActiveTab, showToast, openProfileModal,
    selectedDay, setSelectedDay, todayHabitsDone, habitsPercent, prayersDoneCount, prayersPercent,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    expandedHabits, setExpandedHabits,
    addHabit, toggleHabitDay, deleteHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
    newBadHabitTitle, setNewBadHabitTitle, newBadHabitSince, setNewBadHabitSince, newBadHabitSinceUnit, setNewBadHabitSinceUnit, newBadHabitNote, setNewBadHabitNote,
    badStepInputs, setBadStepInputs, updateBadHabitComment, badHabitDays, toggleBadHabitDay,
    addBadHabit, incrementCleanDay, resetBadHabit, deleteBadHabit, addBadHabitStep, toggleBadHabitStep,
    goalScope, setGoalScope, newGoalTitle, setNewGoalTitle, newGoalArea, setNewGoalArea,
    goalInputRef, goalFormError, setGoalFormError, addGoal, deleteGoal,
    goalStepInputs, setGoalStepInputs, addCustomGoalStep, toggleGoalStep, deleteGoalStep, updateGoalComment,
    selectedMonth, setSelectedMonth, selectedDateKey, setSelectedDateKey,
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
            <form onSubmit={addBadHabit} className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-danger-600">{t('bad.title')}</h3>
              <div className="grid grid-cols-1 gap-3">
                <input type="text" value={newBadHabitTitle} onChange={(e) => setNewBadHabitTitle(e.target.value)} placeholder={t('bad.namePlaceholder')} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm md:col-span-2" />
                <div className="flex min-w-0 gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={newBadHabitSince}
                    onChange={(e) => setNewBadHabitSince(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder={t('bad.sincePlaceholder')}
                    aria-label={t('bad.sinceLabel')}
                    className="min-w-0 flex-1 rounded-xl border border-line-strong px-4 py-2.5 text-sm"
                  />
                  <select
                    value={newBadHabitSinceUnit}
                    onChange={(e) => setNewBadHabitSinceUnit(e.target.value)}
                    aria-label={t('bad.sinceUnit')}
                    className="shrink-0 rounded-xl border border-line-strong px-2 py-2.5 text-sm"
                  >
                    <option value="day">{t('bad.unit.day')}</option>
                    <option value="month">{t('bad.unit.month')}</option>
                    <option value="year">{t('bad.unit.year')}</option>
                  </select>
                </div>
                <button type="submit" className="w-full whitespace-nowrap rounded-xl bg-danger-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-danger-500">{t('common.add')}</button>
              </div>
              <input type="text" value={newBadHabitNote} onChange={(e) => setNewBadHabitNote(e.target.value)} placeholder={t('bad.notePlaceholder')} className="w-full rounded-xl border border-line-strong px-4 py-2.5 text-sm" />
            </form>

            {(data.badHabits || []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line-strong bg-card p-8 text-center text-sm text-ink-muted">
                {t('bad.empty')}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {(data.badHabits || []).map((bh) => (
                  <div key={bh.id} className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold">{bh.title}</h4>
                          <span className="rounded-lg bg-danger-50 px-2.5 py-0.5 text-xs font-semibold text-danger-600">{t('bad.since', { since: storedLabel(t, bh.since || 'من فترة') })}</span>
                        </div>
                        <p className="mt-1 text-xs text-ink-muted">{t('bad.cleanDays')} <strong className="text-primary-600">{pluralCount(lang, Number(bh.cleanDays) || 0, 'day')}</strong></p>
                      </div>
                      <button onClick={() => deleteBadHabit(bh.id)} className="text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => incrementCleanDay(bh.id)} className="flex-1 rounded-xl bg-primary-600 py-2 text-xs font-bold text-white hover:bg-primary-500">{t('bad.today')}</button>
                      <button onClick={() => resetBadHabit(bh.id)} className="rounded-xl border border-line px-3 py-2 text-xs text-ink-muted">{t('bad.reset')}</button>
                    </div>

                    <BadHabitMonth habitId={bh.id} days={badHabitDays?.[bh.id] || {}} todayKey={todayKey} onToggle={toggleBadHabitDay} />

                    {/* User's own quitting steps/plans */}
                    <div className="space-y-2 border-t border-line pt-3">
                      <div className="text-xs font-bold text-ink">{t('bad.plan')}</div>
                      {(bh.steps || []).map((s) => (
                        <button key={s.id} onClick={() => toggleBadHabitStep(bh.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-primary-200 bg-primary-50 line-through text-ink-muted' : 'border-line bg-sand-50'}`}>
                          {s.done ? <CheckCircle2 className="h-4 w-4 text-primary-600" /> : <Circle className="h-4 w-4 text-ink-muted" />}
                          <span>{s.title}</span>
                        </button>
                      ))}
                      <div className="flex gap-2">
                        <input type="text" value={badStepInputs[bh.id] || ''} onChange={(e) => setBadStepInputs((p) => ({ ...p, [bh.id]: e.target.value }))} placeholder={t('bad.stepPlaceholder')} className="flex-1 rounded-xl border border-line-strong px-3 py-1.5 text-xs" />
                        <button onClick={() => addBadHabitStep(bh.id)} className="whitespace-nowrap rounded-xl bg-ink px-3 py-1.5 text-xs font-bold text-white">{t('bad.addPlan')}</button>
                      </div>
                    </div>

                    <input type="text" value={bh.comment || ''} onChange={(e) => updateBadHabitComment(bh.id, e.target.value)} placeholder={t('bad.commentPlaceholder')} className="w-full rounded-xl border border-line bg-sand-50 px-3 py-2 text-xs" />
                  </div>
                ))}
              </div>
            )}
          </div>
  );
}
