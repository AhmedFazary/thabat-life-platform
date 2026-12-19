import React from 'react';

import { useLanguage } from '../i18n';

export default function BrainTab({ ctx }) {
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
    setRiddleFeedback, setRiddleFeedbackType, riddleFeedback, riddleFeedbackType, showRiddleHint, setShowRiddleHint, currentRiddleList, currentRiddle, checkRiddle,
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-200 bg-primary-50/70 p-5 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-primary-900">{t('brain.title')}</h3>
                <p className="text-xs text-primary-700">{t('brain.sub')}</p>
              </div>
              <div className="rounded-2xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">
                {t('brain.score', { n: data.brainScore || 0 })}
              </div>
            </div>

            {(() => {
              const score = data.brainScore || 0;
              const step = 50;
              const next = (Math.floor(score / step) + 1) * step;
              const missing = next - score;
              const options = [
                { labelKey: 'brain.opt.mathHard', pts: 30 },
                { labelKey: 'brain.opt.riddleHard', pts: 30 },
                { labelKey: 'brain.opt.mathMedium', pts: 20 },
                { labelKey: 'brain.opt.riddleMedium', pts: 20 },
                { labelKey: 'brain.opt.memory4', pts: 60 },
                { labelKey: 'brain.opt.memory3', pts: 45 },
              ];
              const best = options.reduce((a, b) => (b.pts > a.pts ? b : a), options[0]);
              const needed = Math.max(1, Math.ceil(missing / best.pts));
              return (
                <div className="rounded-2xl border border-primary-200 bg-card p-4 shadow-sm">
                  <p className="text-xs leading-relaxed text-ink">
                    <span className="font-bold text-primary-800">{t('brain.hint.bold')}</span>{t('brain.hint.rest', { score })}<span className="font-bold text-primary-700">{t('brain.hint.missing', { n: missing })}</span>{t('brain.hint.to', { next })}<span className="font-bold">{t('brain.hint.needed', { n: needed })}</span>{t('brain.hint.end', { what: t(best.labelKey), pts: best.pts })}
                  </p>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-primary-500" style={{ width: `${Math.round(((score % step) / step) * 100)}%` }} />
                  </div>
                </div>
              );
            })()}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* 1. Math */}
              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{t('brain.math.title')}</span>
                  <span className={`rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${mathTimer <= 5 && mathActive ? 'bg-danger-100 text-danger-600' : 'bg-primary-100 text-primary-700'}`}>
                    {t('brain.seconds', { n: mathTimer })}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-ink-muted">
                    <span>{t('brain.levelProgress')}</span>
                    <span>{t('brain.of100', { n: data.brainProgress?.math?.[mathLevel] || 0 })}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${data.brainProgress?.math?.[mathLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: t('brain.level.easy') }, { id: 'medium', label: t('brain.level.medium') }, { id: 'hard', label: t('brain.level.hard') }].map((l) => (
                    <button key={l.id} onClick={() => { setMathLevel(l.id); startMathRound(l.id); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${mathLevel === l.id ? 'bg-primary-600 text-white' : 'bg-sand-100 text-ink-muted'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-sand-50 py-4 text-center font-mono text-3xl font-extrabold text-primary-600">
                  {mathProblem.a} {mathProblem.op} {mathProblem.b} = ?
                </div>
                <form onSubmit={checkMath} className="flex gap-2">
                  <input type="text" value={mathAnswer} onChange={(e) => setMathAnswer(e.target.value)} placeholder={t('brain.math.placeholder')} className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">{t('brain.check')}</button>
                </form>
                <button onClick={() => startMathRound(mathLevel)} className="w-full rounded-xl border border-line py-1.5 text-xs font-medium text-ink-muted">{t('brain.math.start')}</button>
                {mathFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${mathFeedbackType === 'error' ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-primary-200 bg-primary-50 text-primary-700'}`}>
                    {mathFeedback}
                  </p>
                )}
              </div>

              {/* 2. Memory */}
              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{t('brain.memory.title')}</span>
                  <span className="text-xs text-ink-muted">{t('brain.memory.level', { n: memoryLevel })}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-ink-muted">
                    <span>{t('brain.levelProgress')}</span>
                    <span>{t('brain.of100', { n: data.brainProgress?.memory?.[memoryLevel] || 0 })}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-primary-600 transition-all" style={{ width: `${data.brainProgress?.memory?.[memoryLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <button key={lvl} onClick={() => { setMemoryLevel(lvl); startMemoryRound(lvl); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${memoryLevel === lvl ? 'bg-primary-600 text-white' : 'bg-sand-100 text-ink-muted'}`}>
                      {t('brain.memory.lvlShort', { n: lvl, len: lvl + 3 })}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-sand-50 py-4 text-center font-mono text-2xl font-bold tracking-widest text-ink">
                  {memoryVisible ? memorySeq.join(' ') : '• • • •'}
                </div>
                <form onSubmit={checkMemory} className="flex gap-2">
                  <input type="text" value={memoryInput} onChange={(e) => setMemoryInput(e.target.value)} placeholder={t('brain.memory.placeholder')} className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">{t('brain.confirm')}</button>
                </form>
                <button onClick={() => startMemoryRound(memoryLevel)} className="w-full rounded-xl border border-line py-1.5 text-xs font-medium text-ink-muted">{t('brain.memory.show')}</button>
                {memoryResult && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${memoryFeedbackType === 'error' ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-primary-200 bg-primary-50 text-primary-700'}`}>
                    {memoryResult}
                  </p>
                )}
              </div>

              {/* 3. Riddles */}
              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{t('brain.riddle.title')}</span>
                  <span className="text-xs text-ink-muted">{t('brain.riddle.n', { n: (riddleIdx % 100) + 1 })}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-ink-muted">
                    <span>{t('brain.levelProgress')}</span>
                    <span>{t('brain.of100', { n: data.brainProgress?.riddle?.[riddleLevel] || 0 })}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                    <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${data.brainProgress?.riddle?.[riddleLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: t('brain.level.easy') }, { id: 'medium', label: t('brain.level.medium') }, { id: 'hard', label: t('brain.level.hard') }].map((l) => (
                    <button key={l.id} onClick={() => { setRiddleLevel(l.id); setRiddleIdx(0); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${riddleLevel === l.id ? 'bg-accent-500 text-white' : 'bg-sand-100 text-ink-muted'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <p className="rounded-xl bg-accent-50 p-3.5 text-sm font-medium text-accent-700">{currentRiddle.q}</p>
                {showRiddleHint && <p className="text-xs text-accent-700">{t('brain.riddle.hint', { hint: currentRiddle.hint })}</p>}
                <form onSubmit={checkRiddle} className="flex gap-2">
                  <input type="text" value={riddleUserAns} onChange={(e) => setRiddleUserAns(e.target.value)} placeholder={t('brain.riddle.placeholder')} className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm" />
                  <button type="submit" className="shrink-0 whitespace-nowrap rounded-xl bg-accent-500 px-4 py-2 text-sm font-bold text-white">{t('brain.riddle.answer')}</button>
                </form>
                <div className="flex gap-2">
                  <button onClick={() => setShowRiddleHint(true)} className="flex-1 rounded-xl border border-line py-1.5 text-xs font-medium text-ink-muted">{t('brain.riddle.hintBtn')}</button>
                  <button onClick={() => { setRiddleIdx((i) => i + 1); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className="flex-1 rounded-xl border border-line py-1.5 text-xs font-medium text-ink-muted">{t('brain.riddle.next')}</button>
                </div>
                {riddleFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${riddleFeedbackType === 'error' ? 'border-danger-200 bg-danger-50 text-danger-700' : 'border-primary-200 bg-primary-50 text-primary-700'}`}>
                    {riddleFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
  );
}
