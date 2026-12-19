/**
 * تحليل الرسائل المالية وكشوف الحساب — كله في المتصفح، مفيش أي إرسال لأي سيرفر.
 *
 * مدعوم:
 *  1) لصق نص رسالة تحويل/دفع (بنك، إنستاباي، محفظة موبايل) → المبلغ + النوع + طريقة الدفع.
 *  2) ملف كشف حساب CSV/TSV (أو نص مفصول بفواصل) → قائمة حركات.
 *
 * مش مدعوم عن قصد: قراءة رسائل الموبايل تلقائيًا (مستحيل من متصفح)، و PDF/صور كشوف
 * (محتاجة مكتبة قراءة PDF أو OCR — بتتضاف بس لو احتجناها).
 */

const AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };

const latinDigits = (input) => String(input || '')
  .replace(/[٠-٩]/g, (d) => AR_DIGITS[d])
  .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));

export function normalizeDigits(input) {
  return latinDigits(input).replace(/[٬,\s](?=\d{3}\b)/g, '');
}

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'كاش', labelKey: 'finance.method.cash' },
  { id: 'transfer', label: 'تحويل', labelKey: 'finance.method.transfer' },
  { id: 'card', label: 'كارت', labelKey: 'finance.method.card' },
];

const METHOD_RULES = [
  {
    id: 'transfer',
    re: /إنستاباي|انستاباي|انستا\s*باي|instapay|تحويل|حوالة|فودافون\s*كاش|فودافون\s* Cash|محفظة|wallet|فوري|fawry|ويسترن|western|أوبن\s*سي|opensooq|بينانس|binance|محفظتك/i,
  },
  {
    id: 'card',
    re: /فيزا|كارت|بطاقة|ماستر|مستر\s*كارد|ميزة|meza|visa|master\s*card|card|apple\s*pay|google\s*pay|دفع\s*إلكتروني|أونلاين|online/i,
  },
  { id: 'cash', re: /كاش|نقد|نقدي|cash|من\s*إيدك|في\s*إيدي/i },
];

const INCOME_RULES = /استلمت|استلم|وارد|وارد\s*لك|إيداع|ايداع|تم\s*إضافة|تم\s*اضافة|أضيف|اضيف|راتب|دخل|مكسب|ربحت|قبضت|credit|received|deposit|refund|income|incoming|استرداد|مرتجع/i;
const EXPENSE_RULES = /دفعت|خصم|مدين|سداد|سددت|شراء|اشتريت|حولت|تحويل\s*إلى|transfer\s*to|paid|debit|سحب|سحبت|فاتورة|اشتراك|قسط/i;
// كلمة النوع في تصدير كشف الحساب، عربي وإنجليزي: صف مكتوب فيه income لازم يتحسب دخل.
const CREDIT_TYPE = /دائن|إيداع|ايداع|وارد|دخل|credit|income|deposit|received|refund|استرداد/i;

// Transaction wording about the amount takes priority over secondary terms such as wallet fees.
function pickTransferType(raw) {
  const text = latinDigits(raw).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ');
  const received = /(?:^|[\s:،,.])(?:تم\s+)?(?:(?:ال)?استلام|استلمت|تلقيت)[\s:]+(?:(?:مبلغ|حوالة|تحويل|بقيمة|بقيمة مبلغ)\s+){0,3}\d/.exec(text);
  const explicitTransfer = /(?:^|[\s:،,.])(?:(?:تم\s+)?ال?تحويل\s+(?:(?:مبلغ|بقيمة)\s+){0,2}\d|تم\s+تحويل\s+(?:(?:مبلغ|بقيمة)\s+){0,2}\d|(?:تم\s+)?(?:ارسال|ارسلت|حولت)[^.،,؛]{0,65}\s+من\s+(?:رقم\s+)?محفظتك|transfer(?:red)?\s+(?:of\s+)?(?:[A-Z]{3}\s*)?(?:to|out)?\s*\d)/i.exec(text);
  const sent = /(?:^|[\s:،,.])(?:تم\s+)?(?:(?:ارسال|ارسلت|خصم|سحب|دفع|حولت)\s+(?:مبلغ\s+)?\d|تحويل[^.،,؛]{0,75}\s+من\s+(?:رقم\s+)?محفظتك)/.exec(text);
  const explicitlyReceived = received && !/(?:لم|لن|عدم|الغاء)\s*$/.test(text.slice(0, received.index + 1));
  const explicitlyMoved = explicitTransfer && !/(?:لم|لن|عدم|الغاء)\s*$/.test(text.slice(0, explicitTransfer.index + 1));
  if (explicitlyReceived && (!sent || received.index < sent.index) && (!explicitlyMoved || received.index < explicitTransfer.index)) return 'income';
  if (explicitlyMoved && (!sent || explicitTransfer.index <= sent.index)) return 'transfer';
  if (sent) return 'expense';
  return INCOME_RULES.test(raw) && !EXPENSE_RULES.test(raw) ? 'income' : 'expense';
}

function pickMethod(text) {
  for (const rule of METHOD_RULES) {
    if (rule.re.test(text)) return rule.id;
  }
  return 'cash';
}

function pickAmount(text) {
  const normalized = normalizeDigits(text);
  const withCurrency = normalized.match(/(\d+(?:\.\d{1,2})?)\s*(?:ج\.?م|جنيه|EGP|ريال|SAR|دولار|USD|AED|درهم)/i);
  const candidate = withCurrency ? withCurrency[1] : (normalized.match(/\d+(?:\.\d{1,2})?/) || [])[0];
  if (!candidate) return null;
  const value = parseFloat(candidate);
  return Number.isFinite(value) ? value : null;
}

function pickTitle(text, fallback) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  const merchant = cleaned.match(/(?:لدى|عند|من|إلى|الى)\s+([^,،.\n]{3,40})/);
  if (merchant) return merchant[1].trim();
  return cleaned.length > 60 ? `${cleaned.slice(0, 60)}…` : cleaned || fallback;
}

/**
 * تحليل رسالة مالية واحدة.
 * بيرجّع { ok, amount, type, method, title, reason }
 */
// Parsers return reasonCode (never display text). The UI maps it to finance.reason.<code>.
// Default titles are only a fallback; callers pass the titles for the active language.
const DEFAULT_TITLES = { income: 'وارد', transfer: 'تحويل صادر', expense: 'مصروف', statementRow: 'حركة من الكشف' };

export function parseTransferMessage(text, opts = {}) {
  const titles = { ...DEFAULT_TITLES, ...(opts.titles || {}) };
  const raw = String(text || '').trim();
  if (!raw) return { ok: false, reasonCode: 'emptyMessage' };
  const amount = pickAmount(raw);
  if (!amount || amount <= 0) return { ok: false, reasonCode: 'noAmount' };

  const type = pickTransferType(raw);
  const method = type === 'transfer' ? 'transfer' : pickMethod(raw);
  return {
    ok: true,
    amount,
    type,
    method,
    title: pickTitle(raw, titles[type] || titles.expense),
  };
}

// ── كشوف الحساب ─────────────────────────────────────────────

function detectDelimiter(line) {
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let bestCount = 0;
  for (const c of candidates) {
    const count = line.split(c).length - 1;
    if (count > bestCount) {
      best = c;
      bestCount = count;
    }
  }
  return best;
}

function splitLine(line, delimiter) {
  const cells = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else current += ch;
  }
  cells.push(current.trim());
  return cells;
}

const HEADER_ALIASES = {
  date: /^(date|التاريخ|تاريخ)$/i,
  description: /^(description|details|narrative|البيان|الوصف|التفاصيل|بيان|ملاحظات)$/i,
  amount: /^(amount|المبلغ|القيمة|قيمة)$/i,
  debit: /^(debit|debit\s*amount|withdrawal|مدين|خصم|المدفوع|الصادر)$/i,
  credit: /^(credit|credit\s*amount|deposit|money\s*in|دائن|إيداع|ايداع|الوارد|وارد)$/i,
  type: /^(type|transaction\s*type|النوع|نوع\s*الحركة)$/i,
};

function mapHeader(cells) {
  const map = {};
  cells.forEach((cell, idx) => {
    const clean = cell.replace(/["']/g, '').trim();
    for (const [key, re] of Object.entries(HEADER_ALIASES)) {
      if (re.test(clean) && map[key] === undefined) map[key] = idx;
    }
  });
  return map;
}

/**
 * تحليل كشف حساب نصي (CSV / TSV / نص مفصول بفواصل).
 * بيرجّع { ok, rows, skipped, reason, hasHeader }
 * كل صف: { title, amount, type, method, date }
 */
export function parseStatementCsv(text, opts = {}) {
  const rowTitle = (opts.titles && opts.titles.statementRow) || DEFAULT_TITLES.statementRow;
  const raw = String(text || '').replace(/\r\n?/g, '\n').trim();
  if (!raw) return { ok: false, rows: [], skipped: 0, reasonCode: 'emptyFile' };

  const lines = raw.split('\n').filter((l) => l.trim());
  if (!lines.length) return { ok: false, rows: [], skipped: 0, reasonCode: 'emptyFile' };

  const delimiter = detectDelimiter(lines[0]);
  const firstCells = splitLine(lines[0], delimiter);
  const header = mapHeader(firstCells);
  const hasHeader = Object.keys(header).length >= 2;
  const bodyLines = hasHeader ? lines.slice(1) : lines;

  const rows = [];
  let skipped = 0;

  bodyLines.forEach((line) => {
    const cells = splitLine(line, delimiter);
    if (!cells.length || cells.every((c) => !c)) return;

    let amount = null;
    let type = 'expense';
    let title = '';
    let date = '';

    if (hasHeader) {
      const get = (key) => (header[key] !== undefined ? cells[header[key]] || '' : '');
      title = get('description') || get('type') || rowTitle;
      date = get('date');
      const debit = pickAmount(get('debit'));
      const credit = pickAmount(get('credit'));
      if (debit) {
        amount = debit;
        type = 'expense';
      } else if (credit) {
        amount = credit;
        type = 'income';
      } else {
        const plain = pickAmount(get('amount'));
        if (plain) {
          amount = plain;
          const signCell = get('amount');
          type = /^-|\(\s*\d/.test(signCell) ? 'expense' : CREDIT_TYPE.test(get('type')) ? 'income' : 'expense';
        }
      }
    } else {
      // من غير هيدر: أول خلية تاريخ، أول خلية فيها مبلغ هي المبلغ، وأطول خلية نص هي الوصف
      const numbers = cells.map((c) => pickAmount(c)).filter((v) => v !== null);
      const dateCell = cells.find((c) => /\d{1,4}[\/.-]\d{1,2}[\/.-]\d{1,4}/.test(c));
      const textCells = cells.filter((c) => c && !pickAmount(c));
      date = dateCell || '';
      title = textCells.sort((a, b) => b.length - a.length)[0] || rowTitle;
      amount = numbers.length ? numbers[0] : null;
      const joined = cells.join(' ');
      if (INCOME_RULES.test(joined) && !EXPENSE_RULES.test(joined)) type = 'income';
    }

    if (!amount || amount <= 0) {
      skipped += 1;
      return;
    }

    rows.push({
      title: (title || rowTitle).slice(0, 80),
      amount,
      type,
      method: pickMethod(`${title} ${type === 'income' ? 'وارد' : ''}`),
      date: date || '',
    });
  });

  if (!rows.length) {
    return { ok: false, rows: [], skipped, hasHeader, reasonCode: 'noRows' };
  }
  return { ok: true, rows, skipped, hasHeader, delimiter };
}


// ── رسائل البنوك والمحافظ (مشاركة من برّه) ────────────────────

const CURRENCY_RULES = [
  { code: 'EGP', re: /EGP|ج\.?\s?م|جنيه|LE\b/i },
  { code: 'USD', re: /USD|\$|دولار/i },
  { code: 'SAR', re: /SAR|ريال\s*سعودي|ر\.?س/i },
  { code: 'AED', re: /AED|درهم/i },
];

function pickCurrency(text) {
  for (const rule of CURRENCY_RULES) if (rule.re.test(text)) return rule.code;
  return 'EGP';
}

function pickDate(text) {
  const normalized = normalizeDigits(text);
  let m = normalized.match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (m) {
    let [, d, mo, y] = m;
    if (y.length === 2) y = `20${y}`;
    const dd = String(d).padStart(2, '0');
    const mm = String(mo).padStart(2, '0');
    if (Number(dd) <= 31 && Number(mm) <= 12) return `${y}-${mm}-${dd}`;
  }
  m = normalized.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return new Date().toISOString().slice(0, 10);
}

function pickMerchant(text) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  const patterns = [
    /(?:at|لدى|عند)\s+([^,،.\n]{2,40})/i,
    /(?:من|from)\s+([^,،.\n]{2,40})/i,
    /(?:merchant|التاجر)\s*[:：]?\s*([^,،.\n]{2,40})/i,
  ];
  for (const re of patterns) {
    const m = clean.match(re);
    if (m && m[1]) {
      const value = m[1]
        .replace(/\s+(?:on|at|في|بتاريخ|بمبلغ|amount)\b.*$/i, '')
        .replace(/^[\s،,.\-:]+|[\s،,.\-:]+$/g, '')
        .trim();
      if (value.length >= 2) return value.slice(0, 60);
    }
  }
  return '';
}

/**
 * تحليل نص جاي من «المشاركة» في الموبايل (رسالة بنك/محفظة/إنستاباي).
 * بيرجّع دايماً النص الأصلي عشان المستخدم يعدّل بدل ما يضيع.
 */
export function parseSharedMessage(text, opts = {}) {
  const titles = { ...DEFAULT_TITLES, ...(opts.titles || {}) };
  const raw = String(text || '').trim();
  const base = parseTransferMessage(raw, opts);
  const amount = base.ok ? base.amount : pickAmount(raw);
  const type = base.type || pickTransferType(raw);
  return {
    ok: Boolean(base.ok || (amount && amount > 0)),
    raw,
    amount: amount || null,
    currency: pickCurrency(raw),
    type,
    method: base.method || (type === 'transfer' ? 'transfer' : 'cash'),
    merchant: pickMerchant(raw),
    title: pickMerchant(raw) || base.title || titles[type] || titles.expense,
    date: pickDate(raw),
    reasonCode: base.ok ? '' : base.reasonCode || 'noAmount',
  };
}
