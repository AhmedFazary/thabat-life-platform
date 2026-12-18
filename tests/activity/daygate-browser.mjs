// Run after: node node_modules/vite/bin/vite.js build --config vite.pwa.config.js
// Fake date only (real timers), state driven through the page so the assertions never
// depend on Playwright's animation-stability waits.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
const url='http://127.0.0.1:5278/';
const shots=process.env.SHOTS_DIR||'/downloads';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const TODAY='2026-12-18';
const DOC={profile:{bio:''},setupDone:true,city:'Cairo',badHabits:[],prayers:{},workTasks:[],goals:{daily:[],weekly:[],monthly:[],yearly:[]},dailyCheckIn:{},brainScore:0,
  habits:[{id:'h1',title:'قراءة ١٠ صفح'},{id:'h2',title:'مشي نص ساعة'},{id:'h3',title:'ماء ٢ لتر'},{id:'h4',title:'تمرين تنفّس'},{id:'h5',title:'مراجعة المهام'}],
  calendarLogs:{[TODAY]:{completedHabitIds:['h1']},'2026-12-17':{completedHabitIds:['h1','h2']},'2026-12-16':{completedHabitIds:['h1','h2','h3']}}};
const CARD='section[aria-label="تقفيل اليوم"]';
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','vite.pwa.config.js','--host','127.0.0.1','--port','5278','--strictPort'],{stdio:'ignore'});
let browser;
try {
  let up=false;for(let i=0;i<60;i++){try{if((await fetch(url)).ok){up=true;break;}}catch{}await sleep(200)};assert(up);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG',timezoneId:'Africa/Cairo',acceptDownloads:true});
  await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
  await context.addInitScript((doc)=>{if(!localStorage.getItem('masar-test:doc')){localStorage.setItem('masar-test:doc',JSON.stringify(doc));localStorage.setItem('masar-test:writes','0');}},DOC);
  await context.clock.setFixedTime(new Date('2026-12-18T12:00:00Z')); // 14:00 in Cairo
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const doc=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('masar-test:doc')||'{}'));
  const state=()=>page.evaluate((sel)=>{
    const root=document.querySelector(sel); if(!root) return null;
    const btn=(t)=>[...root.querySelectorAll('button')].find((b)=>b.textContent.trim().includes(t));
    const close=btn('اقفل اليوم'), light=btn('يوم خفيف'), target=root.querySelector('[data-testid="light-target"]');
    return {
      text:root.innerText.replace(/\s+/g,' ').trim(),
      closeDisabled:close?close.disabled:null,
      closeDescribedBy:close?close.getAttribute('aria-describedby'):null,
      lightDisabled:light?light.disabled:null,
      gate:root.querySelector('[data-testid="close-gate"]')?.innerText||'',
      progress:root.querySelector('[data-testid="light-progress"]')?.innerText||'',
      targetNames:target?[...target.querySelectorAll('li button')].map((b)=>b.querySelector('span').textContent.trim()):[],
    };
  },CARD);
  const click=(text)=>page.evaluate(([sel,t])=>{const root=document.querySelector(sel);const b=[...root.querySelectorAll('button')].find((x)=>x.textContent.trim().includes(t));if(!b)throw new Error('no button '+t);b.click();},[CARD,text]);
  const shot=async(name,sel=CARD)=>{
    await page.evaluate((s)=>document.querySelector(s)?.scrollIntoView({block:'center'}),sel);
    await sleep(250);
    const box=await page.evaluate((s)=>{const r=document.querySelector(s).getBoundingClientRect();return {x:Math.max(0,r.x),y:Math.max(0,r.y+window.scrollY),width:r.width,height:r.height};},sel);
    await page.screenshot({path:`${shots}/${name}`,clip:box,fullPage:true});
  };

  await page.goto(url);
  await page.waitForFunction((s)=>{const root=document.querySelector(s);if(!root)return false;const b=[...root.querySelectorAll('button')].find((x)=>x.textContent.trim().includes('يوم خفيف'));return Boolean(b)&&!b.disabled;},CARD);

  // Before 8pm the close action is blocked, with one calm line saying why.
  let view=await state();
  assert.equal(view.closeDisabled,true,'close is blocked in the afternoon');
  assert.equal(view.closeDescribedBy,'day-close-note');
  assert.match(view.gate,/8 مساءً/);
  assert.match(view.gate,/6 ساعات/);
  assert.equal(view.lightDisabled,false,'light day stays available');
  await shot('masar-day-close-blocked.png');

  // Light day: the app picks the reduced target itself and shows exactly which habits.
  await click('يوم خفيف');
  await page.waitForFunction((s)=>Boolean(document.querySelector(s+' [data-testid="light-target"]')),CARD);
  view=await state();
  assert.deepEqual(view.targetNames,['تمرين تنفّس','مراجعة المهام','ماء ٢ لتر'],'weakest untouched habits first');
  assert.match(view.progress,/0\/3/);
  await sleep(950);
  let saved=(await doc()).activityDays?.[TODAY] || {};
  assert.equal(saved.mode,'light');
  assert.deepEqual(saved.lightTargetIds,['h4','h5','h3']);
  await shot('masar-light-before.png');

  // Only real marks count, and points follow them.
  for(const name of ['تمرين تنفّس','مراجعة المهام','ماء ٢ لتر']) { await click(name); await sleep(120); }
  view=await state();
  assert.match(view.progress,/3\/3/);
  assert.match(view.text,/الهدف خلص/);
  await sleep(950);
  const done=await doc();
  assert.deepEqual([...done.calendarLogs[TODAY].completedHabitIds].sort(),['h1','h3','h4','h5']);
  assert.deepEqual([...done.activityDays[TODAY].habitIds].sort(),['h3','h4','h5'],'points only for what was marked today');
  assert.equal(view.closeDisabled,true,'a finished light day still waits for 8pm');
  await shot('masar-light-after.png');

  // 20:30, same saved day: the close action opens.
  await context.clock.setFixedTime(new Date('2026-12-18T18:30:00Z'));
  await page.reload();
  await page.waitForLoadState('load');
  await page.waitForFunction((s)=>{const root=document.querySelector(s);if(!root)return false;const b=[...root.querySelectorAll('button')].find((x)=>x.textContent.trim().includes('اقفل اليوم'));return Boolean(b)&&!b.disabled;},CARD);
  view=await state();
  assert.equal(view.closeDisabled,false,'close opens at 8pm');
  assert.equal(view.gate,'');
  assert.match(view.progress,/3\/3/,'the light target survived the reload');
  await click('اقفل اليوم');
  await sleep(950);
  const closed=await doc();
  assert.equal(closed.activityDays[TODAY].mode,'closed');
  assert.equal(closed.activityDays[TODAY].closedAsLight,true);
  view=await state();
  assert.match(view.text,/اتقفل كيوم خفيف/);
  await shot('masar-day-close-open.png');

  // The reminder card is honest: push stays off until the FCM key exists, calendar reminder works now.
  await page.getByRole('button',{name:'الملف الشخصي'}).click();
  await page.waitForFunction(()=>Boolean(document.querySelector('[data-testid="reminder-card"]')));
  const push=await page.evaluate(()=>{const b=document.querySelector('[data-testid="reminder-push-toggle"]');const d=document.querySelector('#reminder-setup-note');return {disabled:b.disabled,describedBy:b.getAttribute('aria-describedby'),collapsed:!d.parentElement.open,note:d.parentElement.textContent};});
  assert.equal(push.disabled,true);
  assert.equal(push.describedBy,'reminder-setup-note');
  assert.equal(push.collapsed,true,'the technical setup note is collapsed by default');
  assert.match(push.note,/VITE_FCM_VAPID_KEY/);
  const [download]=await Promise.all([page.waitForEvent('download'),page.evaluate(()=>document.querySelector('[data-testid="reminder-ics"]').click())]);
  assert.equal(download.suggestedFilename(),'masar-reminder.ics');
  await download.saveAs(`${shots}/masar-reminder.ics`);
  await shot('masar-reminder-card.png','[data-testid="reminder-card"]');
  assert.deepEqual(errors,[]);
  console.log('Close blocked before 8pm with a reason; light day picks 3 habits and completes on real progress; close opens at 8pm; reminder card honest.');
} finally {await browser?.close();server.kill();}
