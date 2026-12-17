import React from 'react';
import { CheckCircle2, Circle, Trash2, Wand2 } from 'lucide-react';

export default function GoalsTab({ ctx }) {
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">الأهداف وتقسيمها</h3>
                  <p className="text-xs text-slate-500">نسبة التقدم تتحرك فقط عند إنجاز المراحل الفعلية</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'yearly', label: 'أهداف السنة' },
                    { id: 'monthly', label: 'أهداف الشهر' },
                    { id: 'weekly', label: 'أهداف الأسبوع' },
                    { id: 'daily', label: 'أهداف اليوم' },
                  ].map((s) => (
                    <button key={s.id} onClick={() => setGoalScope(s.id)} className={`rounded-xl px-3.5 py-2 text-xs font-bold ${goalScope === s.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {s.label} ({(data.goals[s.id] || []).length})
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={(e) => addGoal(e, true)} className="mb-2 grid grid-cols-1 gap-3 md:grid-cols-4">
                <input ref={goalInputRef} type="text" value={newGoalTitle} onChange={(e) => { setNewGoalTitle(e.target.value); if (goalFormError) setGoalFormError(''); }} placeholder="اكتب هدفك هنا..." className={`rounded-xl border px-4 py-2.5 text-sm md:col-span-2 ${goalFormError ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`} />
                <select value={newGoalArea} onChange={(e) => setNewGoalArea(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm">
                  <option value="الدين والعبادات">الدين والعبادات</option>
                  <option value="الشغل والمشاريع">الشغل والمشاريع</option>
                  <option value="المال والادخار">المال والادخار</option>
                  <option value="الصحة واللياقة">الصحة واللياقة</option>
                  <option value="التعلم والتطوير">التعلم والتطوير</option>
                  <option value="الأسرة والحياة">الأسرة والحياة</option>
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 flex items-center justify-center gap-1">
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>تقسيم AI</span>
                  </button>
                  <button type="button" onClick={(e) => addGoal(e, false)} className="whitespace-nowrap rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-700">
                    بنفسي
                  </button>
                </div>
              </form>
              {goalFormError && <p className="mb-4 text-xs font-bold text-rose-600">{goalFormError}</p>}
              {!goalFormError && <div className="mb-4" />}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(data.goals[goalScope] || []).map((goal) => {
                  const steps = goal.steps || [];
                  const doneSteps = steps.filter((s) => s.done).length;
                  const pct = steps.length ? Math.round((doneSteps / steps.length) * 100) : 0;
                  const remaining = 100 - pct;
                  return (
                    <div key={goal.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{goal.area}</span>
                          <h4 className="mt-2 font-bold text-slate-900">{goal.title}</h4>
                        </div>
                        <button onClick={() => deleteGoal(goalScope, goal.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>

                      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-emerald-600">وصلت لإيه: {pct}% ({doneSteps}/{steps.length})</span>
                          <span className="text-amber-600">فاضلك: {remaining}%</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-emerald-600 transition-all duration-300" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {steps.map((s) => (
                          <div key={s.id} className="flex items-center gap-2">
                            <button onClick={() => toggleGoalStep(goalScope, goal.id, s.id)} className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-white'}`}>
                              {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Circle className="h-4 w-4 shrink-0 text-slate-400" />}
                              <span>{s.title}</span>
                            </button>
                            <button onClick={() => deleteGoalStep(goalScope, goal.id, s.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input type="text" value={goalStepInputs[goal.id] || ''} onChange={(e) => setGoalStepInputs((p) => ({ ...p, [goal.id]: e.target.value }))} placeholder="أضف خطوة/مرحلة بنفسك..." className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                          <button onClick={() => addCustomGoalStep(goalScope, goal.id)} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">إضافة</button>
                        </div>
                      </div>

                      <input type="text" value={goal.comment || ''} onChange={(e) => updateGoalComment(goalScope, goal.id, e.target.value)} placeholder="تعليقك على الهدف..." className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
  );
}
