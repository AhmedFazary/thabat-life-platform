import assert from 'node:assert/strict';
import {parseSharedMessage,parseTransferMessage,parseStatementCsv} from '../../src/lib/financeParse.js';
import {incoming,outgoing} from './wallet-cases.mjs';
const samples=[
  [incoming,700,'income','transfer'],
  ['تم الاستلام: مبلغ 700 جنيه على محفظتك التجريبية.',700,'income','transfer'],
  ['تم إستلام مبلغ ٧٠٠ جنيه من رقم تجريبي على محفظتك. تم خصم رسوم الخدمة.',700,'income','transfer'],
  ['تم استلام تحويل بقيمة 700 جنيه على محفظتك التجريبية.',700,'income','transfer'],
  [outgoing,145,'transfer','transfer'],
  ['تم إرسال مبلغ 145 جنيه من محفظتك ثم تم استلام مبلغ 145 جنيه عند الطرف الثاني.',145,'transfer','transfer'],
  ['تم تحويل مبلغ 200 جنيه إلى محمد على المحفظة.',200,'transfer','transfer'],
  ['Transfer of EGP 300 to Omar',300,'transfer','transfer'],
  ['تم خصم مبلغ 145 جنيه من محفظتك.',145,'expense','transfer'],
  ['تم استرداد مبلغ 35 جنيه من طلب تجريبي.',35,'income','cash'],
  ['EGP 250 credited to your wallet',250,'income','transfer'],
  ['Purchase of EGP 250 with test card',250,'expense','card'],
];
for(const [text,amount,type,method] of samples) for(const parser of [parseTransferMessage,parseSharedMessage]) {
  const result=parser(text);
  assert.deepEqual([result.ok,result.amount,result.type,result.method],[true,amount,type,method],`${parser.name}: ${text}`);
  if(parser===parseSharedMessage) assert.equal(result.currency,'EGP');
}
assert.equal(parseTransferMessage('رسالة تجريبية من غير مبلغ').ok,false);
assert.equal(parseSharedMessage('رسالة تجريبية من غير مبلغ').amount,null);

// كشف الحساب: عمود النوع مكتوب فيه income/دائن لازم يتحسب دخل، مش مصروف.
const csvTitles={income:'دخل',expense:'مصروف',transfer:'تحويل',statementRow:'حركة'};
const csv=parseStatementCsv('date,description,amount,type\n2026-12-03,مكافأة,300,income\n2026-12-04,بقالة,120,expense\n',{titles:csvTitles});
assert.equal(csv.ok,true);
assert.deepEqual(csv.rows.map(r=>[r.amount,r.type]),[[300,'income'],[120,'expense']]);
for(const word of ['income','Income','deposit','credit','دائن','إيداع','دخل','وارد']){
  const one=parseStatementCsv(`date,description,amount,type\n2026-12-03,مكافأة,300,${word}\n`,{titles:csvTitles});
  assert.deepEqual([one.rows[0].amount,one.rows[0].type],[300,'income'],word);
}
const debit=parseStatementCsv('date,description,amount,type\n2026-12-03,بقالة,300,debit\n',{titles:csvTitles});
assert.equal(debit.rows[0].type,'expense');
const neg=parseStatementCsv('date,description,amount,type\n2026-12-03,بقالة,-300,\n',{titles:csvTitles});
assert.deepEqual([neg.rows[0].amount,neg.rows[0].type],[300,'expense']);
console.log('Incoming, outgoing, Arabic digits, fees and existing bank/card behavior OK');
