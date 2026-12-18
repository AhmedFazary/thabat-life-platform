/**
 * اختبار شريط الأدوات الجديد: «⋯» على الموبايل والديسكتوب،
 * والقائمة بتفتح وتقفل بالضغط برّه وبـ Escape وباختيار بند.
 * التشغيل: node tests/menu/run.mjs
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const PORT = 5214;
const BASE = `http://localhost:${PORT}`;
const APP = `${BASE}/tests/mock/index.html`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let pass = 0;
let fail = 0;
const check = (name, ok, extra = '') => {
  if (ok) {
    pass += 1;
    console.log(`PASS — ${name}`);
  } else {
    fail += 1;
    console.log(`FAIL — ${name} ${extra}`);
  }
};

const child = spawn(
  process.execPath,
  [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.mock.config.js', '--port', String(PORT), '--strictPort'],
  { cwd: process.cwd(), stdio: 'ignore' },
);
for (let i = 0; i < 60; i += 1) {
  await sleep(500);
  try {
    if ((await fetch(APP)).ok) break;
  } catch {
    /* لسه بيقوم */
  }
}

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const openApp = async (width) => {
  const context = await browser.newContext({
    viewport: { width, height: width > 500 ? 900 : 844 },
    deviceScaleFactor: 1,
    locale: 'ar-EG',
    isMobile: width < 500,
    hasTouch: width < 500,
  });
  const page = await context.newPage();
  await page.goto(APP, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
  await sleep(400);
  return { context, page };
};

// ── الموبايل 390 ──
{
  const { context, page } = await openApp(390);
  const tools = page.getByRole('button', { name: 'الأقسام والأدوات', exact:true });
  const panel = page.locator('#masar-sections');
  check('موبايل: زرار واحد للأقسام والأدوات', (await tools.count()) === 1);
  check('موبايل: القائمة مقفولة في الأول', (await panel.count()) === 0);
  await tools.click();
  check('موبايل: الأقسام والأدوات في لوحة واحدة', await panel.isVisible());
  check('موبايل: aria-expanded بيبقى true', (await tools.getAttribute('aria-expanded')) === 'true');
  const items=await panel.getByRole('button').allInnerTexts();
  check('موبايل: تصدير واستيراد وصوت وخروج', ['تصدير','استيراد','الصوت','خروج'].every(t=>items.some(i=>i.includes(t))));
  check('موبايل: الأقسام موجودة', ['العمل والتركيز','جدول الشهر','تنشيط الذاكرة'].every(t=>items.some(i=>i.includes(t))));
  const box=await panel.boundingBox();
  check('موبايل: القائمة جوه الشاشة', box.x>=0&&box.x+box.width<=390,JSON.stringify(box));
  await page.keyboard.press('Escape'); await panel.waitFor({state:'hidden'});
  check('موبايل: Escape بيقفل القائمة', (await panel.count()) === 0);
  await tools.click(); await page.mouse.click(195,700); await panel.waitFor({state:'hidden'});
  check('موبايل: الضغط برّه بيقفل القائمة', (await panel.count()) === 0);
  await tools.click(); await panel.getByRole('button',{name:/الصوت/}).click();
  check('موبايل: اختيار بند بيقفل القائمة', (await panel.count()) === 0);
  check('موبايل: الصوت بيتخزن', await page.evaluate(()=>localStorage.getItem('masar_sound_muted'))==='1');

  // التابات في الشريط السفلي زي v6
  const bottomLabels = await page.evaluate(() =>
    [...document.querySelectorAll('nav.fixed button')].map((b) => (b.textContent || '').trim()),
  );
  check(
    'موبايل: الشريط السفلي زي v6 (٥ تابات بنفس الترتيب)',
    JSON.stringify(bottomLabels) === JSON.stringify(['النهاردة', 'عاداتي', 'فلوسي', 'إنجازي', 'ملاحظاتي']),
    JSON.stringify(bottomLabels),
  );

  await context.close();
}

// ── الديسكتوب 1280 ──
{
  const { context, page } = await openApp(1280);
  const tools = page.getByRole('button', { name: 'أدوات' });
  const headerHeight = await page.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height));
  check('ديسكتوب: شريط واحد (أقل من ٩٠px)', headerHeight < 90, `الارتفاع ${headerHeight}`);

  const tabs = await page.evaluate(() =>
    [...document.querySelectorAll('header nav button')].map((b) => (b.textContent || '').trim()),
  );
  check(
    'ديسكتوب: نفس التابات والترتيب',
    JSON.stringify(tabs) === JSON.stringify(['النهاردة', 'عاداتي', 'فلوسي', 'إنجازي', 'ملاحظاتي', 'الأقسام']),
    JSON.stringify(tabs),
  );

  await tools.click();
  await sleep(250);
  check('ديسكتوب: القائمة بتفتح', (await page.locator('[data-testid="tools-menu"]').count()) === 1);
  await page.keyboard.press('Escape');
  await sleep(200);
  check('ديسكتوب: Escape بيقفلها', (await page.locator('[data-testid="tools-menu"]').count()) === 0);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check('ديسكتوب: مفيش سكرول أفقي', overflow <= 0, `زيادة ${overflow}`);
  await context.close();
}

await browser.close();
child.kill('SIGKILL');

console.log(`\n${pass}/${pass + fail} checks passed`);
process.exit(fail === 0 ? 0 : 1);
