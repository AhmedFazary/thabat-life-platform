/** تصوير النوافذ المنبثقة من البناء الشغال (390 و1280). */
import { spawn } from 'node:child_process';
import path from 'node:path';
const PORT = 5208, BASE = `http://localhost:${PORT}`, APP = `${BASE}/tests/mock/index.html`;
const SHOTS = process.env.SHOTS_DIR || '/downloads';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const child = spawn(process.execPath, [path.join('node_modules','vite','bin','vite.js'),'--config','vite.mock.config.js','--port',String(PORT),'--strictPort'], { cwd: process.cwd(), stdio: 'ignore' });
for (let i = 0; i < 60; i++) { await sleep(500); try { if ((await fetch(APP)).ok) break; } catch {} }
const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox','--disable-dev-shm-usage'] });

const sms = 'CIB: تم خصم مبلغ 250.00 ج.م من حسابك بتاريخ 17/12/2026 لدى CARREFOUR';

for (const width of [390, 1280]) {
  const context = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 844 }, deviceScaleFactor: 2, locale: 'ar-EG', isMobile: width < 500, hasTouch: width < 500 });
  const page = await context.newPage();
  // من غير صورة جوجل عشان يبان شكل أول حرف
  await page.addInitScript(() => { try { localStorage.setItem('masar-test:no-photo', '1'); } catch {} });
  await page.goto(`${APP}?share=${encodeURIComponent(sms)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="shared-expense-sheet"]', { timeout: 20000 });
  await sleep(600);
  await page.screenshot({ path: `${SHOTS}/masar-popup-share-${width}.png` });
  const box = await page.locator('[data-testid="shared-expense-sheet"]').boundingBox();
  console.log(width, 'share box', JSON.stringify(box));
  await page.keyboard.press('Escape');
  await sleep(300);
  const closed = (await page.locator('[data-testid="shared-expense-sheet"]').count()) === 0;
  console.log(width, 'escape closes share popup', closed);

  await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
  const opened = await page.evaluate(() => {
    const btn = [...document.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === 'الملف الشخصي' && b.getBoundingClientRect().height > 0);
    if (!btn) return false; btn.click(); return true;
  });
  if (!opened) throw new Error('profile trigger missing');
  await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
  await sleep(600);
  await page.screenshot({ path: `${SHOTS}/masar-popup-profile-${width}.png` });
  const pbox = await page.locator('[data-testid="profile-sheet"]').boundingBox();
  console.log(width, 'profile box', JSON.stringify(pbox));
  await context.close();
}
await browser.close();
child.kill('SIGKILL');
