import React from 'react';
import { CheckCircle2, Circle, Clock, MapPin, RefreshCw } from 'lucide-react';
import { EGYPT_CITIES } from '../constants/data';

export default function PrayersTab({ ctx }) {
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
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">الصلوات الخمس والوقت والتاريخ</h3>
                    <p className="text-xs text-slate-500">{gregorianStr} {hijriStr ? `| ${hijriStr}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    <select value={data.city || 'Cairo'} onChange={(e) => setData((prev) => ({ ...prev, city: e.target.value }))} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium">
                      {EGYPT_CITIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                    <button onClick={() => fetchLivePrayers(data.city || 'Cairo')} className="rounded-xl border border-slate-200 p-2">
                      <RefreshCw className={`h-3.5 w-3.5 ${prayerStatus === 'loading' ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button key={p.id} onClick={() => togglePrayer(p.id)} className={`flex items-center justify-between rounded-2xl border p-4 ${done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-3">
                          {done ? <CheckCircle2 className="h-6 w-6 text-emerald-600" /> : <Circle className="h-6 w-6 text-slate-400" />}
                          <div className="text-right">
                            <div className="font-bold">{p.name}</div>
                            <div className="text-xs text-slate-500">{p.time}</div>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold ${done ? 'text-emerald-600' : 'text-slate-400'}`}>{done ? 'تمت' : 'علّم بعد الصلاة'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-lg font-bold">أذكار الصباح والمساء والعبادات الإضافية</h3>
                <form onSubmit={addCustomWorship} className="flex flex-col gap-2 sm:flex-row">
                  <input type="text" value={newWorshipName} onChange={(e) => setNewWorshipName(e.target.value)} placeholder="أضف صلاة أو عبادة بنفسك..." className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                  <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white">إضافة</button>
                </form>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(data.extraWorship || []).map((w) => (
                    <button key={w.id} onClick={() => toggleExtraWorship(w.id)} className={`flex items-center gap-2.5 rounded-xl border p-3.5 ${w.done ? 'border-sky-300 bg-sky-50' : 'border-slate-200 bg-slate-50'}`}>
                      {w.done ? <CheckCircle2 className="h-5 w-5 text-sky-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      <span className="text-sm font-medium">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <Clock className="h-8 w-8 text-emerald-600" />
              <h3 className="mt-3 text-lg font-bold">الساعة الآن</h3>
              <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-600">{timeStr}</div>
              <p className="mt-2 text-xs text-slate-500">{gregorianStr}</p>
              {hijriStr && <p className="mt-1 text-xs text-slate-500">{hijriStr}</p>}
            </div>
          </div>
  );
}
