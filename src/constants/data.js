export const DEFAULT_PRAYERS = [
  { id: 'fajr', name: 'الفجر', time: '05:05 ص' },
  { id: 'dhuhr', name: 'الظهر', time: '11:50 ص' },
  { id: 'asr', name: 'العصر', time: '02:38 م' },
  { id: 'maghrib', name: 'المغرب', time: '04:58 م' },
  { id: 'isha', name: 'العشاء', time: '06:20 م' },
];

export const DEFAULT_EXTRA_WORSHIP = [
  { id: 'adhkar_m', name: 'أذكار الصباح' },
  { id: 'adhkar_e', name: 'أذكار المساء' },
  { id: 'quran', name: 'الورد اليومي للقرآن' },
  { id: 'witr', name: 'صلاة الوتر / قيام' },
];

export const WEEK_DAYS = [
  { id: 'sat', label: 'السبت', labelKey: 'weekday.sat' },
  { id: 'sun', label: 'الأحد', labelKey: 'weekday.sun' },
  { id: 'mon', label: 'الإثنين', labelKey: 'weekday.mon' },
  { id: 'tue', label: 'الثلاثاء', labelKey: 'weekday.tue' },
  { id: 'wed', label: 'الأربعاء', labelKey: 'weekday.wed' },
  { id: 'thu', label: 'الخميس', labelKey: 'weekday.thu' },
  { id: 'fri', label: 'الجمعة', labelKey: 'weekday.fri' },
];

export const MOOD_OPTIONS = [
  { id: 'great', labelKey: 'mood.great' },
  { id: 'good', labelKey: 'mood.good' },
  { id: 'normal', labelKey: 'mood.normal' },
  { id: 'tired', labelKey: 'mood.tired' },
];

export const EGYPT_CITIES = [
  { id: 'Cairo', label: 'القاهرة', labelKey: 'city.Cairo' },
  { id: 'Port Said', label: 'بورسعيد', labelKey: 'city.PortSaid' },
  { id: 'Alexandria', label: 'الإسكندرية', labelKey: 'city.Alexandria' },
  { id: 'Giza', label: 'الجيزة', labelKey: 'city.Giza' },
  { id: 'Mansoura', label: 'المنصورة', labelKey: 'city.Mansoura' },
  { id: 'Tanta', label: 'طنطا', labelKey: 'city.Tanta' },
  { id: 'Ismailia', label: 'الإسماعيلية', labelKey: 'city.Ismailia' },
  { id: 'Suez', label: 'السويس', labelKey: 'city.Suez' },
  { id: 'Damietta', label: 'دمياط', labelKey: 'city.Damietta' },
  { id: 'Asyut', label: 'أسيوط', labelKey: 'city.Asyut' },
  { id: 'Luxor', label: 'الأقصر', labelKey: 'city.Luxor' },
  { id: 'Aswan', label: 'أسوان', labelKey: 'city.Aswan' },
];

export const DAILY_TIPS = [
  'ابدأ يومك بأصعب مهمة لمدة 20 دقيقة فقط قبل ما تفتح السوشيال ميديا.',
  'الاستمرارية في القليل أحسن بكتير من الحماس المؤقت في الكثير.',
  'قسّم أي هدف كبير لخطوات صغيرة تخلص في أقل من نصف ساعة.',
  'نومك بدري هو الوقود الحقيقي لتركيزك وإنتاجيتك بكره.',
  'راجع مصروفاتك آخر كل يوم في دقيقتين عشان تتحكم في فلوسك.',
  'لو وقعت في عادة سيئة، ما تهدش اليوم كله؛ ارجع فوراً من اللحظة دي.',
  'ركّز على أولوية واحدة مهمة النهارده بدل ما تشتت نفسك في 10 مهام.',
  'شرب المياه كويس بيفرق جداً في نشاط المخ وتقليل الصداع والإرهاق.',
  'خصص 15 دقيقة يومياً للتعلم أو القراءة؛ آخر السنة هتلاقي فرق ضخم.',
  'الصلاة في وقتها بتنظم يومك تلقائياً وتفصل بين فترات الشغل.',
  'اكتب أفكارك ومهامك بره دماغك عشان عقلك يفضى للتنفيذ.',
  'كافئ نفسك بعد كل أسبوع التزام عشان تحافظ على دافعك.',
];

const RIDDLES_BY_LEVEL = {
  easy: [
    { q: 'ما هو الشيء الذي كلما أخذت منه كبر؟', answers: ['الحفرة', 'حفرة'], hint: 'موجودة في الأرض' },
    { q: 'له أسنان ولا يعض، ما هو؟', answers: ['المشط', 'مشط'], hint: 'بنستخدمه للشعر' },
    { q: 'ما هو الشيء الذي يكتب ولا يقرأ؟', answers: ['القلم', 'قلم'], hint: 'أداة كتابة' },
    { q: 'شيء له عين واحدة ولا يرى، ما هو؟', answers: ['الإبرة', 'ابرة', 'إبرة'], hint: 'تُستخدم في الخياطة' },
    { q: 'ما هو البيت الذي ليس فيه أبواب ولا نوافذ؟', answers: ['بيت الشعر', 'الشعر'], hint: 'في الأدب العربي' },
    { q: 'شيء تحمله ويحملك في نفس الوقت، ما هو؟', answers: ['الحذاء', 'حذاء', 'الجزمة'], hint: 'تلبسه في قدمك' },
    { q: 'ما هو الشيء الذي يقرصك ولا تراه؟', answers: ['الجوع', 'جوع', 'البرد'], hint: 'إحساس في البطن' },
  ],
  medium: [
    { q: 'يمشي بلا أرجل ويبكي بلا عيون، ما هو؟', answers: ['السحاب', 'السحابة', 'سحاب', 'سحابة'], hint: 'في السماء وينزل المطر' },
    { q: 'يتكلم كل لغات العالم ولا يرى ولا يسمع، ما هو؟', answers: ['الصدى', 'صدى الصوت', 'صدى'], hint: 'في الجبال والأماكن الفارغة' },
    { q: 'أخت خالك وليست خالتك، من هي؟', answers: ['أمي', 'امي', 'الأم', 'امك'], hint: 'أقرب إنسانة ليك' },
    { q: 'ما هو الشيء الذي يدور حول البيت دون أن يتحرك؟', answers: ['السور', 'الحائط', 'الجدار'], hint: 'يحيط بالمنزل' },
    { q: 'تاجر إذا فقعت عينه طار، من هو؟', answers: ['العطار', 'عطار'], hint: 'احذف حرف العين' },
    { q: 'ما هو الشيء الذي كلما زاد نقص؟', answers: ['العمر', 'عمر'], hint: 'يزيد كل سنة' },
    { q: 'يسير بلا قدمين ولا يدخل إلا بالأذنين، ما هو؟', answers: ['الصوت', 'صوت'], hint: 'تسمعه' },
  ],
  hard: [
    { q: 'ما هو الشيء الذي إذا وضعته في الثلاجة لا يبرد؟', answers: ['الفلفل', 'الفلفل الحار', 'الشطة', 'فلفل'], hint: 'طعمه حار' },
    { q: 'شيء تشتريه بالغالي ولما تستخدمه ترميه، ما هو؟', answers: ['الفحم', 'فحم'], hint: 'بنولع فيه' },
    { q: 'رقم إذا ضربته في نفسه وأضفت إليه نفسه أصبح 30؟', answers: ['5', '٥', 'خمسة'], hint: '5 × 5 + 5' },
    { q: 'ما هو الشيء الذي يرى كل شيء وليس له عيون؟', answers: ['المرآة', 'المراية', 'مرآة'], hint: 'تقف أمامها كل يوم' },
    { q: 'كلمة من 5 حروف إذا حذفت أول حرفين بقي حرف، ما هي؟', answers: ['فراشة', 'كلمة'], hint: 'كلمة + حروف' },
    { q: 'إذا كان سعيد على يمين محمد، وجابر على يمين سعيد، فمن في الوسط؟', answers: ['سعيد'], hint: 'رتبهم من اليمين لليسار' },
  ],
};

function build100Riddles(baseList, level) {
  const list = [...baseList];
  let i = 0;
  while (list.length < 100) {
    i += 1;
    if (level === 'easy') {
      const type = i % 4;
      if (type === 0) {
        const start = 2 + (i % 9);
        const step = 2 + (i % 5);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        const ans = String(start + step * 4);
        list.push({
          q: `أكمل النمط التالي: ${seq.join(' ، ')} ، ...؟`,
          answers: [ans],
          hint: `كل مرة بنزود ${step}`,
        });
      } else if (type === 1) {
        const price = 3 + (i % 7);
        const qty = 2 + (i % 4);
        const targetQty = qty + 2;
        list.push({
          q: `لو ${qty} أقلام سعرهم ${qty * price} جنيه، يبقى ${targetQty} أقلام بكام؟`,
          answers: [String(targetQty * price)],
          hint: `سعر القلم الواحد ${price} جنيه`,
        });
      } else if (type === 2) {
        const words = ['مدرسة', 'مستشفى', 'كمبيوتر', 'مكتبة', 'تليفون', 'برنامج', 'طائرة', 'سيارة', 'جامعة', 'حديقة'];
        const w = words[i % words.length];
        list.push({
          q: `كم عدد حروف كلمة "${w}"؟`,
          answers: [String(w.length)],
          hint: 'عدّ الحروف بدقة',
        });
      } else {
        const base = 10 + (i % 15);
        const half = base * 2;
        list.push({
          q: `عدد إذا أضفت له نفسه كان الناتج ${half}، ما هو العدد؟`,
          answers: [String(base)],
          hint: `اقسم ${half} على 2`,
        });
      }
    } else if (level === 'medium') {
      const type = i % 4;
      if (type === 0) {
        const a = 2 + (i % 5);
        const seq = [a, a * 2, a * 4, a * 8];
        list.push({
          q: `أكمل المتتالية: ${seq.join(' ، ')} ، ...؟`,
          answers: [String(a * 16)],
          hint: 'كل رقم ضعف اللي قبله',
        });
      } else if (type === 1) {
        const ageSon = 6 + (i % 8);
        const ageFather = ageSon * 3;
        const years = 4 + (i % 5);
        list.push({
          q: `عمر الابن ${ageSon} سنوات وعمر الأب ${ageFather} سنة، كم سيكون عمر الأب بعد ${years} سنوات؟`,
          answers: [String(ageFather + years)],
          hint: `اجمع ${years} على عمر الأب الحالي`,
        });
      } else if (type === 2) {
        const mins = (2 + (i % 6)) * 15;
        const hrs = Math.floor(mins / 60);
        const rem = mins % 60;
        list.push({
          q: `كم دقيقة في ${hrs > 0 ? `${hrs} ساعة` : ''}${hrs > 0 && rem > 0 ? ' و ' : ''}${rem > 0 ? `${rem} دقيقة` : ''}؟`,
          answers: [String(mins)],
          hint: 'الساعة فيها 60 دقيقة',
        });
      } else {
        const x = 4 + (i % 12);
        const res = x * 3 + 5;
        list.push({
          q: `عدد إذا ضربته في 3 وأضفت 5 أصبح الناتج ${res}، ما هو؟`,
          answers: [String(x)],
          hint: `اطرح 5 ثم اقسم على 3`,
        });
      }
    } else {
      const type = i % 3;
      if (type === 0) {
        const a = 1 + (i % 6);
        const seq = [a, a + 2, a + 6, a + 12, a + 20];
        list.push({
          q: `ما الرقم الناقص في السلسلة: ${seq.join(' ، ')} ، ...؟`,
          answers: [String(a + 30)],
          hint: 'الفرق يزيد بمقدار 2 كل مرة (+2، +4، +6، +8، +10)',
        });
      } else if (type === 1) {
        const n = 3 + (i % 10);
        const res = n * n + n;
        list.push({
          q: `عدد موجب إذا ضربته في نفسه وأضفت إليه نفسه كان الناتج ${res}، ما هو؟`,
          answers: [String(n)],
          hint: 'جرب تربيع رقم صغير وإضافته لنفسه',
        });
      } else {
        const speed = 40 + (i % 5) * 10;
        const hours = 2 + (i % 4);
        list.push({
          q: `سيارة تسير بسرعة ${speed} كم/ساعة، كم كيلومتر تقطع في ${hours} ساعات ونصف؟`,
          answers: [String(speed * (hours + 0.5))],
          hint: 'المسافة = السرعة × الزمن',
        });
      }
    }
  }
  return list;
}

export const FULL_RIDDLES_BY_LEVEL = {
  easy: build100Riddles(RIDDLES_BY_LEVEL.easy, 'easy'),
  medium: build100Riddles(RIDDLES_BY_LEVEL.medium, 'medium'),
  hard: build100Riddles(RIDDLES_BY_LEVEL.hard, 'hard'),
};

export const BASIC_HABITS = [
  {
    id: 'basic_water',
    title: 'شرب 2 لتر مياه يومياً',
    category: 'صحة',
    time: 'طوال اليوم',
    streak: 0,
    subHabits: [
      { id: 'sw1', title: 'كوب مياه على الريق', done: false },
      { id: 'sw2', title: 'لتر قبل العصر', done: false },
    ],
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_quran',
    title: 'الورد اليومي من القرآن',
    category: 'عبادة',
    time: '05:30 ص',
    streak: 0,
    subHabits: [{ id: 'sq1', title: 'قراءة صفحتين بتدبر', done: false }],
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_sport',
    title: 'نشاط بدني أو مشي 20 دقيقة',
    category: 'صحة',
    time: '06:00 م',
    streak: 0,
    subHabits: [
      { id: 'ss1', title: 'تسخين 5 دقائق', done: false },
      { id: 'ss2', title: 'مشي أو تمرين 15 دقيقة', done: false },
    ],
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_read',
    title: 'قراءة أو تعلم 15 دقيقة',
    category: 'تطوير',
    time: '09:00 م',
    streak: 0,
    subHabits: [],
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_sleep',
    title: 'النوم بدري (قبل 12 ليلاً)',
    category: 'صحة',
    time: '11:30 م',
    streak: 0,
    subHabits: [],
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
];

// ── صوت الإنجاز: تِك قصير ونضيف + هزة خفيفة على الموبايل ──
const SOUND_MUTED_KEY = 'masar_sound_muted';
let sharedAudioCtx = null;

export function getSoundMuted() {
  try {
    return localStorage.getItem(SOUND_MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(SOUND_MUTED_KEY, muted ? '1' : '0');
  } catch {
    // التخزين المحلي ممكن يكون مقفول
  }
}

function getAudioContext() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

// لازم تتنادى جوه أول لمسة/ضغطة من المستخدم (شرط iOS Safari)
export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    // نغمة صامتة قصيرة عشان نفتح الصوت على iOS
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.01);
  } catch {
    // تجاهل
  }
}

function vibrate(ms) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // بعض المتصفحات بترفض الاهتزاز
  }
}

// نغمة الإنجاز الأصلية للتطبيق (C5 - E5 - G5) — رجّعناها زي ما كانت
export function playSuccessSound() {
  vibrate(12);
  if (getSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime + 0.001;
    const master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.19);
    });
  } catch {
    // تجاهل لو المتصفح منع الصوت
  }
}

export function getTodayDayId() {
  const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[new Date().getDay()] || 'sat';
}

export function getTodayDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function getDailyTip() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return {
    dayOfYear,
    text: DAILY_TIPS[dayOfYear % DAILY_TIPS.length],
  };
}

export function normalizeArabicDigits(str) {
  const map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  return str.replace(/[٠-٩]/g, (d) => map[d]).replace(/\s+/g, '');
}

// Accurate, concrete AI goal breakdown based on goal specifics
export function generateSmartGoalSteps(title, area, lang = storedLanguage()) {
  if (lang === 'en') return generateSmartGoalStepsEn(title, area);
  const lower = title.toLowerCase();
  if (/قرآن|حفظ|مصحف/.test(lower)) {
    return [
      { id: 'st1', title: 'الربع الأول (شهور 1-3): حفظ 7.5 أجزاء بمعدل صفحتين يومياً + مراجعة أسبوعية', done: false },
      { id: 'st2', title: 'الربع الثاني (شهور 4-6): إتمام 15 جزءاً وتثبيت النصف الأول من القرآن', done: false },
      { id: 'st3', title: 'الربع الثالث (شهور 7-9): حفظ الأجزاء من 16 إلى 23 مع ورد مراجعة يومي', done: false },
      { id: 'st4', title: 'الربع الرابع (شهور 10-12): إتمام حفظ الـ 30 جزءاً ومراجعة الختمة كاملة', done: false },
    ];
  }
  if (/صلاة|دين|عباد/.test(lower) || area === 'الدين والعبادات') {
    return [
      { id: 'st1', title: `الخطوة 1: تثبيت ميعاد يومي ثابت لـ «${title}» بدون تأجيل`, done: false },
      { id: 'st2', title: 'الخطوة 2: الالتزام بـ 30 يوماً متواصلة مع تقييم كل جمعة', done: false },
      { id: 'st3', title: 'الخطوة 3: إضافة السنن والأذكار المرتبطة بها في منتصف السنة', done: false },
      { id: 'st4', title: 'الخطوة 4: ترسيخ العبادة كعادة دائمة طوال السنة', done: false },
    ];
  }
  if (/فلوس|مال|ادخار|مبلغ|جنيه|دولار|شغل|مشروع|بيع/.test(lower) || area === 'المال والادخار' || area === 'الشغل والمشاريع') {
    return [
      { id: 'st1', title: `الربع الأول: تحديد الرقم المستهدف لـ «${title}» وتقسيمه على 12 شهراً`, done: false },
      { id: 'st2', title: 'الربع الثاني: تنفيذ أول 3 أشهر من التوفير أو المبيعات وتقليل المصاريف غير الضرورية', done: false },
      { id: 'st3', title: 'الربع الثالث: تطوير مهارة أو قناة دخل إضافية للوصول لـ 75% من الهدف', done: false },
      { id: 'st4', title: 'الربع الرابع: إقفال الـ 25% المتبقية والوصول للهدف المالي بالكامل', done: false },
    ];
  }
  if (/وزن|رياض|جيم|صحة|جري|تخسيس/.test(lower) || area === 'الصحة واللياقة') {
    return [
      { id: 'st1', title: 'الشهر 1-3: 3 أيام تمرين أسبوعياً + ضبط النوم وشرب 2 لتر مياه', done: false },
      { id: 'st2', title: 'الشهر 4-6: رفع شدة التمرين وتقليل السكريات لتحقيق 50% من الهدف', done: false },
      { id: 'st3', title: 'الشهر 7-9: الوصول لـ 75% من الوزن أو اللياقة المطلوبة', done: false },
      { id: 'st4', title: 'الشهر 10-12: تثبيت النتيجة النهائية والحفاظ على النظام الصحي', done: false },
    ];
  }
  return [
    { id: 'st1', title: `الربع الأول: تعلم الأساسيات وتحديد خطة العمل لـ «${title}»`, done: false },
    { id: 'st2', title: 'الربع الثاني: تطبيق عملي أسبوعي والوصول لـ 50% من الإنجاز', done: false },
    { id: 'st3', title: 'الربع الثالث: معالجة نقاط الضعف والوصول لـ 75%', done: false },
    { id: 'st4', title: 'الربع الرابع: المراجعة الشاملة وإتمام الهدف بنسبة 100%', done: false },
  ];
}

export function createEmptyUserData() {
  return {
    profile: { bio: '', avatar: '' },
    // نسخة جديدة كل مرة: العادات الافتراضية بتتحفظ مع بيانات المستخدم، فلو مسحها أو عدّلها مش ترجع تاني
    habits: seedHabitsFor(storedLanguage()).map((h) => ({
      ...h,
      subHabits: (h.subHabits || []).map((sub) => ({ ...sub })),
      week: { ...h.week },
    })),
    badHabits: [],
    // أبطلها: علامة كل يوم في جدول الشهر لكل عادة {habitId: {'YYYY-MM-DD': 'clean'|'slip'}}
    badHabitDays: {},
    // الرصيد مخفي أول مرة لحد ما يفتحه، والاختيار بيتحفظ مع بياناته
    hideBalance: true,
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    // صلوات كل يوم لوحدها: الصلوات القديمة كانت بلا تاريخ فكانت بتفضل معلّمة لبكرة
    prayersByDay: {},
    extraWorship: seedWorshipFor(storedLanguage()).map((w) => ({ ...w, done: false })),
    workTasks: [],
    notes: [],
    setupDone: false,
    goals: { daily: [], weekly: [], monthly: [], yearly: [] },
    monthlyPlans: {},
    calendarLogs: {},
    activityDays: {},
    transactionsByMonth: { [getCurrentMonthKey()]: [] },
    dailyCheckIn: { mood: 'good', energy: 7, focusNote: '' },
    // المزاج والتركيز لكل يوم لوحده، زي الصلوات
    moodByDay: {},
    // المتصدرون: المستوى الحالي وظهوره في الدوري
    leagueTier: 0,
    showInLeaderboard: true,
    brainScore: 0,
  brainProgress: {
    math: { easy: 0, medium: 0, hard: 0 },
    memory: { 1: 0, 2: 0, 3: 0, 4: 0 },
    riddle: { easy: 0, medium: 0, hard: 0 },
  },
    city: 'Cairo',
  };
}


function format12Hour(time24) {
  if (!time24) return '--:--';
  const clean = time24.split(' ')[0];
  const [hStr, mStr] = clean.split(':');
  let h = parseInt(hStr, 10);
  if (isNaN(h)) return time24;
  const suffix = h >= 12 ? 'م' : 'ص';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${mStr} ${suffix}`;
}


// ── English content (shown when the interface language is English) ──────────
// Arabic riddles are Arabic wordplay, so English users get their own set. Answers carry no spaces
// because the answer check removes all whitespace from what the user types.
const storedLanguage = () => {
  try { return localStorage.getItem('masar:lang') === 'en' ? 'en' : 'ar'; } catch { return 'ar'; }
};

export const DAILY_TIPS_EN = [
  'Start your day with the hardest task for just 20 minutes before opening social media.',
  'Small steady effort beats a burst of enthusiasm for something big.',
  'Split any big goal into small steps that take under half an hour.',
  'Sleeping early is the real fuel for tomorrow\'s focus and output.',
  'Review your spending for two minutes at the end of each day to stay in control.',
  'If you slip on a bad habit, do not write off the whole day. Get back on track right away.',
  'Focus on one important priority today instead of scattering yourself over 10 tasks.',
  'Drinking enough water makes a big difference to focus, headaches and tiredness.',
  'Set aside 15 minutes a day for learning or reading. By the end of the year the gap is huge.',
  'Praying on time organises your day and separates your work blocks.',
  'Write your thoughts and tasks down so your mind is free to act.',
  'Reward yourself after each week of commitment to keep your motivation up.',
];

export function getDailyTipFor(lang) {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  const list = lang === 'en' ? DAILY_TIPS_EN : DAILY_TIPS;
  return { dayOfYear, text: list[dayOfYear % list.length] };
}

const RIDDLES_EN = {
  easy: [
    { q: 'What gets bigger the more you take away from it?', answers: ['hole', 'ahole', 'thehole'], hint: 'It is in the ground' },
    { q: 'It has teeth but cannot bite. What is it?', answers: ['comb', 'acomb', 'thecomb'], hint: 'You use it on your hair' },
    { q: 'What writes but cannot read?', answers: ['pen', 'pencil', 'apen', 'apencil'], hint: 'A writing tool' },
    { q: 'It has one eye but cannot see. What is it?', answers: ['needle', 'aneedle', 'theneedle'], hint: 'Used for sewing' },
    { q: 'What has keys but cannot open a single lock?', answers: ['piano', 'keyboard', 'apiano', 'akeyboard'], hint: 'You can play music on it' },
    { q: 'What carries you while you carry it?', answers: ['shoes', 'shoe', 'ashoe', 'theshoes'], hint: 'You wear them on your feet' },
    { q: 'What bites you but you cannot see it?', answers: ['hunger', 'cold', 'thecold', 'hungry'], hint: 'A feeling in your stomach' },
  ],
  medium: [
    { q: 'It walks without legs and cries without eyes. What is it?', answers: ['cloud', 'acloud', 'clouds'], hint: 'In the sky, and rain falls from it' },
    { q: 'It speaks every language but cannot hear or see. What is it?', answers: ['echo', 'anecho', 'theecho'], hint: 'In mountains and empty places' },
    { q: 'What goes all the way around the house without moving?', answers: ['wall', 'fence', 'thewall', 'afence'], hint: 'It surrounds the home' },
    { q: 'What has a neck but no head?', answers: ['bottle', 'abottle', 'thebottle'], hint: 'You drink from it' },
    { q: 'What gets wetter the more it dries?', answers: ['towel', 'atowel', 'thetowel'], hint: 'It hangs in the bathroom' },
    { q: 'I go up every year but never come down. What am I?', answers: ['age', 'myage', 'yourage'], hint: 'It grows with each birthday' },
    { q: 'It travels without feet and only enters through the ears. What is it?', answers: ['sound', 'asound', 'voice'], hint: 'You hear it' },
  ],
  hard: [
    { q: 'What can you put in the fridge that never gets cold?', answers: ['pepper', 'chili', 'chilli', 'hotpepper', 'chilipepper'], hint: 'Its taste is hot' },
    { q: 'You buy it at a high price and burn it up when you use it. What is it?', answers: ['coal', 'charcoal', 'acoal'], hint: 'We set it on fire' },
    { q: 'A number multiplied by itself, plus itself, gives 30. What is it?', answers: ['5', 'five'], hint: '5 x 5 + 5' },
    { q: 'What shows you everything but has no eyes?', answers: ['mirror', 'amirror', 'themirror'], hint: 'You stand in front of it every day' },
    { q: 'What word becomes shorter when you add two letters to it?', answers: ['short'], hint: 'It is about length' },
    { q: 'If Sam is to the right of Mark, and Jack is to the right of Sam, who is in the middle?', answers: ['sam'], hint: 'Line them up from left to right' },
  ],
};

function buildEnRiddles(baseList, level) {
  const list = [...baseList];
  let i = 0;
  while (list.length < 100) {
    i += 1;
    if (level === 'easy') {
      const type = i % 4;
      if (type === 0) {
        const start = 2 + (i % 9); const step = 2 + (i % 5);
        const seq = [start, start + step, start + step * 2, start + step * 3];
        list.push({ q: `Complete the pattern: ${seq.join(', ')}, ...?`, answers: [String(start + step * 4)], hint: `Add ${step} each time` });
      } else if (type === 1) {
        const price = 3 + (i % 7); const qty = 2 + (i % 4); const targetQty = qty + 2;
        list.push({ q: `If ${qty} pens cost ${qty * price} pounds, how much do ${targetQty} pens cost?`, answers: [String(targetQty * price)], hint: `One pen costs ${price} pounds` });
      } else if (type === 2) {
        const words = ['school', 'hospital', 'computer', 'library', 'telephone', 'program', 'airplane', 'garden', 'university', 'bicycle'];
        const w = words[i % words.length];
        list.push({ q: `How many letters are in the word "${w}"?`, answers: [String(w.length)], hint: 'Count the letters carefully' });
      } else {
        const base = 10 + (i % 15); const half = base * 2;
        list.push({ q: `A number plus itself gives ${half}. What is the number?`, answers: [String(base)], hint: `Divide ${half} by 2` });
      }
    } else if (level === 'medium') {
      const type = i % 4;
      if (type === 0) {
        const a = 2 + (i % 5); const seq = [a, a * 2, a * 4, a * 8];
        list.push({ q: `Complete the sequence: ${seq.join(', ')}, ...?`, answers: [String(a * 16)], hint: 'Each number is double the one before' });
      } else if (type === 1) {
        const ageSon = 6 + (i % 8); const ageFather = ageSon * 3; const years = 4 + (i % 5);
        list.push({ q: `The son is ${ageSon} and the father is ${ageFather}. How old will the father be in ${years} years?`, answers: [String(ageFather + years)], hint: `Add ${years} to the father's age now` });
      } else if (type === 2) {
        const mins = (2 + (i % 6)) * 15; const hrs = Math.floor(mins / 60); const rem = mins % 60;
        list.push({ q: `How many minutes are in ${hrs > 0 ? `${hrs} hour${hrs > 1 ? 's' : ''}` : ''}${hrs > 0 && rem > 0 ? ' and ' : ''}${rem > 0 ? `${rem} minutes` : ''}?`, answers: [String(mins)], hint: 'An hour has 60 minutes' });
      } else {
        const x = 4 + (i % 12); const res = x * 3 + 5;
        list.push({ q: `A number times 3 plus 5 gives ${res}. What is it?`, answers: [String(x)], hint: 'Subtract 5, then divide by 3' });
      }
    } else {
      const type = i % 3;
      if (type === 0) {
        const a = 1 + (i % 6); const seq = [a, a + 2, a + 6, a + 12, a + 20];
        list.push({ q: `What is the next number in the series: ${seq.join(', ')}, ...?`, answers: [String(a + 30)], hint: 'The gap grows by 2 each time (+2, +4, +6, +8, +10)' });
      } else if (type === 1) {
        const n = 3 + (i % 10); const res = n * n + n;
        list.push({ q: `A positive number multiplied by itself, plus itself, gives ${res}. What is it?`, answers: [String(n)], hint: 'Try squaring a small number and adding it to itself' });
      } else {
        const speed = 40 + (i % 5) * 10; const hours = 2 + (i % 4);
        list.push({ q: `A car drives at ${speed} km/h. How many kilometres does it cover in ${hours} and a half hours?`, answers: [String(speed * (hours + 0.5))], hint: 'Distance = speed x time' });
      }
    }
  }
  return list;
}

export const FULL_RIDDLES_EN_BY_LEVEL = {
  easy: buildEnRiddles(RIDDLES_EN.easy, 'easy'),
  medium: buildEnRiddles(RIDDLES_EN.medium, 'medium'),
  hard: buildEnRiddles(RIDDLES_EN.hard, 'hard'),
};

const BASIC_HABITS_EN = [
  { id: 'basic_water', title: 'Drink 2 litres of water daily', category: 'صحة', time: 'All day', subHabits: [{ id: 'sw1', title: 'A glass of water on an empty stomach', done: false }, { id: 'sw2', title: 'One litre before the afternoon prayer', done: false }] },
  { id: 'basic_quran', title: 'Daily Quran portion', category: 'عبادة', time: '05:30 AM', subHabits: [{ id: 'sq1', title: 'Read two pages with reflection', done: false }] },
  { id: 'basic_sport', title: '20 minutes of exercise or walking', category: 'صحة', time: '06:00 PM', subHabits: [{ id: 'ss1', title: '5 minutes of warm-up', done: false }, { id: 'ss2', title: '15 minutes of walking or training', done: false }] },
  { id: 'basic_read', title: 'Read or learn for 15 minutes', category: 'تطوير', time: '09:00 PM', subHabits: [] },
  { id: 'basic_sleep', title: 'Sleep early (before midnight)', category: 'صحة', time: '11:30 PM', subHabits: [] },
].map((h) => ({ ...h, streak: 0, week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false } }));

const DEFAULT_EXTRA_WORSHIP_EN = [
  { id: 'adhkar_m', name: 'Morning adhkar' },
  { id: 'adhkar_e', name: 'Evening adhkar' },
  { id: 'quran', name: 'Daily Quran portion' },
  { id: 'witr', name: 'Witr / night prayer' },
];

export function generateSmartGoalStepsEn(title, area) {
  const lower = title.toLowerCase();
  const steps = (list) => list.map((text, index) => ({ id: `st${index + 1}`, title: text, done: false }));
  if (/quran|memori[sz]e|prayer|faith|worship/.test(lower) || area === 'الدين والعبادات') {
    return steps([
      `Step 1: Fix a set daily time for "${title}" with no postponing`,
      'Step 2: Keep it up for 30 days in a row, with a review every Friday',
      'Step 3: Add the related extra practices around the middle of the year',
      'Step 4: Make it a permanent habit for the rest of the year',
    ]);
  }
  if (/money|save|saving|income|business|work|project|sell|\$|pound|dollar/.test(lower) || area === 'المال والادخار' || area === 'الشغل والمشاريع') {
    return steps([
      `Quarter 1: Set the target number for "${title}" and divide it over 12 months`,
      'Quarter 2: Complete the first 3 months of saving or sales and cut unnecessary spending',
      'Quarter 3: Build a skill or an extra income source to reach 75% of the goal',
      'Quarter 4: Close the remaining 25% and reach the full goal',
    ]);
  }
  if (/weight|fitness|gym|health|run|workout|diet/.test(lower) || area === 'الصحة واللياقة') {
    return steps([
      'Months 1-3: 3 workouts a week, fix your sleep and drink 2 litres of water',
      'Months 4-6: Raise the training intensity and cut sugar to reach 50% of the goal',
      'Months 7-9: Reach 75% of the target weight or fitness',
      'Months 10-12: Lock in the final result and keep the healthy routine',
    ]);
  }
  return steps([
    `Quarter 1: Learn the basics and set a plan for "${title}"`,
    'Quarter 2: Practise weekly and reach 50% of the goal',
    'Quarter 3: Work on weak points and reach 75%',
    'Quarter 4: Review everything and complete the goal at 100%',
  ]);
}

// Seeds for a brand-new account follow the language chosen on this device. Once saved they are the user's own data.
export const seedHabitsFor = (lang) => (lang === 'en' ? BASIC_HABITS_EN : BASIC_HABITS);
export const seedWorshipFor = (lang) => (lang === 'en' ? DEFAULT_EXTRA_WORSHIP_EN : DEFAULT_EXTRA_WORSHIP);
export const currentSeedLanguage = storedLanguage;
