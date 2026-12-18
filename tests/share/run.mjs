/**
 * اختبار «المشاركة»: رسالة بنك/محفظة → شيت مصروف متعبّي → حفظ بعد التأكيد.
 * التشغيل: node tests/share/run.mjs
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const PORT = 5207;
const BASE = `http://localhost:${PORT}`;
const APP = `${BASE}/tests/mock/index.html`;
const SHOTS = process.env.SHOTS_DIR || '/downloads';
const DOC_KEY = 'masar-test:doc';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${ok || !detail ? '' : ` (${detail})`}`);
}

const child = spawn(
  process.execPath,
  [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.mock.config.js', '--port', String(PORT), '--strictPort'],
  { cwd: process.cwd(), stdio: 'ignore' }
);
for (let i = 0; i < 60; i++) {
  await sleep(500);
  try {
    if ((await fetch(APP)).ok) break;
  } catch {}
}

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ar-EG', isMobile: true, hasTouch: true });
const page = await context.newPage();
const readDoc = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), DOC_KEY);

const samples = [
  { name: 'CIB عربي', text: 'CIB: تم خصم مبلغ 250.00 ج.م من حسابك بتاريخ 17/12/2026 لدى CARREFOUR', amount: 250, merchant: 'CARREFOUR' },
  { name: 'إنجليزي', text: 'Purchase of EGP 480.50 at Amazon on 16/12/2026 with card ending 1234', amount: 480.5, merchant: 'Amazon' },
  { name: 'إنستاباي', text: 'InstaPay: تم تحويل 1200 جنيه من محفظتك إلى AHMED بتاريخ 15-12-2026', amount: 1200 },
];

try {
  for (const sample of samples) {
    await page.goto(`${APP}?share=${encodeURIComponent(sample.text)}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="shared-expense-sheet"]', { timeout: 20000 });
    const amount = await page.locator('[data-testid="shared-amount"]').inputValue();
    const title = await page.locator('[data-testid="shared-title"]').inputValue();
    check(`parses amount from ${sample.name}`, Number(amount) === sample.amount, amount);
    if (sample.merchant) check(`picks the merchant from ${sample.name}`, title.includes(sample.merchant), title);
    const currency = await page.locator('[data-testid="shared-currency"]').inputValue();
    check(`detects currency for ${sample.name}`, currency === 'EGP', currency);
    check(`raw message is kept visible for ${sample.name}`, (await page.locator('[data-testid="shared-raw"]').innerText()).includes(sample.text.slice(0, 12)));
  }

  // صورة الشيت المتعبّي
  await page.screenshot({ path: `${SHOTS}/masar-shared-expense-390.png`, fullPage: true });

  // الحفظ بعد التأكيد
  const before = ((await readDoc())?.transactionsByMonth || {});
  const beforeCount = Object.values(before).reduce((n, list) => n + list.length, 0);
  await page.locator('[data-testid="shared-category"]').selectOption('فواتير');
  await page.locator('[data-testid="shared-save"]').click();
  await sleep(1000);
  const doc = await readDoc();
  const afterCount = Object.values(doc?.transactionsByMonth || {}).reduce((n, list) => n + list.length, 0);
  check('saves the transaction only after confirmation', afterCount === beforeCount + 1, `${beforeCount} → ${afterCount}`);
  const saved = Object.values(doc?.transactionsByMonth || {}).flat().find((t) => t.source === 'رسالة');
  check('saved entry keeps the parsed amount and the chosen category', Boolean(saved) && Number(saved.amount) === 1200 && saved.category === 'فواتير', JSON.stringify(saved || {}));

  // نص مش مفهوم: بيظهر زي ما هو والمستخدم يعدّله
  await page.goto(`${APP}?share=${encodeURIComponent('رسالة مش مفهومة تماماً من غير أرقام')}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-testid="shared-expense-sheet"]', { timeout: 20000 });
  const rawShown = await page.locator('[data-testid="shared-raw"]').innerText();
  const amountEmpty = await page.locator('[data-testid="shared-amount"]').inputValue();
  check('unparsed message is shown raw and not lost', rawShown.includes('رسالة مش مفهومة') && amountEmpty === '');
  await page.locator('[data-testid="shared-amount"]').fill('75');
  await page.locator('[data-testid="shared-save"]').click();
  await sleep(900);
  const doc2 = await readDoc();
  const fixed = Object.values(doc2?.transactionsByMonth || {}).flat().find((t) => Number(t.amount) === 75);
  check('he can type the amount himself and save', Boolean(fixed));
} finally {
  await browser.close();
  child.kill('SIGKILL');
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length) process.exitCode = 1;
