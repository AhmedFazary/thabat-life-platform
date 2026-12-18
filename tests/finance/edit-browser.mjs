// Run after: node node_modules/vite/bin/vite.js build --config vite.pwa.config.js
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
const url='http://127.0.0.1:5277/';
const shots=process.env.SHOTS_DIR||'/downloads';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const MONTH='2026-12';
const DOC={profile:{bio:'ملاحظة سرية'},habits:[],badHabits:[],prayers:{},workTasks:[],goals:{daily:[],weekly:[],monthly:[],yearly:[]},
  dailyCheckIn:{},brainScore:0,setupDone:true,city:'Cairo',transactionsByMonth:{[MONTH]:[
    {id:'tx_a',title:'مرتب الشهر',amount:1000,type:'income',method:'transfer',date:'2026-12-01',source:'يدوي'},
    {id:'tx_b',title:'سوبرماركت',amount:300,type:'expense',method:'card',date:'2026-12-04',source:'يدوي'},
    {id:'tx_c',title:'تحويل لصديق',amount:200,type:'transfer',method:'transfer',date:'2026-12-06',source:'رسالة'},
  ]}};
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','vite.pwa.config.js','--host','127.0.0.1','--port','5277','--strictPort'],{stdio:'ignore'});
let browser;
try {
  let up=false;for(let i=0;i<60;i++){try{if((await fetch(url)).ok){up=true;break;}}catch{}await sleep(200)};assert(up);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const open=async(viewport)=>{
    const context=await browser.newContext({viewport,deviceScaleFactor:2,locale:'ar-EG',timezoneId:'Africa/Cairo'});
    await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
    await context.addInitScript((doc)=>{localStorage.setItem('masar-test:doc',JSON.stringify(doc));localStorage.setItem('masar-test:writes','0');},DOC);
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.getByRole('button',{name:'فلوسي',exact:true}).click();
    await page.getByLabel('شهر الحسابات').first().click();
    await page.getByTestId('month-picker-year').selectOption(MONTH.slice(0,4));
    await page.locator(`[data-month="${MONTH}"]`).click();
    await page.getByTestId('finance-chart').waitFor();
    return {context,page,errors};
  };
  const doc=async(page)=>page.evaluate(()=>JSON.parse(localStorage.getItem('masar-test:doc')||'{}'));
  const chartText=async(page)=>{
    const chart=page.getByTestId('finance-chart');
    return {income:await chart.getByTestId('chart-income').innerText(),expenses:await chart.getByTestId('chart-expenses').innerText(),balance:await chart.getByTestId('chart-balance').innerText(),all:await chart.innerText()};
  };

  const {context,page,errors}=await open({width:390,height:844});
  let text=await chartText(page);
  assert.match(text.income,/1,000/);assert.match(text.expenses,/300/);assert.match(text.balance,/500/);
  assert.match(text.all,/الدخل/);assert.match(text.all,/المصاريف/);assert.match(text.all,/المتبقي/);
  assert.match(await page.locator('body').innerText(),/المتبقي من الشهر/);
  // The donut must not use alarm red at all.
  const chartHtml=await page.getByTestId('finance-chart').innerHTML();
  for(const red of ['#A64B3A','#B91C1C','#DC2626','#EF4444','rgb(166, 75, 58)']) assert(!chartHtml.toLowerCase().includes(red.toLowerCase()),`chart uses ${red}`);
  const sliceFills=await page.getByTestId('finance-chart').locator('svg path').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('fill')));
  assert(sliceFills.length>0,'donut has slices');
  assert(sliceFills.some(fill=>['#4F6F52','#B08968','#93AE94'].includes((fill||'').toUpperCase())),`slices use palette: ${sliceFills}`);
  await page.getByTestId('finance-chart').screenshot({path:`${shots}/masar-finance-donut-390.png`});
  await page.screenshot({path:`${shots}/masar-finance-month-390.png`,fullPage:false});

  // Zero remainder is still shown as text, not dropped from the legend.
  await page.getByTestId('finance-transaction').filter({hasText:'تحويل لصديق'}).getByRole('button',{name:'تعديل الحركة'}).click();
  const sheet=page.getByRole('dialog',{name:'تعديل الحركة'});
  await sheet.waitFor();
  assert.equal(await sheet.getByTestId('shared-amount').inputValue(),'200');
  assert.equal(await sheet.getByTestId('shared-date').getAttribute('data-value'),'2026-12-06');
  assert.equal(await sheet.getByRole('button',{name:'تحويل صادر',exact:true}).getAttribute('aria-pressed'),'true');
  await sheet.screenshot({path:`${shots}/masar-finance-edit-390.png`});
  await sheet.getByTestId('shared-amount').fill('500');
  await sheet.getByRole('button',{name:'مصروف',exact:true}).click();
  await sheet.getByRole('button',{name:'احفظ التعديل'}).click();
  await sheet.waitFor({state:'hidden'});
  await sleep(1000);
  let saved=(await doc(page)).transactionsByMonth[MONTH];
  assert.equal(saved.length,3,'edit keeps the same record');
  assert.equal(saved.find(t=>t.id==='tx_c').amount,500);
  assert.equal(saved.find(t=>t.id==='tx_c').type,'expense');
  text=await chartText(page);
  assert.match(text.expenses,/800/,'expense total follows the edit');
  assert.match(text.balance,/0/,'remainder recalculated to zero');
  assert.match(text.all,/المتبقي/,'zero remainder still listed');
  assert.match(await page.getByTestId('finance-chart').innerText(),/متبقي/);
  await page.getByTestId('finance-chart').screenshot({path:`${shots}/masar-finance-donut-zero-390.png`});

  // Editing the date moves the record to its new month and out of the old one.
  await page.getByTestId('finance-transaction').filter({hasText:'سوبرماركت'}).getByRole('button',{name:'تعديل الحركة'}).click();
  const sheet2=page.getByRole('dialog',{name:'تعديل الحركة'});
  await sheet2.waitFor();
  await sheet2.getByTestId('shared-date').click();
  while (!(await page.locator('[data-date="2027-01-04"]').count())) await page.getByRole('button',{name:'الشهر التالي'}).last().click();
  await page.locator('[data-date="2027-01-04"]').click();
  await sheet2.getByRole('button',{name:'احفظ التعديل'}).click();
  await sheet2.waitFor({state:'hidden'});
  await sleep(1000);
  const months=(await doc(page)).transactionsByMonth;
  assert.equal(months[MONTH].length,2);
  assert.equal(months[MONTH].some(t=>t.id==='tx_b'),false);
  assert.equal(months['2027-01'].length,1);
  assert.equal(months['2027-01'][0].date,'2027-01-04');
  assert.equal(months['2027-01'][0].amount,300);
  text=await chartText(page);
  assert.match(text.expenses,/500/);
  assert.match(text.balance,/500/);

  // A real zero remainder: income 1000, expenses 1000, no transfers.
  await page.getByTestId('finance-transaction').filter({hasText:'تحويل لصديق'}).getByRole('button',{name:'تعديل الحركة'}).click();
  const sheet3=page.getByRole('dialog',{name:'تعديل الحركة'});
  await sheet3.waitFor();
  await sheet3.getByTestId('shared-amount').fill('1000');
  await sheet3.getByRole('button',{name:'احفظ التعديل'}).click();
  await sheet3.waitFor({state:'hidden'});
  await sleep(1000);
  text=await chartText(page);
  assert.equal(text.balance.replace(/\s+/g,' ').trim(),'المتبقي 0 ج.م','zero remainder is written out');
  assert.match(text.expenses,/1,000/);
  await page.getByTestId('finance-chart').screenshot({path:`${shots}/masar-finance-donut-zero-390.png`});
  assert.deepEqual(errors,[]);
  await context.close();

  // Desktop: chart and log side by side, no overflow.
  const wide=await open({width:1280,height:900});
  await wide.page.getByTestId('finance-chart').screenshot({path:`${shots}/masar-finance-donut-1280.png`});
  assert.equal(await wide.page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true);
  assert.deepEqual(wide.errors,[]);
  await wide.context.close();
  console.log('Donut uses palette colours, lists income/expenses/remainder with amounts and keeps a zero remainder; edit updates the same record, totals and month.');
} finally {await browser?.close();server.kill();}
