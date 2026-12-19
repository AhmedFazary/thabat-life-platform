import React from 'react';
import { CheckCircle2, Circle, Trash2, Wand2 } from 'lucide-react';
import { useLanguage } from '../i18n';
import { storedLabel } from '../i18n/strings.js';

export default function GoalsTab({ ctx }) {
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
            <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{t('goals.title')}</h3>
                  <p className="text-xs text-ink-muted">{t('goals.sub')}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'yearly', label: t('goals.scope.yearly') },
                    { id: 'q1', label: t('goals.q1') },
                    { id: 'q2', label: t('goals.q2') },
                    { id: 'q3', label: t('goals.q3') },
                    { id: 'q4', label: t('goals.q4') },
                  ].map((s) => (
                    <button key={s.id} onClick={() => setGoalScope(s.id)} className={`rounded-xl px-3.5 py-2 text-xs font-bold ${goalScope === s.id ? 'bg-primary-600 text-white' : 'bg-sand-100 text-ink'}`}>
                      {s.label} ({(data.goals[s.id] || []).length})
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={(e) => addGoal(e, true)} className="mb-2 space-y-3">
                <input ref={goalInputRef} type="text" value={newGoalTitle} onChange={(e) => { setNewGoalTitle(e.target.value); if (goalFormError) setGoalFormError(''); }} placeholder={t('goals.titlePlaceholder')} className={`w-full min-w-0 rounded-xl border px-4 py-2.5 text-sm ${goalFormError ? 'border-danger-400 bg-danger-50/40' : 'border-line-strong'}`} />
                
                <div className="flex flex-wrap items-center gap-2 sm:justify-start">
                  <select value={newGoalArea} onChange={(e) => setNewGoalArea(e.target.value)} className="w-full min-w-0 rounded-xl border border-line-strong px-3 py-2.5 text-sm sm:w-auto sm:max-w-[14rem]">
                  <option value="الدين والعبادات">{t('onb.area.faith')}</option>
                  <option value="الشغل والمشاريع">{t('onb.area.work')}</option>
                  <option value="المال والادخار">{t('onb.area.money')}</option>
                  <option value="الصحة واللياقة">{t('onb.area.health')}</option>
                  <option value="التعلم والتطوير">{t('onb.area.learning')}</option>
                  <option value="الأسرة والحياة">{t('goals.area.family')}</option>
                </select>
                  <button type="submit" className="shrink-0 whitespace-nowrap rounded-xl bg-primary-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-primary-500 flex items-center justify-center gap-1">
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>{t('goals.ai')}</span>
                  </button>
                  <button type="button" onClick={(e) => addGoal(e, false)} className="shrink-0 whitespace-nowrap rounded-xl border border-line-strong px-3 py-2.5 text-xs font-bold text-ink">
                    {t('goals.manual')}
                  </button>
                </div>
              </form>
              {goalFormError && <p className="mb-4 text-xs font-bold text-danger-600">{goalFormError}</p>}
              {!goalFormError && <div className="mb-4" />}

              {(() => {
                const scoped = data.goals[goalScope] || [];
                const carried = scoped.filter((goal) => goal.carriedFrom);
                if (!carried.length) return null;
                return (
                  <div className="mb-4 rounded-xl border border-primary-200 bg-primary-50/60 p-3" data-testid="carried-goals">
                    <div className="mb-2 text-xs font-bold text-primary-900">{t('goals.carried', { quarter: t(`goals.${carried[0].carriedFrom}`) })}</div>
                    <div className="space-y-2">
                      {carried.map((goal) => (
                        <div key={goal.id} className="rounded-lg border border-line bg-card px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="min-w-0 truncate text-sm font-semibold text-ink">{goal.title}</span>
                            <span className="shrink-0 text-[11px] font-bold text-primary-700">{(goal.steps || []).filter((step) => step.done).length}/{(goal.steps || []).length}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
              <div className={`grid grid-cols-1 gap-4 ${(data.goals[goalScope] || []).length > 1 ? 'md:grid-cols-2' : ''}`}>
                {(data.goals[goalScope] || []).map((goal) => {
                  const steps = goal.steps || [];
                  const doneSteps = steps.filter((s) => s.done).length;
                  const pct = steps.length ? Math.round((doneSteps / steps.length) * 100) : 0;
                  const remaining = 100 - pct;
                  return (
                    <div key={goal.id} className="rounded-2xl border border-line bg-sand-100/70 p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="rounded-lg bg-primary-100 px-2.5 py-0.5 text-xs font-semibold text-primary-700">{storedLabel(t, goal.area)}</span>
                          <h4 className="mt-2 font-bold text-ink">{goal.title}</h4>
                        </div>
                        <button onClick={() => deleteGoal(goalScope, goal.id)} className="text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                      </div>

                      <div className="space-y-1.5 rounded-xl border border-line bg-card p-3">
                        {steps.length === 0 ? (
                          <p className="text-xs font-bold text-ink-muted">{t('goals.noSteps')}</p>
                        ) : (
                          <>
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-primary-600">{t('goals.progress', { pct, done: doneSteps, total: steps.length })}</span>
                              <span className="text-accent-700">{t('goals.remaining', { pct: remaining })}</span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-sand-100">
                              <div className="h-full rounded-full bg-primary-600 transition-all duration-300" style={{ width: `${pct}%` }} />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {steps.map((s) => (
                          <div key={s.id} className="flex items-center gap-2">
                            <button onClick={() => toggleGoalStep(goalScope, goal.id, s.id)} className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-primary-200 bg-primary-50 line-through text-ink-muted' : 'border-line bg-card'}`}>
                              {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-primary-600" /> : <Circle className="h-4 w-4 shrink-0 text-ink-muted" />}
                              <span>{s.title}</span>
                            </button>
                            <button onClick={() => deleteGoalStep(goalScope, goal.id, s.id)} className="text-ink-muted hover:text-danger-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input type="text" value={goalStepInputs[goal.id] || ''} onChange={(e) => setGoalStepInputs((p) => ({ ...p, [goal.id]: e.target.value }))} placeholder={t('goals.stepPlaceholder')} className="flex-1 rounded-xl border border-line-strong bg-card px-3 py-1.5 text-xs" />
                          <button onClick={() => addCustomGoalStep(goalScope, goal.id)} className="rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-bold text-white">{t('common.add')}</button>
                        </div>
                      </div>

                      <input type="text" value={goal.comment || ''} onChange={(e) => updateGoalComment(goalScope, goal.id, e.target.value)} placeholder={t('goals.commentPlaceholder')} className="w-full rounded-xl border border-line bg-card px-3 py-2 text-xs" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
  );
}
