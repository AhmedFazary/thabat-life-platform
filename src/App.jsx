import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Download,
  Upload,
  Check,
  Clock,
  Lock,
  Mail,
  User,
  LogOut,
  ShieldCheck,
  MessageSquareText,
  Calendar,
  MapPin,
  RefreshCw,
  Camera,
  Edit3,
  ChevronDown,
  ChevronUp,
  Wand2,
} from 'lucide-react';
import {
  isFirebaseConfigured,
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  logoutFirebase,
  subscribeAuth,
  loadCloudUserData,
  saveCloudUserData,
} from './firebase';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const USERS_KEY = 'thabat_users_registry_v5';
const SESSION_KEY = 'thabat_active_session_v5';

const DEFAULT_PRAYERS = [
  { id: 'fajr', name: 'الفجر', time: '05:05 ص' },
  { id: 'dhuhr', name: 'الظهر', time: '11:50 ص' },
  { id: 'asr', name: 'العصر', time: '02:38 م' },
  { id: 'maghrib', name: 'المغرب', time: '04:58 م' },
  { id: 'isha', name: 'العشاء', time: '06:20 م' },
];

const DEFAULT_EXTRA_WORSHIP = [
  { id: 'adhkar_m', name: 'أذكار الصباح' },
  { id: 'adhkar_e', name: 'أذكار المساء' },
  { id: 'quran', name: 'الورد اليومي للقرآن' },
  { id: 'witr', name: 'صلاة الوتر / قيام' },
];

const WEEK_DAYS = [
  { id: 'sat', label: 'السبت' },
  { id: 'sun', label: 'الأحد' },
  { id: 'mon', label: 'الإثنين' },
  { id: 'tue', label: 'الثلاثاء' },
  { id: 'wed', label: 'الأربعاء' },
  { id: 'thu', label: 'الخميس' },
  { id: 'fri', label: 'الجمعة' },
];

const MOOD_OPTIONS = [
  { id: 'great', label: 'ممتاز ومُنجز' },
  { id: 'good', label: 'رايق ومركز' },
  { id: 'normal', label: 'عادي' },
  { id: 'tired', label: 'مجهد شوية' },
];

const EGYPT_CITIES = [
  { id: 'Cairo', label: 'القاهرة' },
  { id: 'Alexandria', label: 'الإسكندرية' },
  { id: 'Giza', label: 'الجيزة' },
  { id: 'Mansoura', label: 'المنصورة' },
  { id: 'Tanta', label: 'طنطا' },
  { id: 'Asyut', label: 'أسيوط' },
];

const DAILY_TIPS = [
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

const FULL_RIDDLES_BY_LEVEL = {
  easy: build100Riddles(RIDDLES_BY_LEVEL.easy, 'easy'),
  medium: build100Riddles(RIDDLES_BY_LEVEL.medium, 'medium'),
  hard: build100Riddles(RIDDLES_BY_LEVEL.hard, 'hard'),
};

const BASIC_HABITS = [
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

// Gentle encouraging Web Audio chime when checking off items
function playSuccessSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 pleasant triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.08, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.19);
    });
  } catch {
    // ignore if audio blocked
  }
}

function getTodayDayId() {
  const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[new Date().getDay()] || 'sat';
}

function getTodayDateKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getDailyTip() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return {
    dayOfYear,
    text: DAILY_TIPS[dayOfYear % DAILY_TIPS.length],
  };
}

function normalizeArabicDigits(str) {
  const map = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };
  return str.replace(/[٠-٩]/g, (d) => map[d]).replace(/\s+/g, '');
}

// Accurate, concrete AI goal breakdown based on goal specifics
function generateSmartGoalSteps(title, area) {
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

function createEmptyUserData() {
  return {
    profile: { bio: '', avatar: '' },
    habits: BASIC_HABITS,
    badHabits: [],
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    extraWorship: DEFAULT_EXTRA_WORSHIP.map((w) => ({ ...w, done: false })),
    workTasks: [],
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

async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;
  try {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest('SHA-256', enc);
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback
  }
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }
  return 'fb_' + Math.abs(hash).toString(16);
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

export default function App() {
  const [session, setSession] = useState(() => {
    try {
      const s = localStorage.getItem(SESSION_KEY);
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });

  // Auth states
  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);
  const [googleNameInput, setGoogleNameInput] = useState('');
  const [googleEmailInput, setGoogleEmailInput] = useState('');

  // App states
  const [data, setData] = useState(createEmptyUserData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDay, setSelectedDay] = useState(getTodayDayId);
  const [goalScope, setGoalScope] = useState('yearly');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);
  const [selectedDateKey, setSelectedDateKey] = useState(getTodayDateKey);
  const [toast, setToast] = useState(null);

  // Profile Modal (supports editing name, bio, avatar, email, and password!)
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');

  // Live Clock & Prayer Times
  const [nowTime, setNowTime] = useState(() => new Date());
  const [prayerTimes, setPrayerTimes] = useState(DEFAULT_PRAYERS);
  const [prayerStatus, setPrayerStatus] = useState('loading');

  // Habits forms
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('صحة');
  const [newHabitTime, setNewHabitTime] = useState('');
  const [subHabitInputs, setSubHabitInputs] = useState({});
  const [expandedHabits, setExpandedHabits] = useState({});

  // Bad habits (No AI, user writes how long they've had it + their own quitting steps)
  const [newBadHabitTitle, setNewBadHabitTitle] = useState('');
  const [newBadHabitSince, setNewBadHabitSince] = useState('');
  const [newBadHabitNote, setNewBadHabitNote] = useState('');
  const [badStepInputs, setBadStepInputs] = useState({});

  // Goals
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalArea, setNewGoalArea] = useState('الشغل والمشاريع');
  const [goalStepInputs, setGoalStepInputs] = useState({});
  const [goalFormError, setGoalFormError] = useState('');
  const goalInputRef = React.useRef(null);

  // Calendar & Monthly Plan
  const [newCalTask, setNewCalTask] = useState('');
  const [newMonthPlanItem, setNewMonthPlanItem] = useState('');

  // Worship custom add
  const [newWorshipName, setNewWorshipName] = useState('');

  // Work & Custom Timer
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('عالية');
  const [customMinutes, setCustomMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Finance
  const [newTxTitle, setNewTxTitle] = useState('');
  const [newTxAmount, setNewTxAmount] = useState('');
  const [newTxType, setNewTxType] = useState('expense');
  const [smsText, setSmsText] = useState('');

  // Brain Training States (Auto-advancing continuous questions!)
  const [mathLevel, setMathLevel] = useState('easy');
  const [mathProblem, setMathProblem] = useState({ a: 12, b: 8, op: '+' });
  const [mathAnswer, setMathAnswer] = useState('');
  const [mathFeedback, setMathFeedback] = useState('');
  const [mathFeedbackType, setMathFeedbackType] = useState('info');
  const [mathTimer, setMathTimer] = useState(15);
  const [mathActive, setMathActive] = useState(false);

  const [memoryLevel, setMemoryLevel] = useState(1);
  const [memorySeq, setMemorySeq] = useState([4, 8, 1, 6]);
  const [memoryVisible, setMemoryVisible] = useState(false);
  const [memoryInput, setMemoryInput] = useState('');
  const [memoryResult, setMemoryResult] = useState('');
  const [memoryFeedbackType, setMemoryFeedbackType] = useState('info');

  const [riddleLevel, setRiddleLevel] = useState('easy');
  const [riddleIdx, setRiddleIdx] = useState(0);
  const [riddleUserAns, setRiddleUserAns] = useState('');
  const [riddleFeedback, setRiddleFeedback] = useState('');
  const [riddleFeedbackType, setRiddleFeedbackType] = useState('info');
  const [showRiddleHint, setShowRiddleHint] = useState(false);

  const dailyTip = useMemo(() => getDailyTip(), []);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    const unsub = subscribeAuth((fbUser) => {
      if (fbUser) {
        const sess = {
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'مستخدم',
          email: (fbUser.email || '').toLowerCase(),
          provider: fbUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
        };
        try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
        setSession(sess);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;
    const loadAll = async () => {
      let localParsed = null;
      try {
        const raw = localStorage.getItem(`thabat_data_${session.email}`);
        if (raw) localParsed = JSON.parse(raw);
      } catch {}
      if (isFirebaseConfigured && session.uid) {
        try {
          const cloud = await loadCloudUserData(session.uid);
          if (active && cloud) {
            const merged = { ...createEmptyUserData(), ...(localParsed || {}), ...cloud };
            setData(merged);
            try { localStorage.setItem(`thabat_data_${session.email}`, JSON.stringify(merged)); } catch {}
            return;
          }
        } catch {}
      }
      if (active) {
        if (localParsed) setData({ ...createEmptyUserData(), ...localParsed });
        else setData(createEmptyUserData());
      }
    };
    loadAll();
    return () => { active = false; };
  }, [session]);

  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(`thabat_data_${session.email}`, JSON.stringify(data));
    } catch {}
    if (isFirebaseConfigured && session.uid) {
      const t = setTimeout(() => {
        saveCloudUserData(session.uid, data).catch(() => {});
      }, 600);
      return () => clearTimeout(t);
    }
  }, [data, session]);

  useEffect(() => {
    const id = setInterval(() => setNowTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!mathActive) return;
    const t = setInterval(() => {
      setMathTimer((prev) => {
        if (prev <= 1) {
          setMathActive(false);
          setMathFeedback('انتهى الوقت! جاري عرض السؤال التالي...');
          setTimeout(() => startMathRound(mathLevel), 1100);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [mathActive, mathLevel]);

  const fetchLivePrayers = async (city) => {
    setPrayerStatus('loading');
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Egypt&method=5`
      );
      const json = await res.json();
      if (json?.data?.timings) {
        const t = json.data.timings;
        setPrayerTimes([
          { id: 'fajr', name: 'الفجر', time: format12Hour(t.Fajr) },
          { id: 'dhuhr', name: 'الظهر', time: format12Hour(t.Dhuhr) },
          { id: 'asr', name: 'العصر', time: format12Hour(t.Asr) },
          { id: 'maghrib', name: 'المغرب', time: format12Hour(t.Maghrib) },
          { id: 'isha', name: 'العشاء', time: format12Hour(t.Isha) },
        ]);
        setPrayerStatus('live');
        return;
      }
      setPrayerStatus('fallback');
    } catch {
      setPrayerStatus('fallback');
    }
  };

  useEffect(() => {
    fetchLivePrayers(data.city || 'Cairo');
  }, [data.city]);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          playSuccessSound();
          showToast('خلصت جلسة التركيز بنجاح');
          return customMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, customMinutes]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // Auth handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    if (!email || !authPassword) { setAuthError('من فضلك أدخل البريد الإلكتروني وكلمة المرور'); return; }

    if (isFirebaseConfigured) {
      try {
        if (authMode === 'register') {
          if (!authName.trim()) { setAuthError('من فضلك أدخل اسمك'); return; }
          if (authPassword.length < 6) { setAuthError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
          const fbUser = await registerWithEmail(authName.trim(), email, authPassword);
          const sess = { uid: fbUser.uid, name: authName.trim(), email, provider: 'email' };
          try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
          setSession(sess);
          setAuthPassword('');
          showToast('تم إنشاء حسابك ومزامنته سحابياً');
        } else {
          const fbUser = await loginWithEmail(email, authPassword);
          const sess = { uid: fbUser.uid, name: fbUser.displayName || email.split('@')[0], email, provider: 'email' };
          try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
          setSession(sess);
          setAuthPassword('');
        }
      } catch (err) {
        setAuthError(err?.message?.includes('wrong-password') || err?.message?.includes('invalid-credential')
          ? 'البريد أو كلمة المرور غير صحيحة'
          : err?.message?.includes('email-already-in-use')
          ? 'هذا البريد مسجل بالفعل'
          : 'تعذر إتمام تسجيل الدخول. تأكد من البيانات');
      }
      return;
    }

    let users = {};
    try { users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); } catch { users = {}; }

    if (authMode === 'register') {
      if (!authName.trim()) { setAuthError('من فضلك أدخل اسمك'); return; }
      if (authPassword.length < 6) { setAuthError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); return; }
      if (users[email]) { setAuthError('هذا البريد مسجل بالفعل'); return; }
      const salt = Math.random().toString(36).slice(2, 10);
      const passwordHash = await hashPassword(authPassword, salt);
      users[email] = { name: authName.trim(), email, salt, passwordHash, provider: 'email' };
      try {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        const sess = { name: authName.trim(), email, provider: 'email' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        setSession(sess);
      } catch {
        setSession({ name: authName.trim(), email, provider: 'email' });
      }
      setAuthPassword('');
      showToast('تم إنشاء حسابك وتشفير كلمة المرور');
    } else {
      const existing = users[email];
      if (!existing) { setAuthError('البريد غير مسجل. أنشئ حساب جديد أولاً'); return; }
      if (existing.provider === 'google') { setAuthError('هذا الحساب مسجل عبر Google'); return; }
      const checkHash = await hashPassword(authPassword, existing.salt);
      if (checkHash !== existing.passwordHash) { setAuthError('كلمة المرور غير صحيحة'); return; }
      const sess = { name: existing.name, email: existing.email, provider: 'email' };
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
      setSession(sess);
      setAuthPassword('');
    }
  };

  const handleGoogleSignIn = (e) => {
    e.preventDefault();
    const email = googleEmailInput.trim().toLowerCase();
    const name = googleNameInput.trim() || email.split('@')[0];
    if (!email.includes('@')) { setAuthError('أدخل بريد جوجل صحيح'); return; }
    let users = {};
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
      if (!users[email]) {
        users[email] = { name, email, provider: 'google' };
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
      }
      const sess = { name: users[email].name, email, provider: 'google' };
      localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      setSession(sess);
    } catch {
      setSession({ name, email, provider: 'google' });
    }
    setGoogleModalOpen(false);
    setAuthError('');
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      try { await logoutFirebase(); } catch {}
    }
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    setSession(null);
  };

  // Profile Edit Modal (Name, Avatar, Bio, Email, Password)
  const openProfileModal = () => {
    setEditName(session?.name || '');
    setEditBio(data.profile?.bio || '');
    setEditEmail(session?.email || '');
    setEditPassword('');
    setProfileModalOpen(true);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), avatar: ev.target.result } }));
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    const newName = editName.trim() || session.name;
    const newEmail = editEmail.trim().toLowerCase() || session.email;
    const oldEmail = session.email;

    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
      const currentRecord = users[oldEmail] || { name: newName, email: oldEmail, provider: session.provider };
      currentRecord.name = newName;
      currentRecord.email = newEmail;
      if (editPassword.trim().length >= 6) {
        const salt = Math.random().toString(36).slice(2, 10);
        currentRecord.salt = salt;
        currentRecord.passwordHash = await hashPassword(editPassword.trim(), salt);
      }
      if (newEmail !== oldEmail) {
        delete users[oldEmail];
        localStorage.setItem(`thabat_data_${newEmail}`, JSON.stringify(data));
      }
      users[newEmail] = currentRecord;
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      const updatedSess = { ...session, name: newName, email: newEmail };
      localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSess));
      setSession(updatedSess);
    } catch {
      setSession({ ...session, name: newName, email: newEmail });
    }

    setData((prev) => ({ ...prev, profile: { ...(prev.profile || {}), bio: editBio.trim() } }));
    setProfileModalOpen(false);
    playSuccessSound();
    showToast('تم حفظ تعديلات الحساب بنجاح');
  };

  // Date strings
  const gregorianStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(nowTime);
    } catch {
      return nowTime.toLocaleDateString();
    }
  }, [nowTime]);

  const hijriStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-ca-islamic', { year: 'numeric', month: 'long', day: 'numeric' }).format(nowTime);
    } catch {
      return '';
    }
  }, [nowTime]);

  const timeStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(nowTime);
    } catch {
      return nowTime.toLocaleTimeString();
    }
  }, [nowTime]);

  // Metrics
  const todayHabitsDone = useMemo(() => data.habits.filter((h) => h.week[selectedDay]).length, [data.habits, selectedDay]);
  const habitsPercent = data.habits.length ? Math.round((todayHabitsDone / data.habits.length) * 100) : 0;
  const prayersDoneCount = useMemo(() => Object.values(data.prayers).filter(Boolean).length, [data.prayers]);
  const prayersPercent = Math.round((prayersDoneCount / 5) * 100);

  const monthTransactions = useMemo(() => data.transactionsByMonth[selectedMonth] || [], [data.transactionsByMonth, selectedMonth]);
  const financeSummary = useMemo(() => {
    const income = monthTransactions.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);
    const expenses = monthTransactions.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
    const saving = monthTransactions.filter((t) => t.type === 'saving').reduce((a, t) => a + t.amount, 0);
    return { income, expenses, saving, balance: income - expenses - saving };
  }, [monthTransactions]);

  const weeklyChartData = useMemo(() => {
    return WEEK_DAYS.map((d) => {
      const done = data.habits.filter((h) => h.week[d.id]).length;
      const total = data.habits.length || 1;
      return { name: d.label, نسبة_الإنجاز: Math.round((done / total) * 100) };
    });
  }, [data.habits]);

  const financePieData = useMemo(
    () => [
      { name: 'مصاريف', value: financeSummary.expenses, color: '#f43f5e' },
      { name: 'ادخار', value: financeSummary.saving, color: '#10b981' },
      { name: 'متاح', value: Math.max(financeSummary.balance, 0), color: '#0ea5e9' },
    ],
    [financeSummary]
  );

  // Calendar Month Days (Auto-synced with Daily Habits outside this page!)
  const monthDaysList = useMemo(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    if (!y || !m) return [];
    const totalDays = new Date(y, m, 0).getDate();
    const todayKey = getTodayDateKey();
    const todayDayId = getTodayDayId();
    return Array.from({ length: totalDays }, (_, i) => {
      const dayNum = i + 1;
      const key = `${y}-${String(m).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
      const log = data.calendarLogs[key] || { tasks: [], habitDoneIds: [], comment: '' };
      // Sync today's habits from the main Habits page automatically
      const syncedHabitIds = key === todayKey
        ? data.habits.filter((h) => h.week[todayDayId]).map((h) => h.id)
        : (log.habitDoneIds || []);
      const totalItems = log.tasks.length + data.habits.length;
      const doneTasks = log.tasks.filter((t) => t.done).length;
      const pct = totalItems ? Math.round(((doneTasks + syncedHabitIds.length) / totalItems) * 100) : 0;
      return { dayNum, key, isToday: key === todayKey, tasksCount: log.tasks.length, doneTasks, syncedHabitCount: syncedHabitIds.length, pct, comment: log.comment };
    });
  }, [selectedMonth, data.calendarLogs, data.habits]);

  // End-of-Month Summary ("اخر الشهر حاجة تقول انت عملت ايه")
  const monthlySummaryStats = useMemo(() => {
    const activeDays = monthDaysList.filter((d) => d.pct > 0 || d.tasksCount > 0 || d.comment);
    const avgPct = monthDaysList.length
      ? Math.round(monthDaysList.reduce((acc, d) => acc + d.pct, 0) / monthDaysList.length)
      : 0;
    const totalDoneTasks = monthDaysList.reduce((acc, d) => acc + d.doneTasks, 0);
    const bestDay = monthDaysList.reduce((best, d) => (d.pct > best.pct ? d : best), { pct: 0, key: '-' });
    const commentsList = monthDaysList.filter((d) => d.comment).map((d) => ({ date: d.key, text: d.comment }));
    return { activeDaysCount: activeDays.length, avgPct, totalDoneTasks, bestDay, commentsList };
  }, [monthDaysList]);

  const activeDayLog = useMemo(() => data.calendarLogs[selectedDateKey] || { tasks: [], habitDoneIds: [], comment: '' }, [data.calendarLogs, selectedDateKey]);
  const activeDayHabitIds = useMemo(() => {
    if (selectedDateKey === getTodayDateKey()) {
      return data.habits.filter((h) => h.week[getTodayDayId()]).map((h) => h.id);
    }
    return activeDayLog.habitDoneIds || [];
  }, [selectedDateKey, data.habits, activeDayLog]);

  const activeDayPercent = useMemo(() => {
    const total = activeDayLog.tasks.length + data.habits.length;
    if (!total) return 0;
    const done = activeDayLog.tasks.filter((t) => t.done).length + activeDayHabitIds.length;
    return Math.round((done / total) * 100);
  }, [activeDayLog, data.habits.length, activeDayHabitIds]);

  // Habits CRUD + Sound
  const toggleHabitDay = (habitId, dayId) => {
    let becameChecked = false;
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextVal = !h.week[dayId];
        becameChecked = nextVal;
        return {
          ...h,
          streak: nextVal ? h.streak + 1 : Math.max(0, h.streak - 1),
          week: { ...h.week, [dayId]: nextVal },
        };
      }),
    }));
    if (becameChecked) playSuccessSound();
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    setData((prev) => ({
      ...prev,
      habits: [
        ...prev.habits,
        {
          id: 'h_' + Date.now(),
          title: newHabitTitle.trim(),
          category: newHabitCat,
          time: newHabitTime.trim() || 'أي وقت',
          streak: 0,
          subHabits: [],
          week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
        },
      ],
    }));
    setNewHabitTitle('');
    setNewHabitTime('');
    showToast('تمت إضافة العادة');
  };

  const addSubHabit = (habitId) => {
    const text = (subHabitInputs[habitId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? { ...h, subHabits: [...(h.subHabits || []), { id: 'sh_' + Date.now(), title: text, done: false }] }
          : h
      ),
    }));
    setSubHabitInputs((p) => ({ ...p, [habitId]: '' }));
  };

  const toggleSubHabit = (habitId, subId) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId
          ? { ...h, subHabits: (h.subHabits || []).map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) }
          : h
      ),
    }));
  };

  const deleteHabit = (id) => {
    setData((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  };

  // Bad habits (No AI, User writes how long + own steps)
  const addBadHabit = (e) => {
    e.preventDefault();
    if (!newBadHabitTitle.trim()) return;
    const item = {
      id: 'bh_' + Date.now(),
      title: newBadHabitTitle.trim(),
      since: newBadHabitSince.trim() || 'من فترة',
      cleanDays: 0,
      steps: [],
      comment: newBadHabitNote.trim(),
      lastCheckedDate: '',
    };
    setData((prev) => ({ ...prev, badHabits: [item, ...(prev.badHabits || [])] }));
    setNewBadHabitTitle('');
    setNewBadHabitSince('');
    setNewBadHabitNote('');
    showToast('تمت إضافة العادة السيئة');
  };

  const addBadHabitStep = (bhId) => {
    const text = (badStepInputs[bhId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) =>
        bh.id === bhId
          ? { ...bh, steps: [...(bh.steps || []), { id: 'bs_' + Date.now(), title: text, done: false }] }
          : bh
      ),
    }));
    setBadStepInputs((p) => ({ ...p, [bhId]: '' }));
  };

  const toggleBadHabitStep = (bhId, stepId) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) =>
        bh.id === bhId
          ? { ...bh, steps: (bh.steps || []).map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) }
          : bh
      ),
    }));
  };

  const incrementCleanDay = (id) => {
    const today = getTodayDateKey();
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) =>
        bh.id === id && bh.lastCheckedDate !== today
          ? { ...bh, cleanDays: bh.cleanDays + 1, lastCheckedDate: today }
          : bh
      ),
    }));
    showToast('تم تسجيل يوم نجاح جديد');
  };

  const resetBadHabit = (id) => {
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, cleanDays: 0, lastCheckedDate: '' } : bh)),
    }));
  };

  const updateBadHabitComment = (id, comment) => {
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, comment } : bh)),
    }));
  };

  const deleteBadHabit = (id) => {
    setData((prev) => ({ ...prev, badHabits: (prev.badHabits || []).filter((bh) => bh.id !== id) }));
  };

  // Goals
  const addGoal = (e, useAi = true) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newGoalTitle.trim()) {
      setGoalFormError('اكتب اسم الهدف الأول في الخانة فوق ثم اضغط "بنفسي" أو "تقسيم AI"');
      showToast('اكتب اسم الهدف الأول');
      goalInputRef.current?.focus();
      return;
    }
    setGoalFormError('');
    const steps = useAi ? generateSmartGoalSteps(newGoalTitle.trim(), newGoalArea) : [];
    const goal = { id: 'g_' + Date.now(), area: newGoalArea, title: newGoalTitle.trim(), steps, comment: '' };
    setData((prev) => ({
      ...prev,
      goals: { ...prev.goals, [goalScope]: [goal, ...(prev.goals[goalScope] || [])] },
    }));
    setNewGoalTitle('');
    playSuccessSound();
    showToast(useAi ? 'تمت إضافة الهدف مع خطة مقترحة' : 'تمت إضافة الهدف — أضف خطواتك بنفسك بالأسفل');
  };

  const addCustomGoalStep = (scope, goalId) => {
    const text = (goalStepInputs[goalId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].map((g) =>
          g.id === goalId ? { ...g, steps: [...(g.steps || []), { id: 'gs_' + Date.now(), title: text, done: false }] } : g
        ),
      },
    }));
    setGoalStepInputs((p) => ({ ...p, [goalId]: '' }));
  };

  const toggleGoalStep = (scope, goalId, stepId) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].map((g) =>
          g.id === goalId
            ? { ...g, steps: (g.steps || []).map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) }
            : g
        ),
      },
    }));
  };

  const deleteGoalStep = (scope, goalId, stepId) => {
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].map((g) =>
          g.id === goalId ? { ...g, steps: (g.steps || []).filter((s) => s.id !== stepId) } : g
        ),
      },
    }));
  };

  const updateGoalComment = (scope, id, comment) => {
    setData((prev) => ({
      ...prev,
      goals: { ...prev.goals, [scope]: prev.goals[scope].map((g) => (g.id === id ? { ...g, comment } : g)) },
    }));
  };

  const deleteGoal = (scope, id) => {
    setData((prev) => ({
      ...prev,
      goals: { ...prev.goals, [scope]: prev.goals[scope].filter((g) => g.id !== id) },
    }));
  };

  // Calendar & Monthly Plan
  const addMonthlyPlanItem = (e) => {
    e.preventDefault();
    if (!newMonthPlanItem.trim()) return;
    setData((prev) => {
      const current = prev.monthlyPlans?.[selectedMonth] || [];
      return {
        ...prev,
        monthlyPlans: { ...(prev.monthlyPlans || {}), [selectedMonth]: [...current, { id: 'mp_' + Date.now(), text: newMonthPlanItem.trim(), done: false }] },
      };
    });
    setNewMonthPlanItem('');
  };

  const toggleMonthlyPlanItem = (id) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      monthlyPlans: {
        ...(prev.monthlyPlans || {}),
        [selectedMonth]: (prev.monthlyPlans?.[selectedMonth] || []).map((m) => (m.id === id ? { ...m, done: !m.done } : m)),
      },
    }));
  };

  const addCalendarTask = (e) => {
    e.preventDefault();
    if (!newCalTask.trim()) return;
    setData((prev) => {
      const existing = prev.calendarLogs[selectedDateKey] || { tasks: [], habitDoneIds: [], comment: '' };
      return {
        ...prev,
        calendarLogs: {
          ...prev.calendarLogs,
          [selectedDateKey]: { ...existing, tasks: [...existing.tasks, { id: 'ct_' + Date.now(), text: newCalTask.trim(), done: false }] },
        },
      };
    });
    setNewCalTask('');
  };

  const toggleCalendarTask = (taskId) => {
    playSuccessSound();
    setData((prev) => {
      const existing = prev.calendarLogs[selectedDateKey] || { tasks: [], habitDoneIds: [], comment: '' };
      return {
        ...prev,
        calendarLogs: {
          ...prev.calendarLogs,
          [selectedDateKey]: { ...existing, tasks: existing.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) },
        },
      };
    });
  };

  const toggleCalendarHabit = (habitId) => {
    if (selectedDateKey === getTodayDateKey()) {
      toggleHabitDay(habitId, getTodayDayId());
      return;
    }
    playSuccessSound();
    setData((prev) => {
      const existing = prev.calendarLogs[selectedDateKey] || { tasks: [], habitDoneIds: [], comment: '' };
      const ids = existing.habitDoneIds || [];
      const nextIds = ids.includes(habitId) ? ids.filter((x) => x !== habitId) : [...ids, habitId];
      return {
        ...prev,
        calendarLogs: { ...prev.calendarLogs, [selectedDateKey]: { ...existing, habitDoneIds: nextIds } },
      };
    });
  };

  const updateCalendarComment = (comment) => {
    setData((prev) => {
      const existing = prev.calendarLogs[selectedDateKey] || { tasks: [], habitDoneIds: [], comment: '' };
      return {
        ...prev,
        calendarLogs: { ...prev.calendarLogs, [selectedDateKey]: { ...existing, comment } },
      };
    });
  };

  // Prayers & Custom Worship
  const togglePrayer = (id) => {
    const next = !data.prayers[id];
    if (next) playSuccessSound();
    setData((prev) => ({ ...prev, prayers: { ...prev.prayers, [id]: next } }));
  };

  const toggleExtraWorship = (id) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      extraWorship: (prev.extraWorship || []).map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    }));
  };

  const addCustomWorship = (e) => {
    e.preventDefault();
    if (!newWorshipName.trim()) return;
    setData((prev) => ({
      ...prev,
      extraWorship: [...(prev.extraWorship || []), { id: 'cw_' + Date.now(), name: newWorshipName.trim(), done: false }],
    }));
    setNewWorshipName('');
    showToast('تمت إضافة العبادة بنجاح');
  };

  // Work & Custom Timer
  const addWorkTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setData((prev) => ({
      ...prev,
      workTasks: [
        { id: 'w_' + Date.now(), title: newTaskTitle.trim(), project: newTaskProject.trim() || 'عام', priority: newTaskPriority, status: 'todo' },
        ...prev.workTasks,
      ],
    }));
    setNewTaskTitle('');
  };

  const cycleTaskStatus = (taskId) => {
    const order = ['todo', 'in_progress', 'done'];
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      workTasks: prev.workTasks.map((t) =>
        t.id === taskId ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t
      ),
    }));
  };

  const deleteWorkTask = (id) => {
    setData((prev) => ({ ...prev, workTasks: prev.workTasks.filter((t) => t.id !== id) }));
  };

  const setTimerPreset = (mins) => {
    const m = Math.max(1, Number(mins) || 25);
    setTimerRunning(false);
    setCustomMinutes(m);
    setTimerSeconds(m * 60);
  };

  // Finance
  const addTransactionToMonth = (title, amount, type, source = 'يدوي') => {
    const tx = { id: 't_' + Date.now(), title, amount, type, source, date: getTodayDateKey() };
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...prev.transactionsByMonth,
        [selectedMonth]: [tx, ...(prev.transactionsByMonth[selectedMonth] || [])],
      },
    }));
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const amt = parseFloat(newTxAmount);
    if (!newTxTitle.trim() || isNaN(amt) || amt <= 0) return;
    addTransactionToMonth(newTxTitle.trim(), amt, newTxType, 'إدخال يدوي');
    setNewTxTitle('');
    setNewTxAmount('');
    playSuccessSound();
  };

  const handleParseBankSms = (e) => {
    e.preventDefault();
    if (!smsText.trim()) return;
    const numMatch = smsText.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
    if (!numMatch) { showToast('لم يتم العثور على مبلغ رقمي'); return; }
    const amount = parseFloat(numMatch[1]);
    const isIncome = /إيداع|إضافة|تحويل لك|تم استلام|رصيدك زاد|راتب/i.test(smsText);
    const type = isIncome ? 'income' : 'expense';
    addTransactionToMonth(isIncome ? 'إيداع بنكي (SMS)' : 'خصم بنكي (SMS)', amount, type, 'رسالة بنك/SMS');
    setSmsText('');
    playSuccessSound();
    showToast(`تم تسجيل ${amount.toLocaleString()} ج.م تلقائياً`);
  };

  const deleteTransaction = (id) => {
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...prev.transactionsByMonth,
        [selectedMonth]: (prev.transactionsByMonth[selectedMonth] || []).filter((t) => t.id !== id),
      },
    }));
  };

  // Brain Training (Continuous endless auto-advancing questions!)
  const startMathRound = (lvl = mathLevel) => {
    const maxA = lvl === 'easy' ? 20 : lvl === 'medium' ? 50 : 120;
    const maxB = lvl === 'easy' ? 10 : lvl === 'medium' ? 25 : 40;
    const ops = lvl === 'easy' ? ['+', '-'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const a = Math.floor(Math.random() * maxA) + 4;
    const b = Math.floor(Math.random() * maxB) + 2;
    setMathProblem({ a, b, op });
    setMathAnswer('');
    setMathFeedback('');
    setMathTimer(lvl === 'easy' ? 20 : lvl === 'medium' ? 15 : 10);
    setMathActive(true);
  };

  const checkMath = (e) => {
    e.preventDefault();
    const raw = normalizeArabicDigits(mathAnswer).trim();
    if (!raw || isNaN(Number(raw))) {
      setMathFeedbackType('error');
      setMathFeedback('من فضلك اكتب رقم صحيح أولاً');
      return;
    }
    const { a, b, op } = mathProblem;
    const expected = op === '+' ? a + b : op === '-' ? a - b : a * b;
    const userVal = Number(raw);
    if (userVal === expected) {
      const pts = mathLevel === 'easy' ? 10 : mathLevel === 'medium' ? 20 : 30;
      playSuccessSound();
      setMathFeedbackType('success');
      setMathFeedback(`إجابة صحيحة! +${pts} نقطة — السؤال التالي...`);
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.math?.[mathLevel] || 0;
        return {
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, math: { ...(bp.math || {}), [mathLevel]: Math.min(100, cur + 1) } },
        };
      });
      setMathActive(false);
      setTimeout(() => startMathRound(mathLevel), 850);
    } else {
      setMathFeedbackType('error');
      setMathFeedback(`إجابة غير صحيحة! الإجابة الصحيحة هي: ${expected}`);
      setMathActive(false);
      setTimeout(() => startMathRound(mathLevel), 1400);
    }
  };

  const startMemoryRound = (lvl = memoryLevel) => {
    const len = lvl === 1 ? 4 : lvl === 2 ? 5 : lvl === 3 ? 6 : 7;
    const seq = Array.from({ length: len }, () => Math.floor(Math.random() * 9) + 1);
    setMemorySeq(seq);
    setMemoryVisible(true);
    setMemoryInput('');
    setMemoryResult('');
    setMemoryFeedbackType('info');
    setTimeout(() => setMemoryVisible(false), 2500 + lvl * 400);
  };

  const checkMemory = (e) => {
    e.preventDefault();
    const cleanInput = normalizeArabicDigits(memoryInput);
    const target = memorySeq.join('');
    if (!cleanInput) {
      setMemoryFeedbackType('error');
      setMemoryResult('من فضلك اكتب الأرقام أولاً');
      return;
    }
    if (cleanInput === target) {
      const pts = memoryLevel * 15;
      playSuccessSound();
      setMemoryFeedbackType('success');
      setMemoryResult(`إجابة صحيحة! +${pts} نقطة — السؤال التالي...`);
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.memory?.[memoryLevel] || 0;
        return {
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, memory: { ...(bp.memory || {}), [memoryLevel]: Math.min(100, cur + 1) } },
        };
      });
      setTimeout(() => startMemoryRound(memoryLevel), 900);
    } else {
      setMemoryFeedbackType('error');
      setMemoryResult(`إجابة غير صحيحة! الترتيب الصحيح: ${target}`);
      setTimeout(() => startMemoryRound(memoryLevel), 1500);
    }
  };

  const currentRiddleList = FULL_RIDDLES_BY_LEVEL[riddleLevel];
  const currentRiddle = currentRiddleList[riddleIdx % currentRiddleList.length];

  const checkRiddle = (e) => {
    e.preventDefault();
    const ans = normalizeArabicDigits(riddleUserAns).trim();
    if (!ans) {
      setRiddleFeedbackType('error');
      setRiddleFeedback('من فضلك اكتب إجابتك أولاً');
      return;
    }
    const matched = currentRiddle.answers.some((valid) => ans === valid || (ans.length >= 2 && (ans.includes(valid) || valid.includes(ans))));
    if (matched) {
      const pts = riddleLevel === 'easy' ? 10 : riddleLevel === 'medium' ? 20 : 30;
      playSuccessSound();
      setRiddleFeedbackType('success');
      setRiddleFeedback(`إجابة صحيحة! +${pts} نقطة — اللغز التالي...`);
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.riddle?.[riddleLevel] || 0;
        return {
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, riddle: { ...(bp.riddle || {}), [riddleLevel]: Math.min(100, cur + 1) } },
        };
      });
      setTimeout(() => {
        setRiddleIdx((i) => i + 1);
        setRiddleUserAns('');
        setRiddleFeedback('');
        setRiddleFeedbackType('info');
        setShowRiddleHint(false);
      }, 900);
    } else {
      setRiddleFeedbackType('error');
      setRiddleFeedback('إجابة غير صحيحة! حاول مرة أخرى أو استخدم التلميح');
    }
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thabat-backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        setData({ ...createEmptyUserData(), ...JSON.parse(ev.target.result) });
        showToast('تم استرجاع بياناتك');
      } catch {
        showToast('الملف غير صالح');
      }
    };
    reader.readAsText(file);
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const navItems = [
    { id: 'dashboard', label: 'نظرة عامة' },
    { id: 'habits', label: 'العادات اليومية' },
    { id: 'badHabits', label: 'عادات أبطلها' },
    { id: 'goals', label: 'الأهداف والتقسيم' },
    { id: 'calendar', label: 'جدول الشهر' },
    { id: 'brain', label: 'تنشيط الدماغ' },
    { id: 'prayers', label: 'الصلاة والأذكار' },
    { id: 'work', label: 'الشغل ودنيتك' },
    { id: 'finance', label: 'الرصيد والمصروفات' },
  ];

  // ================= AUTH SCREEN =================
  if (!session) {
    return (
      <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-50 to-sky-50 p-4 text-slate-900">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-slate-900">ثبات — منصة حياتي</h1>
            <p className="mt-1 text-sm text-slate-500">نظّم عاداتك، أهدافك السنوية، يومك وميزانيتك</p>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
            <span className="text-slate-600">{gregorianStr}</span>
            <span className="font-mono font-bold text-emerald-600">{timeStr}</span>
          </div>

          <div className="mt-5 flex rounded-xl bg-slate-100 p-1">
            <button onClick={() => { setAuthMode('login'); setAuthError(''); }} className={`flex-1 rounded-lg py-2 text-sm font-bold ${authMode === 'login' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>تسجيل الدخول</button>
            <button onClick={() => { setAuthMode('register'); setAuthError(''); }} className={`flex-1 rounded-lg py-2 text-sm font-bold ${authMode === 'register' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>حساب جديد</button>
          </div>

          {authError && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600">{authError}</div>}

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
            {authMode === 'register' && (
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">الاسم</label>
                <div className="relative">
                  <User className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                  <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="اكتب اسمك..." className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-4 text-sm" />
                </div>
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="name@example.com" className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-4 text-sm" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">كلمة المرور (مشفرة)</label>
              <div className="relative">
                <Lock className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-slate-300 py-2.5 pr-10 pl-4 text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-emerald-500">
              {authMode === 'login' ? 'دخول' : 'إنشاء حساب مشفر'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs text-slate-400">أو</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <button onClick={async () => {
                setAuthError('');
                if (isFirebaseConfigured) {
                  try {
                    const { user } = await loginWithGoogle();
                    const sess = { uid: user.uid, name: user.displayName || user.email?.split('@')[0], email: (user.email || '').toLowerCase(), provider: 'google' };
                    try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch {}
                    setSession(sess);
                  } catch {
                    setAuthError('تعذر تسجيل الدخول عبر Google');
                  }
                  return;
                }
                setGoogleModalOpen(true);
              }} className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-sm font-bold text-slate-800 hover:border-emerald-500">
            <ShieldCheck className="h-4 w-4 text-sky-600" />
            <span>التفعيل والدخول عن طريق Google</span>
          </button>
        </div>

        {googleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <h3 className="text-lg font-bold">الدخول بحساب Google</h3>
              <form onSubmit={handleGoogleSignIn} className="mt-4 space-y-3">
                <input type="text" value={googleNameInput} onChange={(e) => setGoogleNameInput(e.target.value)} placeholder="الاسم الكامل" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                <input type="email" required value={googleEmailInput} onChange={(e) => setGoogleEmailInput(e.target.value)} placeholder="yourname@gmail.com" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
                <div className="flex gap-2 pt-2">
                  <button type="submit" className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white">تفعيل ودخول</button>
                  <button type="button" onClick={() => setGoogleModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm">إلغاء</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN PLATFORM =================
  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Profile & Account Edit Modal (Name, Avatar, Bio, Email, Password) */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold">تعديل الملف الشخصي والحساب</h3>
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center">
                {data.profile?.avatar ? <img src={data.profile.avatar} alt="Avatar" className="h-full w-full object-cover" /> : <User className="h-8 w-8 text-emerald-600" />}
              </div>
              <label className="cursor-pointer rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5">
                <Camera className="h-4 w-4 text-emerald-600" />
                <span>تغيير الصورة</span>
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
              </label>
            </div>
            <form onSubmit={saveProfile} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">الاسم</label>
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">نبذة أو معلومات عنك</label>
                <textarea rows={2} value={editBio} onChange={(e) => setEditBio(e.target.value)} placeholder="اكتب معلومات عنك..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">تعديل البريد الإلكتروني</label>
                <input type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">كلمة مرور جديدة (اتركها فارغة لو مش هتغيرها)</label>
                <input type="password" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500">حفظ التعديلات</button>
                <button type="button" onClick={() => setProfileModalOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header (NO Email shown, Single clean place for Profile Picture + Name) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">ثبات — منصة حياتي</h1>
            <p className="text-xs text-slate-500">
              {gregorianStr} {hijriStr ? `• ${hijriStr}` : ''} • <span className="font-mono font-bold text-emerald-600">{timeStr}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={exportBackup} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">تصدير</span>
            </button>
            <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">استيراد</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100">
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
                  active ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Single Profile Bar (Photo + Name + Bio ONLY, no email, no greeting) + Daily Tip */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="lg:col-span-2 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
                <button onClick={openProfileModal} className="flex items-center gap-4 text-right group">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-emerald-500 bg-emerald-50 flex items-center justify-center">
                    {data.profile?.avatar ? <img src={data.profile.avatar} alt="Avatar" className="h-full w-full object-cover" /> : <User className="h-8 w-8 text-emerald-600" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-slate-900">{session.name}</h2>
                      <Edit3 className="h-4 w-4 text-slate-400 group-hover:text-emerald-600" />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {data.profile?.bio || 'اضغط هنا لتعديل صورتك واسمك وإضافة معلومات عنك'}
                    </p>
                  </div>
                </button>
                <div className="flex flex-wrap items-center gap-1.5">
                  {WEEK_DAYS.map((d) => (
                    <button key={d.id} onClick={() => setSelectedDay(d.id)} className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${selectedDay === d.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs font-bold text-amber-800">
                  <span>نصيحة اليوم</span>
                  <span>يوم {dailyTip.dayOfYear} / 365</span>
                </div>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-800">{dailyTip.text}</p>
              </div>
            </div>

            {/* 4 Clean KPIs (No Fire/Moon icons) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">عادات اليوم</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{habitsPercent}%</span>
                  <span className="text-xs text-slate-500">({todayHabitsDone} من {data.habits.length})</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${habitsPercent}%` }} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">الصلوات الخمس</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{prayersDoneCount}/5</span>
                  <span className="text-xs font-medium text-emerald-600">{prayersPercent}% اليوم</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${prayersPercent}%` }} />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">نقاط تنشيط الدماغ</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-indigo-600">{data.brainScore || 0}</span>
                  <span className="text-xs text-slate-500">نقطة</span>
                </div>
                <button onClick={() => setActiveTab('brain')} className="mt-3 text-xs font-semibold text-indigo-600 hover:underline">ابدأ التحدي ←</button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="text-sm text-slate-500">رصيد شهر {selectedMonth}</span>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{financeSummary.balance.toLocaleString()}</span>
                  <span className="text-xs text-slate-500">ج.م</span>
                </div>
                <button onClick={() => setActiveTab('finance')} className="mt-3 text-xs font-semibold text-sky-600 hover:underline">تفاصيل المصروفات ←</button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">عاداتك النهارده</h3>
                  <button onClick={() => setActiveTab('habits')} className="text-xs font-medium text-emerald-600 hover:underline">عرض الكل</button>
                </div>
                <div className="space-y-2.5">
                  {data.habits.map((h) => {
                    const checked = !!h.week[selectedDay];
                    return (
                      <button key={h.id} onClick={() => toggleHabitDay(h.id, selectedDay)} className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right ${checked ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-2.5">
                          {checked ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className={`text-sm font-medium ${checked ? 'line-through text-slate-400' : ''}`}>{h.title}</div>
                            <div className="text-[11px] text-slate-400">{h.time || 'أي وقت'}</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-700">{h.streak} يوم</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">مواقيت الصلاة</h3>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">{prayerStatus === 'live' ? 'محدث أونلاين' : 'افتراضي'}</span>
                </div>
                <div className="space-y-2.5">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button key={p.id} onClick={() => togglePrayer(p.id)} className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 ${done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-2.5">
                          {done ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                          <span className="text-sm font-medium">{p.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-500">{p.time}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 font-bold">معدل الالتزام الأسبوعي</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyChartData}>
                      <defs>
                        <linearGradient id="colorHabitsLight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                      <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                      <Tooltip />
                      <Area type="monotone" dataKey="نسبة_الإنجاز" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorHabitsLight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= HABITS TAB ================= */}
        {activeTab === 'habits' && (
          <div className="space-y-6">
            <form onSubmit={addHabit} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
              <input type="text" value={newHabitTitle} onChange={(e) => setNewHabitTitle(e.target.value)} placeholder="اسم العادة اليومية..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2" />
              <input type="text" value={newHabitTime} onChange={(e) => setNewHabitTime(e.target.value)} placeholder="الوقت (مثلاً 07:00 ص)" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
              <div className="flex gap-2">
                <select value={newHabitCat} onChange={(e) => setNewHabitCat(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm">
                  <option value="صحة">صحة</option>
                  <option value="تطوير">تطوير</option>
                  <option value="شغل">شغل</option>
                  <option value="عبادة">عبادة</option>
                </select>
                <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500">إضافة</button>
              </div>
            </form>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.habits.map((h) => {
                const isExp = !!expandedHabits[h.id];
                const subs = h.subHabits || [];
                const subsDone = subs.filter((s) => s.done).length;
                return (
                  <div key={h.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{h.title}</span>
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{h.category}</span>
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          الوقت: {h.time || 'أي وقت'} • فروع منجزة: {subsDone}/{subs.length}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => setExpandedHabits((p) => ({ ...p, [h.id]: !p[h.id] }))} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 flex items-center gap-1">
                          <span>الفروع ({subs.length})</span>
                          {isExp ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                        </button>
                        <button onClick={() => deleteHabit(h.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>

                    {isExp && (
                      <div className="border-t border-slate-100 pt-3 space-y-2">
                        {subs.map((s) => (
                          <button key={s.id} onClick={() => toggleSubHabit(h.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                            {s.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                            <span>{s.title}</span>
                          </button>
                        ))}
                        <div className="flex gap-2">
                          <input type="text" value={subHabitInputs[h.id] || ''} onChange={(e) => setSubHabitInputs((p) => ({ ...p, [h.id]: e.target.value }))} placeholder="أضف فرع داخل العادة..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs" />
                          <button onClick={() => addSubHabit(h.id)} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">إضافة</button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-3 text-lg font-bold">جدول العادات الأسبوعي</h3>
              <table className="w-full min-w-[640px] text-right">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="pb-3 font-medium">العادة</th>
                    <th className="pb-3 font-medium">الوقت</th>
                    {WEEK_DAYS.map((d) => <th key={d.id} className="pb-3 text-center font-medium">{d.label}</th>)}
                    <th className="pb-3 text-center font-medium">الاستمرار</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.habits.map((h) => (
                    <tr key={h.id}>
                      <td className="py-3 font-medium">{h.title}</td>
                      <td className="py-3 text-xs text-slate-500">{h.time || 'أي وقت'}</td>
                      {WEEK_DAYS.map((d) => {
                        const checked = !!h.week[d.id];
                        return (
                          <td key={d.id} className="py-3 text-center">
                            <button onClick={() => toggleHabitDay(h.id, d.id)} className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border ${checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white'}`}>
                              {checked && <Check className="h-4 w-4 stroke-[3]" />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-3 text-center">
                        <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">{h.streak} يوم</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ================= BAD HABITS (RESPONSIVE + USER-WRITTEN DURATION & PLANS, NO AI) ================= */}
        {activeTab === 'badHabits' && (
          <div className="space-y-6">
            <form onSubmit={addBadHabit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-rose-600">العادات السيئة اللي عاوز تبطلها</h3>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                <input type="text" value={newBadHabitTitle} onChange={(e) => setNewBadHabitTitle(e.target.value)} placeholder="اسم العادة السيئة..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2" />
                <input type="text" value={newBadHabitSince} onChange={(e) => setNewBadHabitSince(e.target.value)} placeholder="بقالك فيها قد إيه؟ (مثلاً: سنتين)" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                <button type="submit" className="w-full whitespace-nowrap rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-rose-500">إضافة</button>
              </div>
              <input type="text" value={newBadHabitNote} onChange={(e) => setNewBadHabitNote(e.target.value)} placeholder="تعليق أو سبب التغيير (اختياري)..." className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
            </form>

            {(data.badHabits || []).length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                أضف العادة السيئة واكتب بقالك فيها قد إيه، وبعدها ضيف خططك بنفسك للتخلص منها.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {(data.badHabits || []).map((bh) => (
                  <div key={bh.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-lg font-bold">{bh.title}</h4>
                          <span className="rounded-lg bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600">بقالك فيها: {bh.since || 'من فترة'}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">أيام البعد عنها: <strong className="text-emerald-600">{bh.cleanDays} يوم</strong></p>
                      </div>
                      <button onClick={() => deleteBadHabit(bh.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                    </div>

                    <div className="flex gap-2">
                      <button onClick={() => incrementCleanDay(bh.id)} className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-500">عدّيت النهارده بنجاح</button>
                      <button onClick={() => resetBadHabit(bh.id)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600">تصفير</button>
                    </div>

                    {/* User's own quitting steps/plans */}
                    <div className="space-y-2 border-t border-slate-100 pt-3">
                      <div className="text-xs font-bold text-slate-700">خطتك للتخلص منها:</div>
                      {(bh.steps || []).map((s) => (
                        <button key={s.id} onClick={() => toggleBadHabitStep(bh.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                          {s.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                          <span>{s.title}</span>
                        </button>
                      ))}
                      <div className="flex gap-2">
                        <input type="text" value={badStepInputs[bh.id] || ''} onChange={(e) => setBadStepInputs((p) => ({ ...p, [bh.id]: e.target.value }))} placeholder="أضف خطة أو خطوة للتخلص منها..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs" />
                        <button onClick={() => addBadHabitStep(bh.id)} className="whitespace-nowrap rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-bold text-white">إضافة خطة</button>
                      </div>
                    </div>

                    <input type="text" value={bh.comment || ''} onChange={(e) => updateBadHabitComment(bh.id, e.target.value)} placeholder="تعليقك الشخصي..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= GOALS TAB ================= */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">الأهداف وتقسيمها</h3>
                  <p className="text-xs text-slate-500">نسبة التقدم تتحرك فقط عند إنجاز المراحل الفعلية</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'yearly', label: 'أهداف السنة' },
                    { id: 'monthly', label: 'أهداف الشهر' },
                    { id: 'weekly', label: 'أهداف الأسبوع' },
                    { id: 'daily', label: 'أهداف اليوم' },
                  ].map((s) => (
                    <button key={s.id} onClick={() => setGoalScope(s.id)} className={`rounded-xl px-3.5 py-2 text-xs font-bold ${goalScope === s.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {s.label} ({(data.goals[s.id] || []).length})
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={(e) => addGoal(e, true)} className="mb-2 grid grid-cols-1 gap-3 md:grid-cols-4">
                <input ref={goalInputRef} type="text" value={newGoalTitle} onChange={(e) => { setNewGoalTitle(e.target.value); if (goalFormError) setGoalFormError(''); }} placeholder="اكتب هدفك هنا..." className={`rounded-xl border px-4 py-2.5 text-sm md:col-span-2 ${goalFormError ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'}`} />
                <select value={newGoalArea} onChange={(e) => setNewGoalArea(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm">
                  <option value="الدين والعبادات">الدين والعبادات</option>
                  <option value="الشغل والمشاريع">الشغل والمشاريع</option>
                  <option value="المال والادخار">المال والادخار</option>
                  <option value="الصحة واللياقة">الصحة واللياقة</option>
                  <option value="التعلم والتطوير">التعلم والتطوير</option>
                  <option value="الأسرة والحياة">الأسرة والحياة</option>
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 whitespace-nowrap rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-500 flex items-center justify-center gap-1">
                    <Wand2 className="h-3.5 w-3.5" />
                    <span>تقسيم AI</span>
                  </button>
                  <button type="button" onClick={(e) => addGoal(e, false)} className="whitespace-nowrap rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold text-slate-700">
                    بنفسي
                  </button>
                </div>
              </form>
              {goalFormError && <p className="mb-4 text-xs font-bold text-rose-600">{goalFormError}</p>}
              {!goalFormError && <div className="mb-4" />}

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {(data.goals[goalScope] || []).map((goal) => {
                  const steps = goal.steps || [];
                  const doneSteps = steps.filter((s) => s.done).length;
                  const pct = steps.length ? Math.round((doneSteps / steps.length) * 100) : 0;
                  const remaining = 100 - pct;
                  return (
                    <div key={goal.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">{goal.area}</span>
                          <h4 className="mt-2 font-bold text-slate-900">{goal.title}</h4>
                        </div>
                        <button onClick={() => deleteGoal(goalScope, goal.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>

                      <div className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-emerald-600">وصلت لإيه: {pct}% ({doneSteps}/{steps.length})</span>
                          <span className="text-amber-600">فاضلك: {remaining}%</span>
                        </div>
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-emerald-600 transition-all duration-300" style={{ width: `${pct}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        {steps.map((s) => (
                          <div key={s.id} className="flex items-center gap-2">
                            <button onClick={() => toggleGoalStep(goalScope, goal.id, s.id)} className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-white'}`}>
                              {s.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Circle className="h-4 w-4 shrink-0 text-slate-400" />}
                              <span>{s.title}</span>
                            </button>
                            <button onClick={() => deleteGoalStep(goalScope, goal.id, s.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input type="text" value={goalStepInputs[goal.id] || ''} onChange={(e) => setGoalStepInputs((p) => ({ ...p, [goal.id]: e.target.value }))} placeholder="أضف خطوة/مرحلة بنفسك..." className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs" />
                          <button onClick={() => addCustomGoalStep(goalScope, goal.id)} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">إضافة</button>
                        </div>
                      </div>

                      <input type="text" value={goal.comment || ''} onChange={(e) => updateGoalComment(goalScope, goal.id, e.target.value)} placeholder="تعليقك على الهدف..." className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= INTERACTIVE CALENDAR + END OF MONTH SUMMARY ================= */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold">خطة شهر {selectedMonth}</h3>
                  <p className="text-xs text-slate-500">{gregorianStr} {hijriStr ? `• ${hijriStr}` : ''}</p>
                </div>
                <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-medium" />
              </div>
              <form onSubmit={addMonthlyPlanItem} className="mb-3 flex flex-col gap-2 sm:flex-row">
                <input type="text" value={newMonthPlanItem} onChange={(e) => setNewMonthPlanItem(e.target.value)} placeholder="اكتب هدف أو مهمة كبيرة خلال الشهر..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2 text-sm" />
                <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">إضافة للشهر</button>
              </form>
              <div className="flex flex-wrap gap-2">
                {(data.monthlyPlans?.[selectedMonth] || []).map((mp) => (
                  <button key={mp.id} onClick={() => toggleMonthlyPlanItem(mp.id)} className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium ${mp.done ? 'border-emerald-300 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                    {mp.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                    <span>{mp.text}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
                <h3 className="mb-3 text-lg font-bold">التقويم اليومي للشهر (مربوط بعاداتك اليومية)</h3>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
                  {monthDaysList.map((d) => {
                    const isSelected = d.key === selectedDateKey;
                    const bg = d.pct === 100 ? 'bg-emerald-500 border-emerald-600 text-white' : d.pct >= 50 ? 'bg-emerald-100 border-emerald-300 text-emerald-900' : d.pct > 0 ? 'bg-amber-50 border-amber-300 text-amber-900' : 'bg-slate-50 border-slate-200 text-slate-700';
                    return (
                      <button key={d.key} onClick={() => setSelectedDateKey(d.key)} className={`relative flex flex-col items-center justify-center rounded-xl border p-2.5 transition ${bg} ${isSelected ? 'ring-2 ring-sky-500 ring-offset-1' : ''}`}>
                        {d.isToday && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-sky-500" title="اليوم" />}
                        <span className="text-sm font-bold">{d.dayNum}</span>
                        <span className="mt-0.5 text-[10px] font-semibold">{d.pct}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs text-slate-500">سجل يوم</div>
                    <h4 className="font-bold text-slate-900">{selectedDateKey}</h4>
                  </div>
                  <span className="rounded-xl bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">{activeDayPercent}% إنجاز</span>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-slate-700">العادات اليومية في اليوم ده:</div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {data.habits.map((h) => {
                      const done = activeDayHabitIds.includes(h.id);
                      return (
                        <button key={h.id} onClick={() => toggleCalendarHabit(h.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                          {done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                          <span>{h.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <form onSubmit={addCalendarTask} className="flex gap-2">
                  <input type="text" value={newCalTask} onChange={(e) => setNewCalTask(e.target.value)} placeholder="أضف مهمة لليوم ده..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs" />
                  <button type="submit" className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white">إضافة</button>
                </form>
                <div className="space-y-1.5">
                  {activeDayLog.tasks.map((t) => (
                    <button key={t.id} onClick={() => toggleCalendarTask(t.id)} className={`flex w-full items-center gap-2 rounded-xl border p-2 text-right text-xs ${t.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                      {t.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                      <span>{t.text}</span>
                    </button>
                  ))}
                </div>

                <textarea rows={2} value={activeDayLog.comment} onChange={(e) => updateCalendarComment(e.target.value)} placeholder="تعليقك على اليوم..." className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
              </div>
            </div>

            {/* End-of-Month Summary Report */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-emerald-900">ملخص إنجازك في شهر {selectedMonth} (آخر الشهر عملت إيه)</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">متوسط الالتزام</div>
                  <div className="mt-1 text-xl font-bold text-emerald-600">{monthlySummaryStats.avgPct}%</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">الأيام النشطة</div>
                  <div className="mt-1 text-xl font-bold text-sky-600">{monthlySummaryStats.activeDaysCount} يوم</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">مهام منجزة</div>
                  <div className="mt-1 text-xl font-bold text-indigo-600">{monthlySummaryStats.totalDoneTasks}</div>
                </div>
                <div className="rounded-xl bg-white p-3 border border-emerald-100">
                  <div className="text-xs text-slate-500">أفضل يوم</div>
                  <div className="mt-1 text-sm font-bold text-amber-600">{monthlySummaryStats.bestDay.key} ({monthlySummaryStats.bestDay.pct}%)</div>
                </div>
              </div>
              {monthlySummaryStats.commentsList.length > 0 && (
                <div className="rounded-xl bg-white p-3 border border-emerald-100 text-xs space-y-1">
                  <div className="font-bold text-slate-700">ملخص تعليقاتك خلال الشهر:</div>
                  {monthlySummaryStats.commentsList.map((c) => (
                    <div key={c.date} className="text-slate-600">• <strong>{c.date}:</strong> {c.text}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= BRAIN TRAINING TAB ================= */}
        {activeTab === 'brain' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-indigo-950">تمارين تنشيط الدماغ والذكاء</h3>
                <p className="text-xs text-indigo-700">أسئلة متجددة تلقائياً بمستويات متعددة</p>
              </div>
              <div className="rounded-2xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
                نقاطك: {data.brainScore || 0}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {/* 1. Math */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">1. الحساب السريع</span>
                  <span className={`rounded-lg px-2 py-0.5 font-mono text-xs font-bold ${mathTimer <= 5 && mathActive ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-700'}`}>
                    {mathTimer} ث
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.math?.[mathLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${data.brainProgress?.math?.[mathLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: 'سهل' }, { id: 'medium', label: 'متوسط' }, { id: 'hard', label: 'صعب' }].map((l) => (
                    <button key={l.id} onClick={() => { setMathLevel(l.id); startMathRound(l.id); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${mathLevel === l.id ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 py-4 text-center font-mono text-3xl font-extrabold text-indigo-600">
                  {mathProblem.a} {mathProblem.op} {mathProblem.b} = ؟
                </div>
                <form onSubmit={checkMath} className="flex gap-2">
                  <input type="text" value={mathAnswer} onChange={(e) => setMathAnswer(e.target.value)} placeholder="الناتج..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">تحقق</button>
                </form>
                <button onClick={() => startMathRound(mathLevel)} className="w-full rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">ابدأ تحدي بالوقت</button>
                {mathFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${mathFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {mathFeedback}
                  </p>
                )}
              </div>

              {/* 2. Memory */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">2. الذاكرة السريعة</span>
                  <span className="text-xs text-slate-500">مستوى {memoryLevel}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.memory?.[memoryLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${data.brainProgress?.memory?.[memoryLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <button key={lvl} onClick={() => { setMemoryLevel(lvl); startMemoryRound(lvl); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${memoryLevel === lvl ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      م{lvl} ({lvl + 3})
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-slate-50 py-4 text-center font-mono text-2xl font-bold tracking-widest text-slate-800">
                  {memoryVisible ? memorySeq.join(' ') : '• • • •'}
                </div>
                <form onSubmit={checkMemory} className="flex gap-2">
                  <input type="text" value={memoryInput} onChange={(e) => setMemoryInput(e.target.value)} placeholder="اكتب الأرقام..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">تأكيد</button>
                </form>
                <button onClick={() => startMemoryRound(memoryLevel)} className="w-full rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">اعرض الأرقام</button>
                {memoryResult && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${memoryFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {memoryResult}
                  </p>
                )}
              </div>

              {/* 3. Riddles */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold">3. ألغاز الذكاء</span>
                  <span className="text-xs text-slate-500">سؤال {(riddleIdx % 100) + 1} / 100</span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>تقدم المستوى</span>
                    <span>{data.brainProgress?.riddle?.[riddleLevel] || 0} / 100 سؤال</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${data.brainProgress?.riddle?.[riddleLevel] || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  {[{ id: 'easy', label: 'سهل' }, { id: 'medium', label: 'متوسط' }, { id: 'hard', label: 'صعب' }].map((l) => (
                    <button key={l.id} onClick={() => { setRiddleLevel(l.id); setRiddleIdx(0); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${riddleLevel === l.id ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {l.label}
                    </button>
                  ))}
                </div>
                <p className="rounded-xl bg-amber-50 p-3.5 text-sm font-medium text-amber-950">{currentRiddle.q}</p>
                {showRiddleHint && <p className="text-xs text-amber-700">تلميح: {currentRiddle.hint}</p>}
                <form onSubmit={checkRiddle} className="flex gap-2">
                  <input type="text" value={riddleUserAns} onChange={(e) => setRiddleUserAns(e.target.value)} placeholder="اكتب إجابتك..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  <button type="submit" className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-white">إجابة</button>
                </form>
                <div className="flex gap-2">
                  <button onClick={() => setShowRiddleHint(true)} className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">تلميح</button>
                  <button onClick={() => { setRiddleIdx((i) => i + 1); setRiddleUserAns(''); setRiddleFeedback(''); setRiddleFeedbackType('info'); setShowRiddleHint(false); }} className="flex-1 rounded-xl border border-slate-200 py-1.5 text-xs font-medium text-slate-600">اللغز التالي</button>
                </div>
                {riddleFeedback && (
                  <p className={`rounded-xl border px-3 py-2 text-xs font-bold ${riddleFeedbackType === 'error' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {riddleFeedback}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= PRAYERS & CUSTOM WORSHIP ================= */}
        {activeTab === 'prayers' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">الصلوات الخمس والوقت والتاريخ</h3>
                    <p className="text-xs text-slate-500">{gregorianStr} {hijriStr ? `| ${hijriStr}` : ''}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    <select value={data.city || 'Cairo'} onChange={(e) => setData((prev) => ({ ...prev, city: e.target.value }))} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium">
                      {EGYPT_CITIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                    <button onClick={() => fetchLivePrayers(data.city || 'Cairo')} className="rounded-xl border border-slate-200 p-2">
                      <RefreshCw className={`h-3.5 w-3.5 ${prayerStatus === 'loading' ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button key={p.id} onClick={() => togglePrayer(p.id)} className={`flex items-center justify-between rounded-2xl border p-4 ${done ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/70'}`}>
                        <div className="flex items-center gap-3">
                          {done ? <CheckCircle2 className="h-6 w-6 text-emerald-600" /> : <Circle className="h-6 w-6 text-slate-400" />}
                          <div className="text-right">
                            <div className="font-bold">{p.name}</div>
                            <div className="text-xs text-slate-500">{p.time}</div>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold ${done ? 'text-emerald-600' : 'text-slate-400'}`}>{done ? 'تمت' : 'علّم بعد الصلاة'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-lg font-bold">أذكار الصباح والمساء والعبادات الإضافية</h3>
                <form onSubmit={addCustomWorship} className="flex flex-col gap-2 sm:flex-row">
                  <input type="text" value={newWorshipName} onChange={(e) => setNewWorshipName(e.target.value)} placeholder="أضف صلاة أو عبادة بنفسك..." className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm" />
                  <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-4 py-2 text-sm font-bold text-white">إضافة</button>
                </form>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(data.extraWorship || []).map((w) => (
                    <button key={w.id} onClick={() => toggleExtraWorship(w.id)} className={`flex items-center gap-2.5 rounded-xl border p-3.5 ${w.done ? 'border-sky-300 bg-sky-50' : 'border-slate-200 bg-slate-50'}`}>
                      {w.done ? <CheckCircle2 className="h-5 w-5 text-sky-600" /> : <Circle className="h-5 w-5 text-slate-400" />}
                      <span className="text-sm font-medium">{w.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <Clock className="h-8 w-8 text-emerald-600" />
              <h3 className="mt-3 text-lg font-bold">الساعة الآن</h3>
              <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-600">{timeStr}</div>
              <p className="mt-2 text-xs text-slate-500">{gregorianStr}</p>
              {hijriStr && <p className="mt-1 text-xs text-slate-500">{hijriStr}</p>}
            </div>
          </div>
        )}

        {/* ================= WORK & CUSTOM TIMER ================= */}
        {activeTab === 'work' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <form onSubmit={addWorkTask} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
                <input type="text" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="اكتب مهمة شغل جديدة..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2" />
                <input type="text" value={newTaskProject} onChange={(e) => setNewTaskProject(e.target.value)} placeholder="المشروع" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                <div className="flex gap-2">
                  <select value={newTaskPriority} onChange={(e) => setNewTaskPriority(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-2 py-2.5 text-sm">
                    <option value="عالية">عالية</option>
                    <option value="متوسطة">متوسطة</option>
                    <option value="منخفضة">منخفضة</option>
                  </select>
                  <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-bold text-white">إضافة</button>
                </div>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <h3 className="text-lg font-bold">لوحة الشغل والمشاريع</h3>
                {data.workTasks.map((task) => {
                  const badge = task.status === 'done' ? 'bg-emerald-100 text-emerald-700' : task.status === 'in_progress' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700';
                  const label = task.status === 'done' ? 'تمت' : task.status === 'in_progress' ? 'شغال عليها' : 'قائمة الانتظار';
                  return (
                    <div key={task.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div>
                        <div className={`font-medium ${task.status === 'done' ? 'line-through text-slate-400' : ''}`}>{task.title}</div>
                        <div className="text-xs text-slate-500">{task.project} • أولوية {task.priority}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => cycleTaskStatus(task.id)} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${badge}`}>{label}</button>
                        <button onClick={() => deleteWorkTask(task.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm space-y-3">
                <div className="text-sm font-semibold text-sky-600">مؤقت التركيز (حدد وقتك)</div>
                <div className="flex justify-center gap-1.5">
                  {[15, 25, 45, 60].map((m) => (
                    <button key={m} onClick={() => setTimerPreset(m)} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${customMinutes === m ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
                      {m} د
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <input type="number" min="1" max="180" value={customMinutes} onChange={(e) => setTimerPreset(e.target.value)} className="w-20 rounded-xl border border-slate-300 px-2 py-1 text-center text-xs font-bold" />
                  <span className="text-xs text-slate-500">دقيقة مخصصة</span>
                </div>
                <div className="my-2 font-mono text-5xl font-bold">{formatTimer(timerSeconds)}</div>
                <div className="flex items-center justify-center gap-2">
                  <button onClick={() => setTimerRunning((r) => !r)} className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{timerRunning ? 'إيقاف' : 'ابدأ'}</span>
                  </button>
                  <button onClick={() => setTimerPreset(customMinutes)} className="rounded-xl border border-slate-200 p-2"><RotateCcw className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 className="font-bold">دنيتك إزاي النهارده؟</h3>
                <div className="grid grid-cols-2 gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button key={m.id} onClick={() => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, mood: m.id } }))} className={`rounded-xl border p-2.5 text-xs font-medium ${data.dailyCheckIn.mood === m.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <textarea rows={2} value={data.dailyCheckIn.focusNote} onChange={(e) => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, focusNote: e.target.value } }))} placeholder="اكتب تركيزك النهارده..." className="w-full rounded-xl border border-slate-300 p-2.5 text-xs" />
              </div>
            </div>
          </div>
        )}

        {/* ================= FINANCE TAB ================= */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 font-bold"><Calendar className="h-5 w-5 text-emerald-600" /><span>حسابات شهر:</span></div>
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-medium" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">دخل الشهر</div><div className="mt-2 text-2xl font-bold text-emerald-600">{financeSummary.income.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">مصاريف الشهر</div><div className="mt-2 text-2xl font-bold text-rose-500">{financeSummary.expenses.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">ادخار الشهر</div><div className="mt-2 text-2xl font-bold text-amber-500">{financeSummary.saving.toLocaleString()} ج.م</div></div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="text-xs text-slate-500">الرصيد المتاح</div><div className="mt-2 text-2xl font-bold text-sky-600">{financeSummary.balance.toLocaleString()} ج.م</div></div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <form onSubmit={handleParseBankSms} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="mb-2 flex items-center gap-2 font-bold text-sky-600"><MessageSquareText className="h-5 w-5" /><span>استيراد من رسالة البنك أو المحفظة (SMS)</span></div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input type="text" value={smsText} onChange={(e) => setSmsText(e.target.value)} placeholder="الصق نص رسالة البنك أو إنستاباي هنا..." className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm" />
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white">قراءة وتسجيل</button>
                  </div>
                </form>

                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
                  <input type="text" value={newTxTitle} onChange={(e) => setNewTxTitle(e.target.value)} placeholder="المصروف أو الدخل..." className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm sm:col-span-2" />
                  <input type="number" value={newTxAmount} onChange={(e) => setNewTxAmount(e.target.value)} placeholder="المبلغ" className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <select value={newTxType} onChange={(e) => setNewTxType(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-2 py-2.5 text-sm">
                      <option value="expense">مصروف</option>
                      <option value="income">دخل</option>
                      <option value="saving">ادخار</option>
                    </select>
                    <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white">تسجيل</button>
                  </div>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2.5">
                  <h3 className="font-bold">سجل شهر {selectedMonth}</h3>
                  {monthTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                      <div>
                        <div className="font-medium">{tx.title}</div>
                        <div className="text-xs text-slate-500">{tx.date} • {tx.source}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`font-bold ${tx.type === 'income' ? 'text-emerald-600' : tx.type === 'saving' ? 'text-amber-500' : 'text-rose-500'}`}>
                          {tx.type === 'income' ? '+' : '-'}{tx.amount.toLocaleString()} ج.م
                        </span>
                        <button onClick={() => deleteTransaction(tx.id)} className="text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="mb-4 font-bold">توزيع شهر {selectedMonth}</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={financePieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4}>
                        {financePieData.map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
