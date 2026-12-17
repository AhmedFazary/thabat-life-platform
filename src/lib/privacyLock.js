/**
 * قفل الخصوصية — تشفير كامل للبيانات قبل الحفظ في السحابة.
 *
 * الفكرة: المفتاح بيتولّد في المتصفح من كلمة القفل (passphrase) اللي بيدخلها المستخدم،
 * عن طريق PBKDF2-SHA256 + salt عشوائي، وبعدها البيانات بتتشفر AES-GCM.
 * الـ salt والـ iv مش أسرار (بيتحفظوا مع المستند)، لكن كلمة القفل نفسها مش بتتحفظ في أي مكان
 * ومش بتتبعت للسيرفر، فمفيش طريقة لاسترجاع البيانات لو ضاعت.
 *
 * المستند في users/{uid} ليه شكلين:
 *   1) الشكل العادي (متوافق مع المستخدمين الحاليين): { profile, habits, goals, ... }
 *   2) الشكل المشفر:
 *      {
 *        encrypted: true,
 *        lockVersion: 1,
 *        cipher: 'AES-GCM',
 *        kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: 210000 },
 *        salt: '<base64>',
 *        iv: '<base64>',
 *        ciphertext: '<base64>',
 *        meta: { schemaVersion, lockedAt, ... }   // حقول بسيطة غير حساسة
 *      }
 */

export const MIN_PASSPHRASE_LENGTH = 12;
export const PBKDF2_ITERATIONS = 210000;
export const LOCK_VERSION = 1;

const SALT_BYTES = 16;
const IV_BYTES = 12;
const ITERATIONS_MIN = 10000;
const ITERATIONS_MAX = 2000000;
const CIPHER = 'AES-GCM';
const KDF_NAME = 'PBKDF2';
const KDF_HASH = 'SHA-256';

export class PrivacyLockError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'PrivacyLockError';
    this.code = code;
  }
}

function getCrypto() {
  return typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
}

export function isWebCryptoAvailable() {
  const c = getCrypto();
  return Boolean(c && c.subtle && typeof c.getRandomValues === 'function');
}

function requireCrypto() {
  if (!isWebCryptoAvailable()) {
    throw new PrivacyLockError(
      'crypto-unavailable',
      'المتصفح ده مش بيدعم التشفير الآمن (Web Crypto). جرّب متصفح حديث على HTTPS أو localhost.'
    );
  }
  return getCrypto();
}

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  getCrypto().getRandomValues(bytes);
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** تطبيع الكلمة: نفس الكلمة بنفس الشكل دايمًا (حروف عربية بأشكال مختلفة، مسافات زيادة). */
function normalizePassphrase(passphrase) {
  return String(passphrase || '').normalize('NFKC');
}

/** بيرجّع رسالة خطأ بالعربي، أو string فاضي لو الكلمة مقبولة. */
export function validateNewPassphrase(passphrase, confirmation) {
  const value = normalizePassphrase(passphrase);
  if (!value.trim()) return 'اكتب كلمة قفل الخصوصية الأول.';
  if (value.length < MIN_PASSPHRASE_LENGTH) {
    return `كلمة القفل لازم تكون ${MIN_PASSPHRASE_LENGTH} حرف على الأقل (الحالي ${value.length}).`;
  }
  if (confirmation !== undefined && value !== normalizePassphrase(confirmation)) {
    return 'الكلمتين مش متطابقتين. اكتب نفس الكلمة في الخانتين.';
  }
  return '';
}

async function deriveKey(passphrase, saltBytes, iterations) {
  const cryptoApi = requireCrypto();
  const encoder = new TextEncoder();
  const baseKey = await cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(normalizePassphrase(passphrase)),
    KDF_NAME,
    false,
    ['deriveKey']
  );
  return cryptoApi.subtle.deriveKey(
    { name: KDF_NAME, salt: saltBytes, iterations, hash: KDF_HASH },
    baseKey,
    { name: CIPHER, length: 256 },
    false, // المفتاح مش قابل للتصدير: مش بيتحفظ ولا بيخرج من الذاكرة
    ['encrypt', 'decrypt']
  );
}

export function isEncryptedDocument(doc) {
  return Boolean(doc && typeof doc === 'object' && doc.encrypted === true && typeof doc.ciphertext === 'string');
}

/** بيانات القفل اللي محتاجينها لإعادة التشفير بعد كده (مش أسرار). */
export function readLockInfo(doc) {
  if (!isEncryptedDocument(doc)) return null;
  const iterations = Number(doc?.kdf?.iterations);
  return {
    salt: doc.salt,
    iterations:
      Number.isFinite(iterations) && iterations >= ITERATIONS_MIN && iterations <= ITERATIONS_MAX
        ? iterations
        : PBKDF2_ITERATIONS,
    lockedAt: typeof doc?.meta?.lockedAt === 'string' ? doc.meta.lockedAt : undefined,
  };
}

function readEncryptedShape(doc) {
  if (!isEncryptedDocument(doc)) {
    throw new PrivacyLockError('not-encrypted', 'المستند المحفوظ مش مشفر.');
  }
  if (typeof doc.salt !== 'string' || typeof doc.iv !== 'string' || typeof doc.ciphertext !== 'string') {
    throw new PrivacyLockError('corrupt', 'بيانات القفل المحفوظة ناقصة أو تالفة. مفيش أي كتابة اتعملت.');
  }
  const info = readLockInfo(doc);
  try {
    const saltBytes = base64ToBytes(doc.salt);
    const ivBytes = base64ToBytes(doc.iv);
    const ciphertextBytes = base64ToBytes(doc.ciphertext);
    if (saltBytes.length < 8 || ivBytes.length < 12 || ciphertextBytes.length <= 16) {
      throw new Error('bad lengths');
    }
    return { saltBytes, ivBytes, ciphertextBytes, salt: doc.salt, iterations: info.iterations };
  } catch {
    throw new PrivacyLockError('corrupt', 'بيانات القفل المحفوظة تالفة (salt/iv/ciphertext). مفيش أي كتابة اتعملت.');
  }
}

/**
 * تشفير البيانات بمفتاح موجود بالفعل (بنستخدمها في كل حفظ بعد ما القفل يتفتح).
 * الـ iv بيتولد جديد كل مرة، وده شرط أمان في AES-GCM.
 */
export async function sealDataWithKey({ key, salt, iterations, data, meta }) {
  const cryptoApi = requireCrypto();
  if (!key) throw new PrivacyLockError('crypto-unavailable', 'مفتاح التشفير مش موجود في الذاكرة.');
  const iv = randomBytes(IV_BYTES);
  const plaintext = new TextEncoder().encode(JSON.stringify(data ?? {}));
  const cipherBuffer = await cryptoApi.subtle.encrypt({ name: CIPHER, iv }, key, plaintext);
  const lockedAt = meta?.lockedAt || new Date().toISOString();
  return {
    encrypted: true,
    lockVersion: LOCK_VERSION,
    cipher: CIPHER,
    kdf: { name: KDF_NAME, hash: KDF_HASH, iterations: iterations || PBKDF2_ITERATIONS },
    salt,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuffer)),
    // حقول بسيطة غير حساسة: مفيش أي جزء من بيانات المستخدم هنا
    meta: {
      schemaVersion: 1,
      lockVersion: LOCK_VERSION,
      cipher: CIPHER,
      kdf: `${KDF_NAME}-${KDF_HASH}`,
      iterations: iterations || PBKDF2_ITERATIONS,
      lockedAt,
    },
  };
}

/** أول تفعيل للقفل: salt جديد + مفتاح جديد من الكلمة. بيرجّع المفتاح عشان يفضل في الذاكرة. */
export async function createLockedDocument({ passphrase, data, meta }) {
  const error = validateNewPassphrase(passphrase);
  if (error) throw new PrivacyLockError('invalid-passphrase', error);
  requireCrypto();
  const saltBytes = randomBytes(SALT_BYTES);
  const iterations = PBKDF2_ITERATIONS;
  const key = await deriveKey(passphrase, saltBytes, iterations);
  const doc = await sealDataWithKey({
    key,
    salt: bytesToBase64(saltBytes),
    iterations,
    data,
    meta: { lockedAt: new Date().toISOString(), ...(meta || {}) },
  });
  return { doc, key, salt: doc.salt, iterations, lockedAt: doc.meta.lockedAt };
}

/** فتح القفل: بيشتق المفتاح من الكلمة ويفك التشفير. بيرمي PrivacyLockError لو الكلمة غلط. */
export async function unlockDocument({ passphrase, doc }) {
  const cryptoApi = requireCrypto();
  const shape = readEncryptedShape(doc);
  if (!normalizePassphrase(passphrase)) {
    throw new PrivacyLockError('wrong-passphrase', 'اكتب كلمة قفل الخصوصية.');
  }
  const key = await deriveKey(passphrase, shape.saltBytes, shape.iterations);
  let plainBuffer;
  try {
    plainBuffer = await cryptoApi.subtle.decrypt(
      { name: CIPHER, iv: shape.ivBytes },
      key,
      shape.ciphertextBytes
    );
  } catch {
    // فشل التحقق من الـ auth tag = الكلمة غلط (أو البيانات اتعدلت، وده مستبعد)
    throw new PrivacyLockError(
      'wrong-passphrase',
      'كلمة قفل الخصوصية غير صحيحة. جرّب تاني — بياناتك المحفوظة زي ما هي.'
    );
  }
  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder().decode(plainBuffer));
  } catch {
    throw new PrivacyLockError('corrupt', 'اتفتح القفل لكن البيانات جواها تالفة. مفيش أي كتابة اتعملت.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new PrivacyLockError('corrupt', 'البيانات المفكوكة مش بالشكل المتوقع. مفيش أي كتابة اتعملت.');
  }
  return {
    data: parsed,
    key,
    salt: shape.salt,
    iterations: shape.iterations,
    lockedAt: typeof doc?.meta?.lockedAt === 'string' ? doc.meta.lockedAt : undefined,
  };
}
