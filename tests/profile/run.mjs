/**
 * اختبارات الصور والملف الشخصي:
 *  1) كل صورة بتتصغر وتتضغط قبل الحفظ، والمستند بيفضل صغير.
 *  2) الصور بتظهر من الكاش فورًا قبل ما الشبكة تجاوب.
 *  3) الملف الشخصي بشيت نضيف: ستايل واحد لكل الحقول، × فوق، إغلاق بـ Escape وبالضغط بره.
 *
 * التشغيل من جذر المشروع:  node tests/profile/run.mjs
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const PORT = 5201;
const BASE = `http://localhost:${PORT}`;
const APP_URL = `${BASE}/tests/mock/index.html`;
const SHOTS = process.env.SHOTS_DIR || '/downloads';
const DOC_KEY = 'masar-test:doc';

const checks = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} — ${name}${ok || !detail ? '' : ` (${detail})`}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const dataUrlBytes = (url) => {
  if (!url || typeof url !== 'string' || !url.includes(',')) return 0;
  const b64 = url.slice(url.indexOf(',') + 1);
  return Math.floor((b64.length * 3) / 4);
};

async function startServer() {
  const child = spawn(
    process.execPath,
    [path.join('node_modules', 'vite', 'bin', 'vite.js'), '--config', 'vite.mock.config.js', '--port', String(PORT), '--strictPort'],
    { cwd: process.cwd(), stdio: ['ignore', 'pipe', 'pipe'] }
  );
  let out = '';
  child.stdout.on('data', (d) => (out += d.toString()));
  child.stderr.on('data', (d) => (out += d.toString()));
  for (let i = 0; i < 60; i++) {
    await sleep(500);
    try {
      if ((await fetch(APP_URL)).ok) return child;
    } catch {
      // لسه بيقوم
    }
  }
  child.kill('SIGKILL');
  throw new Error(`vite did not start:\n${out}`);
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
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  const readDoc = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), DOC_KEY);

  const clickVisibleButton = async (label) => {
    const ok = await page.evaluate((text) => {
      const btn = [...document.querySelectorAll('button')].find(
        (b) => (b.textContent.includes(text) || b.getAttribute("aria-label")?.includes(text)) && b.getBoundingClientRect().height > 0
      );
      if (!btn) return false;
      btn.click();
      return true;
    }, label);
    if (!ok) throw new Error(`button not found: ${label}`);
  };

  try {
    // ── 0) مستخدم ببيانات بسيطة + صورة أفاتار قديمة صغيرة ──
    await page.goto(APP_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await page.evaluate((key) => {
      const doc = JSON.parse(localStorage.getItem(key) || '{}');
      localStorage.setItem(key, JSON.stringify(doc));
    }, DOC_KEY);

    // ── 1) صورة كبيرة جدًا (2400×1600) كأفاتار: لازم تتصغر وتتضغط ──
    const bigB64 = await page.evaluate(() => {
      const canvas = document.createElement('canvas');
      canvas.width = 2400;
      canvas.height = 1600;
      const ctx = canvas.getContext('2d');
      const img = ctx.createImageData(canvas.width, canvas.height);
      for (let i = 0; i < img.data.length; i += 4) {
        img.data[i] = Math.floor(Math.random() * 255);
        img.data[i + 1] = Math.floor(Math.random() * 255);
        img.data[i + 2] = Math.floor(Math.random() * 255);
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      return canvas.toDataURL('image/jpeg', 0.92);
    });
    const bigBytes = dataUrlBytes(bigB64);
    const bigPath = '/tmp/masar-big-photo.jpg';
    writeFileSync(bigPath, Buffer.from(bigB64.split(',')[1], 'base64'));
    check('test photo is a real multi-megabyte image', bigBytes > 500 * 1024, `${Math.round(bigBytes / 1024)} KB`);

    await clickVisibleButton('الملف');
    await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
    await page.locator('input[type="file"][accept="image/*"]').first().setInputFiles(bigPath);
    await sleep(1200);
    let doc = await readDoc();
    const avatar = doc.profile?.avatar || '';
    const avatarBytes = dataUrlBytes(avatar);
    check('avatar is compressed before it is stored', avatarBytes > 0 && avatarBytes <= 30 * 1024, `${Math.round(avatarBytes / 1024)} KB`);
    const avatarDims = await page.evaluate(
      (src) =>
        new Promise((resolve) => {
          const i = new Image();
          i.onload = () => resolve({ w: i.naturalWidth, h: i.naturalHeight });
          i.onerror = () => resolve(null);
          i.src = src;
        }),
      avatar
    );
    check('avatar is resized to at most 256px', Boolean(avatarDims) && Math.max(avatarDims.w, avatarDims.h) <= 256, JSON.stringify(avatarDims));

    // ── 2) الملف الشخصي: شيت نضيف بستايل واحد ──
    const closeButton = page.locator('[data-testid="profile-close"]');
    check('sheet has a clear close button', (await closeButton.count()) > 0 && (await closeButton.first().isVisible()));
    const closeBox = await closeButton.first().boundingBox();
    const sheetBox = await page.locator('[data-testid="profile-sheet"]').boundingBox();
    check(
      'close button sits at the top right of the sheet',
      closeBox && sheetBox && closeBox.y - sheetBox.y < 90 && closeBox.x + closeBox.width > sheetBox.x + sheetBox.width - 90,
      JSON.stringify({ closeBox, sheetBox })
    );

    const fieldStyles = await page.evaluate(() => {
      const sheet = document.querySelector('[data-testid="profile-sheet"]');
      const nodes = [...sheet.querySelectorAll('input:not([type=file]), textarea')];
      return nodes.map((n) => {
        const cs = getComputedStyle(n);
        return {
          id: n.id || n.placeholder || n.type,
          font: cs.fontFamily,
          size: cs.fontSize,
          radius: cs.borderTopLeftRadius,
          border: cs.borderTopColor,
          bg: cs.backgroundColor,
        };
      });
    });
    check('every field uses one font and one size', new Set(fieldStyles.map((f) => `${f.font}|${f.size}`)).size === 1, JSON.stringify(fieldStyles));
    check('every field shares the same corner radius and border', new Set(fieldStyles.map((f) => `${f.radius}|${f.border}`)).size === 1, JSON.stringify(fieldStyles.map((f) => `${f.radius}|${f.border}`)));

    const boxedBackgrounds = await page.evaluate(() => {
      const sheet = document.querySelector('[data-testid="profile-sheet"]');
      const slate = ['rgb(248, 250, 252)', 'rgb(241, 245, 249)'];
      // الخطوط الرقيقة الفاصلة (1px) مش صناديق خلفية
      return [...sheet.querySelectorAll('*')].filter(
        (el) => slate.includes(getComputedStyle(el).backgroundColor) && el.getBoundingClientRect().height > 3
      ).length;
    });
    check('no grey boxes behind labels or values', boxedBackgrounds === 0, `${boxedBackgrounds} boxed elements`);

    await page.screenshot({ path: `${SHOTS}/masar-profile-redesign-390.png`, fullPage: true });

    // الشيت كامل: ننزل لآخره عشان قسم كلمة المرور والتثبيت يبانوا
    await page.evaluate(() => {
      const event = new Event('beforeinstallprompt');
      event.prompt = async () => {};
      event.userChoice = Promise.resolve({ outcome: 'accepted' });
      window.dispatchEvent(event);
    });
    await sleep(200);
    await page.evaluate(() => {
      const scroller = document.querySelector('[data-testid="profile-scroll"]');
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    });
    await sleep(400);
    await page.screenshot({ path: `${SHOTS}/masar-profile-redesign-bottom-390.png`, fullPage: true });

    // إغلاق بـ Escape
    await page.keyboard.press('Escape');
    await sleep(300);
    check('Escape closes the sheet', (await page.locator('[data-testid="profile-sheet"]').count()) === 0);

    // إغلاق بالضغط بره الشيت
    await clickVisibleButton('الملف');
    await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
    await page.mouse.click(6, 6);
    await sleep(300);
    check('clicking outside closes the sheet', (await page.locator('[data-testid="profile-sheet"]').count()) === 0);

    // ── 3) صورة ملاحظة: تتصغر، وتتخزن صغيرة، وتتحمّل عند الحاجة بس ──
    await clickVisibleButton('ملاحظاتي');
    await sleep(400);
    await page.getByPlaceholder('اكتب ملاحظة...').fill('ملاحظة بصورة كبيرة 501');
    await page.locator('input[type="file"][accept="image/*"]').first().setInputFiles(bigPath);
    await sleep(1200);
    await page.getByRole('button', { name: 'أضف الملاحظة' }).click();
    await sleep(1200);
    doc = await readDoc();
    const note = (doc.notes || []).find((n) => (n.text || '').includes('ملاحظة بصورة كبيرة 501'));
    const noteBytes = dataUrlBytes(note?.photo);
    check('note photo is compressed before it is stored', noteBytes > 0 && noteBytes <= 100 * 1024, `${Math.round(noteBytes / 1024)} KB`);
    const noteDims = await page.evaluate(
      (src) =>
        new Promise((resolve) => {
          const i = new Image();
          i.onload = () => resolve({ w: i.naturalWidth, h: i.naturalHeight });
          i.onerror = () => resolve(null);
          i.src = src;
        }),
      note?.photo || ''
    );
    check('note photo is resized to at most 1000px', Boolean(noteDims) && Math.max(noteDims.w, noteDims.h) <= 1000, JSON.stringify(noteDims));
    check('note photo renders lazily', (await page.locator('img[loading="lazy"]').count()) > 0);
    check('notes screen shows how much photo space is used', (await page.locator('[data-testid="photo-budget"]').count()) > 0);
    await page.screenshot({ path: `${SHOTS}/masar-note-photo-390.png`, fullPage: true });

    console.log(
      `قياسات: الصورة الأصلية ${Math.round(bigBytes / 1024)}KB → الأفاتار ${Math.round(avatarBytes / 1024)}KB (${avatarDims?.w}×${avatarDims?.h}) → صورة الملاحظة ${Math.round(noteBytes / 1024)}KB (${noteDims?.w}×${noteDims?.h})`
    );
    const docSize = JSON.stringify(doc).length;
    check('document stays far below the 1MB Firestore limit', docSize < 300 * 1024, `${Math.round(docSize / 1024)} KB`);

    // ── 4) ميزانية الصور: مستند قرب الحد → الصورة الجديدة تترفض برسالة ──
    await page.evaluate((key) => {
      const doc = JSON.parse(localStorage.getItem(key) || '{}');
      const filler = 'A'.repeat(100000); // ≈ 75KB لكل صورة
      doc.notes = Array.from({ length: 10 }, (_, i) => ({
        id: `big_${i}`,
        text: `ملاحظة قديمة ${i}`,
        photo: `data:image/jpeg;base64,${filler}`,
        createdAt: '2026-12-01T10:00:00.000Z',
      }));
      localStorage.setItem(key, JSON.stringify(doc));
    }, DOC_KEY);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    await clickVisibleButton('ملاحظاتي');
    await sleep(400);
    await page.getByPlaceholder('اكتب ملاحظة...').fill('ملاحظة زيادة عن الحد 502');
    await page.locator('input[type="file"][accept="image/*"]').first().setInputFiles(bigPath);
    await sleep(1200);
    const budgetMessage = await page.locator('text=مساحة الصور قربت تخلص').count();
    check('a photo over the account budget is refused with a clear message', budgetMessage > 0);


    // ── 6) صورة الحساب: جوجل → أول حرف ──
    await page.evaluate(() => localStorage.removeItem('masar-test:no-photo'));
    await page.evaluate((key) => {
      const doc = JSON.parse(localStorage.getItem(key) || '{}');
      doc.profile = { ...(doc.profile || {}), avatar: '' };
      localStorage.setItem(key, JSON.stringify(doc));
    }, DOC_KEY);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    const googlePhotoShown = await page.evaluate(() => {
      const img = document.querySelector('[data-testid="avatar"] img');
      return Boolean(img && img.getAttribute('src')?.startsWith('data:image/svg'));
    });
    check('Google photo is used when there is no uploaded photo', googlePhotoShown);

    await page.evaluate(() => localStorage.setItem('masar-test:no-photo', '1'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 20000 });
    const letterAvatar = await page.evaluate(() => {
      const box = document.querySelector('[data-testid="avatar"]');
      const letter = document.querySelector('[data-testid="avatar-letter"]');
      if (!box || !letter) return null;
      const cs = getComputedStyle(box);
      return {
        text: letter.textContent.trim(),
        bg: cs.backgroundColor,
        color: getComputedStyle(letter).color,
        img: Boolean(box.querySelector('img')),
      };
    });
    check(
      'without any photo the avatar shows the first letter in white on the olive primary',
      Boolean(letterAvatar) && letterAvatar.text === 'أ' && letterAvatar.bg === 'rgb(79, 111, 82)' && letterAvatar.color === 'rgb(255, 255, 255)' && !letterAvatar.img,
      JSON.stringify(letterAvatar)
    );
    await page.screenshot({ path: `${SHOTS}/masar-avatar-letter-390.png`, fullPage: true });

    await clickVisibleButton('الملف');
    await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
    const profileLetter = await page.evaluate(() => {
      const box = document.querySelector('[data-testid="profile-avatar"]');
      const letter = document.querySelector('[data-testid="profile-avatar-letter"]');
      return Boolean(box && letter && letter.textContent.trim() === 'أ' && !box.querySelector('img'));
    });
    check('the profile sheet uses the same letter avatar', profileLetter);

    await page.evaluate(() => {
      const scroller = document.querySelector('[data-testid="profile-scroll"]');
      if (scroller) scroller.scrollTop = scroller.scrollHeight * 0.62;
    });
    await sleep(300);
    await page.screenshot({ path: `${SHOTS}/masar-profile-password-disabled-390.png`, fullPage: true });

    // زرار التأكيد وهو مقفول: لونه مقروء وفيه تنبيه إن كلمة المرور بتفتحه
    const disabledLook = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('[data-testid="profile-sheet"] button')].find((b) => b.textContent.includes('أرسل التأكيد'));
      if (!btn) return null;
      const cs = getComputedStyle(btn);
      return { disabled: btn.disabled, color: cs.color, opacity: cs.opacity };
    });
    const pwHint = await page.locator('[data-testid="pw-hint"]').count();
    check('the disabled confirm button stays readable', Boolean(disabledLook) && disabledLook.disabled && disabledLook.color === 'rgb(107, 102, 90)' && disabledLook.opacity === '1', JSON.stringify(disabledLook));
    check('a hint explains that the current password unlocks it', pwHint > 0);
    await page.locator('input[placeholder="كلمة المرور الحالية"]').fill('x');
    await sleep(200);
    const enabledColor = await page.evaluate(() => {
      const btn = [...document.querySelectorAll('[data-testid="profile-sheet"] button')].find((b) => b.textContent.includes('أرسل التأكيد'));
      return btn ? { disabled: btn.disabled, color: getComputedStyle(btn).color } : null;
    });
    check('typing the current password enables the button in the darker primary', Boolean(enabledColor) && !enabledColor.disabled && enabledColor.color === 'rgb(63, 90, 66)', JSON.stringify(enabledColor));
    await page.screenshot({ path: `${SHOTS}/masar-profile-password-state-390.png`, fullPage: true });
    await page.keyboard.press('Escape');
    await sleep(200);
    await page.evaluate(() => localStorage.removeItem('masar-test:no-photo'));


    // ── 7) اللوحة اللونية: تباين AA ومساحات لمس مريحة ──
    await clickVisibleButton('الملف');
    await page.waitForSelector('[data-testid="profile-sheet"]', { timeout: 10000 });
    await sleep(300);
    const palette = await page.evaluate(() => {
      const lin = (c) => {
        c /= 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      };
      const parse = (rgb) => (rgb.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
      const lum = (rgb) => {
        const [r, g, b] = parse(rgb);
        return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      };
      const ratio = (a, b) => {
        const la = lum(a);
        const lb = lum(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
      };
      const bg = getComputedStyle(document.body).backgroundColor;
      const sheet = document.querySelector('[data-testid="profile-sheet"]');
      const saveBtn = [...sheet.querySelectorAll('button')].find((b) => b.textContent.includes('حفظ التعديلات'));
      const label = sheet.querySelector('label');
      const iconButtons = [...document.querySelectorAll('button')].filter((b) => b.getBoundingClientRect().height > 0 && !b.textContent.trim());
      return {
        bg,
        textColor: getComputedStyle(document.body).color,
        bodyContrast: ratio(getComputedStyle(document.body).color, bg),
        saveBtnBg: getComputedStyle(saveBtn).backgroundColor,
        saveBtnContrast: ratio(getComputedStyle(saveBtn).color, getComputedStyle(saveBtn).backgroundColor),
        labelContrast: ratio(getComputedStyle(label).color, getComputedStyle(sheet).backgroundColor),
        iconTargets: iconButtons.map((b) => ({
          h: Math.round(b.getBoundingClientRect().height),
          hit: b.className.includes('hit') || b.className.includes('tap'),
        })),
      };
    });
    check('app background is the warm sand colour', palette.bg === 'rgb(247, 244, 238)', palette.bg);
    check('body text passes AA on the background', palette.bodyContrast >= 4.5, palette.bodyContrast.toFixed(2));
    check('white text on the primary button passes AA', palette.saveBtnContrast >= 4.5, `${palette.saveBtnContrast.toFixed(2)} on ${palette.saveBtnBg}`);
    check('muted labels pass AA on the sheet', palette.labelContrast >= 4.5, palette.labelContrast.toFixed(2));
    const smallIcons = palette.iconTargets.filter((t) => !t.hit && t.h < 44);
    check('every icon button has a 44px touch area', smallIcons.length === 0, JSON.stringify(smallIcons));
    await page.keyboard.press('Escape');
    await sleep(200);

    // ── 5) الصور بتبان من الكاش قبل ما الشبكة تجاوب ──
    await page.evaluate((key) => {
      const doc = JSON.parse(localStorage.getItem(key) || '{}');
      doc.notes = [];
      doc.profile = { ...(doc.profile || {}), bio: 'نبذة من الكاش' };
      localStorage.setItem(key, JSON.stringify(doc));
      localStorage.setItem('masar-test:load-delay', '4000');
    }, DOC_KEY);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('text=أهم مهام النهاردة', { timeout: 10000 });
    const start = Date.now();
    let avatarFromCache = false;
    try {
      await page.waitForFunction(
        () => {
          const img = document.querySelector('img[src^="data:image/"]');
          return Boolean(img && img.complete && img.naturalWidth > 0);
        },
        undefined,
        { timeout: 3000 }
      );
      avatarFromCache = true;
    } catch {
      avatarFromCache = false;
    }
    const paintMs = Date.now() - start;
    check(
      'photos show from the local cache before the network answers (4s simulated)',
      avatarFromCache && paintMs < 3000,
      `${paintMs}ms`
    );
    await page.evaluate(() => localStorage.removeItem('masar-test:load-delay'));

    check('no uncaught JS errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  } finally {
    await browser.close();
    server.kill('SIGKILL');
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
  if (failed.length) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
