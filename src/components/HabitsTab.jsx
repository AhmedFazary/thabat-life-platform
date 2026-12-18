import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, Check, ChevronDown, ChevronUp, Pencil, X } from 'lucide-react';
import { WEEK_DAYS } from '../constants/data';
import { keyForWeekDay, habitDoneOn } from '../lib/activity';

export default function HabitsTab({ ctx }) {
  const {
    todayKey, habitStreaks, session, data, setData, setActiveTab, showToast, openProfileModal,
    selectedDay, setSelectedDay, todayHabitsDone, habitsPercent, prayersDoneCount, prayersPercent,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    updateHabit,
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

  const [editingHabit, setEditingHabit] = useState({});
  const [habitDraft, setHabitDraft] = useState({});

  const startEdit = (h) => {
    setEditingHabit((p) => ({ ...p, [h.id]: true }));
    setHabitDraft((p) => ({ ...p, [h.id]: { title: h.title, time: h.time || '', category: h.category || 'صحة' } }));
  };
  const saveEdit = (id) => {
    const d = habitDraft[id] || {};
    const title = (d.title || '').trim();
    if (!title) {
      showToast('اسم العادة مينفعش يبقى فاضي');
      return;
    }
    updateHabit(id, { title, time: (d.time || '').trim(), category: d.category || 'صحة' });
    setEditingHabit((p) => ({ ...p, [id]: false }));
    showToast('تم تعديل العادة');
  };

  return (
          <div className="space-y-6">
            <form onSubmit={addHabit} className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm md:grid-cols-4">
              <input type="text" value={newHabitTitle} onChange={(e) => setNewHabitTitle(e.target.value)} placeholder="اسم العادة اليومية..." className="rounded-xl border border-line-strong px-4 py-2.5 text-sm md:col-span-2" />
              <input type="text" value={newHabitTime} onChange={(e) => setNewHabitTime(e.target.value)} placeholder="الوقت (مثلاً 07:00 ص)" className="rounded-xl border border-line-strong px-3 py-2.5 text-sm" />
              <div className="flex gap-2">
                <select value={newHabitCat} onChange={(e) => setNewHabitCat(e.target.value)} className="flex-1 rounded-xl border border-line-strong px-3 py-2.5 text-sm">
                  <option value="صحة">صحة</option>
                  <option value="تطوير">تطوير</option>
                  <option value="شغل">شغل</option>
                  <option value="عبادة">عبادة</option>
                </select>
                <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-500">إضافة</button>
              </div>
            </form>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.habits.map((h) => {
                const isExp = !!expandedHabits[h.id];
                const subs = h.subHabits || [];
                const subsDone = subs.filter((s) => s.done).length;
                return (
                  <div key={h.id} className="rounded-2xl border border-line bg-card p-4 shadow-sm space-y-3">
                    {editingHabit[h.id] ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={habitDraft[h.id]?.title ?? h.title}
                          onChange={(e) => setHabitDraft((p) => ({ ...p, [h.id]: { ...(p[h.id] || {}), title: e.target.value } }))}
                          placeholder="اسم العادة"
                          className="w-full rounded-xl border border-line-strong px-3 py-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={habitDraft[h.id]?.time ?? (h.time || '')}
                            onChange={(e) => setHabitDraft((p) => ({ ...p, [h.id]: { ...(p[h.id] || {}), time: e.target.value } }))}
                            placeholder="الوقت (مثلاً 07:00 ص)"
                            className="flex-1 rounded-xl border border-line-strong px-3 py-2 text-sm"
                          />
                          <select
                            value={habitDraft[h.id]?.category ?? (h.category || 'صحة')}
                            onChange={(e) => setHabitDraft((p) => ({ ...p, [h.id]: { ...(p[h.id] || {}), category: e.target.value } }))}
                            className="rounded-xl border border-line-strong px-3 py-2 text-sm"
                          >
                            <option value="صحة">صحة</option>
                            <option value="تطوير">تطوير</option>
                            <option value="شغل">شغل</option>
                            <option value="عبادة">عبادة</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => saveEdit(h.id)} className="rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-bold text-white">حفظ</button>
                          <button onClick={() => setEditingHabit((p) => ({ ...p, [h.id]: false }))} className="flex items-center gap-1 rounded-xl border border-line px-3 py-1.5 text-xs text-ink-muted"><X className="h-3.5 w-3.5" /> إلغاء</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-ink">{h.title}</span>
                            <span className="rounded-lg bg-sand-100 px-2 py-0.5 text-[11px] text-ink-muted">{h.category}</span>
                          </div>
                          <div className="mt-1 text-xs text-ink-muted">
                            الوقت: {h.time || 'أي وقت'} • فروع منجزة: {subsDone}/{subs.length}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setExpandedHabits((p) => ({ ...p, [h.id]: !p[h.id] }))} className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink flex items-center gap-1">
                            <span>الفروع ({subs.length})</span>
                            {isExp ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                          </button>
                          <button onClick={() => startEdit(h)} aria-label="تعديل العادة" className="tap text-ink-muted hover:text-primary-600"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => deleteHabit(h.id)} aria-label="حذف العادة" className="tap text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    )}

                    {isExp && (
                      <div className="border-t border-line pt-3 space-y-2">
                        {subs.map((s) => (
                          <button key={s.id} onClick={() => toggleSubHabit(h.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-primary-200 bg-primary-50 line-through text-ink-muted' : 'border-line bg-sand-50'}`}>
                            {s.done ? <CheckCircle2 className="h-4 w-4 text-primary-600" /> : <Circle className="h-4 w-4 text-ink-muted" />}
                            <span>{s.title}</span>
                          </button>
                        ))}
                        <div className="flex gap-2">
                          <input type="text" value={subHabitInputs[h.id] || ''} onChange={(e) => setSubHabitInputs((p) => ({ ...p, [h.id]: e.target.value }))} placeholder="أضف فرع داخل العادة..." className="flex-1 rounded-xl border border-line-strong px-3 py-1.5 text-xs" />
                          <button onClick={() => addSubHabit(h.id)} className="rounded-xl bg-primary-600 px-3 py-1.5 text-xs font-bold text-white">إضافة</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-line bg-card p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold">جدول العادات الأسبوعي</h3>
              <table className="w-full min-w-[640px] text-right">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="pb-3 font-medium">العادة</th>
                    <th className="pb-3 font-medium">الوقت</th>
                    {WEEK_DAYS.map((d) => <th key={d.id} className="pb-3 text-center font-medium">{d.label}</th>)}
                    <th className="pb-3 text-center font-medium">الاستمرار</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.habits.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3 font-medium">{h.title}</td>
                      <td className="py-3 text-xs text-ink-muted">{h.time || 'أي وقت'}</td>
                      {WEEK_DAYS.map((d) => {
                        const date = keyForWeekDay(todayKey,d.id);
                        const checked = habitDoneOn(data,h.id,date);
                        return (
                          <td key={d.id} className="py-3 text-center">
                            <button disabled={date>todayKey} aria-pressed={checked} aria-label={`${h.title}: ${d.label}`} onClick={() => toggleHabitDay(h.id, d.id)} className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border ${checked ? 'border-primary-600 bg-primary-600 text-white' : 'border-line-strong bg-card'}`}>
                              {checked && <Check className="h-4 w-4 stroke-[3]" />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-3 text-center">
                        <span className="rounded-full bg-primary-100 px-2.5 py-1 text-xs font-bold text-primary-700">{habitStreaks[h.id]?.count || 0} يوم</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
  );
}
