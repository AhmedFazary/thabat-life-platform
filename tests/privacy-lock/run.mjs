/**
 * تجربة آلية لقفل الخصوصية على Firebase وهمي جوّه المتصفح.
 *
 * التشغيل (من جذر المشروع):
 *   npm install                      # مرة واحدة
 *   npm i --prefix /tmp/pw playwright # أو أي مكان فيه playwright
 *   PLAYWRIGHT_HOME=/tmp/pw/ node tests/privacy-lock/run.mjs
 *
 * مفيش أي اتصال بـ Firebase حقيقي: src/firebase.js بيستبدل بـ tests/privacy-lock/mockFirebase.js
 * (شوف vite.privacy-lock.config.js)، والبيانات بتتخزن في localStorage.
 */
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const PORT = 5199;
const APP_URL = `http://localhost:${PORT}/tests/privacy-lock/index.html`;
const PASS = 'Masar-Lock-2026-كلمة-قوية';
const WRONG = 'كلمة-غلط-تماما-2026-xyz';
const DOC_KEY = 'masar-test:doc';
const WRITES_KEY = 'masar-test:writes';
const SECRETS = ['XYZ-7731', 'QQQ-4242', 'ZZZ-9001', 'UPD-5511', 'بعد-الفتح-8822'];

const projectRoot = process.cwd();
const checks = [];

function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${ok || !detail ? '' : ` (${detail})`}`);
}

async function loadPlaywright() {
  try {
    return await import('playwright');
  } catch {
    const home = process.env.PLAYWRIGHT_HOME || '/tmp/pw/';
    const require = createRequire(home.endsWith('/') ? home : `${home}/`);
    return require('playwright');
  }
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) out[key] = stable(value[key]);
    return out;
  }
  return value;
}

function canonical(doc) {
  const clone = { ...doc };
  delete clone.updatedAt; // بيتضاف وقت الكتابة بس
  return JSON.stringify(stable(clone));
}

/** فك التشفير بـ Web Crypto في Node — تحقق مستقل إن الشكل قياسي (PBKDF2-SHA256 + AES-GCM). */
async function decryptDoc(doc, passphrase) {
  const { webcrypto } = await import('node:crypto');
  const { subtle } = webcrypto;
  const enc = new TextEncoder();
  const salt = Buffer.from(doc.salt, 'base64');
  const iv = Buffer.from(doc.iv, 'base64');
  const ciphertext = Buffer.from(doc.ciphertext, 'base64');
  const baseKey = await subtle.importKey('raw', enc.encode(passphrase.normalize('NFKC')), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const key = await subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: doc.kdf.iterations, hash: 'SHA-256' },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  const plain = await subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return JSON.parse(Buffer.from(plain).toString('utf8'));
}

async function waitForServer(url, timeoutMs = 40000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // لسه بيقلع
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  return false;
}

async function main() {
  const { chromium } = await loadPlaywright();
  const server = spawn('node', ['node_modules/vite/bin/vite.js', '--config', 'vite.privacy-lock.config.js'], {
    cwd: projectRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  server.stdout.on('data', (d) => {
    serverLog += d.toString();
  });
  server.stderr.on('data', (d) => {
    serverLog += d.toString();
  });

  let browser;
  try {
    if (!(await waitForServer(APP_URL))) {
      throw new Error(`dev server مقلعش على ${APP_URL}\n${serverLog}`);
    }

    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 1000 } });
    const page = await context.newPage();
    const pageErrors = [];
    const realFirebaseRequests = [];
    page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('console', (m) => { if (m.text().includes('SAVEDBG')) console.log('LOG', m.text()); });
    page.on('request', (req) => {
      let host = '';
      try {
        host = new URL(req.url()).hostname;
      } catch {
        return;
      }
      if (/(firebaseio\.com|firebaseapp\.com|googleapis\.com|gstatic\.com|identitytoolkit)$/.test(host)) {
        realFirebaseRequests.push(req.url());
      }
    });

    const readDoc = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) || 'null'), DOC_KEY);
    const readDocRaw = () => page.evaluate((key) => localStorage.getItem(key) || '', DOC_KEY);
    const readWrites = () => page.evaluate((key) => Number(localStorage.getItem(key) || 0), WRITES_KEY);

    const openProfile = async () => {
      await page.locator('button:has-text("أحمد تجريبي")').first().click();
      await page.getByText('تعديل الحساب والملف الشخصي').waitFor({ timeout: 10000 });
    };
    const closeProfile = async () => {
      await page.getByRole('button', { name: 'إلغاء', exact: true }).click();
      await page.getByText('تعديل الحساب والملف الشخصي').waitFor({ state: 'hidden', timeout: 10000 });
    };
    const setBio = async (text) => {
      await page.locator('textarea').first().fill(text);
      await page.getByRole('button', { name: 'حفظ التعديلات' }).click();
      await page.getByText('تعديل الحساب والملف الشخصي').waitFor({ state: 'hidden', timeout: 10000 });
      await page.waitForTimeout(1500); // انتظار حفظ Firestore (debounce 600ms)
    };

    // ---------- 1) تحميل عادي (مستخدم قديم ببيانات غير مشفرة) ----------
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.getByText('ملاحظة سرية فريدة XYZ-7731').first().waitFor({ timeout: 20000 });
    const initialDoc = await readDoc();
    check('بيانات غير مشفرة بتتحمل عادي للمستخدم الحالي', initialDoc && initialDoc.profile?.bio === 'ملاحظة سرية فريدة XYZ-7731');
    check('مفيش قفل بشكل افتراضي (المستند مش مشفر)', !initialDoc.encrypted);

    // ---------- 2) تغيير بيانات قبل التفعيل (للمقارنة بعدين) ----------
    await openProfile();
    await setBio('ملاحظة محدثة فريدة UPD-5511');
    const beforeLock = await readDoc();
    check('الحفظ العادي شغال قبل التفعيل', beforeLock.profile?.bio === 'ملاحظة محدثة فريدة UPD-5511');

    // ---------- 3) تفعيل قفل الخصوصية ----------
    await openProfile();
    await page.getByTestId('privacy-lock-section').waitFor();
    check('قسم قفل الخصوصية موجود في الإعدادات', true);
    check('الحالة الافتراضية "مفتوح"', (await page.getByTestId('privacy-lock-status').innerText()).trim() === 'مفتوح');

    await page.getByTestId('privacy-lock-open-enable').click();
    await page.getByTestId('privacy-lock-enable-form').waitFor();
    await page.screenshot({ path: '/tmp/masar-lock-enable-form.png' });

    // زر تصدير نسخة احتياطية قبل التفعيل
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByTestId('privacy-lock-export').click(),
    ]);
    const backupPath = path.join('/tmp', 'masar-lock-backup.json');
    await download.saveAs(backupPath);
    const backup = JSON.parse(await readFile(backupPath, 'utf8'));
    check(
      'زر "تصدير نسخة احتياطية" بينزّل ملف فيه البيانات',
      download.suggestedFilename() === 'masar-backup-before-lock.json' &&
        backup.profile?.bio === 'ملاحظة محدثة فريدة UPD-5511',
      download.suggestedFilename()
    );

    // كلمة قصيرة → رفض برسالة واضحة
    await page.getByTestId('privacy-lock-new-passphrase').fill('قصيرة');
    await page.getByTestId('privacy-lock-confirm-passphrase').fill('قصيرة');
    await page.getByTestId('privacy-lock-ack').check();
    await page.getByTestId('privacy-lock-enable-submit').click();
    const shortError = (await page.getByTestId('privacy-lock-error').innerText()).trim();
    check('كلمة أقل من 12 حرف مرفوضة', shortError.includes('12'), shortError);
    check('مفيش تشفير اتعمل بعد الرفض', !(await readDoc()).encrypted);

    // تفعيل فعلي
    await page.getByTestId('privacy-lock-new-passphrase').fill(PASS);
    await page.getByTestId('privacy-lock-confirm-passphrase').fill(PASS);
    await page.getByTestId('privacy-lock-ack').check();
    await page.getByTestId('privacy-lock-enable-submit').click();
    await page.getByTestId('privacy-lock-status').filter({ hasText: 'مقفول' }).waitFor({ timeout: 20000 });
    check('الحالة بقت "مقفول" بعد التفعيل', true);

    const encryptedDoc = await readDoc();
    const encryptedRaw = await readDocRaw();
    check('المستند بقى {encrypted:true}', encryptedDoc.encrypted === true);
    check(
      'المستند فيه salt + iv + ciphertext',
      typeof encryptedDoc.salt === 'string' &&
        typeof encryptedDoc.iv === 'string' &&
        typeof encryptedDoc.ciphertext === 'string' &&
        encryptedDoc.salt.length > 10 &&
        encryptedDoc.iv.length > 10
    );
    check(
      'KDF = PBKDF2-SHA256 بعدد تكرارات معقول',
      encryptedDoc.kdf?.name === 'PBKDF2' && encryptedDoc.kdf?.hash === 'SHA-256' && encryptedDoc.kdf?.iterations >= 100000,
      JSON.stringify(encryptedDoc.kdf)
    );
    check(
      'الحقول العادية (habits/profile/goals) اتمسحت من المستند',
      !('habits' in encryptedDoc) && !('profile' in encryptedDoc) && !('goals' in encryptedDoc) && !('workTasks' in encryptedDoc)
    );
    check(
      'مفيش أي نص من البيانات ظاهر في المستند المحفوظ',
      SECRETS.every((secret) => !encryptedRaw.includes(secret))
    );
    check('الـ meta بسيطة وغير حساسة', Boolean(encryptedDoc.meta) && !JSON.stringify(encryptedDoc.meta).match(/habits|goals|profile/));

    const decrypted = await decryptDoc(encryptedDoc, PASS);
    check('البيانات قبل التفعيل وبعده متطابقة تمامًا', canonical(decrypted) === canonical(beforeLock));

    let wrongDecryptFailed = false;
    try {
      await decryptDoc(encryptedDoc, WRONG);
    } catch {
      wrongDecryptFailed = true;
    }
    check('فك التشفير بكلمة غلط بيفشل (AES-GCM auth)', wrongDecryptFailed);

    await page.screenshot({ path: '/tmp/masar-lock-section.png' });

    await closeProfile();

    // ---------- 4) إعادة تحميل: لازم تظهر شاشة كلمة القفل ----------
    await page.evaluate((key) => localStorage.setItem(key, '0'), WRITES_KEY);
    const docBeforeReload = await readDocRaw();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.getByTestId('privacy-lock-screen').waitFor({ timeout: 20000 });
    check('شاشة "أدخل كلمة قفل الخصوصية" ظهرت بعد إعادة التحميل', true);
    const lockedBody = await page.locator('body').innerText();
    check(
      'مفيش أي بيانات معروضة قبل فك القفل',
      SECRETS.every((secret) => !lockedBody.includes(secret))
    );
    check('مفيش أي كتابة على Firestore قبل فك القفل', (await readWrites()) === 0);
    check('المستند المشفر ما اتغيرش أثناء القفل', (await readDocRaw()) === docBeforeReload);
    await page.screenshot({ path: '/tmp/masar-lock-screen.png' });

    // ---------- 5) كلمة غلط → رسالة واضحة وإعادة محاولة ----------
    await page.getByTestId('privacy-lock-passphrase').fill(WRONG);
    await page.getByTestId('privacy-lock-submit').click();
    await page.getByTestId('privacy-lock-error').waitFor({ timeout: 30000 });
    const wrongError = (await page.getByTestId('privacy-lock-error').innerText()).trim();
    check('كلمة غلط بترجع رسالة واضحة', wrongError.includes('غير صحيحة'), wrongError);
    check('فضل على شاشة القفل (مفيش قفل للحساب)', await page.getByTestId('privacy-lock-screen').isVisible());
    check('مفيش كتابة بعد المحاولة الغلط', (await readWrites()) === 0);
    check('المستند ما اتغيرش بعد المحاولة الغلط', (await readDocRaw()) === docBeforeReload);

    // ---------- 6) كلمة صح → البيانات ترجع زي ما هي ----------
    await page.getByTestId('privacy-lock-passphrase').fill(PASS);
    await page.getByTestId('privacy-lock-submit').click();
    await page.getByText('ملاحظة محدثة فريدة UPD-5511').first().waitFor({ timeout: 30000 });
    check('كلمة القفل الصح فتحت البيانات', true);
    check('فتح القفل نفسه ما بيكتبش على Firestore', (await readWrites()) === 0);
    check(
      'البيانات بعد الفتح مطابقة للي قبل التفعيل (habit + goal)',
      (await page.locator('body').innerText()).includes('QQQ-4242')
    );

    // ---------- 7) أي حفظ بعد الفتح لازم يفضل مشفر ----------
    await openProfile();
    await setBio('بعد-الفتح-8822');
    const afterEdit = await readDoc();
    check('الحفظ بعد الفتح فضل مشفر', afterEdit.encrypted === true, JSON.stringify(afterEdit).slice(0, 160));
    const afterEditRaw = await readDocRaw();
    check(
      'مفيش نص جديد ظاهر في المستند بعد الحفظ المشفر',
      SECRETS.every((secret) => !afterEditRaw.includes(secret)) && !JSON.stringify(afterEdit).includes('بعد-الفتح-8822')
    );
    check('الـ iv بيتغير مع كل حفظ', afterEdit.iv !== encryptedDoc.iv);
    const decryptedAfterEdit = await decryptDoc(afterEdit, PASS);
    check('النسخة المشفرة الجديدة بتفك صح', decryptedAfterEdit.profile?.bio === 'بعد-الفتح-8822');

    // ---------- 8) إلغاء القفل ----------
    await openProfile();
    await page.getByTestId('privacy-lock-open-disable').click();
    await page.getByTestId('privacy-lock-disable-form').waitFor();
    await page.getByTestId('privacy-lock-disable-passphrase').fill(WRONG);
    await page.getByTestId('privacy-lock-disable-submit').click();
    await page.getByTestId('privacy-lock-error').waitFor({ timeout: 30000 });
    check('إلغاء القفل بكلمة غلط مرفوض', (await page.getByTestId('privacy-lock-error').innerText()).includes('غير صحيحة'));
    check('المستند فضل مشفر بعد محاولة إلغاء فاشلة', (await readDoc()).encrypted === true);

    await page.getByTestId('privacy-lock-disable-passphrase').fill(PASS);
    await page.getByTestId('privacy-lock-disable-submit').click();
    await page.getByTestId('privacy-lock-status').filter({ hasText: 'مفتوح' }).waitFor({ timeout: 30000 });
    const plainDoc = await readDoc();
    check('بعد الإلغاء المستند رجع عادي', !plainDoc.encrypted && Array.isArray(plainDoc.habits));
    check('مفيش أي ciphertext متبقي بعد الإلغاء', !('ciphertext' in plainDoc) && !('salt' in plainDoc));
    check('البيانات محفوظة بعد الإلغاء', plainDoc.profile?.bio === 'بعد-الفتح-8822');
    await page.screenshot({ path: '/tmp/masar-lock-disabled.png' });
    await closeProfile();

    // ---------- 9) التابات الجديدة: 5 أساسية + الباقي تحت «المزيد» ----------
    const primaryTabs = ['النهاردة', 'عاداتي', 'فلوسي', 'إنجازي', 'ملاحظاتي'];
    for (const tab of primaryTabs) {
      await page.getByRole('button', { name: tab, exact: true }).click();
      await page.waitForTimeout(150);
    }
    const moreTabs = [
      'العمل والتركيز',
      'الصلوات والعبادات',
      'الأهداف والتقسيم',
      'عادات أبطلها',
      'جدول الشهر',
      'تنشيط الذاكرة',
    ];
    for (const tab of moreTabs) {
      await page.getByRole('button', { name: 'المزيد', exact: true }).click();
      await page.waitForTimeout(120);
      await page.getByRole('button', { name: tab, exact: true }).click();
      await page.waitForTimeout(150);
    }
    check('كل التابات (5 + المزيد) بتفتح عادي بعد التغييرات', pageErrors.length === 0, pageErrors.join(' | '));

    check('مفيش أخطاء JS غير متوقعة', pageErrors.length === 0, pageErrors.join(' | '));
    check(
      'مفيش أي طلب اتبعت لـ Firebase حقيقي (كله وهمي في المتصفح)',
      realFirebaseRequests.length === 0,
      realFirebaseRequests.join(' | ')
    );
    const errorBoundaryVisible = await page.getByText('حصل خطأ غير متوقع').count();
    check('الـ ErrorBoundary ما اشتغلش', errorBoundaryVisible === 0);

    await browser.close();
    browser = null;

    const failed = checks.filter((c) => !c.ok);
    console.log(`\n${checks.length - failed.length}/${checks.length} نجحوا`);
    if (failed.length) {
      console.log('فشل:');
      failed.forEach((c) => console.log(` - ${c.name}${c.detail ? ` (${c.detail})` : ''}`));
      process.exitCode = 1;
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.kill('SIGTERM');
  }
}

main().catch((err) => {
  console.error('التجربة فشلت:', err);
  process.exitCode = 1;
});
