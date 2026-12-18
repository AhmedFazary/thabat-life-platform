// Run after building with vite.pwa.config.js. Uses mock localStorage, not real accounts.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
import {incoming,outgoing} from './wallet-cases.mjs';
const url='http://127.0.0.1:5276/';
const shots=process.env.SHOTS_DIR||'/downloads';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','vite.pwa.config.js','--host','127.0.0.1','--port','5276','--strictPort'],{stdio:'ignore'});
let browser;
try {
  let up=false;for(let i=0;i<50;i++){try{if((await fetch(url)).ok){up=true;break;}}catch{}await sleep(200)};assert(up);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG',timezoneId:'Africa/Cairo',hasTouch:true});
  // No network service may receive the synthetic input.
  await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(url).origin?route.continue():route.abort());
  const page=await context.newPage();
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  const read=()=>page.evaluate(()=>Object.values(JSON.parse(localStorage.getItem('masar-test:doc')||'{}').transactionsByMonth||{}).flat());
  await page.goto(url);
  await page.getByRole('button',{name:'فلوسي',exact:true}).click();
  const field=page.getByRole('textbox',{name:'نص رسالة التحويل'});
  const preview=page.getByTestId('manual-transfer-preview');
  const saveLabel='سجّل الحركة';
  const baseline=await read();
  for(const [message,type,amount] of [[incoming,'دخل',700],[outgoing,'تحويل صادر',145]]) {
    await field.fill(message);
    await page.getByRole('button',{name:'اقرأ الرسالة'}).click();
    assert.equal(await preview.getByRole('button',{name:type,exact:true}).getAttribute('aria-pressed'),'true');
    assert.equal(await preview.getByRole('button',{name:'تحويل',exact:true}).getAttribute('aria-pressed'),'true');
    assert.match(await preview.innerText(),new RegExp(`${amount} ج\\.م`));
    await sleep(800);
    assert.deepEqual(await read(),baseline,'preview does not save');
    if(type==='دخل') await preview.screenshot({path:`${shots}/masar-wallet-incoming-paste.png`});
    await preview.getByRole('button',{name:'إلغاء'}).click();
    await preview.waitFor({state:'hidden'});
  }
  await field.fill(incoming);await page.getByRole('button',{name:'اقرأ الرسالة'}).click();
  await preview.getByRole('button',{name:saveLabel}).click();await sleep(850);
  const manual=await read();
  assert.equal(manual.length,baseline.length+1);
  assert(manual.some(tx=>tx.amount===700&&tx.type==='income'&&tx.method==='transfer'));
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  async function share(message,type,amount) {
    const navigation=page.waitForNavigation({waitUntil:'domcontentloaded'});
    await page.evaluate(text=>{
      const form=document.createElement('form');form.action='/share';form.method='POST';form.enctype='multipart/form-data';
      const field=document.createElement('input');field.name='text';field.value=text;form.appendChild(field);
      document.body.appendChild(form);form.submit();
    },message);
    const response=await navigation;
    assert.equal(new URL(response.url()).searchParams.get('share'),message);
    const sheet=page.getByRole('dialog',{name:`${type} من رسالة`});
    await sheet.waitFor();assert.equal(await sheet.getByTestId('shared-amount').inputValue(),String(amount));
    assert.equal(await sheet.getByTestId('shared-currency').inputValue(),'EGP');
    assert.equal(await sheet.getByTestId('shared-method').inputValue(),'transfer');
    assert.equal(await sheet.getByRole('button',{name:type,exact:true}).getAttribute('aria-pressed'),'true');
    await sleep(850);assert.deepEqual(await read(),manual,'share preview does not save');
    return sheet;
  }
  const sharedIn=await share(incoming,'دخل',700);
  await sharedIn.screenshot({path:`${shots}/masar-wallet-incoming-share.png`});
  await page.keyboard.press('Escape');await sharedIn.waitFor({state:'hidden'});
  const sharedOut=await share(outgoing,'تحويل صادر',145);
  await sharedOut.getByTestId('shared-save').click();await sleep(850);
  const final=await read();
  assert.equal(final.length,baseline.length+2);
  assert(final.some(tx=>tx.amount===145&&tx.currency==='EGP'&&tx.type==='transfer'&&tx.method==='transfer'));
  assert(!final.some(tx=>tx.type==='expense'&&tx.amount===145),'outgoing transfer is not stored as an expense');
  assert.deepEqual(errors,[]);
  console.log('Manual paste and actual PWA share POST confirm incoming/outgoing, value and method; no write before explicit confirmation.');
} finally {await browser?.close();server.kill();}
