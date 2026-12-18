import React from 'react';
import { CheckCircle2, Circle, Trash2, User } from 'lucide-react';
import { useLanguage } from '../i18n';
import { storedLabel } from '../i18n/strings.js';

export default function BadHabitsTab({ ctx }) {
  const { t } = useLanguage();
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
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <input type="text" value={newBadHabitTitle} onChange={(e) => setNewBadHabitTitle(e.target.value)} placeholder={t('bad.namePlaceholder')} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm md:col-span-2" />
                <input type="text" value={newBadHabitSince} onChange={(e) => setNewBadHabitSince(e.target.value)} placeholder={t('bad.sincePlaceholder')} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm" />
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
                        <p className="mt-1 text-xs text-ink-muted">{t('bad.cleanDays')} <strong className="text-primary-600">{t('bad.days', { n: bh.cleanDays })}</strong></p>
                      </div>
                      <button onClick={() => deleteBadHabit(bh.id)} className="text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => incrementCleanDay(bh.id)} className="flex-1 rounded-xl bg-primary-600 py-2 text-xs font-bold text-white hover:bg-primary-500">{t('bad.today')}</button>
                      <button onClick={() => resetBadHabit(bh.id)} className="rounded-xl border border-line px-3 py-2 text-xs text-ink-muted">{t('bad.reset')}</button>
                    </div>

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
