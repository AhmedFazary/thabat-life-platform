/**
 * تجربة آلية شاملة على Firebase وهمي (مفيش أي اتصال بمشروع أحمد الحقيقي).
 *
 * التشغيل من جذر المشروع:
 *   node tests/security/run.mjs
 *
 * بيشغّل vite بإعداد vite.mock.config.js (بيستبدل src/firebase بالوهمي)
 * وبيستخدم Chrome الموجود على الجهاز عن طريق playwright-core.
 */
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const PORT = 5199;
const BASE = `http://localhost:${PORT}`;
const APP_URL = `${BASE}/tests/mock/index.html`;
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
    [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.mock.config.js'],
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
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });

    // ── 1) الرئيسية: 3 بلوكات بس + الكتابة السريعة ──
    check('dashboard shows block 1 (top 3 tasks)', await page.locator('text=أهم مهام النهاردة').isVisible());
    check('dashboard shows block 2 (top habits)', await page.locator('text=أهم عاداتك').isVisible());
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

    await captureSubmit('راجع التقرير بكرة الصبح');
    doc = await readDoc();
    const txAll = Object.keys(doc.transactionsByMonth || {}).flatMap((k) => doc.transactionsByMonth[k] || []);
    check('a task-like sentence with no amount never lands in finance', !txAll.some((t) => t.title.includes('راجع التقرير')));
    check('it is saved as a task instead', (doc.workTasks || []).some((t) => t.title.includes('راجع التقرير')));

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
    // مهمة من غير مبلغ: ممنوع تتحول لمصروف صفر — لازم يطلب المبلغ
    await page.getByRole('button', { name: 'مصروف', exact: true }).first().click();
    await sleep(300);
    const txBeforeAmount = Object.keys(beforeCorrect.transactionsByMonth || {}).flatMap(
      (k) => beforeCorrect.transactionsByMonth[k] || []
    );
    const midDoc = await readDoc();
    const txMid = Object.keys(midDoc.transactionsByMonth || {}).flatMap((k) => midDoc.transactionsByMonth[k] || []);
    check('moving a task to expense asks for an amount first', (await page.getByLabel('مبلغ المصروف').count()) > 0);
    check('no zero-amount expense is created', txMid.length === txBeforeAmount.length && !txMid.some((t) => !(Number(t.amount) > 0)));
    await page.getByLabel('مبلغ المصروف').fill('75');
    await page.getByRole('button', { name: 'سجّل المصروف' }).click();
    await sleep(950);
    const afterCorrect = await readDoc();
    const txAfter = (afterCorrect.transactionsByMonth || {})[Object.keys(afterCorrect.transactionsByMonth || {})[0]] || [];
    check(
      'one-tap correction re-files the item',
      (afterCorrect.workTasks || []).length === taskCountBefore - 1 &&
        txAfter.some((t) => t.title.includes('التقرير') && Number(t.amount) === 75)
    );
    check('every saved transaction has a positive amount', txAfter.every((t) => Number(t.amount) > 0));

    // ── 4) تاب الملاحظات: قراءة وتعديل وحذف ──
    await page.getByRole('button', { name: 'ملاحظاتي' }).first().click();
    await page.getByPlaceholder('اكتب ملاحظة...').waitFor({ timeout: 10000 });
    check('notes tab lists the captured note', (await page.locator('text=فكرة مشروع صغير').count()) > 0);
    const notesBefore = ((await readDoc()).notes || []).length;
    await page.locator('button[aria-label="تعديل الملاحظة"]').first().click();
    const noteArea = page.getByLabel('تعديل نص الملاحظة');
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
    await page.getByRole('button', { name: 'يومي', exact: true }).click();
    await sleep(300);
    check('stats has a daily view', (await page.locator('text=نسبة الإنجاز — النهاردة').count()) > 0);
    await page.getByRole('button', { name: 'شهري', exact: true }).click();
    await sleep(400);
    check('stats month view switches', (await page.locator('text=نسبة الإنجاز — الشهر ده').count()) > 0);
    check('monthly view keeps the running total', (await page.locator('text=التراكمي من أول السنة').count()) > 0);
    await page.getByRole('button', { name: 'سنوي', exact: true }).click();
    await sleep(400);
    check('stats has a yearly view', (await page.locator('text=نسبة الإنجاز — السنة دي').count()) > 0);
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

    // ── 7) البروفايل: تغيير كلمة المرور بكلمة المرور الحالية + تأكيد إيميل ──
    await page.getByRole('button', { name: 'النهاردة' }).first().click();
    await sleep(400);
    await page.getByRole('button', { name: 'الملف الشخصي', exact: true }).click();
    await page.waitForSelector('input[placeholder="كلمة المرور الحالية"]', { timeout: 10000 });
    check('profile explains the email-confirmed password change', (await page.locator('text=لا تتغير كلمة المرور إلا بعد فتح الرابط').count()) > 0);
    const pwInput = page.getByPlaceholder('كلمة المرور الحالية');
    await pwInput.fill('غلط-تماما');
    await page.getByRole('button', { name: 'أرسل التأكيد' }).click();
    await sleep(400);
    check('wrong current password is rejected', (await page.locator('text=كلمة المرور الحالية غير صحيحة').count()) > 0);
    await pwInput.fill('Current#123');
    await page.getByRole('button', { name: 'أرسل التأكيد' }).click();
    await sleep(500);
    check('correct current password sends the confirmation email', (await page.locator('text=أُرسلت رسالة تأكيد').count()) > 0);
    const calls = await readCalls();
    check('reauthenticate + reset email were both requested', calls.some((c) => c.kind === 'requestPasswordChange') && calls.some((c) => c.kind === 'passwordResetEmailSent'));
    check('no password is ever written into the profile data', !JSON.stringify(await readDoc()).includes('Current#123'));
    await page.screenshot({ path: `${SHOTS}/masar-profile-password-390.png`, fullPage: true });
    await page.locator('[data-testid="profile-close"]').click();
    await sleep(300);

    // ── 8) عقل الحساب: النقطة معاها سطر بيقول الناقص ──
    await page.getByRole('button', { name: 'الأقسام والأدوات', exact: true }).first().click();
    await sleep(250);
    await page.getByRole('button', { name: 'تنشيط الذاكرة' }).first().click();
    await page.waitForSelector('text=النقطة بتزيد من التمارين بس', { timeout: 10000 });
    check('brain score comes with an explanation line', (await page.locator('text=فاضل').count()) > 0);

    // ── 9) تسجيل الخروج → شاشة الدخول: إظهار/إخفاء + نسيت كلمة المرور ──
    // خروج بقى جوه قائمة الأدوات (⋯)
    await page.getByRole('button', { name: 'الأقسام والأدوات', exact: true }).click();
    await page.getByRole('button', { name: 'خروج', exact: true }).click();
    await page.waitForSelector('text=سجّل الدخول لحفظ بياناتك ومزامنتها', { timeout: 10000 });
    const pwField = page.locator('input[type="password"]').first();
    await pwField.fill('secret123');
    check('password starts hidden', (await page.locator('input[type="password"]').count()) > 0);
    await page.locator('button[aria-label="إظهار كلمة المرور"]').first().click();
    await sleep(150);
    const visiblePw = await page.locator('input[type="text"]').filter({ hasValue: 'secret123' }).count();
    check('show/hide toggle reveals the password', visiblePw > 0);

    await page.locator('input[type="email"]').first().fill('ahmed@masar.local');
    await page.getByRole('button', { name: 'نسيت كلمة المرور؟' }).click();
    await sleep(500);
    check('forgot password shows the email-sent message', (await page.locator('text=تحتوي على رابط لإعادة تعيين كلمة المرور').count()) > 0);
    const resetCalls = await readCalls();
    check('forgot password requested a reset email (no password in it)', resetCalls.some((c) => c.kind === 'sendPasswordReset' && c.payload.email === 'ahmed@masar.local'));
    await page.screenshot({ path: `${SHOTS}/masar-auth-390.png`, fullPage: true });

    // ── 10) الدخول تاني ثم الخروج التلقائي بعد عدم النشاط ──
    await page.evaluate(() => localStorage.removeItem('masar-test:logged-out'));
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await page.evaluate(() => localStorage.setItem('masar_idle_ms', '1500'));
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await sleep(2600);
    const loggedOut = await page.evaluate((k) => localStorage.getItem(k) === '1', LOGOUT_KEY);
    check('idle auto-logout signs the user out', loggedOut);
    await page.waitForSelector('text=سجّل الدخول لحفظ بياناتك ومزامنتها', { timeout: 10000 });
    await page.evaluate(() => localStorage.removeItem('masar_idle_ms'));

    // ── 10b) ملاحظة جديدة من التاب نفسه + صورة مع الملاحظة ──
    await page.evaluate(() => localStorage.removeItem('masar-test:logged-out'));
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await page.getByRole('button', { name: 'ملاحظاتي' }).first().click();
    await sleep(300);
    await page.getByPlaceholder('اكتب ملاحظة...').fill('ملاحظة مكتوبة من التاب 91');
    await page.getByRole('button', { name: 'أضف الملاحظة' }).click();
    await sleep(950);
    doc = await readDoc();
    check('note can be added from the notes tab', (doc.notes || []).some((n) => n.text.includes('ملاحظة مكتوبة من التاب 91')));

    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M+AFzCOKhhVMAoVAwB1WgL1n2y0WQAAAABJRU5ErkJggg==',
      'base64'
    );
    const photoPath = '/tmp/masar-note-photo.png';
    await writeFile(photoPath, pngBytes);
    await page.getByPlaceholder('اكتب ملاحظة...').fill('ملاحظة بصورتها 92');
    await page.locator('input[type="file"][accept="image/*"]').first().setInputFiles(photoPath);
    await sleep(600);
    await page.getByRole('button', { name: 'أضف الملاحظة' }).click();
    await sleep(1100);
    doc = await readDoc();
    const photoNote = (doc.notes || []).find((n) => n.text.includes('ملاحظة بصورتها 92'));
    check('note keeps its photo', Boolean(photoNote && String(photoNote.photo || '').startsWith('data:image/')));

    // ── 10c) الإحصائيات: التراكمي في السنة ──
    await page.getByRole('button', { name: 'إنجازي' }).first().click();
    await sleep(400);
    await page.getByRole('button', { name: 'شهري', exact: true }).click();
    await sleep(500);
    check('monthly view shows the cumulative column', (await page.locator('th', { hasText: 'التراكمي' }).count()) > 0);

    // ── 10d) المزيد: كروت بأيقونات ووصف ──
    await page.getByRole('button', { name: 'الأقسام والأدوات', exact: true }).first().click();
    await sleep(300);
    check('more screen shows described cards', (await page.locator('text=مهام المشاريع ومؤقت 25 دقيقة').count()) > 0);
    check('more screen still opens every section', (await page.locator('button', { hasText: 'جدول الشهر' }).count()) > 0);
    await page.getByRole('button', { name: 'الأقسام والأدوات', exact: true }).first().click();
    await sleep(200);

    // ── 10e) الفلوس: لصق رسالة تحويل + استيراد كشف CSV ──
    await page.getByRole('button', { name: 'فلوسي' }).first().click();
    await sleep(400);
    await page.getByPlaceholder('مثال: تم خصم 250.00 ج.م من حسابك عبر إنستاباي — تحويل إلى أحمد').fill(
      'تم خصم 250.00 ج.م من حسابك عبر إنستاباي - تحويل إلى أحمد'
    );
    await page.getByRole('button', { name: 'اقرأ الرسالة' }).click();
    await sleep(400);
    check('pasted transfer message is understood', (await page.locator('text=اللي فهمته').count()) > 0);
    check('payment method is classified (transfer)', (await page.locator('button', { hasText: 'تحويل' }).count()) > 0);
    await page.getByRole('button', { name: 'سجّل الحركة' }).click();
    await sleep(950);
    doc = await readDoc();
    const monthKeys = Object.keys(doc.transactionsByMonth || {});
    const allTx = monthKeys.flatMap((k) => doc.transactionsByMonth[k] || []);
    const imported = allTx.find((t) => Number(t.amount) === 250);
    check('parsed transfer is saved with its method', Boolean(imported && imported.method === 'transfer'));

    const csvPath = '/tmp/masar-statement.csv';
    await writeFile(
      csvPath,
      'التاريخ,البيان,مدين,دائن\n2026-12-01,سوبر ماركت,120.50,\n2026-12-02,تحويل وارد من شركة,,900\n'
    );
    await page.locator('input[type="file"][accept*=".csv"]').first().setInputFiles(csvPath);
    await sleep(700);
    check('csv statement is parsed in the browser', (await page.locator('text=اتقرأ 2 حركة').count()) > 0);
    await page.getByRole('button', { name: /أضف 2 حركة/ }).click();
    await sleep(950);
    doc = await readDoc();
    const txAfterImport = Object.keys(doc.transactionsByMonth || {}).flatMap((k) => doc.transactionsByMonth[k] || []);
    check('statement rows are added to the month', txAfterImport.some((t) => Number(t.amount) === 120.5) && txAfterImport.some((t) => Number(t.amount) === 900 && t.type === 'income'));
    await page.screenshot({ path: `${SHOTS}/masar-finance-import-390.png`, fullPage: true });

    // ── 10f) المهام: مجموعات + صف بعنوان وموعد + زر إضافة ──
    await page.getByRole('button', { name: 'الأقسام والأدوات', exact: true }).first().click();
    await sleep(250);
    await page.getByRole('button', { name: /العمل والتركيز/ }).first().click();
    await sleep(500);
    await page.getByRole('button', { name: 'إضافة مهمة' }).first().click();
    await sleep(200);
    const defaultDue = await page.getByLabel('موعد المهمة').getAttribute('data-value');
    check('new task date defaults to today', defaultDue === new Date().toISOString().slice(0, 10), defaultDue);
    await page.getByLabel('اسم المهمة الجديدة').fill('مهمة بموعد بكرة 77');
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    await page.getByLabel('موعد المهمة').click();
    while (!(await page.locator(`[data-date="${tomorrow}"]`).count())) await page.getByRole('button', { name: 'الشهر التالي' }).last().click();
    await page.locator(`[data-date="${tomorrow}"]`).click();
    await page.getByRole('button', { name: 'إضافة', exact: true }).last().click();
    await sleep(950);
    doc = await readDoc();
    const newTask = (doc.workTasks || []).find((t) => t.title.includes('مهمة بموعد بكرة 77'));
    check('task added from the + button keeps its due date', Boolean(newTask && newTask.due));
    check(
      'old tasks with no due date stay in the safe bucket',
      (await page.locator('text=بدون موعد').count()) > 0 && (await page.locator('text=مهمة شغل تجريبية').count()) > 0
    );
        check('task screen groups by due date', (await page.locator('text=بكرة').count()) > 0 && (await page.locator('text=مهمة بموعد بكرة 77').count()) > 0);
    await page.screenshot({ path: `${SHOTS}/masar-tasks-390.png`, fullPage: true });

    // ── 10g) شريط الأسبوع في الرئيسية بيفتح الإحصائيات على الأسبوعي ──
    await page.getByRole('button', { name: 'النهاردة' }).first().click();
    await sleep(500);
    check('home shows a compact weekly strip', (await page.locator('text=إنجاز الأسبوع').count()) > 0);
    await page.locator('button', { hasText: 'إنجاز الأسبوع' }).first().click();
    await sleep(600);
    check('weekly strip opens stats on the weekly view', (await page.locator('text=نسبة الإنجاز — الأسبوع ده').count()) > 0);
    await page.screenshot({ path: `${SHOTS}/masar-home-week-strip-390.png`, fullPage: true });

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

    // ── 11b) مستند مشفر قديم: ممنوع عرض بيانات ناقصة أو الكتابة فوقه ──
    await page.evaluate(() => {
      localStorage.setItem(
        'masar-test:doc',
        JSON.stringify({ encrypted: true, lockVersion: 1, cipher: 'AES-GCM', salt: 'x', iv: 'y', ciphertext: 'z' })
      );
      localStorage.setItem('masar-test:writes', '0');
      localStorage.removeItem('masar-test:logged-out');
    });
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=تعذر تحميل بياناتك', { timeout: 20000 });
    check('legacy encrypted document shows a clear message', (await page.locator('text=بصيغة مشفرة من نسخة قديمة').count()) > 0);
    check('no write happens over a legacy encrypted document', (await page.evaluate(() => Number(localStorage.getItem('masar-test:writes') || 0))) === 0);
    check('no lock UI is rendered anywhere', (await page.locator('text=قفل الخصوصية').count()) === 0);
    await page.screenshot({ path: `${SHOTS}/masar-legacy-encrypted-390.png`, fullPage: true });

    // ── 11c) الفتح السريع: كاش محلي بدل شاشة انتظار ──
    await page.evaluate(() => {
      localStorage.removeItem('masar-test:logged-out');
      localStorage.setItem('masar-test:load-delay', '800'); // شبكة بطيئة زي الواقع
    });
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await sleep(1200); // نخلي الكاش يتكتب بعد المزامنة
    const t0 = Date.now();
    await page.reload({ waitUntil: 'domcontentloaded' });
    const sawLoadingText = await page.evaluate(() => document.body.innerText.includes('جاري تحميل بياناتك'));
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    const warmMs = Date.now() - t0;
    check('warm start never shows the old loading screen', !sawLoadingText);
    check('warm start paints from cache before the network answers', warmMs < 700, `${warmMs}ms with an 800ms network delay`);
    await page.evaluate(() => localStorage.removeItem('masar-test:load-delay'));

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
