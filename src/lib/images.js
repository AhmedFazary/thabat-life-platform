/**
 * تصغير الصور قبل حفظها.
 *
 * ليه؟ لأن كل بيانات الحساب بتتخزن في مستند واحد في Firestore، وحد المستند
 * 1 ميجابايت. صور الموبايل بتيجي 2–5 ميجا، فلو اتخزنت زي ما هي المستند بيكسر
 * من أول صورة. هنا بنصغّر ونضغط لحد ما الصورة تبقى في حدود حجم معروفة.
 */

export const AVATAR = { maxSide: 256, quality: 0.8, maxBytes: 26 * 1024 };
export const NOTE_PHOTO = { maxSide: 1000, quality: 0.65, maxBytes: 95 * 1024 };

// ميزانية الصور لكل حساب: تسيب مساحة آمنة للنصوص والبيانات جوه مستند 1MB
export const IMAGE_BUDGET_BYTES = 700 * 1024;

export function dataUrlBytes(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return 0;
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return 0;
  const b64 = dataUrl.slice(comma + 1);
  const padding = b64.endsWith('==') ? 2 : b64.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
}

export function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** مجموع حجم كل الصور المخزنة في بيانات الحساب (الأفاتار + صور الملاحظات) */
export function documentImageBytes(data) {
  let total = dataUrlBytes(data?.profile?.avatar);
  (data?.notes || []).forEach((n) => {
    total += dataUrlBytes(n?.photo);
  });
  return total;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error('img_failed'));
      img.onload = () => resolve(img);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function drawToDataUrl(img, maxSide, quality) {
  const canvas = document.createElement('canvas');
  let { width: w, height: h } = img;
  if (w > h && w > maxSide) {
    h = Math.round((h * maxSide) / w);
    w = maxSide;
  } else if (h >= w && h > maxSide) {
    w = Math.round((w * maxSide) / h);
    h = maxSide;
  }
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return { dataUrl: canvas.toDataURL('image/jpeg', quality), width: w, height: h };
}

/**
 * بيصغّر الصورة وبيضغطها، ولو لسه أكبر من الحد بينزل الجودة وبعدها الأبعاد
 * لحد ما تدخل في maxBytes (أو نوصل لأرضية معقولة).
 */
export async function shrinkImage(file, { maxSide, quality, maxBytes }) {
  const img = await loadImage(file);
  let side = maxSide;
  let q = quality;
  let best = drawToDataUrl(img, side, q);

  for (let i = 0; i < 8 && dataUrlBytes(best.dataUrl) > maxBytes; i++) {
    if (q > 0.42) {
      q = Math.max(0.4, q - 0.08);
    } else if (side > 320) {
      side = Math.round(side * 0.8);
    } else {
      break;
    }
    best = drawToDataUrl(img, side, q);
  }

  return { dataUrl: best.dataUrl, bytes: dataUrlBytes(best.dataUrl), width: best.width, height: best.height };
}

/** هل ينفع نضيف صورة جديدة من غير ما نتعدى ميزانية المستند؟ */
export function canAddImage(data, newBytes) {
  return documentImageBytes(data) + newBytes <= IMAGE_BUDGET_BYTES;
}
