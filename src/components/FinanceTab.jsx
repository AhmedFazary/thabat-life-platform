import React, { useState } from 'react';
import { Trash2, MessageSquareText, Calendar, Upload, FileText, Check, Wallet, CreditCard, ArrowLeftRight, Pencil } from 'lucide-react';
import { useLanguage } from '../i18n';
import { latinDigits } from '../i18n/strings.js';
import { parseTransferMessage, parseStatementCsv, PAYMENT_METHODS } from '../lib/financeParse';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import SharedExpenseSheet from './SharedExpenseSheet';
import { MonthPicker } from './Pickers';
import { TRANSACTION_TYPES } from '../lib/financeLedger';


const REASON_KEYS = { emptyMessage: 'finance.reason.emptyMessage', noAmount: 'finance.reason.noAmount', emptyFile: 'finance.reason.emptyFile', noRows: 'finance.reason.noRows' };

export default function FinanceTab({ ctx }) {
  const { t, locale } = useLanguage();
  const money = (value) => Number(value).toLocaleString(locale, { maximumFractionDigits: 2 });
  const typeLabel = (id) => { const item = TRANSACTION_TYPES.find((entry) => entry.id === id); return item ? t(item.labelKey) : t('finance.type.fallback'); };
  const reasonText = (code, fallback) => t(REASON_KEYS[code] || fallback);
  const parseTitles = { income: t('finance.title.income'), transfer: t('finance.type.transfer'), expense: t('finance.type.expense'), statementRow: t('finance.title.statementRow') };
  const {showToast, playSuccessSound, selectedMonth, setSelectedMonth, financeSummary, smsText, setSmsText,
    newTxTitle, setNewTxTitle, newTxAmount, setNewTxAmount, newTxType, setNewTxType,
    addTransactionToMonth, importTransactions, handleAddTransaction, monthTransactions, deleteTransaction, editSavedTransaction, financePieData} = ctx;

  const [preview, setPreview] = useState(null);
  const [stmt, setStmt] = useState(null);
  const [fileError, setFileError] = useState('');
  const [editing, setEditing] = useState(null);

  const readMessage = () => {
    const result = parseTransferMessage(smsText, { titles: parseTitles });
    if (!result.ok) {
      setPreview(null);
      showToast(reasonText(result.reasonCode, 'finance.reason.unreadableMessage'));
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
      'رسالة / تحويل', // stored value: kept as-is so saved data does not change
      preview.method
    );
    playSuccessSound();
    showToast(t('finance.toast.saved', { amount: preview.amount.toLocaleString(locale) }));
    setPreview(null);
    setSmsText('');
  };

  const readFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError('');
    setStmt(null);
    if (file.size > 4 * 1024 * 1024) {
      setFileError(t('finance.fileTooBig'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setFileError(t('finance.fileUnreadable'));
    reader.onload = (ev) => {
      const parsed = parseStatementCsv(String(ev.target.result || ''), { titles: parseTitles });
      if (!parsed.ok) {
        setFileError(reasonText(parsed.reasonCode, 'finance.reason.unreadableStatement'));
        return;
      }
      setStmt(parsed);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const saveStatement = () => {
    if (!stmt?.rows?.length) return;
    const n = importTransactions(stmt.rows, 'كشف حساب') /* stored source label stays Arabic */;
    playSuccessSound();
    showToast(t('finance.toast.imported', { n, month: selectedMonth }));
    setStmt(null);
  };

  const chartSlices = financePieData.filter(row=>row.value>0);
  const METHOD_ICON = { cash: Wallet, transfer: ArrowLeftRight, card: CreditCard };

  return (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-4 shadow-sm">
              <div className="flex items-center gap-2 font-bold"><Calendar className="h-5 w-5 text-primary-600" /><span>{t('finance.monthOf')}</span></div>
              <MonthPicker ariaLabel={t('finance.monthAria')} value={selectedMonth} onChange={(month) => { if (month) setSelectedMonth(month); }} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">{t('finance.card.income')}</div><div className="mt-2 text-2xl font-bold text-primary-600">{money(financeSummary.income)} {t('common.egp')}</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">{t('finance.card.expenses')}</div><div className="mt-2 text-2xl font-bold text-accent-700">{money(financeSummary.expenses)} {t('common.egp')}</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">{t('finance.card.saving')}</div><div className="mt-2 text-2xl font-bold text-accent-600">{money(financeSummary.saving)} {t('common.egp')}</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">{t('finance.card.balance')}</div><div className="mt-2 text-2xl font-bold text-primary-600">{money(financeSummary.balance)} {t('common.egp')}</div></div>
              <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><div className="text-xs text-ink-muted">{t('finance.card.transfers')}</div><div className="mt-2 text-2xl font-bold text-primary-700">{money(financeSummary.transfers)} {t('common.egp')}</div></div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 font-bold text-primary-600">
                    <MessageSquareText className="h-5 w-5" />
                    <span>{t('finance.import.title')}</span>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-ink-muted">{t('finance.import.label')}</label>
                    <textarea
                      rows={2}
                      value={smsText}
                      onChange={(e) => { setSmsText(e.target.value); setPreview(null); }}
                      placeholder={t('finance.import.placeholder')}
                      aria-label={t('finance.import.aria')}
                      className="w-full rounded-xl border border-line-strong px-4 py-2.5 text-sm"
                    />
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button type="button" onClick={readMessage} className="rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">{t('finance.import.read')}</button>
                      <span className="text-[11px] text-ink-muted">{t('finance.import.auto')}</span>
                    </div>
                  </div>

                  {preview && (
                    <div data-testid="manual-transfer-preview" className="rounded-xl border border-primary-200 bg-primary-50 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary-800">{t('finance.import.understood')}</span>
                        <span className="text-lg font-extrabold text-primary-800">{preview.amount.toLocaleString(locale)} {t('common.egp')}</span>
                      </div>
                      <input
                        type="text"
                        value={preview.title}
                        onChange={(e) => setPreview({ ...preview, title: e.target.value })}
                        className="w-full rounded-lg border border-primary-200 bg-card px-3 py-1.5 text-sm"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {TRANSACTION_TYPES.filter((ty)=>ty.id!=='saving').map((ty) => (
                          <button key={ty.id} type="button" aria-pressed={preview.type === ty.id} onClick={() => setPreview({ ...preview, type: ty.id })} className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${preview.type === ty.id ? 'bg-primary-600 text-white' : 'bg-card text-ink-muted border border-line'}`}>{t(ty.labelKey)}</button>
                        ))}
                        <span className="mx-1 h-4 w-px bg-primary-200" />
                        {PAYMENT_METHODS.map((m) => {
                          const Icon = METHOD_ICON[m.id] || Wallet;
                          return (
                            <button key={m.id} type="button" aria-pressed={preview.method === m.id} onClick={() => setPreview({ ...preview, method: m.id })} className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${preview.method === m.id ? 'bg-ink text-white' : 'bg-card text-ink-muted border border-line'}`}>
                              <Icon className="h-3 w-3" /> {t(m.labelKey)}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button type="button" onClick={savePreview} className="flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"><Check className="h-4 w-4" /> {t('finance.import.save')}</button>
                        <button type="button" onClick={() => setPreview(null)} className="rounded-xl border border-line px-3 py-2 text-xs text-ink-muted">{t('common.cancel')}</button>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-line pt-3">
                    <label className="mb-1 block text-xs font-medium text-ink-muted">{t('finance.import.file')}</label>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-sand-50 px-3 py-2 text-sm font-medium text-ink">
                        <Upload className="h-4 w-4" />
                        {t('finance.import.choose')}
                        <input type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={readFile} className="hidden" />
                      </label>
                      <span className="text-[11px] text-ink-muted">{t('finance.import.local')}</span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-ink-muted">{t('finance.import.formats')}</p>
                    {fileError && <p className="mt-2 rounded-lg bg-danger-50 px-3 py-2 text-[11px] text-danger-700">{fileError}</p>}
                    {stmt && (
                      <div className="mt-2 rounded-xl border border-primary-200 bg-primary-50 p-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-primary-900">
                          <FileText className="h-4 w-4" />
                          {t('finance.import.read.n', { n: stmt.rows.length })}{stmt.skipped ? t('finance.import.skipped', { n: stmt.skipped }) : ''}
                        </div>
                        <ul className="mt-1.5 space-y-0.5 text-[11px] text-primary-900/90">
                          {stmt.rows.slice(0, 3).map((r, i) => (
                            <li key={i}>• {r.title} — {r.amount.toLocaleString(locale)} {t('common.egp')} ({r.type === 'income' ? t('finance.import.income') : t('finance.import.expense')})</li>
                          ))}
                          {stmt.rows.length > 3 && <li>• {t('finance.import.more', { n: stmt.rows.length - 3 })}</li>}
                        </ul>
                        <button type="button" onClick={saveStatement} className="mt-2 flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white"><Check className="h-4 w-4" /> {t('finance.import.add', { n: stmt.rows.length })}</button>
                      </div>
                    )}
                  </div>
                </div>

                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 gap-3 rounded-2xl border border-line bg-card p-5 shadow-sm sm:grid-cols-4">
                  <input type="text" value={newTxTitle} onChange={(e) => setNewTxTitle(e.target.value)} placeholder={t('finance.form.title')} className="rounded-xl border border-line-strong px-4 py-2.5 text-sm sm:col-span-2" />
                  <input type="number" value={newTxAmount} onChange={(e) => setNewTxAmount(e.target.value)} placeholder={t('finance.form.amount')} className="rounded-xl border border-line-strong px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <select value={newTxType} onChange={(e) => setNewTxType(e.target.value)} className="flex-1 rounded-xl border border-line-strong px-2 py-2.5 text-sm">
                      <option value="expense">{t('finance.type.expense')}</option>
                      <option value="income">{t('finance.type.income')}</option>
                      <option value="saving">{t('finance.type.saving')}</option>
                      <option value="transfer">{t('finance.type.transfer')}</option>
                    </select>
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-bold text-white">{t('common.record')}</button>
                  </div>
                </form>

                <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-2.5">
                  <h3 className="font-bold">{t('finance.log.title', { month: selectedMonth })}</h3>
                  {monthTransactions.map((tx) => (
                    <div key={tx.id} data-testid="finance-transaction" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-sand-50 px-4 py-3">
                      <div>
                        <div className="font-medium">{tx.title}</div>
                        <div className="text-xs text-ink-muted">{latinDigits(tx.date)} · {typeLabel(tx.type)} · {tx.source === 'رسالة / تحويل' || tx.source === 'رسالة' ? t('finance.source.message') : tx.source === 'كشف حساب' ? t('finance.source.statement') : tx.source === 'يدوي' ? t('finance.source.manual') : tx.source === 'كتابة سريعة' ? t('finance.source.quick') : tx.source === 'رسالة بنك/SMS' ? t('finance.source.sms') : tx.source}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${tx.type === 'income' ? 'text-primary-600' : tx.type === 'expense' || tx.type === 'saving' ? 'text-accent-700' : 'text-ink'}`}>
                          <bdi>{tx.type === 'income' ? '+' : '−'}{money(tx.amount)}</bdi> {(!tx.currency||tx.currency==='EGP')?t('common.egp'):tx.currency}
                        </span>
                        <button type="button" aria-label={t('finance.edit.aria')} onClick={() => setEditing({tx, month:selectedMonth})} className="flex min-h-10 items-center gap-1 rounded-lg border border-line px-2 text-xs font-bold text-primary-700"><Pencil className="h-3.5 w-3.5"/>{t('finance.edit')}</button>
                        <button type="button" aria-label={t('finance.delete.aria')} onClick={() => deleteTransaction(tx.id)} className="grid h-10 w-9 place-items-center rounded-lg text-ink-muted hover:text-danger-600"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <section data-testid="finance-chart" aria-label={t('finance.chart.title')} className="h-fit rounded-2xl border border-line bg-card p-4 shadow-sm">
                <h3 className="font-bold text-ink">{t('finance.chart.title')}</h3>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-32 w-[39%] shrink-0" aria-hidden="true">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart><Pie data={chartSlices.length?chartSlices:[{value:1,color:'#E8E1D4'}]} dataKey="value" cx="50%" cy="50%" innerRadius="60%" outerRadius="92%" paddingAngle={chartSlices.length>1?3:0} isAnimationActive={false}>
                        {(chartSlices.length?chartSlices:[{id:'empty',color:'#E8E1D4'}]).map((entry) => <Cell key={entry.id} fill={entry.color} />)}
                      </Pie></PieChart>
                    </ResponsiveContainer>
                  </div>
                  <dl className="min-w-0 flex-1 space-y-2 text-xs">{financePieData.map(row=><div key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5" data-testid={`chart-${row.id}`}>
                    <dt className="flex items-center gap-1.5 font-semibold text-ink"><span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{background:row.color}}/>{t(row.nameKey)}</dt><dd className="font-bold text-ink"><bdi>{money(row.value)}</bdi> {t('common.egp')}</dd>
                  </div>)}</dl>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('finance.chart.note')}</p>
                {financeSummary.balance<0&&<p className="mt-1 text-xs text-ink-muted">{t('finance.chart.negative')}</p>}
                {financeSummary.otherCurrencies>0&&<p className="mt-1 text-xs text-ink-muted">{t('finance.chart.currencies')}</p>}
              </section>
            </div>
            {editing && <SharedExpenseSheet open mode="edit" initial={editing.tx} showToast={showToast} onClose={()=>setEditing(null)} onSave={(patch)=>{if(editSavedTransaction(editing.month,editing.tx.id,patch))setEditing(null);}}/>}
          </div>
  );
}
