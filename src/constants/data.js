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
  { id: 'sat', label: 'السبت' },
  { id: 'sun', label: 'الأحد' },
  { id: 'mon', label: 'الإثنين' },
  { id: 'tue', label: 'الثلاثاء' },
  { id: 'wed', label: 'الأربعاء' },
  { id: 'thu', label: 'الخميس' },
  { id: 'fri', label: 'الجمعة' },
];

export const MOOD_OPTIONS = [
  { id: 'great', label: 'ممتاز ومُنجز' },
  { id: 'good', label: 'رايق ومركز' },
  { id: 'normal', label: 'عادي' },
  { id: 'tired', label: 'مجهد شوية' },
];

export const EGYPT_CITIES = [
  { id: 'Cairo', label: 'القاهرة' },
  { id: 'Port Said', label: 'بورسعيد' },
  { id: 'Alexandria', label: 'الإسكندرية' },
  { id: 'Giza', label: 'الجيزة' },
  { id: 'Mansoura', label: 'المنصورة' },
  { id: 'Tanta', label: 'طنطا' },
  { id: 'Ismailia', label: 'الإسماعيلية' },
  { id: 'Suez', label: 'السويس' },
  { id: 'Damietta', label: 'دمياط' },
  { id: 'Asyut', label: 'أسيوط' },
  { id: 'Luxor', label: 'الأقصر' },
  { id: 'Aswan', label: 'أسوان' },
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

// تِك قصير نضيف: نغمة عالية سريعة + تأكيد أخف بعدها
export function playSuccessSound() {
  vibrate(12);
  if (getSoundMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t = ctx.currentTime + 0.001;
    const master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);

    const tick = ctx.createOscillator();
    const tickGain = ctx.createGain();
    tick.type = 'triangle';
    tick.frequency.setValueAtTime(1046.5, t); // C6
    tickGain.gain.setValueAtTime(0.0001, t);
    tickGain.gain.exponentialRampToValueAtTime(0.16, t + 0.006);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    tick.connect(tickGain);
    tickGain.connect(master);
    tick.start(t);
    tick.stop(t + 0.09);

    const confirm = ctx.createOscillator();
    const confirmGain = ctx.createGain();
    confirm.type = 'sine';
    confirm.frequency.setValueAtTime(1568, t + 0.055); // G6
    confirmGain.gain.setValueAtTime(0.0001, t + 0.055);
    confirmGain.gain.exponentialRampToValueAtTime(0.09, t + 0.062);
    confirmGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    confirm.connect(confirmGain);
    confirmGain.connect(master);
    confirm.start(t + 0.055);
    confirm.stop(t + 0.18);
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
export function generateSmartGoalSteps(title, area) {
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
    habits: BASIC_HABITS.map((h) => ({
      ...h,
      subHabits: (h.subHabits || []).map((sub) => ({ ...sub })),
      week: { ...h.week },
    })),
    badHabits: [],
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    extraWorship: DEFAULT_EXTRA_WORSHIP.map((w) => ({ ...w, done: false })),
    workTasks: [],
    notes: [],
    setupDone: false,
    goals: { daily: [], weekly: [], monthly: [], yearly: [] },
    monthlyPlans: {},
    calendarLogs: {},
    transactionsByMonth: { [getCurrentMonthKey()]: [] },
    dailyCheckIn: { mood: 'good', energy: 7, focusNote: '' },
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

