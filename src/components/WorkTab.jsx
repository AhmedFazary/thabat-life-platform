import React from 'react';
import { Trash2, Play, Pause, RotateCcw } from 'lucide-react';
import { MOOD_OPTIONS } from '../constants/data';

export default function WorkTab({ ctx }) {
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
              <form onSubmit={addWorkTask} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
                <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="اكتب مهمة شغل جديدة..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2" />
                <input type="text" value={newTaskProject} onChange={(e) => setNewTaskProject(e.target.value)} placeholder="المشروع" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                <div className="flex gap-2">
                  <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-2 py-2.5 text-sm">
                    <option value="عالية">عالية</option>
                    <option value="متوسطة">متوسطة</option>
                    <option value="منخفضة">منخفضة</option>
                  </select>
                  <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white">إضافة</button>
                </div>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h3 className="text-lg font-bold">لوحة الشغل والمشاريع</h3>
                {data.workTasks.map((task) => {
                  const badge = task.status === 'done' ? 'bg-emerald-100 text-emerald-700' : task.status === 'in_progress' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700';
                  const label = task.status === 'done' ? 'تمت' : task.status === 'in_progress' ? 'شغال عليها' : 'قائمة الانتظار';
                  return (
                    <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <div className={`font-medium ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>{task.title}</div>
                        <div className="text-xs text-slate-500">{task.project} • أولوية {task.priority}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => cycleTaskStatus(task.id)} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${badge}`}>{label}</button>
                        <button onClick={() => deleteWorkTask(task.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm space-y-3">
                <div className="text-sm font-semibold text-sky-600">مؤقت التركيز (حدد وقتك)</div>
                <div className="flex justify-center gap-1.5">
                  {[15, 25, 45, 60].map((m) => (
                    <button key={m} onClick={() => setTimerPreset(m)} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${customMinutes === m ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {m} د
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <input type="number" min="1" max="180" value={customMinutes} onChange={(e) => setTimerPreset(e.target.value)} className="w-20 rounded-xl border border-slate-300 px-2 py-1 text-center text-xs font-bold" />
                  <span className="text-xs text-slate-500">دقيقة مخصصة</span>
                </div>
                <div className="my-2 font-mono text-5xl font-bold">{formatTimer(timerSeconds)}</div>
                <div className="flex items-center justify-center gap-2">
                  <button onClick={() => setTimerRunning((r) => !r)} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{timerRunning ? 'إيقاف' : 'ابدأ'}</span>
                  </button>
                  <button onClick={() => setTimerPreset(customMinutes)} className="rounded-xl border border-slate-200 p-2"><RotateCcw className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="font-bold">دنيتك إزاي النهارده؟</h3>
                <div className="grid grid-cols-2 gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button key={m.id} onClick={() => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, mood: m.id } }))} className={`rounded-xl border p-2.5 text-xs font-medium ${data.dailyCheckIn.mood === m.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <textarea rows={2} value={data.dailyCheckIn.focusNote} onChange={(e) => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, focusNote: e.target.value } }))} placeholder="اكتب تركيزك النهارده..." className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
              </div>
            </div>
          </div>
  );
}
