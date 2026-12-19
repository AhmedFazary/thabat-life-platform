import assert from 'node:assert/strict';
import {summaryForMonth,financeChartRows,changeTransaction,ledgerDate,TRANSACTION_TYPES,runningBalance,earliestMonth} from '../../src/lib/financeLedger.js';

const tx=(id,amount,type,date='2026-12-05',extra={})=>({id,title:'t'+id,amount,type,date,method:'cash',source:'يدوي',...extra});

// Outgoing transfer is not an expense; balance subtracts it once.
const s=summaryForMonth([tx('1',1000,'income'),tx('2',300,'expense'),tx('3',200,'transfer'),tx('4',50,'saving')]);
assert.deepEqual(s,{income:1000,expenses:300,saving:50,transfers:200,balance:450,otherCurrencies:0});

// Zero remainder stays zero, not dropped.
const zero=summaryForMonth([tx('1',500,'income'),tx('2',300,'expense'),tx('3',200,'transfer')]);
assert.equal(zero.balance,0);
assert.deepEqual(financeChartRows(zero).map(r=>[r.id,r.value]),[['income',500],['expenses',300],['balance',0]]);

// Palette only: no alarm red anywhere in the chart rows.
for(const row of financeChartRows(s)) assert(!['#A64B3A','#B91C1C','#DC2626','#EF4444'].includes(row.color.toUpperCase()));

// Old records with no currency count as EGP; other currencies are not converted.
const mixed=summaryForMonth([tx('1',100,'income','2026-12-01'),tx('2',100,'income','2026-12-01',{currency:'USD'})]);
assert.equal(mixed.income,100);assert.equal(mixed.otherCurrencies,1);

// Amounts use cents so 0.1+0.2 style sums stay exact.
assert.equal(summaryForMonth([tx('a',0.1,'income'),tx('b',0.2,'income')]).income,0.3);

// Dates: ISO, day-first and Arabic digits accepted; impossible dates rejected.
assert.equal(ledgerDate('2026-12-09'),'2026-12-09');
assert.equal(ledgerDate('09/12/2026'),'2026-12-09');
assert.equal(ledgerDate('٩/١٢/٢٠٢٦'),'2026-12-09');
assert.equal(ledgerDate('31/02/2026'),'');
assert.equal(ledgerDate(''),'');

// Editing keeps the id, recalculates the month, and moves across months when the date changes.
const months={'2026-12':[tx('x',100,'expense'),tx('y',50,'expense')]};
const same=changeTransaction(months,'2026-12','x',{title:'سوبرماركت',amount:250,type:'expense',method:'card',date:'2026-12-20'});
assert.equal(same['2026-12'].length,2);
assert.deepEqual(same['2026-12'].find(t=>t.id==='x'),{...tx('x',250,'expense','2026-12-20'),title:'سوبرماركت',method:'card',category:undefined});
assert.equal(same['2026-12'].find(t=>t.id==='y').amount,50);
assert.equal(summaryForMonth(same['2026-12']).expenses,300);
assert.deepEqual(months['2026-12'].map(t=>t.amount),[100,50],'input is not mutated');

const moved=changeTransaction(months,'2026-12','x',{title:'x',amount:100,type:'transfer',method:'transfer',date:'2027-01-03'});
assert.equal(moved['2026-12'].length,1);
assert.equal(moved['2027-01'].length,1);
assert.equal(moved['2027-01'][0].type,'transfer');
assert.equal(summaryForMonth(moved['2026-12']).expenses,50);
assert.equal(summaryForMonth(moved['2027-01']).transfers,100);
assert.equal(summaryForMonth(moved['2027-01']).expenses,0);

// Invalid edits are refused instead of writing a broken record.
assert.equal(changeTransaction(months,'2026-12','x',{title:'x',amount:0,type:'expense',date:'2026-12-01'}),months);
assert.equal(changeTransaction(months,'2026-12','x',{title:'x',amount:10,type:'nope',date:'2026-12-01'}),months);
assert.equal(changeTransaction(months,'2026-12','missing',{title:'x',amount:10,type:'expense',date:'2026-12-01'}),months);
assert.equal(changeTransaction(months,'2026-12','x',{title:'x',amount:10,type:'expense',date:'bad'}),months);

// Four stored types, labels shared by the sheet and the log.
assert.deepEqual(TRANSACTION_TYPES.map(t=>t.id),['expense','income','transfer','saving']);

// الفلوس اللي معاك: المبلغ اللي بيتكتب بنفسه + الحركات اللي بعده.
const months3={
  '2026-10':[tx('a',1000,'income','2026-10-01'),tx('b',400,'expense','2026-10-02')],
  '2026-11':[tx('c',300,'income','2026-11-01'),tx('d',100,'expense','2026-11-02'),tx('e',50,'saving','2026-11-03')],
  '2026-12':[tx('f',200,'income','2026-12-01')],
};
// تعديل رصيد 10,000 في 20 نوفمبر: بيتضاف على دخل وخرج الشهور كلها.
const anchors=[{id:'adj1',date:'2026-11-20',amount:10000}];
const nov=runningBalance(months3,'2026-11',anchors);
assert.equal(nov.hasAnchor,true);
assert.equal(nov.adjustments,10000);
assert.equal(nov.total,10950,'adjustments + income - expenses');
assert.equal(nov.carried,600,'the month before, for information only');
const dec=runningBalance(months3,'2026-12',anchors);
assert.equal(dec.carried,750);
assert.equal(dec.total,10950,'the total does not depend on the selected month');
assert.equal(runningBalance(months3,'2027-01',anchors).total,10950);
// الإجمالي بيساوي التلات أرقام اللي تحت الكارت: تعديلات + دخل - خرج
const parts=runningBalance(months3,'2026-12',anchors);
assert.equal(parts.incomeAll,1500);
assert.equal(parts.expensesAll,500);
assert.equal(parts.outflowAll,550,'expenses plus savings and transfers');
assert.equal(Math.round((parts.adjustments+parts.incomeAll-parts.outflowAll)*100)/100,parts.total);
// تعديلين بيتجمعوا، مش بيستبدلوا بعض.
const two=[{id:'a1',date:'2026-11-20',amount:10000},{id:'a2',date:'2026-12-18',amount:5000}];
assert.equal(runningBalance(months3,'2026-12',two).total,15950);
// حالته بالظبط: دخل 2,700 وخرج 700 وكتب 5,000 فالكارت 7,000
const his={'2026-12':[tx('h1',2700,'income','2026-12-01'),tx('h2',700,'expense','2026-12-02')]};
const hisTotals=runningBalance(his,'2026-12',[{id:'adj9',date:'2026-12-05',amount:5000}]);
assert.equal(hisTotals.total,7000,'2700 - 700 + 5000');
assert.equal(hisTotals.carried,0);
assert.equal(hisTotals.adjustments+hisTotals.incomeAll-hisTotals.outflowAll,7000);
// وبعد حذف التعديل بيرجع 2,000
assert.equal(runningBalance(his,'2026-12',[]).total,2000,'deleting the adjustment returns the total');
// من غير تعديل مكتوب
const none=runningBalance(months3,'2026-12',[]);
assert.equal(none.hasAnchor,false);
assert.equal(none.carried,750);
assert.equal(none.total,950);
assert.equal(runningBalance(months3,'2026-12',null).total,950);
// المبالغ بالقروش: 0.1 + 0.2 مش 0.30000000000000004
assert.equal(runningBalance({'2026-11':[tx('p',0.1,'income')],'2026-12':[tx('q',0.2,'income')]},'2026-12',[]).total,0.3);
// العملات التانية بتتعد ولا بتتجمعش.
assert.equal(runningBalance({'2026-12':[tx('u',100,'income','2026-12-01',{currency:'USD'})]},'2026-12',[]).total,0);
// أول شهر فيه حركات
assert.equal(earliestMonth(months3),'2026-10');
assert.equal(earliestMonth({'2026-11':[],'2026-12':[tx('z',5,'expense')]}),'2026-12');
assert.equal(earliestMonth({}),'');
console.log('Finance ledger: transfer is not expense, zero remainder kept, edits recalculate and move months, balances carry across months');
