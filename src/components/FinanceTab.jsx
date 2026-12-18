import React, { useState } from 'react';
import { Trash2, MessageSquareText, Calendar, Upload, FileText, Check, Wallet, CreditCard, ArrowLeftRight, Pencil } from 'lucide-react';
import { parseTransferMessage, parseStatementCsv, SUPPORTED_STATEMENT_FORMATS, PAYMENT_METHODS } from '../lib/financeParse';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import SharedExpenseSheet from './SharedExpenseSheet';
import { TRANSACTION_TYPES } from '../lib/financeLedger';

const money = (value) => Number(value).toLocaleString('ar-EG-u-nu-latn',{maximumFractionDigits:2});
const typeLabel = id => TRANSACTION_TYPES.find(item=>item.id===id)?.label || 'حركة';

export default function FinanceTab({ ctx }) {
  const {showToast, playSuccessSound, selectedMonth, setSelectedMonth, financeSummary, smsText, setSmsText,
    newTxTitle, setNewTxTitle, newTxAmount, setNewTxAmount, newTxType, setNewTxType,
    addTransactionToMonth, importTransactions, handleAddTransaction, monthTransactions, deleteTransaction, editSavedTransaction, financePieData} = ctx;

  const [preview, setPreview] = useState(null);
  const [stmt, setStmt] = useState(null);
  const [fileError, setFileError] = useState('');
  const [editing, setEditing] = useState(null);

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
      (preview.title || '').trim() || typeLabel(preview.type),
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

  const chartSlices = financePieData.filter(row=>row.value>0);
  const METHOD_ICON = { cash: Wallet, transfer: ArrowLeftRight, card: CreditCard };

  return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 font-bold"><Calendar className="h-5 w-5 text-primary-600" /><span>حسابات شهر:</span></div>
              <input type="month" aria-label="شهر الحسابات" value={selectedMonth} onChange={(e) => { if(e.target.value) setSelectedMonth(e.target.value); }} className="rounded-xl border border-line-strong px-3.5 py-2 text-sm font-medium" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">دخل الشهر</div><div className="mt-2 text-2xl font-bold text-primary-600">{money(financeSummary.income)} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">مصاريف الشهر</div><div className="mt-2 text-2xl font-bold text-accent-700">{money(financeSummary.expenses)} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">ادخار الشهر</div><div className="mt-2 text-2xl font-bold text-accent-600">{money(financeSummary.saving)} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">المتبقي من الشهر</div><div className="mt-2 text-2xl font-bold text-primary-600">{money(financeSummary.balance)} ج.م</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">التحويلات الصادرة</div><div className="mt-2 text-2xl font-bold text-primary-700">{money(financeSummary.transfers)} ج.م</div></div>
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
                        {TRANSACTION_TYPES.filter(t=>t.id!=='saving').map((t) => (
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
                      <option value="transfer">تحويل صادر</option>
                    </select>
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white">تسجيل</button>
                  </div>
                </form>

                <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-2.5">
                  <h3 className="font-bold">سجل شهر {selectedMonth}</h3>
                  {monthTransactions.map((tx) => (
                    <div key={tx.id} data-testid="finance-transaction" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-sand-50 px-4 py-3">
                      <div>
                        <div className="font-medium">{tx.title}</div>
                        <div className="text-xs text-ink-muted">{tx.date} · {typeLabel(tx.type)} · {tx.source}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${tx.type === 'income' ? 'text-primary-600' : tx.type === 'expense' || tx.type === 'saving' ? 'text-accent-700' : 'text-ink'}`}>
                          <bdi>{tx.type === 'income' ? '+' : '−'}{money(tx.amount)}</bdi> {(!tx.currency||tx.currency==='EGP')?'ج.م':tx.currency}
                        </span>
                        <button type="button" aria-label="تعديل الحركة" onClick={() => setEditing({tx, month:selectedMonth})} className="flex min-h-10 items-center gap-1 rounded-lg border border-line px-2 text-xs font-bold text-primary-700"><Pencil className="h-3.5 w-3.5"/>تعديل</button>
                        <button type="button" aria-label="حذف الحركة" onClick={() => deleteTransaction(tx.id)} className="grid h-10 w-9 place-items-center rounded-lg text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <section data-testid="finance-chart" aria-label="مقارنة أرقام الشهر" className="h-fit rounded-2xl border border-line bg-card p-4 shadow-sm">
                <h3 className="font-bold text-ink">مقارنة أرقام الشهر</h3>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-32 w-[39%] shrink-0" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart><Pie data={chartSlices.length?chartSlices:[{value:1,color:'#E8E1D4'}]} dataKey="value" cx="50%" cy="50%" innerRadius="60%" outerRadius="92%" paddingAngle={chartSlices.length>1?3:0} isAnimationActive={false}>
                        {(chartSlices.length?chartSlices:[{id:'empty',color:'#E8E1D4'}]).map((entry) => <Cell key={entry.id} fill={entry.color} />)}
                      </Pie></PieChart>
                    </ResponsiveContainer>
                  </div>
                  <dl className="min-w-0 flex-1 space-y-2 text-xs">{financePieData.map(row=><div key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5" data-testid={`chart-${row.id}`}>
                    <dt className="flex items-center gap-1.5 font-semibold text-ink"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{background:row.color}}/>{row.name}</dt><dd className="font-bold text-ink"><bdi>{money(row.value)}</bdi> ج.م</dd>
                  </div>)}</dl>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">الأرقام دي للمقارنة، مش أجزاء من إجمالي واحد. الصادر بيتخصم من المتبقي من غير ما يزود المصاريف.</p>
                {financeSummary.balance<0&&<p className="mt-1 text-xs text-ink-muted">المتبقي بالسالب ظاهر في القائمة فقط.</p>}
                {financeSummary.otherCurrencies>0&&<p className="mt-1 text-xs text-ink-muted">الأرقام بالجنيه فقط. الحركات بعملات تانية موجودة في السجل من غير تحويل.</p>}
              </section>
            </div>
            {editing && <SharedExpenseSheet open mode="edit" initial={editing.tx} showToast={showToast} onClose={()=>setEditing(null)} onSave={(patch)=>{if(editSavedTransaction(editing.month,editing.tx.id,patch))setEditing(null);}}/>}
          </div>
  );
}
