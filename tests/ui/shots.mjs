/**
 * تصوير شاشات على عرض 390px (قبل/بعد أي تغيير تصميم).
 * التشغيل: node tests/ui/shots.mjs before   |   node tests/ui/shots.mjs after
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const label = process.argv[2] || 'shot';
const PORT = 5203;
const BASE = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS_DIR || '/downloads';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const child = spawn(
  process.execPath,
  [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.mock.config.js', '--port', String(PORT), '--strictPort'],
  { cwd: process.cwd(), stdio: 'ignore' }
);
for (let i = 0; i < 60; i++) {
  await sleep(500);
  try {
    if ((await fetch(`${BASE}/tests/mock/index.html`)).ok) break;
  } catch {
    // لسه بيقوم
  }
}

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  locale: 'ar-EG',
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();

const clickVisibleButton = async (text) => {
  const ok = await page.evaluate((label) => {
    const btn = [...document.querySelectorAll('button')].find(
      (b) => b.textContent.includes(label) && b.getBoundingClientRect().height > 0
    );
    if (!btn) return false;
    btn.click();
    return true;
  }, text);
  if (!ok) throw new Error(`button not found: ${text}`);
};

await page.goto(`${BASE}/tests/mock/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });

// بيانات أقرب لواقع أحمد: عادات ومهام وملاحظة
await page.evaluate(() => {
  const doc = JSON.parse(localStorage.getItem('masar-test:doc') || '{}');
  doc.workTasks = [
    { id: 't1', title: 'مراجعة عرض العميل', project: 'مسار', priority: 'عالية', status: 'todo', due: new Date().toISOString().slice(0, 10) },
    { id: 't2', title: 'مكالمة مع الفريق', project: 'مسار', priority: 'متوسطة', status: 'todo', due: new Date().toISOString().slice(0, 10) },
    { id: 't3', title: 'تسليم التقرير الأسبوعي', project: 'مسار', priority: 'متوسطة', status: 'done', due: new Date().toISOString().slice(0, 10) },
  ];
  doc.habits = (doc.habits || []).concat([
    { id: 'h2', title: 'قراءة 20 صفحة', category: 'تعلّم', time: 'مساءً', streak: 12, subHabits: [], week: { sat: true, sun: true, mon: true, tue: true, wed: true, thu: false, fri: false } },
    { id: 'h3', title: 'رياضة الصبح', category: 'صحة', time: 'صباحاً', streak: 5, subHabits: [], week: { sat: true, sun: false, mon: true, tue: false, wed: true, thu: false, fri: false } },
  ]);
  doc.profile = { ...(doc.profile || {}), bio: 'ببني عادات صغيرة كل يوم' };
  localStorage.setItem('masar-test:doc', JSON.stringify(doc));
});
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
await sleep(900);

await page.screenshot({ path: `${SHOTS}/masar-${label}-dashboard-390.png`, fullPage: true });

await clickVisibleButton('الملف');
await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
await sleep(500);
await page.screenshot({ path: `${SHOTS}/masar-${label}-profile-390.png`, fullPage: true });

// شاشات تانية للتأكد إن اللوحة واصلة لكل حاجة
await page.keyboard.press('Escape');
await sleep(300);
await clickVisibleButton('إنجازي');
await sleep(700);
await page.screenshot({ path: `${SHOTS}/masar-${label}-stats-390.png`, fullPage: true });
await clickVisibleButton('فلوسي');
await sleep(700);
await page.screenshot({ path: `${SHOTS}/masar-${label}-finance-390.png`, fullPage: true });
await clickVisibleButton('ملاحظاتي');
await sleep(600);
await page.screenshot({ path: `${SHOTS}/masar-${label}-notes-390.png`, fullPage: true });
await page.evaluate(() => localStorage.setItem('masar-test:logged-out', '1'));
await page.reload({ waitUntil: 'domcontentloaded' });
await sleep(1200);
await page.screenshot({ path: `${SHOTS}/masar-${label}-auth-390.png`, fullPage: true });
await page.evaluate(() => localStorage.removeItem('masar-test:logged-out'));
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
await clickVisibleButton('الملف');
await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
await sleep(400);

// قياسات التصميم: ألوان ومقاسات للمراجعة
const metrics = await page.evaluate(() => {
  const cs = (el, prop) => (el ? getComputedStyle(el)[prop] : null);
  const sheet = document.querySelector('[data-testid="profile-sheet"]');
  const inputs = [...document.querySelectorAll('[data-testid="profile-sheet"] input:not([type=file]), [data-testid="profile-sheet"] textarea')];
  const buttons = [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().height > 0);
  return {
    bodyBg: cs(document.body, 'backgroundColor'),
    bodyColor: cs(document.body, 'color'),
    bodyFontSize: cs(document.body, 'fontSize'),
    sheetBg: cs(sheet, 'backgroundColor'),
    inputFontSize: inputs.map((i) => cs(i, 'fontSize')),
    primaryButton: (() => {
      const b = [...sheet.querySelectorAll('button')].find((x) => x.textContent.includes('حفظ التعديلات'));
      return b ? { bg: cs(b, 'backgroundColor'), color: cs(b, 'color'), height: b.getBoundingClientRect().height } : null;
    })(),
    smallTargets: buttons
      .map((b) => ({ text: b.textContent.trim().slice(0, 24), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) }))
      .filter((b) => b.h > 0 && b.h < 44),
  };
});
console.log(JSON.stringify(metrics, null, 1));

await browser.close();
child.kill('SIGKILL');
