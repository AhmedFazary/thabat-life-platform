import React from 'react';

export default function BrainTab({ ctx }) {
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-indigo-950">تمارين تنشيط الدماغ والذكاء</h3>
                <p className="text-xs text-indigo-700">أسئلة متجددة تلقائياً بمستويات متعددة</p>
              </div>
              <div className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
                نقاطك: {data.brainScore || 0}
              </div>
            </div>

            {(() => {
              const score = data.brainScore || 0;
              const step = 50;
              const next = (Math.floor(score / step) + 1) * step;
              const missing = next - score;
              const options = [
                { label: 'سؤال حساب صعب', pts: 30 },
                { label: 'لغز صعب', pts: 30 },
                { label: 'سؤال حساب متوسط', pts: 20 },
                { label: 'لغز متوسط', pts: 20 },
                { label: 'تمرين ذاكرة مستوى 4', pts: 60 },
                { label: 'تمرين ذاكرة مستوى 3', pts: 45 },
              ];
              const best = options.reduce((a, b) => (b.pts > a.pts ? b : a), options[0]);
              const needed = Math.max(1, Math.ceil(missing / best.pts));
              return (
                <div className="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm">
                  <p className="text-xs leading-relaxed text-slate-700">
                    <span className="font-bold text-indigo-900">النقطة بتزيد من التمارين بس</span> — كل إجابة صح بتزود نقاط على حسب نوعها ومستواها.
                    إنت على {score} نقطة، وفاضل <span className="font-bold text-indigo-700">{missing} نقطة</span> توصل لـ {next}.
                    أسرع طريقة: <span className="font-bold">{needed} إجابة صح</span> في {best.label} (+{best.pts} لكل واحدة).
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-500" style={{ width: `${Math.round(((score % step) / step) * 100)}%` }} />
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* 1. Math */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">1. الحساب السريع</span>
                  <span className={`rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${mathTimer <= 5 && mathActive ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-700'}`}>
                    {mathTimer} ث
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.math?.[mathLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${data.brainProgress?.math?.[mathLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: 'سهل' }, { id: 'medium', label: 'متوسط' }, { id: 'hard', label: 'صعب' }].map((l) => (
                    <button key={l.id} onClick={() => { setMathLevel(l.id); startMathRound(l.id); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${mathLevel === l.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 py-4 text-center font-mono text-3xl font-extrabold text-indigo-600">
                  {mathProblem.a} {mathProblem.op} {mathProblem.b} = ؟
                </div>
                <form onSubmit={checkMath} className="flex gap-2">
                  <input type="text" value={mathAnswer} onChange={(e) => setMathAnswer(e.target.value)} placeholder="الناتج..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">تحقق</button>
                </form>
                <button onClick={() => startMathRound(mathLevel)} className="w-full rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">ابدأ تحدي بالوقت</button>
                {mathFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${mathFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {mathFeedback}
                  </p>
                )}
              </div>

              {/* 2. Memory */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">2. الذاكرة السريعة</span>
                  <span className="text-xs text-slate-500">مستوى {memoryLevel}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.memory?.[memoryLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${data.brainProgress?.memory?.[memoryLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <button key={lvl} onClick={() => { setMemoryLevel(lvl); startMemoryRound(lvl); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${memoryLevel === lvl ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      م{lvl} ({lvl + 3})
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 py-4 text-center font-mono text-2xl font-bold tracking-widest text-slate-800">
                  {memoryVisible ? memorySeq.join(' ') : '• • • •'}
                </div>
                <form onSubmit={checkMemory} className="flex gap-2">
                  <input type="text" value={memoryInput} onChange={(e) => setMemoryInput(e.target.value)} placeholder="اكتب الأرقام..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">تأكيد</button>
                </form>
                <button onClick={() => startMemoryRound(memoryLevel)} className="w-full rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">اعرض الأرقام</button>
                {memoryResult && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${memoryFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {memoryResult}
                  </p>
                )}
              </div>

              {/* 3. Riddles */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">3. ألغاز الذكاء</span>
                  <span className="text-xs text-slate-500">سؤال {(riddleIdx % 100) + 1} / 100</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.riddle?.[riddleLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${data.brainProgress?.riddle?.[riddleLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: 'سهل' }, { id: 'medium', label: 'متوسط' }, { id: 'hard', label: 'صعب' }].map((l) => (
                    <button key={l.id} onClick={() => { setRiddleLevel(l.id); setRiddleIdx(0); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${riddleLevel === l.id ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <p className="rounded-xl bg-amber-50 p-3.5 text-sm font-medium text-amber-950">{currentRiddle.q}</p>
                {showRiddleHint && <p className="text-xs text-amber-700">تلميح: {currentRiddle.hint}</p>}
                <form onSubmit={checkRiddle} className="flex gap-2">
                  <input type="text" value={riddleUserAns} onChange={(e) => setRiddleUserAns(e.target.value)} placeholder="اكتب إجابتك..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white">إجابة</button>
                </form>
                <div className="flex gap-2">
                  <button onClick={() => setShowRiddleHint(true)} className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">تلميح</button>
                  <button onClick={() => { setRiddleIdx((i) => i + 1); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">اللغز التالي</button>
                </div>
                {riddleFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${riddleFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {riddleFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
  );
}
