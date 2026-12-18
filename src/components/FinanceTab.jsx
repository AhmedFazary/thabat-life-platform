import React, { useState } from 'react';
import { Trash2, MessageSquareText, Calendar, Upload, FileText, Check, Wallet, CreditCard, ArrowLeftRight } from 'lucide-react';
import { parseTransferMessage, parseStatementCsv, SUPPORTED_STATEMENT_FORMATS, PAYMENT_METHODS } from '../lib/financeParse';
import { ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';

export default function FinanceTab({ ctx }) {
  const {
    session, data, setData, setActiveTab, showToast, playSuccessSound, openProfileModal,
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
    addTransactionToMonth, importTransactions,
    handleAddTransaction, monthTransactions, deleteTransaction, financePieData,
    exportBackup, handleImport,
  } = ctx;

  const [preview, setPreview] = useState(null);
  const [stmt, setStmt] = useState(null);
  const [fileError, setFileError] = useState('');

  const readMessage = () => {
    const result = parseTransferMessage(smsText);
    if (!result.ok) {
      setPreview(null);
      showToast(result.reason || 'مش قادر أقرا الرسالة');
      return;
    }
    setPreview(result);
  };

  const savePreview = () => {
    if (!preview) return;
    addTransactionToMonth(
      (preview.title || '').trim() || (preview.type === 'income' ? 'وارد' : 'مصروف'),
      preview.amount,
      preview.type,
      'رسالة / تحويل',
      preview.method
    );
    playSuccessSound();
    showToast(`اتسجلت ${preview.amount.toLocaleString('ar-EG-u-nu-latn')} ج.م`);
    setPreview(null);
    setSmsText('');
  };

  const readFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    setStmt(null);
    if (file.size > 4 * 1024 * 1024) {
      setFileError('الملف كبير أوي (أكتر من 4 ميجا). قسّمه أو صدّر شهر واحد بس.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setFileError('مش قادر أقرا الملف.');
    reader.onload = (ev) => {
      const parsed = parseStatementCsv(String(ev.target.result || ''));
      if (!parsed.ok) {
        setFileError(parsed.reason || 'مش قادر أقرا الكشف.');
        return;
      }
      setStmt(parsed);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const saveStatement = () => {
    if (!stmt?.rows?.length) return;
    const n = importTransactions(stmt.rows, 'كشف حساب');
    playSuccessSound();
    showToast(`اتضاف ${n} حركة على شهر ${selectedMonth}`);
    setStmt(null);
  };

  const METHOD_ICON = { cash: Wallet, transfer: ArrowLeftRight, card: CreditCard };

  return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 font-bold"><Calendar className="h-5 w-5 text-primary-600" /><span>حسابات شهر:</span></div>
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="rounded-xl border border-line-strong px-3.5 py-2 text-sm font-medium" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">دخل الشهر</div><div className="mt-2 text-2xl font-bold text-primary-600">{financeSummary.income.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">مصاريف الشهر</div><div className="mt-2 text-2xl font-bold text-danger-600">{financeSummary.expenses.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">ادخار الشهر</div><div className="mt-2 text-2xl font-bold text-accent-600">{financeSummary.saving.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">الرصيد المتاح</div><div className="mt-2 text-2xl font-bold text-primary-600">{financeSummary.balance.toLocaleString()} ج.م</div></div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 font-bold text-primary-600">
                    <MessageSquareText className="h-5 w-5" />
                    <span>استيراد حركة برسالة أو كشف حساب</span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-muted">الصق نص رسالة تحويل أو دفع (بنك / إنستاباي / محفظة)</label>
                    <textarea
                      rows={2}
                      value={smsText}
                      onChange={(e) => { setSmsText(e.target.value); setPreview(null); }}
                      placeholder="مثال: تم خصم 250.00 ج.م من حسابك عبر إنستاباي — تحويل إلى أحمد"
                      aria-label="نص رسالة التحويل"
                      className="w-full rounded-xl border border-line-strong px-4 py-2.5 text-sm"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button type="button" onClick={readMessage} className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">اقرأ الرسالة</button>
                      <span className="text-[11px] text-ink-muted">بيقرا المبلغ والنوع وطريقة الدفع لوحده</span>
                    </div>
                  </div>

                  {preview && (
                    <div data-testid="manual-transfer-preview" className="rounded-xl border border-primary-200 bg-primary-50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary-800">اللي فهمته</span>
                        <span className="text-lg font-extrabold text-primary-800">{preview.amount.toLocaleString('ar-EG-u-nu-latn')} ج.م</span>
                      </div>
                      <input
                        type="text"
                        value={preview.title}
                        onChange={(e) => setPreview({ ...preview, title: e.target.value })}
                        className="w-full rounded-lg border border-primary-200 bg-card px-3 py-1.5 text-sm"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[{ id: 'expense', label: 'مصروف' }, { id: 'income', label: 'دخل' }].map((t) => (
                          <button key={t.id} type="button" aria-pressed={preview.type === t.id} onClick={() => setPreview({ ...preview, type: t.id })} className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${preview.type === t.id ? 'bg-primary-600 text-white' : 'bg-card text-ink-muted border border-line'}`}>{t.label}</button>
                        ))}
                        <span className="mx-1 h-4 w-px bg-primary-200" />
                        {PAYMENT_METHODS.map((m) => {
                          const Icon = METHOD_ICON[m.id] || Wallet;
                          return (
                            <button key={m.id} type="button" aria-pressed={preview.method === m.id} onClick={() => setPreview({ ...preview, method: m.id })} className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${preview.method === m.id ? 'bg-ink text-white' : 'bg-card text-ink-muted border border-line'}`}>
                              <Icon className="h-3 w-3" /> {m.label}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button type="button" onClick={savePreview} className="flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"><Check className="h-4 w-4" /> سجّل الحركة</button>
                        <button type="button" onClick={() => setPreview(null)} className="rounded-xl border border-line px-3 py-2 text-xs text-ink-muted">إلغاء</button>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-line pt-3">
                    <label className="mb-1 block text-xs font-medium text-ink-muted">أو ارفع كشف حساب (CSV / TSV)</label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-sand-50 px-3 py-2 text-sm font-medium text-ink">
                        <Upload className="h-4 w-4" />
                        اختار ملف
                        <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={readFile} className="hidden" />
                      </label>
                      <span className="text-[11px] text-ink-muted">كل حاجة بتتقرأ على جهازك، مفيش رفع لأي سيرفر</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">{SUPPORTED_STATEMENT_FORMATS}</p>
                    {fileError && <p className="mt-2 rounded-lg bg-danger-50 px-3 py-2 text-[11px] text-danger-700">{fileError}</p>}
                    {stmt && (
                      <div className="mt-2 rounded-xl border border-primary-200 bg-primary-50 p-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-primary-900">
                          <FileText className="h-4 w-4" />
                          اتقرأ {stmt.rows.length} حركة{stmt.skipped ? ` (تخطينا ${stmt.skipped} صف من غير مبلغ)` : ''}
                        </div>
                        <ul className="mt-1.5 space-y-0.5 text-[11px] text-primary-900/90">
                          {stmt.rows.slice(0, 3).map((r, i) => (
                            <li key={i}>• {r.title} — {r.amount.toLocaleString('ar-EG-u-nu-latn')} ج.م ({r.type === 'income' ? 'دخل' : 'مصروف'})</li>
                          ))}
                          {stmt.rows.length > 3 && <li>• و{stmt.rows.length - 3} كمان…</li>}
                        </ul>
                        <button type="button" onClick={saveStatement} className="mt-2 flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"><Check className="h-4 w-4" /> أضف {stmt.rows.length} حركة</button>
                      </div>
                    )}
                  </div>
                </div>

                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm sm:grid-cols-4">
                  <input type="text" value={newTxTitle} onChange={(e) => setNewTxTitle(e.target.value)} placeholder="المصروف أو الدخل..." className="rounded-xl border border-line-strong px-4 py-2.5 text-sm sm:col-span-2" />
                  <input type="number" value={newTxAmount} onChange={(e) => setNewTxAmount(e.target.value)} placeholder="المبلغ" className="rounded-xl border border-line-strong px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <select value={newTxType} onChange={(e) => setNewTxType(e.target.value)} className="flex-1 rounded-xl border border-line-strong px-2 py-2.5 text-sm">
                      <option value="expense">مصروف</option>
                      <option value="income">دخل</option>
                      <option value="saving">ادخار</option>
                    </select>
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white">تسجيل</button>
                  </div>
                </form>

                <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-2.5">
                  <h3 className="font-bold">سجل شهر {selectedMonth}</h3>
                  {monthTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between rounded-xl border border-line bg-sand-50 px-4 py-3">
                      <div>
                        <div className="font-medium">{tx.title}</div>
                        <div className="text-xs text-ink-muted">{tx.date} • {tx.source}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${tx.type === 'income' ? 'text-primary-600' : tx.type === 'saving' ? 'text-accent-600' : 'text-danger-600'}`}>
                          {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ج.م
                        </span>
                        <button onClick={() => deleteTransaction(tx.id)} className="text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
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
