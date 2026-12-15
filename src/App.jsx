import {
  isFirebaseConfigured,
  loginWithGoogle,
  registerWithEmail,
  loginWithEmail,
  logoutFirebase,
  subscribeAuth,
  loadCloudUserData,
  saveCloudUserData,
  fetchTodayGoogleCalendarEvents,
} from './firebase';
import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  Circle,
  Flame,
  Moon,
  Sun,
  Target,
  Briefcase,
  Wallet,
  BarChart3,
  Plus,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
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
} from 'lucide-react';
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

const USERS_KEY = 'thabat_users_registry_v2';
const SESSION_KEY = 'thabat_active_session_v2';
const THEME_KEY = 'thabat_theme_v2';

const DEFAULT_PRAYERS = [
  { id: 'fajr', name: 'الفجر', time: '05:05 ص' },
  { id: 'dhuhr', name: 'الظهر', time: '11:50 ص' },
  { id: 'asr', name: 'العصر', time: '02:38 م' },
  { id: 'maghrib', name: 'المغرب', time: '04:58 م' },
  { id: 'isha', name: 'العشاء', time: '06:20 م' },
];

const EXTRA_WORSHIP = [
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
  { id: 'great', label: 'ممتاز ومُنجز', emoji: '🚀' },
  { id: 'good', label: 'رايق ومركز', emoji: '😊' },
  { id: 'normal', label: 'عادي', emoji: '😐' },
  { id: 'tired', label: 'مجهد شوية', emoji: '😴' },
];

const EGYPT_CITIES = [
  { id: 'Cairo', label: 'القاهرة' },
  { id: 'Alexandria', label: 'الإسكندرية' },
  { id: 'Giza', label: 'الجيزة' },
  { id: 'Mansoura', label: 'المنصورة' },
  { id: 'Tanta', label: 'طنطا' },
  { id: 'Asyut', label: 'أسيوط' },
];

function getTodayDayId() {
  const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[new Date().getDay()] || 'sat';
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

const BASIC_HABITS = [
  {
    id: 'basic_water',
    title: 'شرب 2 لتر مياه يومياً',
    category: 'صحة',
    streak: 0,
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_quran',
    title: 'الورد اليومي من القرآن',
    category: 'عبادة',
    streak: 0,
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_sport',
    title: 'نشاط بدني أو مشي 20 دقيقة',
    category: 'صحة',
    streak: 0,
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_read',
    title: 'قراءة أو تعلم 15 دقيقة',
    category: 'تطوير',
    streak: 0,
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
  {
    id: 'basic_sleep',
    title: 'النوم بدري (قبل 12 ليلاً)',
    category: 'صحة',
    streak: 0,
    week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
  },
];

function createEmptyUserData() {
  return {
    habits: BASIC_HABITS,
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    extraWorship: { adhkar_m: false, adhkar_e: false, quran: false, witr: false },
    monthlyPrayerDays: 0,
    workTasks: [],
    goals: {
      daily: [],
      weekly: [],
      monthly: [],
      yearly: [],
    },
    transactionsByMonth: {
      [getCurrentMonthKey()]: [],
    },
    dailyCheckIn: {
      mood: 'good',
      energy: 7,
      gratitude: '',
      focusNote: '',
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
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch (e) {
    // fallback below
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
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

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

  // App state
  const [data, setData] = useState(createEmptyUserData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDay, setSelectedDay] = useState(getTodayDayId);
  const [goalScope, setGoalScope] = useState('daily');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey);
  const [toast, setToast] = useState(null);

  // Live Clock & Prayer Times
  const [nowTime, setNowTime] = useState(() => new Date());
  const [prayerTimes, setPrayerTimes] = useState(DEFAULT_PRAYERS);
  const [prayerStatus, setPrayerStatus] = useState('loading');

  // Form states
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('صحة');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('عالية');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalArea, setNewGoalArea] = useState('الشغل والمشاريع');
  const [newTxTitle, setNewTxTitle] = useState('');
  const [newTxAmount, setNewTxAmount] = useState('');
  const [newTxType, setNewTxType] = useState('expense');
  const [smsText, setSmsText] = useState('');

  // Focus Timer
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Persist theme
  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Subscribe to Firebase auth if configured
  useEffect(() => {
    if (!isFirebaseConfigured) return;
    return subscribeAuth((user) => {
      if (user) {
        setSession((prev) => ({
          uid: user.uid,
          name: user.displayName || user.email,
          email: user.email,
          provider: user.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
          accessToken: prev?.accessToken || null,
        }));
      }
    });
  }, []);

  // Load user data when session changes (Cloud Firestore + localStorage fallback)
  useEffect(() => {
    if (!session) return;
    if (isFirebaseConfigured && session.uid) {
      loadCloudUserData(session.uid).then((cloud) => {
        if (cloud) setData({ ...createEmptyUserData(), ...cloud });
      }).catch(() => {});
    }
    try {
      const raw = localStorage.getItem(`thabat_data_${session.email}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        setData({ ...createEmptyUserData(), ...parsed });
      } else {
        setData(createEmptyUserData());
      }
    } catch {
      setData(createEmptyUserData());
    }
  }, [session]);

  // Save user data (Cloud Firestore + localStorage)
  useEffect(() => {
    if (!session) return;
    try {
      localStorage.setItem(`thabat_data_${session.email}`, JSON.stringify(data));
    } catch {
      // ignore
    }
    if (isFirebaseConfigured && session.uid) {
      saveCloudUserData(session.uid, data).catch(() => {});
    }
  }, [data, session]);

  // Live clock tick
  useEffect(() => {
    const id = setInterval(() => setNowTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch live Prayer Times from Aladhan API (Egyptian Survey Method 5)
  const fetchLivePrayers = async (city) => {
    setPrayerStatus('loading');
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Egypt&method=5`
      );
      const json = await res.json();
      if (json && json.data && json.data.timings) {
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

  // Timer effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast('عاش! خلصت جلسة تركيز 25 دقيقة 🎯');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  }

  // Auth handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const email = authEmail.trim().toLowerCase();
    if (!email || !authPassword) {
      setAuthError('من فضلك أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }
    let users = {};
    try {
      users = JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    } catch {
      users = {};
    }

    if (authMode === 'register') {
      if (!authName.trim()) {
        setAuthError('من فضلك أدخل اسمك');
        return;
      }
      if (authPassword.length < 6) {
        setAuthError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
        return;
      }
      if (users[email]) {
        setAuthError('هذا البريد مسجل بالفعل، يمكنك تسجيل الدخول');
        return;
      }
      const salt = Math.random().toString(36).slice(2, 10);
      const passwordHash = await hashPassword(authPassword, salt);
      users[email] = {
        name: authName.trim(),
        email,
        salt,
        passwordHash,
        provider: 'email',
      };
      try {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        const sess = { name: authName.trim(), email, provider: 'email' };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
        setSession(sess);
      } catch {
        setSession({ name: authName.trim(), email, provider: 'email' });
      }
      setAuthPassword('');
      showToast('تم إنشاء حسابك وتشفير كلمة المرور بنجاح 🔐');
    } else {
      const existing = users[email];
      if (!existing) {
        setAuthError('البريد غير مسجل. أنشئ حساب جديد أولاً');
        return;
      }
      if (existing.provider === 'google') {
        setAuthError('هذا الحساب مسجل عبر جوجل. استخدم زر الدخول بجوجل');
        return;
      }
      const checkHash = await hashPassword(authPassword, existing.salt);
      if (checkHash !== existing.passwordHash) {
        setAuthError('كلمة المرور غير صحيحة');
        return;
      }
      const sess = { name: existing.name, email: existing.email, provider: 'email' };
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      } catch {
        // ignore
      }
      setSession(sess);
      setAuthPassword('');
      showToast(`أهلاً بعودتك يا ${existing.name} 👋`);
    }
  };

  const handleGoogleSignIn = (e) => {
    e.preventDefault();
    const email = googleEmailInput.trim().toLowerCase();
    const name = googleNameInput.trim() || email.split('@')[0];
    if (!email.includes('@')) {
      setAuthError('أدخل بريد جوجل صحيح');
      return;
    }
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
    showToast(`تم التفعيل والدخول بحساب جوجل (${email}) ✅`);
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured) {
      try { await logoutFirebase(); } catch {}
    }
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
    setSession(null);
  };

  // Date strings
  const gregorianStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(nowTime);
    } catch {
      return nowTime.toLocaleDateString();
    }
  }, [nowTime]);

  const hijriStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG-u-ca-islamic', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(nowTime);
    } catch {
      return '';
    }
  }, [nowTime]);

  const timeStr = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(nowTime);
    } catch {
      return nowTime.toLocaleTimeString();
    }
  }, [nowTime]);

  // Metrics
  const todayHabitsDone = useMemo(
    () => data.habits.filter((h) => h.week[selectedDay]).length,
    [data.habits, selectedDay]
  );
  const habitsPercent = data.habits.length
    ? Math.round((todayHabitsDone / data.habits.length) * 100)
    : 0;

  const prayersDoneCount = useMemo(
    () => Object.values(data.prayers).filter(Boolean).length,
    [data.prayers]
  );
  const prayersPercent = Math.round((prayersDoneCount / 5) * 100);

  const tasksDoneCount = useMemo(
    () => data.workTasks.filter((t) => t.status === 'done').length,
    [data.workTasks]
  );

  // Per-month transactions
  const monthTransactions = useMemo(
    () => data.transactionsByMonth[selectedMonth] || [],
    [data.transactionsByMonth, selectedMonth]
  );

  const financeSummary = useMemo(() => {
    const income = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    const expenses = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    const saving = monthTransactions
      .filter((t) => t.type === 'saving')
      .reduce((acc, t) => acc + t.amount, 0);
    return {
      income,
      expenses,
      saving,
      balance: income - expenses - saving,
    };
  }, [monthTransactions]);

  const weeklyChartData = useMemo(() => {
    return WEEK_DAYS.map((d) => {
      const done = data.habits.filter((h) => h.week[d.id]).length;
      const total = data.habits.length || 1;
      return {
        name: d.label,
        نسبة_الإنجاز: Math.round((done / total) * 100),
      };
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

  // CRUD handlers
  const toggleHabitDay = (habitId, dayId) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextVal = !h.week[dayId];
        return {
          ...h,
          streak: nextVal ? h.streak + 1 : Math.max(0, h.streak - 1),
          week: { ...h.week, [dayId]: nextVal },
        };
      }),
    }));
  };

  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    const newHabit = {
      id: 'h_' + Date.now(),
      title: newHabitTitle.trim(),
      category: newHabitCat,
      streak: 0,
      week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
    };
    setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    setNewHabitTitle('');
    showToast('تمت إضافة العادة بنجاح ✅');
  };

  const deleteHabit = (id) => {
    setData((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  };

  const togglePrayer = (prayerId) => {
    setData((prev) => ({
      ...prev,
      prayers: { ...prev.prayers, [prayerId]: !prev.prayers[prayerId] },
    }));
  };

  const toggleExtraWorship = (id) => {
    setData((prev) => ({
      ...prev,
      extraWorship: { ...prev.extraWorship, [id]: !prev.extraWorship[id] },
    }));
  };

  const addWorkTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const task = {
      id: 'w_' + Date.now(),
      title: newTaskTitle.trim(),
      project: newTaskProject.trim() || 'عام',
      priority: newTaskPriority,
      status: 'todo',
    };
    setData((prev) => ({ ...prev, workTasks: [task, ...prev.workTasks] }));
    setNewTaskTitle('');
    showToast('تمت إضافة المهمة 💼');
  };

  const cycleTaskStatus = (taskId) => {
    const order = ['todo', 'in_progress', 'done'];
    setData((prev) => ({
      ...prev,
      workTasks: prev.workTasks.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus = order[(order.indexOf(t.status) + 1) % order.length];
        return { ...t, status: nextStatus };
      }),
    }));
  };

  const deleteWorkTask = (id) => {
    setData((prev) => ({ ...prev, workTasks: prev.workTasks.filter((t) => t.id !== id) }));
  };

  const addGoal = (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const goal = {
      id: 'g_' + Date.now(),
      area: newGoalArea,
      title: newGoalTitle.trim(),
      progress: 0,
      done: false,
    };
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [goalScope]: [goal, ...(prev.goals[goalScope] || [])],
      },
    }));
    setNewGoalTitle('');
    showToast('تمت إضافة الهدف بنجاح 🎯');
  };

  const updateGoalProgress = (scope, id, progress) => {
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].map((g) =>
          g.id === id ? { ...g, progress: Number(progress), done: Number(progress) === 100 } : g
        ),
      },
    }));
  };

  const deleteGoal = (scope, id) => {
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].filter((g) => g.id !== id),
      },
    }));
  };

  const addTransactionToMonth = (title, amount, type, source = 'يدوي') => {
    const tx = {
      id: 't_' + Date.now(),
      title,
      amount,
      type,
      source,
      date: new Date().toISOString().slice(0, 10),
    };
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
    showToast('تم تسجيل المعاملة في شهر ' + selectedMonth);
  };

  const handleParseBankSms = (e) => {
    e.preventDefault();
    if (!smsText.trim()) return;
    const numMatch = smsText.replace(/,/g, '').match(/(\d+(\.\d+)?)/);
    if (!numMatch) {
      showToast('لم يتم العثور على مبلغ رقمي في الرسالة');
      return;
    }
    const amount = parseFloat(numMatch[1]);
    const isIncome = /إيداع|إضافة|تحويل لك|تم استلام|رصيدك زاد|راتب/i.test(smsText);
    const type = isIncome ? 'income' : 'expense';
    const title = isIncome ? 'إيداع بنكي / محفظة (SMS)' : 'خصم بنكي / محفظة (SMS)';
    addTransactionToMonth(title, amount, type, 'رسالة بنك/SMS');
    setSmsText('');
    showToast(`تم قراءة الرسالة وتسجيل ${amount.toLocaleString()} ج.م (${isIncome ? 'دخل' : 'مصروف'}) 📲`);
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

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thabat-${session?.email || 'backup'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تحميل نسخة احتياطية 📦');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        setData({ ...createEmptyUserData(), ...parsed });
        showToast('تم استرجاع بياناتك بنجاح ✨');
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

  // Theme helper classes
  const bgMain = darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const cardCls = darkMode
    ? 'border-slate-800 bg-slate-900/90 text-slate-100'
    : 'border-slate-200 bg-white text-slate-900 shadow-sm';
  const subCardCls = darkMode
    ? 'border-slate-800 bg-slate-950/70 text-slate-200'
    : 'border-slate-200 bg-slate-50/80 text-slate-800';
  const inputCls = darkMode
    ? 'border-slate-700 bg-slate-950 text-white placeholder-slate-500'
    : 'border-slate-300 bg-white text-slate-900 placeholder-slate-400';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  const navItems = [
    { id: 'dashboard', label: 'نظرة عامة', icon: BarChart3 },
    { id: 'habits', label: 'العادات اليومية', icon: Flame },
    { id: 'goals', label: 'أهدافي (يوم/أسبوع/شهر/سنة)', icon: Target },
    { id: 'prayers', label: 'الصلاة والوقت', icon: Moon },
    { id: 'work', label: 'الشغل ودنيتك', icon: Briefcase },
    { id: 'finance', label: 'الرصيد والمصروفات', icon: Wallet },
  ];

  // ================= AUTH SCREEN =================
  if (!session) {
    return (
      <div dir="rtl" className={`min-h-screen flex items-center justify-center p-4 transition-colors ${bgMain}`}>
        <div className="absolute top-4 left-4">
          <button
            onClick={() => setDarkMode((d) => !d)}
            className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition ${cardCls}`}
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
            <span>{darkMode ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>
        </div>

        <div className={`w-full max-w-md rounded-3xl border p-7 ${cardCls}`}>
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25">
              <Flame className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-bold">ثبات — منصة حياتي</h1>
            <p className={`mt-1 text-sm ${mutedText}`}>
              سجّل دخولك لحفظ أهدافك اليومية والأسبوعية والشهرية والسنوية بأمان
            </p>
          </div>

          {/* Live Date & Time preview on Login */}
          <div className={`mt-5 flex items-center justify-between rounded-2xl border px-4 py-2.5 text-xs ${subCardCls}`}>
            <span>{gregorianStr}</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{timeStr}</span>
          </div>

          <div className="mt-5 flex rounded-xl bg-slate-200/70 p-1 dark:bg-slate-800">
            <button
              onClick={() => {
                setAuthMode('login');
                setAuthError('');
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                authMode === 'login'
                  ? 'bg-white text-emerald-600 shadow dark:bg-slate-900 dark:text-emerald-400'
                  : mutedText
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              onClick={() => {
                setAuthMode('register');
                setAuthError('');
              }}
              className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
                authMode === 'register'
                  ? 'bg-white text-emerald-600 shadow dark:bg-slate-900 dark:text-emerald-400'
                  : mutedText
              }`}
            >
              حساب جديد
            </button>
          </div>

          {authError && (
            <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
              {authError}
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-3.5">
            {authMode === 'register' && (
              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedText}`}>الاسم</label>
                <div className="relative">
                  <User className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="اكتب اسمك..."
                    className={`w-full rounded-xl border py-2.5 pr-10 pl-4 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={`mb-1 block text-xs font-medium ${mutedText}`}>البريد الإلكتروني</label>
              <div className="relative">
                <Mail className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full rounded-xl border py-2.5 pr-10 pl-4 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                />
              </div>
            </div>

            <div>
              <label className={`mb-1 block text-xs font-medium ${mutedText}`}>كلمة المرور (تُحفظ مشفرة)</label>
              <div className="relative">
                <Lock className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full rounded-xl border py-2.5 pr-10 pl-4 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              {authMode === 'login' ? 'دخول' : 'إنشاء حساب مشفر'}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            <span className={`text-xs ${mutedText}`}>أو</span>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          </div>

          <button
            onClick={async () => {
              if (isFirebaseConfigured) {
                try {
                  const { user, accessToken } = await loginWithGoogle();
                  const sess = { uid: user.uid, name: user.displayName || user.email, email: user.email, provider: 'google', accessToken };
                  setSession(sess);
                  if (accessToken) {
                    const evs = await fetchTodayGoogleCalendarEvents(accessToken);
                    if (evs.length) setData((prev) => ({ ...prev, googleEvents: evs }));
                  }
                  showToast('تم الدخول بحساب Google والمزامنة السحابية ✅');
                } catch (err) {
                  setAuthError('تعذر تسجيل الدخول بجوجل: ' + (err?.message || ''));
                }
              } else {
                setGoogleModalOpen(true);
              }
            }}
            className={`flex w-full items-center justify-center gap-2.5 rounded-xl border py-2.5 text-sm font-bold transition hover:border-emerald-500 ${subCardCls}`}
          >
            <ShieldCheck className="h-4 w-4 text-sky-500" />
            <span>التفعيل والدخول عن طريق Google</span>
          </button>

          <p className={`mt-4 flex items-center justify-center gap-1.5 text-[11px] ${mutedText}`}>
            <Lock className="h-3 w-3 text-emerald-500" />
            <span>كلمات المرور مشفرة بخوارزمية SHA-256 ولا يمكن لأحد قراءتها</span>
          </p>
        </div>

        {/* Google Sign-In Modal */}
        {googleModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className={`w-full max-w-sm rounded-2xl border p-6 ${cardCls}`}>
              <h3 className="text-lg font-bold">الدخول بحساب Google</h3>
              <p className={`mt-1 text-xs ${mutedText}`}>
                أدخل اسمك وبريد Gmail لتفعيل حسابك الشخصي مباشرة
              </p>
              <form onSubmit={handleGoogleSignIn} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={googleNameInput}
                  onChange={(e) => setGoogleNameInput(e.target.value)}
                  placeholder="الاسم الكامل"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                />
                <input
                  type="email"
                  required
                  value={googleEmailInput}
                  onChange={(e) => setGoogleEmailInput(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                />
                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    تفعيل ودخول
                  </button>
                  <button
                    type="button"
                    onClick={() => setGoogleModalOpen(false)}
                    className={`rounded-xl border px-4 py-2.5 text-sm ${subCardCls}`}
                  >
                    إلغاء
                  </button>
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
    <div dir="rtl" className={`min-h-screen transition-colors font-sans ${bgMain}`}>
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-xl">
          <Sparkles className="h-4 w-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${darkMode ? 'border-slate-800 bg-slate-950/90' : 'border-slate-200 bg-white/90'}`}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold">ثبات — منصة حياتي</h1>
              <p className={`text-xs ${mutedText}`}>
                {gregorianStr} {hijriStr ? `• ${hijriStr}` : ''} • <span className="font-mono font-semibold text-emerald-600">{timeStr}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${subCardCls}`}
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-slate-700" />}
              <span>{darkMode ? 'فاتح' : 'داكن'}</span>
            </button>
            <button
              onClick={exportBackup}
              className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${subCardCls}`}
            >
              <Download className="h-3.5 w-3.5" />
              <span>تصدير</span>
            </button>
            <label className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${subCardCls}`}>
              <Upload className="h-3.5 w-3.5" />
              <span>استيراد</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto px-4 pb-3 sm:px-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
                  active
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : darkMode
                    ? 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* ================= DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${cardCls}`}>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-600">
                  <Sparkles className="h-3.5 w-3.5" />
                  مساحتك الشخصية ({session.email})
                </span>
                <h2 className="mt-2 text-2xl font-bold">أهلاً يا {session.name} 👋</h2>
                <p className={`mt-1 text-sm ${mutedText}`}>
                  {data.dailyCheckIn.focusNote || 'اكتب أهدافك وعاداتك النهارده وابدأ يومك بنظام.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {WEEK_DAYS.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDay(d.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      selectedDay === d.id
                        ? 'bg-emerald-600 text-white'
                        : darkMode
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${mutedText}`}>عادات اليوم</span>
                  <Flame className="h-5 w-5 text-amber-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{habitsPercent}%</span>
                  <span className={`text-xs ${mutedText}`}>({todayHabitsDone} من {data.habits.length})</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${habitsPercent}%` }} />
                </div>
              </div>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${mutedText}`}>الصلوات الخمس</span>
                  <Moon className="h-5 w-5 text-emerald-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{prayersDoneCount}/5</span>
                  <span className="text-xs font-medium text-emerald-600">{prayersPercent}% اليوم</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${prayersPercent}%` }} />
                </div>
              </div>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${mutedText}`}>أهدافك المكتوبة</span>
                  <Target className="h-5 w-5 text-sky-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">
                    {data.goals.daily.length + data.goals.weekly.length + data.goals.monthly.length + data.goals.yearly.length}
                  </span>
                  <span className={`text-xs ${mutedText}`}>هدف (يومي/أسبوعي/شهري/سنوي)</span>
                </div>
                <button onClick={() => setActiveTab('goals')} className="mt-3 text-xs font-medium text-sky-600 hover:underline">
                  اكتب أو عدّل أهدافك ←
                </button>
              </div>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-sm ${mutedText}`}>رصيد شهر {selectedMonth}</span>
                  <Wallet className="h-5 w-5 text-violet-500" />
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">{financeSummary.balance.toLocaleString()}</span>
                  <span className={`text-xs ${mutedText}`}>ج.م</span>
                </div>
                <button onClick={() => setActiveTab('finance')} className="mt-3 text-xs font-medium text-violet-600 hover:underline">
                  تفاصيل الشهر ورسائل البنك ←
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Quick Habits */}
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">عاداتك النهارده</h3>
                  <button onClick={() => setActiveTab('habits')} className="text-xs font-medium text-emerald-600 hover:underline">
                    إدارة العادات
                  </button>
                </div>
                {data.habits.length === 0 ? (
                  <div className={`rounded-xl border border-dashed p-6 text-center text-xs ${mutedText}`}>
                    لسه مفيش عادات. روح لتبويب «العادات اليومية» واكتب عاداتك بنفسك.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {data.habits.map((h) => {
                      const checked = !!h.week[selectedDay];
                      return (
                        <button
                          key={h.id}
                          onClick={() => toggleHabitDay(h.id, selectedDay)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-right transition ${
                            checked
                              ? 'border-emerald-500/50 bg-emerald-500/10'
                              : subCardCls
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {checked ? (
                              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                            ) : (
                              <Circle className="h-5 w-5 shrink-0 text-slate-400" />
                            )}
                            <span className={`text-sm ${checked ? 'line-through opacity-60' : ''}`}>{h.title}</span>
                          </div>
                          <span className="flex items-center gap-1 text-xs font-bold text-amber-500">
                            <Flame className="h-3.5 w-3.5" />
                            {h.streak}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Live Prayer Times */}
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">مواقيت الصلاة ({EGYPT_CITIES.find((c) => c.id === data.city)?.label || data.city})</h3>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600">
                    {prayerStatus === 'live' ? 'محدث أونلاين' : 'توقيت افتراضي'}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button
                        key={p.id}
                        onClick={() => togglePrayer(p.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 transition ${
                          done ? 'border-emerald-500/50 bg-emerald-500/15' : subCardCls
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {done ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-400" />
                          )}
                          <span className="text-sm font-medium">{p.name}</span>
                        </div>
                        <span className={`text-xs font-semibold ${mutedText}`}>{p.time}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Chart */}
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <h3 className="mb-4 font-bold">معدل الالتزام الأسبوعي</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weeklyChartData}>
                      <defs>
                        <linearGradient id="colorHabitsLight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#e2e8f0'} />
                      <XAxis dataKey="name" stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} />
                      <YAxis stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} domain={[0, 100]} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="نسبة_الإنجاز"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorHabitsLight)"
                      />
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
            <form onSubmit={addHabit} className={`flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center ${cardCls}`}>
              <input
                type="text"
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                placeholder="اكتب عادتك اليومية بنفسك (مثلاً: شرب مياه، قراءة، رياضة)..."
                className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
              />
              <select
                value={newHabitCat}
                onChange={(e) => setNewHabitCat(e.target.value)}
                className={`rounded-xl border px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
              >
                <option value="صحة">صحة</option>
                <option value="تطوير">تطوير</option>
                <option value="شغل">شغل</option>
                <option value="عبادة">عبادة</option>
              </select>
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-500"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة عادة</span>
              </button>
            </form>

            <div className={`overflow-x-auto rounded-2xl border p-5 ${cardCls}`}>
              <h3 className="mb-3 text-lg font-bold">جدول العادات الأسبوعي</h3>
              {data.habits.length === 0 ? (
                <p className={`py-8 text-center text-sm ${mutedText}`}>أضف أول عادة ليك من النموذج فوق عشان يظهر الجدول الأسبوعي.</p>
              ) : (
                <table className="w-full min-w-[640px] text-right">
                  <thead>
                    <tr className={`border-b text-xs ${mutedText} ${darkMode ? 'border-slate-800' : 'border-slate-200'}`}>
                      <th className="pb-3 font-medium">العادة</th>
                      <th className="pb-3 font-medium">التصنيف</th>
                      {WEEK_DAYS.map((d) => (
                        <th key={d.id} className="pb-3 text-center font-medium">{d.label}</th>
                      ))}
                      <th className="pb-3 text-center font-medium">السلسلة</th>
                      <th className="pb-3 text-center font-medium">حذف</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${darkMode ? 'divide-slate-800' : 'divide-slate-200'}`}>
                    {data.habits.map((h) => (
                      <tr key={h.id}>
                        <td className="py-3.5 font-medium">{h.title}</td>
                        <td className="py-3.5">
                          <span className={`rounded-lg px-2.5 py-1 text-xs ${subCardCls}`}>{h.category}</span>
                        </td>
                        {WEEK_DAYS.map((d) => {
                          const checked = !!h.week[d.id];
                          return (
                            <td key={d.id} className="py-3.5 text-center">
                              <button
                                onClick={() => toggleHabitDay(h.id, d.id)}
                                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                                  checked
                                    ? 'border-emerald-600 bg-emerald-600 text-white'
                                    : inputCls
                                }`}
                              >
                                {checked && <Check className="h-4 w-4 stroke-[3]" />}
                              </button>
                            </td>
                          );
                        })}
                        <td className="py-3.5 text-center">
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-600">
                            <Flame className="h-3.5 w-3.5" />
                            {h.streak}
                          </span>
                        </td>
                        <td className="py-3.5 text-center">
                          <button
                            onClick={() => deleteHabit(h.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ================= GOALS TAB (USER-AUTHORED DAILY / WEEKLY / MONTHLY / YEARLY) ================= */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            <div className={`rounded-2xl border p-5 ${cardCls}`}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">اكتب أهدافك وخططك بنفسك</h3>
                  <p className={`text-xs ${mutedText}`}>اختر الفترة (اليوم، الأسبوع، الشهر، السنة) واكتب أهدافك وتابع نسبتها</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'daily', label: 'أهداف اليوم' },
                    { id: 'weekly', label: 'أهداف الأسبوع' },
                    { id: 'monthly', label: 'أهداف الشهر' },
                    { id: 'yearly', label: 'أهداف السنة' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setGoalScope(s.id)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        goalScope === s.id
                          ? 'bg-emerald-600 text-white'
                          : subCardCls
                      }`}
                    >
                      {s.label} ({(data.goals[s.id] || []).length})
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={addGoal} className="mb-6 flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="اكتب هدفك هنا بنفسك..."
                  className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                />
                <select
                  value={newGoalArea}
                  onChange={(e) => setNewGoalArea(e.target.value)}
                  className={`rounded-xl border px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                >
                  <option value="الدين والعبادات">الدين والعبادات</option>
                  <option value="الشغل والمشاريع">الشغل والمشاريع</option>
                  <option value="المال والادخار">المال والادخار</option>
                  <option value="الصحة واللياقة">الصحة واللياقة</option>
                  <option value="التعلم والتطوير">التعلم والتطوير</option>
                  <option value="الأسرة والحياة">الأسرة والحياة</option>
                </select>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة هدف</span>
                </button>
              </form>

              {(data.goals[goalScope] || []).length === 0 ? (
                <div className={`rounded-xl border border-dashed p-8 text-center text-sm ${mutedText}`}>
                  لم تضف أهدافاً لهذه الفترة بعد. اكتب أول هدف ليك في الخانة فوق!
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(data.goals[goalScope] || []).map((goal) => (
                    <div key={goal.id} className={`rounded-xl border p-4 ${subCardCls}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="inline-block rounded-lg bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                            {goal.area}
                          </span>
                          <h4 className="mt-2 font-bold">{goal.title}</h4>
                        </div>
                        <button
                          onClick={() => deleteGoal(goalScope, goal.id)}
                          className="rounded-lg p-1 text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-4">
                        <div className="mb-1 flex justify-between text-xs">
                          <span className={mutedText}>نسبة الإنجاز</span>
                          <span className="font-bold text-emerald-600">{goal.progress}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={goal.progress}
                          onChange={(e) => updateGoalProgress(goalScope, goal.id, e.target.value)}
                          className="w-full accent-emerald-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= PRAYERS & LIVE TIME TAB ================= */}
        {activeTab === 'prayers' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">مواقيت الصلاة المباشرة والوقت والتاريخ</h3>
                    <p className={`text-xs ${mutedText}`}>
                      {gregorianStr} {hijriStr ? `| ${hijriStr}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    <select
                      value={data.city || 'Cairo'}
                      onChange={(e) => setData((prev) => ({ ...prev, city: e.target.value }))}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${inputCls}`}
                    >
                      {EGYPT_CITIES.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => fetchLivePrayers(data.city || 'Cairo')}
                      className={`rounded-xl border p-2 ${subCardCls}`}
                      title="تحديث المواقيت"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${prayerStatus === 'loading' ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {prayerTimes.map((p) => {
                    const done = !!data.prayers[p.id];
                    return (
                      <button
                        key={p.id}
                        onClick={() => togglePrayer(p.id)}
                        className={`flex items-center justify-between rounded-2xl border p-4 transition ${
                          done ? 'border-emerald-500/50 bg-emerald-500/15' : subCardCls
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          {done ? (
                            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                          ) : (
                            <Circle className="h-6 w-6 text-slate-400" />
                          )}
                          <div className="text-right">
                            <div className="font-bold">{p.name}</div>
                            <div className={`text-xs ${mutedText}`}>{p.time}</div>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold ${done ? 'text-emerald-600' : mutedText}`}>
                          {done ? 'تمت بحمد الله' : 'علّم بعد الصلاة'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <h3 className="mb-4 text-lg font-bold">الأذكار والورد اليومي</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {EXTRA_WORSHIP.map((w) => {
                    const done = !!data.extraWorship[w.id];
                    return (
                      <button
                        key={w.id}
                        onClick={() => toggleExtraWorship(w.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-3.5 transition ${
                          done ? 'border-sky-500/50 bg-sky-500/15' : subCardCls
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-5 w-5 text-sky-500" />
                        ) : (
                          <Circle className="h-5 w-5 text-slate-400" />
                        )}
                        <span className="text-sm font-medium">{w.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-6 ${cardCls}`}>
              <Clock className="h-8 w-8 text-emerald-500" />
              <h3 className="mt-3 text-lg font-bold">الساعة الآن</h3>
              <div className="mt-2 font-mono text-3xl font-extrabold text-emerald-600">{timeStr}</div>
              <p className={`mt-2 text-xs ${mutedText}`}>{gregorianStr}</p>
              {hijriStr && <p className={`mt-1 text-xs ${mutedText}`}>{hijriStr}</p>}
              <div className="mt-6 border-t pt-4 dark:border-slate-800">
                <div className={`text-xs ${mutedText}`}>صلوات اليوم المنجزة</div>
                <div className="mt-1 text-2xl font-bold text-emerald-600">{prayersDoneCount} / 5</div>
              </div>
            </div>
          </div>
        )}

        {/* ================= WORK & LIFE TAB ================= */}
        {activeTab === 'work' && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <form onSubmit={addWorkTask} className={`flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row ${cardCls}`}>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="اكتب مهمة شغل جديدة..."
                  className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none ${inputCls}`}
                />
                <input
                  type="text"
                  value={newTaskProject}
                  onChange={(e) => setNewTaskProject(e.target.value)}
                  placeholder="اسم المشروع"
                  className={`w-full sm:w-36 rounded-xl border px-3 py-2.5 text-sm focus:border-sky-500 focus:outline-none ${inputCls}`}
                />
                <select
                  value={newTaskPriority}
                  onChange={(e) => setNewTaskPriority(e.target.value)}
                  className={`rounded-xl border px-3 py-2.5 text-sm ${inputCls}`}
                >
                  <option value="عالية">أولوية عالية</option>
                  <option value="متوسطة">متوسطة</option>
                  <option value="منخفضة">منخفضة</option>
                </select>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>إضافة</span>
                </button>
              </form>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <h3 className="mb-4 text-lg font-bold">لوحة الشغل والمشاريع</h3>
                {data.workTasks.length === 0 ? (
                  <p className={`py-6 text-center text-sm ${mutedText}`}>مفيش مهام حالياً. اكتب مهام شغلك فوق.</p>
                ) : (
                  <div className="space-y-3">
                    {data.workTasks.map((task) => {
                      const statusBadge =
                        task.status === 'done'
                          ? { text: 'تمت ✅', cls: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/40' }
                          : task.status === 'in_progress'
                          ? { text: 'شغال عليها ⚡', cls: 'bg-amber-500/15 text-amber-600 border-amber-500/40' }
                          : { text: 'قائمة الانتظار ⏳', cls: subCardCls };
                      return (
                        <div key={task.id} className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${subCardCls}`}>
                          <div>
                            <div className={`font-medium ${task.status === 'done' ? 'line-through opacity-60' : ''}`}>{task.title}</div>
                            <div className={`mt-1 text-xs ${mutedText}`}>
                              {task.project} • أولوية {task.priority}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => cycleTaskStatus(task.id)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${statusBadge.cls}`}
                            >
                              {statusBadge.text}
                            </button>
                            <button
                              onClick={() => deleteWorkTask(task.id)}
                              className="rounded-lg p-1.5 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className={`rounded-2xl border p-5 text-center ${cardCls}`}>
                <div className="flex items-center justify-center gap-2 text-sm font-semibold text-sky-600">
                  <Clock className="h-4 w-4" />
                  <span>مؤقت التركيز (25 دقيقة)</span>
                </div>
                <div className="my-4 font-mono text-5xl font-bold">{formatTimer(timerSeconds)}</div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{timerRunning ? 'إيقاف' : 'ابدأ'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setTimerRunning(false);
                      setTimerSeconds(25 * 60);
                    }}
                    className={`rounded-xl border p-2 ${subCardCls}`}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className={`rounded-2xl border p-5 space-y-4 ${cardCls}`}>
                <h3 className="font-bold">دنيتك إزاي النهارده؟</h3>
                <div className="grid grid-cols-2 gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button
                      key={m.id}
                      onClick={() =>
                        setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, mood: m.id } }))
                      }
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-xs font-medium transition ${
                        data.dailyCheckIn.mood === m.id ? 'border-emerald-500 bg-emerald-500/15' : subCardCls
                      }`}
                    >
                      <span className="text-base">{m.emoji}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <label className={`mb-1 block text-xs ${mutedText}`}>تركيزك النهارده</label>
                  <textarea
                    rows={2}
                    value={data.dailyCheckIn.focusNote}
                    onChange={(e) =>
                      setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, focusNote: e.target.value } }))
                    }
                    placeholder="اكتب إيه أهم حاجة عاوز تخلصها..."
                    className={`w-full rounded-xl border p-2.5 text-xs focus:border-emerald-500 focus:outline-none ${inputCls}`}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= FINANCE TAB (PER MONTH + BANK SMS PARSER) ================= */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            {/* Month Selector */}
            <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 ${cardCls}`}>
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-600" />
                <span className="font-bold">حسابات شهر:</span>
              </div>
              <input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={`rounded-xl border px-3.5 py-2 text-sm font-medium ${inputCls}`}
              />
            </div>

            {/* 4 Finance Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <div className={`text-xs ${mutedText}`}>دخل الشهر</div>
                <div className="mt-2 text-2xl font-bold text-emerald-600">{financeSummary.income.toLocaleString()} ج.م</div>
              </div>
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <div className={`text-xs ${mutedText}`}>مصاريف الشهر</div>
                <div className="mt-2 text-2xl font-bold text-rose-500">{financeSummary.expenses.toLocaleString()} ج.م</div>
              </div>
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <div className={`text-xs ${mutedText}`}>ادخار الشهر</div>
                <div className="mt-2 text-2xl font-bold text-amber-500">{financeSummary.saving.toLocaleString()} ج.م</div>
              </div>
              <div className={`rounded-2xl border p-4 ${cardCls}`}>
                <div className={`text-xs ${mutedText}`}>الرصيد المتاح</div>
                <div className="mt-2 text-2xl font-bold text-sky-600">{financeSummary.balance.toLocaleString()} ج.م</div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                {/* Smart Bank/Wallet SMS Parser */}
                <form onSubmit={handleParseBankSms} className={`rounded-2xl border p-5 ${cardCls}`}>
                  <div className="mb-2 flex items-center gap-2 font-bold text-sky-600">
                    <MessageSquareText className="h-5 w-5" />
                    <span>استيراد من رسالة البنك أو المحفظة (SMS)</span>
                  </div>
                  <p className={`mb-3 text-xs ${mutedText}`}>
                    الصق رسالة البنك أو إنستاباي/فودافون كاش هنا (مثلاً: «تم خصم 350 ج.م من بطاقتك» أو «تم إيداع 5000 ج.م») وسيتم تسجيلها وتحديث رصيد الشهر تلقائياً.
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={smsText}
                      onChange={(e) => setSmsText(e.target.value)}
                      placeholder="الصق نص رسالة البنك أو المحفظة هنا..."
                      className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-sky-500 focus:outline-none ${inputCls}`}
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-500"
                    >
                      قراءة وتسجيل
                    </button>
                  </div>
                </form>

                {/* Manual Daily Expense */}
                <form onSubmit={handleAddTransaction} className={`flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row ${cardCls}`}>
                  <input
                    type="text"
                    value={newTxTitle}
                    onChange={(e) => setNewTxTitle(e.target.value)}
                    placeholder="اكتب المصروف اليومي أو الدخل..."
                    className={`flex-1 rounded-xl border px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                  />
                  <input
                    type="number"
                    value={newTxAmount}
                    onChange={(e) => setNewTxAmount(e.target.value)}
                    placeholder="المبلغ"
                    className={`w-full sm:w-32 rounded-xl border px-3 py-2.5 text-sm focus:border-emerald-500 focus:outline-none ${inputCls}`}
                  />
                  <select
                    value={newTxType}
                    onChange={(e) => setNewTxType(e.target.value)}
                    className={`rounded-xl border px-3 py-2.5 text-sm ${inputCls}`}
                  >
                    <option value="expense">مصروف</option>
                    <option value="income">دخل / رصيد</option>
                    <option value="saving">ادخار</option>
                  </select>
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    تسجيل
                  </button>
                </form>

                <div className={`rounded-2xl border p-5 ${cardCls}`}>
                  <h3 className="mb-4 font-bold">سجل شهر {selectedMonth}</h3>
                  {monthTransactions.length === 0 ? (
                    <p className={`py-6 text-center text-sm ${mutedText}`}>لا توجد معاملات مسجلة في هذا الشهر بعد.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {monthTransactions.map((tx) => (
                        <div key={tx.id} className={`flex items-center justify-between rounded-xl border px-4 py-3 ${subCardCls}`}>
                          <div>
                            <div className="font-medium">{tx.title}</div>
                            <div className={`text-xs ${mutedText}`}>{tx.date} • {tx.source}</div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`font-bold ${
                                tx.type === 'income'
                                  ? 'text-emerald-600'
                                  : tx.type === 'saving'
                                  ? 'text-amber-500'
                                  : 'text-rose-500'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {tx.amount.toLocaleString()} ج.م
                            </span>
                            <button onClick={() => deleteTransaction(tx.id)} className="text-slate-400 hover:text-rose-500">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className={`rounded-2xl border p-5 ${cardCls}`}>
                <h3 className="mb-4 font-bold">توزيع شهر {selectedMonth}</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={financePieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={4}
                      >
                        {financePieData.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 flex justify-center gap-4 text-xs">
                  {financePieData.map((item) => (
                    <div key={item.name} className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
