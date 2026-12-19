import {normalizeDigits} from './financeParse.js';

export const TRANSACTION_TYPES = [
  { id: 'expense', label: 'مصروف', labelKey: 'finance.type.expense' }, { id: 'income', label: 'دخل', labelKey: 'finance.type.income' },
  { id: 'transfer', label: 'تحويل صادر', labelKey: 'finance.type.transfer' }, { id: 'saving', label: 'ادخار', labelKey: 'finance.type.saving' },
];
export function ledgerDate(value) {
  const text=normalizeDigits(value).replace(/[\u200E\u200F\u061C]/g,'').trim();
  const iso=/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(text);
  const local=/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/.exec(text);
  const tuple=iso?[iso[1],iso[2],iso[3]]:local?[local[3],local[2],local[1]]:null;
  if(!tuple) return '';
  const [yr,mo,day]=tuple.map(Number);
  const probe=new Date(Date.UTC(yr,mo-1,day));
  if(probe.getUTCFullYear()!==yr||probe.getUTCMonth()+1!==mo||probe.getUTCDate()!==day) return '';
  return `${tuple[0]}-${String(mo).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}

export function summaryForMonth(transactions) {
  // No exchange-rate assumptions. Old records without a currency were shown as EGP.
  const totals={ income:0, expenses:0, saving:0, transfers:0, balance:0, otherCurrencies:0 };
  for(const tx of transactions) {
    const amount=Number(tx.amount);
    if(!Number.isFinite(amount)||amount<=0) continue;
    if(tx.currency && tx.currency!=='EGP') {totals.otherCurrencies++;continue;}
    const cents=Math.round(amount*100);
    if(tx.type==='income') totals.income+=cents;
    else if(tx.type==='expense') totals.expenses+=cents;
    else if(tx.type==='saving') totals.saving+=cents;
    else if(tx.type==='transfer') totals.transfers+=cents;
  }
  totals.balance=totals.income-totals.expenses-totals.saving-totals.transfers;
  for (const key of ['income','expenses','saving','transfers','balance']) totals[key]/=100;
  return totals;
}

export function financeChartRows(summary) {
  return [
    { id:'income', name:'الدخل', nameKey:'finance.chart.income', value:summary.income, color:'#4F6F52' },
    { id:'expenses', name:'المصاريف', nameKey:'finance.chart.expenses', value:summary.expenses, color:'#B08968' },
    { id:'balance', name:'المتبقي', nameKey:'finance.chart.balance', value:summary.balance, color:'#93AE94' },
  ];
}

export function changeTransaction(months, originalMonth, id, patch) {
  const original=months?.[originalMonth] || [];
  const index=original.findIndex(tx=>tx.id===id);
  const date=ledgerDate(patch.date);
  const amount=Number(patch.amount);
  const type=TRANSACTION_TYPES.some(entry=>entry.id===patch.type) ? patch.type : null;
  if(index===-1||!date||!Number.isFinite(amount)||amount<=0||!type) return months;
  const from=original[index];
  const entry={...from,title:patch.title,amount,type,method:patch.method,category:patch.category,date};
  const currency=patch.currency || from.currency;
  if (currency && currency !== 'EGP') entry.currency=currency;
  else delete entry.currency;
  const destination=date.slice(0,7);
  if(destination===originalMonth) return {...months,[originalMonth]:original.map((tx,i)=>i===index?entry:tx)};
  const next=months?.[destination] || [];
  if (next.some(tx=>tx.id===id)) return months;
  return {...months,[originalMonth]:original.filter((_,i)=>i!==index),[destination]:[entry,...next]};
}

// الفلوس اللي معاك: أحمد بيكتب المبلغ اللي معاه في يوم معيّن بنفسه.
// من اليوم ده ورايح كل دخل بيتضاف وكل مصروف/ادخار/تحويل بيتخصم،
// والشهور اللي قبل التاريخ المكتوب بتتحسب من حركاتها لوحدها ومابتتغيرش لما يعدّل المبلغ.
function netCentsOf(tx) {
  const amount = Number(tx.amount);
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (tx.currency && tx.currency !== 'EGP') return 0;
  const value = Math.round(amount * 100);
  if (tx.type === 'income') return value;
  if (tx.type === 'expense' || tx.type === 'saving' || tx.type === 'transfer') return -value;
  return 0;
}

// صافي الشهر لحد تاريخ معيّن. الحركة اللي ملهاش تاريخ بتتحسب قبل التاريخ (أأمن من إنها تتعد مرتين).
function netUpTo(transactions, date) {
  let cents = 0;
  for (const tx of transactions || []) {
    const day = ledgerDate(tx.date);
    if (day && day > date) continue;
    cents += netCentsOf(tx);
  }
  return cents;
}

const monthNetCents = (transactionsByMonth, key) => Math.round(summaryForMonth(transactionsByMonth[key] || []).balance * 100);

export function runningBalance(transactionsByMonth, month, anchors) {
  const months = transactionsByMonth || {};
  const list = (Array.isArray(anchors) ? anchors : [])
    .filter((a) => a && /^\d{4}-\d{2}-\d{2}$/.test(String(a.date || '')) && Number.isFinite(Number(a.amount)))
    .map((a) => ({ id: a.id || a.date, date: a.date, amount: Math.round(Number(a.amount) * 100) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
  const own = summaryForMonth(months[month] || []);
  const monthKeys = Object.keys(months).filter((key) => /^\d{4}-\d{2}$/.test(key));

  // الإجمالي = مجموع تعديلات الرصيد اللي كتبها + الدخل كله − الخرج كله
  // (مش بيتضاف أي رصيد متراكم فوقه، عشان مفيش حاجة تتحسب مرتين)
  const adjustmentsCents = list.reduce((sum, a) => sum + a.amount, 0);
  let incomeAllCents = 0;
  let expensesAllCents = 0;
  let savingAllCents = 0;
  let transfersAllCents = 0;
  let carriedCents = 0;
  for (const key of monthKeys) {
    const m = summaryForMonth(months[key] || []);
    incomeAllCents += Math.round(m.income * 100);
    expensesAllCents += Math.round(m.expenses * 100);
    savingAllCents += Math.round(m.saving * 100);
    transfersAllCents += Math.round(m.transfers * 100);
    if (key < month) carriedCents += Math.round(m.balance * 100);
  }
  // اللي خرج من الجيب = المصاريف + التحويلات + المدخرات (زي ما الرصيد بيتحسب)
  const outflowAllCents = expensesAllCents + savingAllCents + transfersAllCents;
  const last = list.length ? list[list.length - 1] : null;
  return {
    hasAnchor: list.length > 0,
    anchorDate: last ? last.date : '',
    anchorAmount: last ? last.amount / 100 : 0,
    adjustments: adjustmentsCents / 100,
    incomeAll: incomeAllCents / 100,
    expensesAll: expensesAllCents / 100,
    outflowAll: outflowAllCents / 100,
    carried: carriedCents / 100,
    income: own.income,
    expenses: own.expenses,
    saving: own.saving,
    transfers: own.transfers,
    monthBalance: own.balance,
    total: (adjustmentsCents + incomeAllCents - outflowAllCents) / 100,
    otherCurrencies: own.otherCurrencies,
  };
}

// أول شهر فيه حركات، عشان أي شاشة تحتاج تعرف من فين البداية.
export function earliestMonth(transactionsByMonth) {
  const months = transactionsByMonth || {};
  const keys = Object.keys(months).filter((key) => /^\d{4}-\d{2}$/.test(key) && (months[key] || []).length).sort();
  return keys[0] || '';
}
