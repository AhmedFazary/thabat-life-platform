import React from 'react';
import { CheckCircle2, Circle, Clock, MapPin, RefreshCw } from 'lucide-react';
import { EGYPT_CITIES } from '../constants/data';
import { useLanguage, displayTime } from '../i18n';
import { nearestCityId } from '../lib/location';

const PRAYER_KEYS = { fajr: 'prayer.fajr', dhuhr: 'prayer.dhuhr', asr: 'prayer.asr', maghrib: 'prayer.maghrib', isha: 'prayer.isha' };

export default function PrayersTab({ ctx }) {
  const { t, lang } = useLanguage();
  const [locMsg, setLocMsg] = React.useState(null);
  const [locBusy, setLocBusy] = React.useState(false);
  const {
    session, data, setData, setActiveTab, showToast, openProfileModal, todayPrayers,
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
    exportBackup, handleImport, fetchPrayersByCoords,
  } = ctx;

  // Asks for permission only when the button is pressed. The manual city list keeps working either way.
  const useMyLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) { setLocMsg({ key: 'prayers.loc.unsupported' }); return; }
    setLocBusy(true);
    setLocMsg({ key: 'prayers.locating' });
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocBusy(false);
        const cityId = nearestCityId(coords.latitude, coords.longitude);
        if (cityId) {
          setData((prev) => ({ ...prev, city: cityId }));
          setLocMsg({ key: 'prayers.loc.found', city: cityId });
        } else {
          fetchPrayersByCoords?.(coords.latitude, coords.longitude);
          setLocMsg({ key: 'prayers.loc.coords' });
        }
      },
      (error) => { setLocBusy(false); setLocMsg({ key: error && error.code === 1 ? 'prayers.loc.denied' : 'prayers.loc.failed' }); },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }
    );
  };
  const locText = locMsg ? (locMsg.key === 'prayers.loc.found' ? t(locMsg.key, { city: t(EGYPT_CITIES.find((c) => c.id === locMsg.city)?.labelKey || 'city.Cairo') }) : t(locMsg.key)) : '';

  return (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{t('prayers.title')}</h3>
                    <p className="text-xs text-ink-muted">{gregorianStr} {hijriStr ? `| ${hijriStr}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary-600" />
                    <select aria-label={t('prayers.city')} value={data.city || 'Cairo'} onChange={(e) => setData((prev) => ({ ...prev, city: e.target.value }))} className="rounded-xl border border-line-strong px-3 py-1.5 text-xs font-medium">
                      {EGYPT_CITIES.map((c) => <option key={c.id} value={c.id}>{t(c.labelKey)}</option>)}
                    </select>
                    <button onClick={() => fetchLivePrayers(data.city || 'Cairo')} aria-label={t('prayers.refresh')} className="rounded-xl border border-line p-2">
                      <RefreshCw className={`h-3.5 w-3.5 ${prayerStatus === 'loading' ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <button type="button" data-testid="use-location" onClick={useMyLocation} disabled={locBusy} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-primary-300 bg-primary-50 px-3 text-xs font-bold text-primary-700 disabled:opacity-60">
                    <MapPin className="h-3.5 w-3.5" />{t('prayers.useLocation')}
                  </button>
                  <span role="status" data-testid="location-status" className="text-[11px] text-ink-muted">{locText || t('prayers.loc.privacy')}</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {prayerTimes.map((p) => {
                    const done = !!todayPrayers[p.id];
                    return (
                      <button key={p.id} onClick={() => togglePrayer(p.id)} className={`flex items-center justify-between rounded-2xl border p-4 ${done ? 'border-primary-300 bg-primary-50' : 'border-line bg-sand-100/70'}`}>
                        <div className="flex items-center gap-3">
                          {done ? <CheckCircle2 className="h-6 w-6 text-primary-600" /> : <Circle className="h-6 w-6 text-ink-muted" />}
                          <div className="text-start">
                            <div className="font-bold">{t(PRAYER_KEYS[p.id] || 'prayer.fajr')}</div>
                            <div className="text-xs text-ink-muted">{displayTime(p.time, lang)}</div>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold ${done ? 'text-primary-600' : 'text-ink-muted'}`}>{done ? t('prayers.done') : t('prayers.mark')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <h3 className="text-lg font-bold">{t('prayers.worshipTitle')}</h3>
                <form onSubmit={addCustomWorship} className="flex flex-col gap-2 sm:flex-row">
                  <input type="text" value={newWorshipName} onChange={(e) => setNewWorshipName(e.target.value)} placeholder={t('prayers.worshipPlaceholder')} className="flex-1 rounded-xl border border-line-strong px-3.5 py-2 text-sm" />
                  <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">{t('common.add')}</button>
                </form>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(data.extraWorship || []).map((w) => (
                    <button key={w.id} onClick={() => toggleExtraWorship(w.id)} className={`flex items-center gap-2.5 rounded-xl border p-3.5 ${w.done ? 'border-primary-300 bg-primary-50' : 'border-line bg-sand-50'}`}>
                      {w.done ? <CheckCircle2 className="h-5 w-5 text-primary-600" /> : <Circle className="h-5 w-5 text-ink-muted" />}
                      <span className="text-sm font-medium">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-card p-6 shadow-sm">
              <Clock className="h-8 w-8 text-primary-600" />
              <h3 className="mt-3 text-lg font-bold">{t('prayers.clockNow')}</h3>
              <div className="mt-2 font-mono text-3xl font-extrabold text-primary-600">{timeStr}</div>
              <p className="mt-2 text-xs text-ink-muted">{gregorianStr}</p>
              {hijriStr && <p className="mt-1 text-xs text-ink-muted">{hijriStr}</p>}
            </div>
          </div>
  );
}
