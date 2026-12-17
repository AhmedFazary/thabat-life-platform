import React from 'react';
import { CheckCircle2, Circle, Trash2, User } from 'lucide-react';

export default function BadHabitsTab({ ctx }) {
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
            <form onSubmit={addBadHabit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-rose-600">العادات السيئة اللي عاوز تبطلها</h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <input type="text" value={newBadHabitTitle} onChange={(e) => setNewBadHabitTitle(e.target.value)} placeholder="اسم العادة السيئة..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2" />
                <input type="text" value={newBadHabitSince} onChange={(e) => setNewBadHabitSince(e.target.value)} placeholder="بقالك فيها قد إيه؟ (مثلاً: سنتين)" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                <button type="submit" className="w-full whitespace-nowrap rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500">إضافة</button>
              </div>
              <input type="text" value={newBadHabitNote} onChange={(e) => setNewBadHabitNote(e.target.value)} placeholder="تعليق أو سبب التغيير (اختياري)..." className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
            </form>

            {(data.badHabits || []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                أضف العادة السيئة واكتب بقالك فيها قد إيه، وبعدها ضيف خططك بنفسك للتخلص منها.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {(data.badHabits || []).map((bh) => (
                  <div key={bh.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold">{bh.title}</h4>
                          <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">بقالك فيها: {bh.since || 'من فترة'}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">أيام البعد عنها: <strong className="text-emerald-600">{bh.cleanDays} يوم</strong></p>
                      </div>
                      <button onClick={() => deleteBadHabit(bh.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => incrementCleanDay(bh.id)} className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500">عدّيت النهارده بنجاح</button>
                      <button onClick={() => resetBadHabit(bh.id)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600">تصفير</button>
                    </div>

                    {/* User's own quitting steps/plans */}
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <div className="text-xs font-bold text-slate-700">خطتك للتخلص منها:</div>
                      {(bh.steps || []).map((s) => (
                        <button key={s.id} onClick={() => toggleBadHabitStep(bh.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                          {s.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                          <span>{s.title}</span>
                        </button>
                      ))}
                      <div className="flex gap-2">
                        <input type="text" value={badStepInputs[bh.id] || ''} onChange={(e) => setBadStepInputs((p) => ({ ...p, [bh.id]: e.target.value }))} placeholder="أضف خطة أو خطوة للتخلص منها..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs" />
                        <button onClick={() => addBadHabitStep(bh.id)} className="whitespace-nowrap rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white">إضافة خطة</button>
                      </div>
                    </div>

                    <input type="text" value={bh.comment || ''} onChange={(e) => updateBadHabitComment(bh.id, e.target.value)} placeholder="تعليقك الشخصي..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                  </div>
                ))}
              </div>
            )}
          </div>
  );
}
