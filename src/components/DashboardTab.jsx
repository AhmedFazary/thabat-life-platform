import React from 'react';
import { CheckCircle2, Circle, User, Edit3 } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { WEEK_DAYS } from '../constants/data';

export default function DashboardTab({ ctx }) {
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
            {/* Single Profile Bar (Photo + Name + Bio ONLY, no email, no greeting) + Daily Tip */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                <button onClick={openProfileModal} className="flex items-center gap-4 text-right group">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center">
                    {data.profile?.avatar ? <img src={data.profile.avatar} alt="Avatar" className="h-full w-full object-cover" /> : <User className="h-8 w-8 text-emerald-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{session.name}</h2>
                      <Edit3 className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {data.profile?.bio || 'اضغط هنا لتعديل صورتك واسمك وإضافة معلومات عنك'}
                    </p>
                  </div>
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  {WEEK_DAYS.map((d) => (
                    <button key={d.id} onClick={() => setSelectedDay(d.id)} className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${selectedDay === d.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-amber-800">
                  <span>نصيحة اليوم</span>
                  <span>يوم {dailyTip.dayOfYear} / 365</span>
                </div>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800">{dailyTip.text}</p>
              </div>
            </div>

            {/* 4 Clean KPIs (No Fire/Moon icons) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">عادات اليوم</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{habitsPercent}%</span>
                  <span className="text-xs text-slate-500">({todayHabitsDone} من {data.habits.length})</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${habitsPercent}%` }} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">الصلوات الخمس</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{prayersDoneCount}/5</span>
                  <span className="text-xs font-medium text-emerald-600">{prayersPercent}% اليوم</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${prayersPercent}%` }} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">نقاط تنشيط الدماغ</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-indigo-600">{data.brainScore || 0}</span>
                  <span className="text-xs text-slate-500">نقطة</span>
                </div>
                <button onClick={() => setActiveTab('brain')} className="mt-3 text-xs font-semibold text-indigo-600 hover:underline">ابدأ التحدي ←</button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">رصيد شهر {selectedMonth}</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{financeSummary.balance.toLocaleString()}</span>
                  <span className="text-xs text-slate-500">ج.م</span>
                </div>
                <button onClick={() => setActiveTab('finance')} className="mt-3 text-xs font-semibold text-sky-600 hover:underline">تفاصيل المصروفات ←</button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">عاداتك النهارده</h3>
                  <button onClick={() => setActiveTab('habits')} className="text-xs font-medium text-emerald-600 hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-2.5">
                  {data.habits.map((h) => {
                    const checked = !!h.week[selectedDay];
                    return (
                      <button key={h.id} onClick={() => toggleHabitDay(h.id, selectedDay)} className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right ${checked ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-2.5">
                          {checked ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className={`text-sm font-medium ${checked ? 'line-through text-slate-400' : ''}`}>{h.title}</div>
                            <div className="text-[11px] text-slate-400">{h.time || 'أي وقت'}</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-700">{h.streak} يوم</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">مواقيت الصلاة</h3>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">{prayerStatus === 'live' ? 'محدث أونلاين' : 'افتراضي'}</span>
                </div>
                <div className="space-y-2.5">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button key={p.id} onClick={() => togglePrayer(p.id)} className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 ${done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-2.5">
                          {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                          <span className="text-sm font-medium">{p.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-500">{p.time}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 font-bold">معدل الالتزام الأسبوعي</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyChartData}>
                      <defs>
                        <linearGradient id="colorHabitsLight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                      <Tooltip />
                      <Area type="monotone" dataKey="نسبة_الإنجاز" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHabitsLight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
  );
}
