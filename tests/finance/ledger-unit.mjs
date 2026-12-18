import assert from 'node:assert/strict';
import {summaryForMonth,financeChartRows,changeTransaction,ledgerDate,TRANSACTION_TYPES} from '../../src/lib/financeLedger.js';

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
console.log('Finance ledger: transfer is not expense, zero remainder kept, edits recalculate and move months');
