/**
 * تجربة آلية شاملة على Firebase وهمي (مفيش أي اتصال بمشروع أحمد الحقيقي).
 *
 * التشغيل من جذر المشروع:
 *   node tests/security/run.mjs
 *
 * بيشغّل vite بإعداد vite.privacy-lock.config.js (بيستبدل src/firebase بالوهمي)
 * وبيستخدم Chrome الموجود على الجهاز عن طريق playwright-core.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const PORT = 5199;
const BASE = `http://localhost:${PORT}`;
const APP_URL = `${BASE}/tests/privacy-lock/index.html`;
const SHOTS = process.env.SHOTS_DIR || '/downloads';
const DOC_KEY = 'masar-test:doc';
const CALLS_KEY = 'masar-test:calls';
const LOGOUT_KEY = 'masar-test:logged-out';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${ok || !detail ? '' : ` (${detail})`}`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startServer() {
  const child = spawn(
    process.execPath,
    [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.privacy-lock.config.js'],
    { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] }
  );
  let out = '';
  child.stdout.on('data', (d) => {
    out += d.toString();
  });
  child.stderr.on('data', (d) => {
    out += d.toString();
  });
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    try {
      const res = await fetch(APP_URL);
      if (res.ok) return child;
    } catch {
      // لسه بيقوم
    }
  }
  child.kill('SIGKILL');
  throw new Error(`vite server did not start:\n${out}`);
}

async function main() {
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
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });

  const readDoc = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), DOC_KEY);
  const readCalls = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]'), CALLS_KEY);

  try {
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم 3 مهام النهارده', { timeout: 20000 });

    // ── 1) الرئيسية: 3 بلوكات بس + الكتابة السريعة ──
    check('dashboard shows block 1 (top 3 tasks)', await page.locator('text=أهم 3 مهام النهارده').isVisible());
    check('dashboard shows block 2 (next habit)', await page.locator('text=العادة الجاية').isVisible());
    check('dashboard shows block 3 (money)', await page.locator('text=فلوس شهر').isVisible());
    check('dashboard no longer shows the 4 KPI row', (await page.locator('text=نقاط تنشيط الدماغ').count()) === 0);
    check('quick capture input is on the dashboard', await page.getByPlaceholder('اكتب أي حاجة').isVisible());
    await page.screenshot({ path: `${SHOTS}/masar-dashboard-390.png`, fullPage: true });

    // ── 2) صورة جوجل بتظهر أوتوماتيك ──
    const avatarSrc = await page.locator('img[alt=""]').first().getAttribute('src').catch(() => null);
    check('google photo populates the avatar', Boolean(avatarSrc && avatarSrc.startsWith('data:image/svg+xml')));

    // ── 3) الكتابة السريعة: تصنيف + تصحيح بضغطة ──
    const capture = page.getByPlaceholder('اكتب أي حاجة');
    const captureSubmit = async (text) => {
      await capture.fill(text);
      await page.getByRole('button', { name: 'سجّل' }).click();
      await sleep(950); // الكتابة على السحابة بتتأخر 600ms
    };

    await captureSubmit('دفعت 50 جنيه قهوة');
    let doc = await readDoc();
    const monthKey = Object.keys(doc.transactionsByMonth || {})[0];
    const txs = (doc.transactionsByMonth || {})[monthKey] || [];
    check('expense capture lands in the money tab', txs.some((t) => t.amount === 50 && t.title.includes('قهوة')));
    check('expense capture shows a type chip', await page.locator('text=اتحفظت في مصروف').first().isVisible());

    await captureSubmit('مهمة: كلم المهندس عن الرسم');
    doc = await readDoc();
    check('task capture lands in work tasks', (doc.workTasks || []).some((t) => t.title.includes('كلم المهندس')));

    await captureSubmit('أقرأ 10 صفحات كل يوم');
    doc = await readDoc();
    check('habit capture lands in habits', (doc.habits || []).some((h) => h.title.includes('أقرأ 10 صفحات')));

    await captureSubmit('هدفي أوصل لوزن 80 كيلو');
    doc = await readDoc();
    check('goal capture lands in goals', ((doc.goals || {}).daily || []).some((g) => g.title.includes('وزن 80')));

    await captureSubmit('فكرة مشروع صغير في بورسعيد');
    doc = await readDoc();
    check('plain text is saved as a note', (doc.notes || []).some((n) => n.text.includes('فكرة مشروع')));
    await page.screenshot({ path: `${SHOTS}/masar-quick-capture-390.png`, fullPage: true });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await sleep(300);
    await page.screenshot({ path: `${SHOTS}/masar-dashboard-bottom-390.png` });
    const dashBarClear = await page.evaluate(() => {
      const bar = document.querySelector('nav.fixed.inset-x-0.bottom-0');
      if (!bar) return { ok: true };
      const barTop = bar.getBoundingClientRect().top;
      const lowest = Math.max(
        ...Array.from(document.querySelectorAll('main *'))
          .filter((el) => el.getBoundingClientRect().height > 0)
          .map((el) => el.getBoundingClientRect().bottom)
          .filter((b) => b <= window.innerHeight + 1)
      );
      return { ok: lowest <= barTop + 1, lowest, barTop };
    });
    check('dashboard content clears the fixed bottom bar at 390px', dashBarClear.ok, JSON.stringify(dashBarClear));
    await page.evaluate(() => window.scrollTo(0, 0));

    // تصحيح التصنيف بضغطة: النص ده هيتصنف مهمة، وبعدين ننقله لملاحظة
    await captureSubmit('ابعت التقرير بكرة الصبح');
    const beforeCorrect = await readDoc();
    const taskCountBefore = (beforeCorrect.workTasks || []).length;
    await page.getByRole('button', { name: 'مصروف', exact: true }).first().click();
    await sleep(950);
    const afterCorrect = await readDoc();
    const txAfter = (afterCorrect.transactionsByMonth || {})[Object.keys(afterCorrect.transactionsByMonth || {})[0]] || [];
    check(
      'one-tap correction re-files the item',
      (afterCorrect.workTasks || []).length === taskCountBefore - 1 && txAfter.some((t) => t.title.includes('التقرير'))
    );

    // ── 4) تاب الملاحظات: قراءة وتعديل وحذف ──
    await page.getByRole('button', { name: 'ملاحظاتي' }).first().click();
    await page.waitForSelector('text=أي حاجة تكتبها في الكتابة السريعة', { timeout: 10000 });
    check('notes tab lists the captured note', (await page.locator('text=فكرة مشروع صغير').count()) > 0);
    const notesBefore = ((await readDoc()).notes || []).length;
    await page.locator('button[aria-label="تعديل الملاحظة"]').first().click();
    const noteArea = page.locator('textarea').first();
    await noteArea.fill('ملاحظة بعد التعديل 55');
    await page.getByRole('button', { name: 'حفظ' }).first().click();
    await sleep(950);
    doc = await readDoc();
    check('note edit persists', (doc.notes || []).some((n) => n.text.includes('ملاحظة بعد التعديل 55')));
    await page.screenshot({ path: `${SHOTS}/masar-notes-390.png`, fullPage: true });
    await page.locator('button[aria-label="حذف الملاحظة"]').first().click();
    await sleep(950);
    doc = await readDoc();
    check('note delete persists', (doc.notes || []).length === notesBefore - 1);

    // ── 5) تاب الإحصائيات: أسبوع/شهر/سنة + نسب ──
    await page.getByRole('button', { name: 'إنجازي' }).first().click();
    await page.waitForSelector('text=نسبة الإنجاز', { timeout: 10000 });
    check('stats shows overall percentage', (await page.locator('text=نسبة الإنجاز — الأسبوع ده').count()) > 0);
    await page.getByRole('button', { name: 'شهر', exact: true }).click();
    await sleep(300);
    check('stats month view switches', (await page.locator('text=نسبة الإنجاز — الشهر ده').count()) > 0);
    await page.getByRole('button', { name: 'سنة', exact: true }).click();
    await sleep(300);
    check('stats year view switches', (await page.locator('text=نسبة الإنجاز — السنة دي').count()) > 0);
    await page.screenshot({ path: `${SHOTS}/masar-stats-390.png`, fullPage: true });
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await sleep(300);
    await page.screenshot({ path: `${SHOTS}/masar-stats-bottom-390.png` });
    const statsBarClear = await page.evaluate(() => {
      const bar = document.querySelector('nav.fixed.inset-x-0.bottom-0');
      if (!bar) return { ok: true, reason: 'no bar' };
      const barTop = bar.getBoundingClientRect().top;
      const last = Array.from(document.querySelectorAll('main *'))
        .filter((el) => el.getBoundingClientRect().height > 0)
        .map((el) => el.getBoundingClientRect().bottom)
        .filter((b) => b <= window.innerHeight + 1);
      const lowest = Math.max(...last);
      return { ok: lowest <= barTop + 1, lowest, barTop };
    });
    check('stats content clears the fixed bottom bar at 390px', statsBarClear.ok, JSON.stringify(statsBarClear));

    // ── 6) العادات: تعديل + حذف + إضافة ──
    await page.getByRole('button', { name: 'عاداتي' }).first().click();
    await page.waitForSelector('text=جدول العادات الأسبوعي', { timeout: 10000 });
    await page.locator('button[aria-label="تعديل العادة"]').first().click();
    const habitInput = page.locator('input[placeholder="اسم العادة"]').first();
    await habitInput.fill('عادة بعد التعديل 77');
    await page.getByRole('button', { name: 'حفظ' }).first().click();
    await sleep(950);
    doc = await readDoc();
    check('habit edit persists', (doc.habits || []).some((h) => h.title.includes('عادة بعد التعديل 77')));

    const habitsBefore = (doc.habits || []).length;
    await page.locator('button[aria-label="حذف العادة"]').first().click();
    await sleep(950);
    doc = await readDoc();
    check('default habit can be deleted', (doc.habits || []).length === habitsBefore - 1);

    await page.locator('input[placeholder="اسم العادة اليومية..."]').fill('عادة من عندي 88');
    await page.getByRole('button', { name: 'إضافة', exact: true }).first().click();
    await sleep(950);
    doc = await readDoc();
    check('own habit can be added', (doc.habits || []).some((h) => h.title.includes('عادة من عندي 88')));

    // ── 7) البروفايل: تغيير كلمة السر بكلمة السر الحالية + تأكيد إيميل ──
    await page.getByRole('button', { name: 'النهاردة' }).first().click();
    await sleep(400);
    await page.getByRole('button', { name: 'الملف' }).click();
    await page.waitForSelector('text=تغيير كلمة السر', { timeout: 10000 });
    check('profile explains the email-confirmed password change', (await page.locator('text=كلمة السر ما بتتغيرش غير لما تفتح اللينك').count()) > 0);
    const pwInput = page.getByPlaceholder('كلمة السر الحالية');
    await pwInput.fill('غلط-تماما');
    await page.getByRole('button', { name: 'أرسل التأكيد' }).click();
    await sleep(400);
    check('wrong current password is rejected', (await page.locator('text=كلمة السر الحالية مش صح').count()) > 0);
    await pwInput.fill('Current#123');
    await page.getByRole('button', { name: 'أرسل التأكيد' }).click();
    await sleep(500);
    check('correct current password sends the confirmation email', (await page.locator('text=بعتنالك رسالة تأكيد').count()) > 0);
    const calls = await readCalls();
    check('reauthenticate + reset email were both requested', calls.some((c) => c.kind === 'requestPasswordChange') && calls.some((c) => c.kind === 'passwordResetEmailSent'));
    check('no password is ever written into the profile data', !JSON.stringify(await readDoc()).includes('Current#123'));
    await page.screenshot({ path: `${SHOTS}/masar-profile-password-390.png`, fullPage: true });
    await page.getByRole('button', { name: 'إلغاء' }).click();
    await sleep(300);

    // ── 8) عقل الحساب: النقطة معاها سطر بيقول الناقص ──
    await page.getByRole('button', { name: 'المزيد' }).first().click();
    await sleep(250);
    await page.getByRole('button', { name: 'تنشيط الذاكرة' }).first().click();
    await page.waitForSelector('text=النقطة بتزيد من التمارين بس', { timeout: 10000 });
    check('brain score comes with an explanation line', (await page.locator('text=فاضل').count()) > 0);

    // ── 9) تسجيل الخروج → شاشة الدخول: إظهار/إخفاء + نسيت كلمة السر ──
    await page.getByRole('button', { name: 'خروج' }).click();
    await page.waitForSelector('text=سجل دخولك لحفظ ومزامنة بياناتك', { timeout: 10000 });
    const pwField = page.locator('input[type="password"]').first();
    await pwField.fill('secret123');
    check('password starts hidden', (await page.locator('input[type="password"]').count()) > 0);
    await page.locator('button[aria-label="إظهار كلمة السر"]').first().click();
    await sleep(150);
    const visiblePw = await page.locator('input[type="text"]').filter({ hasValue: 'secret123' }).count();
    check('show/hide toggle reveals the password', visiblePw > 0);

    await page.locator('input[type="email"]').first().fill('ahmed@masar.local');
    await page.getByRole('button', { name: 'نسيت كلمة السر؟' }).click();
    await sleep(500);
    check('forgot password shows the email-sent message', (await page.locator('text=فيها لينك تحدّد منه كلمة سر جديدة').count()) > 0);
    const resetCalls = await readCalls();
    check('forgot password requested a reset email (no password in it)', resetCalls.some((c) => c.kind === 'sendPasswordReset' && c.payload.email === 'ahmed@masar.local'));
    await page.screenshot({ path: `${SHOTS}/masar-auth-390.png`, fullPage: true });

    // ── 10) الدخول تاني ثم الخروج التلقائي بعد عدم النشاط ──
    await page.evaluate(() => localStorage.removeItem('masar-test:logged-out'));
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم 3 مهام النهارده', { timeout: 20000 });
    await page.evaluate(() => localStorage.setItem('masar_idle_ms', '1500'));
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم 3 مهام النهارده', { timeout: 20000 });
    await sleep(2600);
    const loggedOut = await page.evaluate((k) => localStorage.getItem(k) === '1', LOGOUT_KEY);
    check('idle auto-logout signs the user out', loggedOut);
    await page.waitForSelector('text=سجل دخولك لحفظ ومزامنة بياناتك', { timeout: 10000 });
    await page.evaluate(() => localStorage.removeItem('masar_idle_ms'));

    // ── 11) حساب جديد: إعداد أول مرة من غير أي بيانات تجريبية ──
    await page.evaluate(() => {
      // حساب جديد زي ما التطبيق نفسه بيعمله: مستند فيه setupDone:false ومفيش أي بيانات
      localStorage.setItem('masar-test:doc', JSON.stringify({ setupDone: false, profile: { bio: '', avatar: '' }, habits: [], workTasks: [], notes: [] }));
      localStorage.removeItem('masar-test:logged-out');
    });
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=خطوتين وتبدأ', { timeout: 20000 });
    check('first-run setup appears for a brand new account', true);
    await page.getByPlaceholder('اكتب اسمك').fill('أحمد');
    await page.getByRole('button', { name: 'التالي' }).click();
    await sleep(200);
    await page.getByPlaceholder('مثلاً: أخلص مشروع التخرج').fill('أخلص مشروع التخرج');
    await page.getByRole('button', { name: 'التالي' }).click();
    await sleep(200);
    await page.getByPlaceholder('مثلاً: أقرأ 10 صفحات').fill('أقرأ 10 صفحات كل يوم');
    await page.getByRole('button', { name: 'ابدأ' }).click();
    await sleep(950);
    const freshDoc = await readDoc();
    const freshGoals = ((freshDoc.goals || {}).daily || []).length;
    const freshHabits = (freshDoc.habits || []).length;
    check('first-run leaves only what he entered (one goal)', freshGoals === 1);
    check('first-run adds his habit and no demo tasks', (freshDoc.workTasks || []).length === 0 && (freshDoc.notes || []).length === 0);
    check('first-run marks setup as done', freshDoc.setupDone === true);
    check('first-run does not inject demo habits', freshHabits === 1);
    await page.screenshot({ path: `${SHOTS}/masar-after-first-run-390.png`, fullPage: true });

    // ── 12) مفيش أخطاء JS ──
    const realErrors = errors.filter((e) => !/favicon|Failed to load resource/i.test(e));
    check('no uncaught JS errors during the run', realErrors.length === 0, realErrors.slice(0, 3).join(' | '));
  } catch (err) {
    check('run completed without throwing', false, String(err).slice(0, 300));
    await page.screenshot({ path: `${SHOTS}/masar-test-failure.png`, fullPage: true }).catch(() => {});
  } finally {
    await browser.close();
    server.kill('SIGKILL');
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
  if (failed.length) {
    console.log('FAILED:');
    failed.forEach((f) => console.log(` - ${f.name}${f.detail ? ` (${f.detail})` : ''}`));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
