import React from 'react';
import { Trash2, MessageSquareText, Calendar } from 'lucide-react';
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function FinanceTab({ ctx }) {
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
              <div className="flex items-center gap-2 font-bold"><Calendar className="h-5 w-5 text-emerald-600" /><span>حسابات شهر:</span></div>
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">دخل الشهر</div><div className="mt-2 text-2xl font-bold text-emerald-600">{financeSummary.income.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">مصاريف الشهر</div><div className="mt-2 text-2xl font-bold text-rose-500">{financeSummary.expenses.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">ادخار الشهر</div><div className="mt-2 text-2xl font-bold text-amber-500">{financeSummary.saving.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">الرصيد المتاح</div><div className="mt-2 text-2xl font-bold text-sky-600">{financeSummary.balance.toLocaleString()} ج.م</div></div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <form onSubmit={handleParseBankSms} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 font-bold text-sky-600"><MessageSquareText className="h-5 w-5" /><span>استيراد من رسالة البنك أو المحفظة (SMS)</span></div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input type="text" value={smsText} onChange={(e) => setSmsText(e.target.value)} placeholder="الصق نص رسالة البنك أو إنستاباي هنا..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white">قراءة وتسجيل</button>
                  </div>
                </form>

                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
                  <input type="text" value={newTxTitle} onChange={(e) => setNewTxTitle(e.target.value)} placeholder="المصروف أو الدخل..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm sm:col-span-2" />
                  <input type="number" value={newTxAmount} onChange={(e) => setNewTxAmount(e.target.value)} placeholder="المبلغ" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <select value={newTxType} onChange={(e) => setNewTxType(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-2 py-2.5 text-sm">
                      <option value="expense">مصروف</option>
                      <option value="income">دخل</option>
                      <option value="saving">ادخار</option>
                    </select>
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">تسجيل</button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2.5">
                  <h3 className="font-bold">سجل شهر {selectedMonth}</h3>
                  {monthTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <div className="font-medium">{tx.title}</div>
                        <div className="text-xs text-slate-500">{tx.date} • {tx.source}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${tx.type === 'income' ? 'text-emerald-600' : tx.type === 'saving' ? 'text-amber-500' : 'text-rose-500'}`}>
                          {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ج.م
                        </span>
                        <button onClick={() => deleteTransaction(tx.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 font-bold">توزيع شهر {selectedMonth}</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={financePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4}>
                        {financePieData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
  );
}
