/**
 * تصوير الهيدر والتنقل على عروض مختلفة (1280 / 1024 / 768 / 390).
 * التشغيل: node tests/ui/nav-shots.mjs after
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const label = process.argv[2] || 'after';
const PORT = 5205;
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
  } catch {}
}

const { chromium } = await import('playwright-core');
const browser = await chromium.launch({
  executablePath: '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

for (const width of [1280, 1024, 768, 390]) {
  const context = await browser.newContext({
    viewport: { width, height: width > 500 ? 800 : 844 },
    deviceScaleFactor: 2,
    locale: 'ar-EG',
    isMobile: width < 500,
    hasTouch: width < 500,
  });
  const page = await context.newPage();
  await page.goto(`${BASE}/tests/mock/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
  await sleep(700);
  const header = await page.locator('header').first();
  await header.screenshot({ path: `${SHOTS}/masar-${label}-nav-${width}.png` });
  if (width === 390) {
    await page.screenshot({ path: `${SHOTS}/masar-${label}-mobile-390.png`, fullPage: false });
  }
  // فحص التخطيط: مفيش عناصر مقصوصة أو متراكبة في الهيدر
  const audit = await page.evaluate(() => {
    const header = document.querySelector('header');
    const rect = header.getBoundingClientRect();
    const items = [...header.querySelectorAll('button, a, label')]
      .filter((el) => el.getBoundingClientRect().height > 0)
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 20),
          left: Math.round(r.left),
          right: Math.round(r.right),
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      });
    const clipped = items.filter((i) => i.left < rect.left - 1 || i.right > rect.right + 1);
    const overlaps = [];
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        const inter = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const vinter = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (inter > 2 && vinter > 2) overlaps.push(`${a.text} × ${b.text}`);
      }
    }
    const title = header.querySelector('h1');
    const date = header.querySelector('p');
    return {
      headerRect: { left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width) },
      docScrollWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
      headerHeight: Math.round(rect.height),
      clipped,
      overlaps,
      titleLines: title ? Math.round(title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight || '20')) : 0,
      dateLines: date ? Math.round(date.getBoundingClientRect().height / parseFloat(getComputedStyle(date).lineHeight || '14')) : 0,
      moreButtons: [...header.querySelectorAll('button')].filter((b) => (b.textContent || '').includes('الأقسام') || b.getAttribute('aria-label') === 'الأقسام والأدوات').length,
      smallTargets: items.filter((i) => i.h < 36 || i.w < 36).map((i) => `${i.text}:${i.w}x${i.h}`),
    };
  });
  console.log(width, JSON.stringify(audit));
  await context.close();
}

await browser.close();
child.kill('SIGKILL');
