/**
 * اختبار مسار التثبيت (PWA) على نسخة مبنية فعلية (build) وليس dev server،
 * لأن الـ Service Worker بيشتغل في البناء الإنتاجي بس.
 *
 * التشغيل من جذر المشروع:
 *   node tests/pwa/run.mjs
 *
 * الخطوات: build بإعداد vite.pwa.config.js → سيرفر ستاتيك على dist-pwa →
 * فحص المانيفست، تسجيل الـ SW، زرار التثبيت، والفتح بدون نت.
 */
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 5210;
const BASE = `http://localhost:${PORT}`;
const DIST = path.resolve('dist-pwa');
const SHOTS = process.env.SHOTS_DIR || '/downloads';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${ok || !detail ? '' : ` (${detail})`}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// التطبيق جاهز لما شريط التنقل السفلي يظهر (فيه أكتر من نسخة من الأزرار، فبنتحقق من الظاهر منها)
async function clickVisibleButton(page, label) {
  const clicked = await page.evaluate((text) => {
    const btn = [...document.querySelectorAll('button')].find(
      (b) => (b.textContent.includes(text) || b.getAttribute("aria-label")?.includes(text)) && b.getBoundingClientRect().height > 0
    );
    if (!btn) return false;
    btn.click();
    return true;
  }, label);
  if (!clicked) throw new Error(`button not found: ${label}`);
}

async function waitForApp(page) {
  await page.waitForFunction(
    () => [...document.querySelectorAll('button')].some((b) => b.getAttribute('aria-label') === 'الملف الشخصي' && b.getBoundingClientRect().height > 0),
    undefined,
    { timeout: 20000 }
  );
}

function runBuild() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join('node_modules', 'vite', 'bin', 'vite.js'), 'build', '--config', 'vite.pwa.config.js'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let out = '';
    child.stdout.on('data', (d) => (out += d.toString()));
    child.stderr.on('data', (d) => (out += d.toString()));
    child.on('exit', (code) => (code === 0 ? resolve(out) : reject(new Error(`build failed (${code}):\n${out}`))));
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(DIST, urlPath);
    if (!file.startsWith(DIST)) {
      res.writeHead(403).end('no');
      return;
    }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
    const type = MIME[path.extname(file)] || 'application/octet-stream';
    const body = fs.readFileSync(file);
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
    res.end(body);
  });
  return new Promise((resolve) => server.listen(PORT, () => resolve(server)));
}

async function main() {
  console.log('building dist-pwa ...');
  const buildOut = await runBuild();
  const assets = buildOut.match(/dist-pwa\/assets\/[^\s]+/g) || [];
  check('production build succeeds', assets.length > 0, buildOut.slice(-400));

  const swSource = fs.existsSync(path.join(DIST, 'sw.js')) ? fs.readFileSync(path.join(DIST, 'sw.js'), 'utf8') : '';
  check('service worker is shipped in the build', swSource.includes('CACHE_NAME'));
  check(
    'service worker carries a fresh cache version (no placeholder left)',
    !swSource.includes('__BUILD_VERSION__') && /masar-shell-[a-z0-9]+/.test(swSource),
    (swSource.match(/masar-shell-[^']*/) || [''])[0]
  );

  const server = await startServer();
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
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));

  try {
    // ── 1) المانيفست ──
    const manifestRes = await fetch(`${BASE}/site.webmanifest`);
    const manifest = await manifestRes.json();
    check('web manifest is served as JSON', manifestRes.ok && manifest.name?.includes('مَسار'));
    check('manifest short name is مَسار', manifest.short_name === 'مَسار');
    check('manifest is standalone with start_url /', manifest.display === 'standalone' && manifest.start_url === '/');
    check('manifest theme colour matches the sand background', manifest.theme_color?.toLowerCase() === '#f7f4ee', manifest.theme_color);
    const iconSizes = (manifest.icons || []).map((i) => `${i.sizes}:${i.purpose || 'any'}`);
    check(
      'manifest has 192, 512 and maskable 512 icons',
      iconSizes.includes('192x192:any') && iconSizes.includes('512x512:any') && iconSizes.some((s) => s.startsWith('512x512') && s.includes('maskable')),
      iconSizes.join(',')
    );
    const html = await (await fetch(BASE)).text();
    check('page links the manifest and theme colour', html.includes('rel="manifest"') && html.includes('name="theme-color"'));

    // ── 2) أول فتح: التطبيق بيفتح على النهاردة من غير شاشة تحميل ──
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await waitForApp(page);
    check('app boots straight into النهاردة', (await page.locator('text=أهم مهام النهاردة').count()) > 0);
    check('no blocking loading screen on boot', (await page.locator('text=جاري التحميل...').count()) === 0);

    // ── 3) تسجيل الـ Service Worker ──
    const swState = await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return { supported: false };
      const reg = await navigator.serviceWorker.ready;
      return {
        supported: true,
        scope: reg.scope,
        active: Boolean(reg.active),
        scriptURL: reg.active?.scriptURL || reg.installing?.scriptURL || '',
        controller: Boolean(navigator.serviceWorker.controller),
      };
    });
    check('service worker registers and activates', swState.supported && swState.active, JSON.stringify(swState));
    check('service worker scope covers the app', (swState.scope || '').endsWith('/'), swState.scope);

    // ── 4) زرار التثبيت لما المتصفح يعلن إن التثبيت متاح ──
    await page.evaluate(() => {
      const event = new Event('beforeinstallprompt');
      event.prompt = async () => {};
      event.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(event);
    });
    await sleep(200);
    await clickVisibleButton(page, 'الملف');
    await page.waitForSelector('input[placeholder="كلمة المرور الحالية"]', { timeout: 10000 });
    await sleep(300);
    const installButton = page.getByTestId('install-button');
    check('install button appears in the profile once the browser allows it', (await installButton.count()) > 0);
    check('install button is labelled ثبّت التطبيق', (await installButton.innerText().catch(() => '')).includes('ثبّت التطبيق'));
    await page.evaluate(() => {
      const modal = document.querySelector('.overflow-y-auto');
      if (modal) modal.scrollTop = modal.scrollHeight;
    });
    await sleep(300);
    await page.screenshot({ path: `${SHOTS}/masar-pwa-install-390.png`, fullPage: true });

    // على الآيفون: تعليمات سفاري بدل الزرار
    const iosPage = await context.newPage();
    await iosPage.addInitScript(() => {
      Object.defineProperty(navigator, 'userAgent', {
        get: () =>
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      });
    });
    await iosPage.goto(BASE, { waitUntil: 'domcontentloaded' });
    await waitForApp(iosPage);
    await clickVisibleButton(iosPage, 'الملف');
    await iosPage.waitForSelector('input[placeholder="كلمة المرور الحالية"]', { timeout: 10000 });
    await sleep(300);
    check('iOS shows the two-step Safari instruction instead', (await iosPage.locator('text=إضافة إلى الشاشة الرئيسية').count()) > 0);
    await iosPage.screenshot({ path: `${SHOTS}/masar-pwa-ios-390.png`, fullPage: true });
    await iosPage.close();

    // ── 5) الفتح بدون نت ──
    await page.reload({ waitUntil: 'domcontentloaded' });
    await waitForApp(page);
    await sleep(1500); // نخلي الـ SW يخزّن الهيكل والملفات
    await context.setOffline(true);
    await page.reload({ waitUntil: 'domcontentloaded' });
    const offlineOk = await waitForApp(page)
      .then(() => true)
      .catch(() => false);
    check('app shell loads with the network offline', offlineOk);
    check('offline launch still skips the loading screen', (await page.locator('text=جاري التحميل...').count()) === 0);
    await page.screenshot({ path: `${SHOTS}/masar-pwa-offline-390.png`, fullPage: true });
    await context.setOffline(false);

    check('no uncaught page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
    server.close();
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
