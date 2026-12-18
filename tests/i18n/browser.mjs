// Shell language switch: persisted choice, document direction, tab labels, both widths.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {chromium} from 'playwright-core';
const url='http://127.0.0.1:5281/';
const shots=process.env.SHOTS_DIR||'/downloads';
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--config','vite.pwa.config.js','--host','127.0.0.1','--port','5281','--strictPort'],{stdio:'ignore'});
let browser;
try {
  let up=false;for(let i=0;i<60;i++){try{if((await fetch(url)).ok){up=true;break;}}catch{}await sleep(200)};assert(up);
  browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ar-EG',timezoneId:'Africa/Cairo'});
  await context.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  const toggle=page.getByTestId('lang-toggle');
  await toggle.waitFor();
  const doc=()=>page.evaluate(()=>({dir:document.documentElement.dir,lang:document.documentElement.lang,tabs:[...document.querySelectorAll('nav button')].map(b=>b.textContent.trim()).filter(Boolean)}));
  let now=await doc();
  assert.equal(now.dir,'rtl');assert.equal(now.lang,'ar');
  assert(now.tabs.includes('النهاردة'),`arabic tabs: ${now.tabs}`);
  await page.screenshot({path:`${shots}/masar-lang-ar-390.png`});

  await toggle.click();
  await page.waitForFunction(()=>document.documentElement.dir==='ltr');
  now=await doc();
  assert.equal(now.lang,'en');
  assert(now.tabs.includes('Today'),`english tabs: ${now.tabs}`);
  assert(!now.tabs.some(t=>/[\u0600-\u06FF]/.test(t)),'no Arabic left in the shell tabs');
  assert.equal(await page.evaluate(()=>localStorage.getItem('masar:lang')),'en');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'no horizontal overflow in LTR');
  await page.screenshot({path:`${shots}/masar-lang-en-390.png`});

  // The choice survives a reload.
  await page.reload(); await page.waitForLoadState('load');
  await page.waitForFunction(()=>document.documentElement.dir==='ltr');
  now=await doc();
  assert(now.tabs.includes('Today'));

  // Desktop width keeps the direction and does not overflow.
  await page.setViewportSize({width:1280,height:900});
  await sleep(300);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'no horizontal overflow at 1280');
  await page.screenshot({path:`${shots}/masar-lang-en-1280.png`});
  await page.getByTestId('lang-toggle').click();
  await page.waitForFunction(()=>document.documentElement.dir==='rtl');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),true,'no horizontal overflow back in RTL');
  await page.screenshot({path:`${shots}/masar-lang-ar-1280.png`});
  assert.deepEqual(errors,[]);
  console.log('Shell switches language, flips direction, persists the choice, and holds both widths without overflow.');
} finally {await browser?.close();server.kill();}
