import React from 'react';
import { CheckCircle2, Circle, Calendar } from 'lucide-react';

export default function CalendarTab({ ctx }) {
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div>
                <h4 className="text-sm font-bold text-slate-900">مزامنة أحداث تقويم Google لليوم</h4>
                <p className="text-xs text-slate-500">يتم طلب صلاحية قراءة التقويم فقط عند الضغط على الزر أدناه</p>
              </div>
              <button
                type="button"
                onClick={handleConnectGoogleCalendar}
                className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 hover:bg-sky-100"
              >
                {googleEvents.length ? 'تحديث أحداث تقويم Google' : 'اربط تقويم Google'}
              </button>
            </div>
            {googleEvents.length > 0 && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4 space-y-2">
                <div className="text-xs font-bold text-sky-800">أحداثك اليوم في Google Calendar:</div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {googleEvents.map((ev) => (
                    <div key={ev.id} className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs border border-sky-100">
                      <span className="font-medium text-slate-800">{ev.title}</span>
                      <span className="text-sky-600 font-mono">{ev.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">خطة شهر {selectedMonth}</h3>
                  <p className="text-xs text-slate-500">{gregorianStr} {hijriStr ? `• ${hijriStr}` : ''}</p>
                </div>
                <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-medium" />
              </div>
              <form onSubmit={addMonthlyPlanItem} className="mb-3 flex flex-col gap-2 sm:flex-row">
                <input type="text" value={newMonthPlanItem} onChange={(e) => setNewMonthPlanItem(e.target.value)} placeholder="اكتب هدف أو مهمة كبيرة خلال الشهر..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm" />
                <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">إضافة للشهر</button>
              </form>
              <div className="flex flex-wrap gap-2">
                {(data.monthlyPlans?.[selectedMonth] || []).map((mp) => (
                  <button key={mp.id} onClick={() => toggleMonthlyPlanItem(mp.id)} className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium ${mp.done ? 'border-emerald-300 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                    {mp.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                    <span>{mp.text}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                <h3 className="mb-3 text-lg font-bold">التقويم اليومي للشهر (مربوط بعاداتك اليومية)</h3>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                  {monthDaysList.map((d) => {
                    const isSelected = d.key === selectedDateKey;
                    const bg = d.pct === 100 ? 'bg-emerald-500 border-emerald-600 text-white' : d.pct >= 50 ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : d.pct > 0 ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700';
                    return (
                      <button key={d.key} onClick={() => setSelectedDateKey(d.key)} className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 transition ${bg} ${isSelected ? 'ring-2 ring-sky-500 ring-offset-1' : ''}`}>
                        {d.isToday && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-sky-500" title="اليوم" />}
                        <span className="text-sm font-bold">{d.dayNum}</span>
                        <span className="mt-0.5 text-[10px] font-semibold">{d.pct}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs text-slate-500">سجل يوم</div>
                    <h4 className="font-bold text-slate-900">{selectedDateKey}</h4>
                  </div>
                  <span className="rounded-xl bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">{activeDayPercent}% إنجاز</span>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">العادات اليومية في اليوم ده:</div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {data.habits.map((h) => {
                      const done = activeDayHabitIds.includes(h.id);
                      return (
                        <button key={h.id} onClick={() => toggleCalendarHabit(h.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                          {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                          <span>{h.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={addCalendarTask} className="flex gap-2">
                  <input type="text" value={newCalTask} onChange={(e) => setNewCalTask(e.target.value)} placeholder="أضف مهمة لليوم ده..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white">إضافة</button>
                </form>
                <div className="space-y-1.5">
                  {activeDayLog.tasks.map((t) => (
                    <button key={t.id} onClick={() => toggleCalendarTask(t.id)} className={`flex w-full items-center gap-2 rounded-xl border p-2 text-right text-xs ${t.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                      {t.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                      <span>{t.text}</span>
                    </button>
                  ))}
                </div>

                <textarea rows={2} value={activeDayLog.comment} onChange={(e) => updateCalendarComment(e.target.value)} placeholder="تعليقك على اليوم..." className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
              </div>
            </div>

            {/* End-of-Month Summary Report */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-emerald-900">ملخص إنجازك في شهر {selectedMonth} (آخر الشهر عملت إيه)</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">متوسط الالتزام</div>
                  <div className="mt-1 text-xl font-bold text-emerald-600">{monthlySummaryStats.avgPct}%</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">الأيام النشطة</div>
                  <div className="mt-1 text-xl font-bold text-sky-600">{monthlySummaryStats.activeDaysCount} يوم</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">مهام منجزة</div>
                  <div className="mt-1 text-xl font-bold text-indigo-600">{monthlySummaryStats.totalDoneTasks}</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">أفضل يوم</div>
                  <div className="mt-1 text-sm font-bold text-amber-600">{monthlySummaryStats.bestDay.key} ({monthlySummaryStats.bestDay.pct}%)</div>
                </div>
              </div>
              {monthlySummaryStats.commentsList.length > 0 && (
                <div className="rounded-xl bg-white p-3 border border-emerald-100 text-xs space-y-1">
                  <div className="font-bold text-slate-700">ملخص تعليقاتك خلال الشهر:</div>
                  {monthlySummaryStats.commentsList.map((c) => (
                    <div key={c.date} className="text-slate-600">• <strong>{c.date}:</strong> {c.text}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
  );
}
