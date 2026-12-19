import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Download, Upload, LogOut, Volume2, VolumeX, Home, Repeat, Wallet, BarChart3, StickyNote, Menu, MoreHorizontal, LayoutGrid, X, ChevronLeft, ListChecks, Moon, Target, ShieldOff, CalendarDays, Brain, Trophy } from 'lucide-react';
import {
  isFirebaseConfigured,
  logoutFirebase,
  subscribeAuth,
  loadCloudUserData,
  saveCloudUserData,
  connectGoogleCalendar,
  fetchTodayGoogleCalendarEvents, publishLeagueEntry } from './firebase';
import {
  DEFAULT_PRAYERS,
  WEEK_DAYS,
  FULL_RIDDLES_BY_LEVEL,
  playSuccessSound,
  unlockAudio,
  getSoundMuted,
  setSoundMuted,
  getTodayDayId,
  getTodayDateKey,
  getCurrentMonthKey,
  getDailyTipFor,
  FULL_RIDDLES_EN_BY_LEVEL,
  normalizeArabicDigits,
  generateSmartGoalSteps,
  createEmptyUserData,
} from './constants/data';
import AuthScreen from './components/AuthScreen';
import ProfileModal from './components/ProfileModal';
import SharedExpenseSheet from './components/SharedExpenseSheet';
import BankSmsGate from './components/BankSmsGate';
import { isNativeShell, smsPermissionState, requestSmsPermission, takePendingSms, onSmsReceived } from './lib/bankSms';
import { parseSharedMessage } from './lib/financeParse';
import { summaryForMonth, financeChartRows, changeTransaction, ledgerDate, runningBalance } from './lib/financeLedger';
import { useLanguage } from './i18n';
import { weekStartKey, windowXp, totalXp, LEAGUE_WINDOWS } from './lib/xp';
import { publicEntry } from './lib/leaderboard';
import DashboardTab from './components/DashboardTab';
import FlipClock from './components/FlipClock';
import Avatar from './components/Avatar';
import { activity, dateKey, keyForWeekDay, habitDoneOn, changeHabit, scoreTask, writeActivity, streak, freezeAvailable, shiftDay, habitRate, canCloseDay, lightTargets, nextBadHabitMark } from './lib/activity';
import FirstRunSetup from './components/FirstRunSetup';
const HabitsTab = React.lazy(() => import('./components/HabitsTab'));
const BadHabitsTab = React.lazy(() => import('./components/BadHabitsTab'));
const LeaderboardTab = React.lazy(() => import('./components/LeaderboardTab'));
const GoalsTab = React.lazy(() => import('./components/GoalsTab'));
const CalendarTab = React.lazy(() => import('./components/CalendarTab'));
const BrainTab = React.lazy(() => import('./components/BrainTab'));
const PrayersTab = React.lazy(() => import('./components/PrayersTab'));
const WorkTab = React.lazy(() => import('./components/WorkTab'));
const FinanceTab = React.lazy(() => import('./components/FinanceTab'));
const NotesTab = React.lazy(() => import('./components/NotesTab'));
const StatsTab = React.lazy(() => import('./components/StatsTab'));

// ── كاش محلي لكل حساب: الشاشة بتظهر فورًا من آخر نسخة، وبعدها بنزامن مع Firestore ──
const CACHE_PREFIX = 'masar_cache_';

function readCachedSnapshot(uid) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + uid);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeCachedSnapshot(uid, snapshot) {
  try {
    localStorage.setItem(CACHE_PREFIX + uid, JSON.stringify(snapshot));
  } catch {
    // التخزين المحلي ممكن يكون ممتلئ أو مقفول — مش مشكلة، بنكمل من غير كاش
  }
}

// الأهداف: السنة لوحدها، وأربع شهور لكل ربع لوحدها. الشهري القديم بيتنقل للربع بتاعه، والأسبوعي واليومي بيتشالوا.
function currentQuarter() {
  return ['q1', 'q2', 'q3', 'q4'][Math.floor(new Date().getMonth() / 3)];
}

function quarterOfMonth(month) {
  const m = Number(month);
  if (!Number.isFinite(m) || m < 1 || m > 12) return currentQuarter();
  if (m <= 3) return 'q1';
  if (m <= 6) return 'q2';
  if (m <= 9) return 'q3';
  return 'q4';
}

const QUARTER_KEYS = ['q1', 'q2', 'q3', 'q4'];

// الأهداف اللي مخلصتش في ربع عدّى بتتنقل للربع الحالي، مع حفظ خطواتها وتقدمها.
function rolloverGoals(goals) {
  const currentIndex = Math.floor(new Date().getMonth() / 3);
  const currentKey = QUARTER_KEYS[currentIndex];
  const next = {};
  for (const key of QUARTER_KEYS) next[key] = [...(goals?.[key] || [])];
  let moved = false;
  for (let i = 0; i < currentIndex; i += 1) {
    const key = QUARTER_KEYS[i];
    const stay = [];
    for (const goal of next[key]) {
      const steps = goal?.steps || [];
      const finished = steps.length > 0 && steps.every((step) => step?.done);
      if (finished) { stay.push(goal); continue; }
      next[currentKey].push({ ...goal, carriedFrom: key });
      moved = true;
    }
    next[key] = stay;
  }
  return { goals: next, moved, currentKey };
}

function migrateGoals(goals) {
  const next = { yearly: [...(goals?.yearly || [])], q1: [...(goals?.q1 || [])], q2: [...(goals?.q2 || [])], q3: [...(goals?.q3 || [])], q4: [...(goals?.q4 || [])] };
  const monthly = Array.isArray(goals?.monthly) ? goals.monthly : [];
  for (const goal of monthly) {
    const key = quarterOfMonth(goal?.month ?? goal?.monthNumber ?? (goal?.date ? String(goal.date).slice(5, 7) : ''));
    next[key].push(goal);
  }
  return next;
}

export default function App() {
  const {t, dir: layoutDir, lang, locale, toggle: toggleLanguage} = useLanguage();
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [cachePainted, setCachePainted] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [data, setData] = useState(createEmptyUserData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [nowTime, setNowTime] = useState(new Date());
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [sharedDraft, setSharedDraft] = useState(null);
  // Default titles for parsed messages follow the interface language (stored text, so chosen at parse time).
  const smsTitles = () => ({ titles: { income: t('finance.title.income'), transfer: t('finance.type.transfer'), expense: t('finance.type.expense') } });
  const [smsGateOpen, setSmsGateOpen] = useState(false);
  const [smsQueue, setSmsQueue] = useState([]);

  // رسالة جاية من «المشاركة» في الموبايل (Web Share Target)
  useEffect(() => {
    const readShared = () => {
      const params = new URLSearchParams(window.location.search);
      const text = params.get('share') || params.get('text');
      if (!text) return;
      setSharedDraft(parseSharedMessage(text, smsTitles()));
      window.history.replaceState({}, '', window.location.pathname);
    };
    readShared();
  }, []);

  // رسائل البنوك/المحافظ على الأندرويد: بنسأل عن الإذن مرة واحدة بعد الدخول،
  // وبعدين بناخد أي رسالة مالية وصلت والتطبيق مقفول ونجهّزها للتأكيد.
  useEffect(() => {
    if (!isNativeShell()) return undefined;
    let alive = true;
    let stop = () => {};
    const ASKED_KEY = 'masar:sms:asked';

    const pullPending = async () => {
      const messages = await takePendingSms();
      if (!alive || !messages.length) return;
      const drafts = messages
        .map((m) => parseSharedMessage(m.body || '', smsTitles()))
        .filter((draft) => draft && draft.ok);
      if (drafts.length) setSmsQueue((prev) => [...prev, ...drafts]);
    };

    (async () => {
      const state = await smsPermissionState();
      if (!alive) return;
      if (state === 'granted') {
        await pullPending();
      } else {
        let asked = false;
        try {
          asked = localStorage.getItem(ASKED_KEY) === '1';
        } catch {
          asked = false;
        }
        if (!asked) setSmsGateOpen(true);
      }
      stop = onSmsReceived(() => {
        pullPending();
      });
    })();

    const onVisible = () => {
      if (document.visibilityState === 'visible') pullPending();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      stop();
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // رسالة واحدة تتعرض في المرة: الشيت بيفتح بالأحدث، والباقي بيستنى دوره.
  useEffect(() => {
    if (sharedDraft || !smsQueue.length) return;
    const [next, ...rest] = smsQueue;
    setSmsQueue(rest);
    setSharedDraft(next);
  }, [smsQueue, sharedDraft]);

  const todayKey = dateKey(nowTime);
  const todayDayId = getTodayDayId();
  const [selectedDay, setSelectedDay] = useState(todayDayId);

  // Habits
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('صحة');
  const [newHabitTime, setNewHabitTime] = useState('');
  const [subHabitInputs, setSubHabitInputs] = useState({});
  const [expandedHabits, setExpandedHabits] = useState({});

  // Bad Habits
  const [newBadHabitTitle, setNewBadHabitTitle] = useState('');
  const [newBadHabitSince, setNewBadHabitSince] = useState('');
  const [newBadHabitSinceUnit, setNewBadHabitSinceUnit] = useState('year');
  const [newBadHabitNote, setNewBadHabitNote] = useState('');
  const [badStepInputs, setBadStepInputs] = useState({});

  // Goals
  const [goalScope, setGoalScope] = useState('yearly');
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalArea, setNewGoalArea] = useState('الشغل والمشاريع');
  const [goalStepInputs, setGoalStepInputs] = useState({});
  const [goalFormError, setGoalFormError] = useState('');
  const goalInputRef = useRef(null);

  // Calendar + Google Calendar (on-demand)
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthKey());
  const [selectedDateKey, setSelectedDateKey] = useState(getTodayDateKey());
  const [newCalTask, setNewCalTask] = useState('');
  const [newMonthPlanItem, setNewMonthPlanItem] = useState('');
  const [googleEvents, setGoogleEvents] = useState([]);

  // Finance
  const [newTxTitle, setNewTxTitle] = useState('');
  const [newTxAmount, setNewTxAmount] = useState('');
  const [newTxType, setNewTxType] = useState('expense');
  const [smsText, setSmsText] = useState('');

  // مفتاح كتم صوت الإنجاز
  const [soundMuted, setSoundMutedState] = useState(() => getSoundMuted());
  const [moreOpen, setMoreOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [statsPeriod, setStatsPeriod] = useState('week');

  const lastSavedRef = useRef('');
  const authPhotoRef = useRef('');
  const toolsRef = useRef(null);
  const headerRef = useRef(null);
  const importInputRef = useRef(null);

  // Work & Worship
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState('عام');
  const [newTaskPriority, setNewTaskPriority] = useState('متوسطة');
  const [newTaskDue, setNewTaskDue] = useState(() => getTodayDateKey());
  const [newWorshipName, setNewWorshipName] = useState('');
  const [customMinutes, setCustomMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  // Prayers
  const [prayerTimes, setPrayerTimes] = useState(DEFAULT_PRAYERS);
  const [prayerStatus, setPrayerStatus] = useState('loading');

  // Brain Training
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

  const dailyTip = useMemo(() => getDailyTipFor(lang), [lang]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // فتح الصوت على أول لمسة (شرط iOS Safari) — مرة واحدة بس
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
    window.addEventListener('pointerdown', onFirstGesture, { once: true, passive: true });
    window.addEventListener('touchstart', onFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture);
      window.removeEventListener('touchstart', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
    };
  }, []);

  // Subscribe to real Firebase Auth state
  useEffect(() => {
    const unsub = subscribeAuth((fbUser) => {
      if (fbUser) {
        authPhotoRef.current = fbUser.photoURL || '';
        setSession({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || t('onb.defaultName'),
          email: (fbUser.email || '').toLowerCase(),
          provider: fbUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
          photo: fbUser.photoURL || '',
        });
      } else {
        setSession(null);
        setDataLoaded(false);
        setLoadError(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // الهيكل بيظهر بس لو التحميل اتأخر (250ms) — عشان الكاش يلحق يرسم من غير رفة
  useEffect(() => {
    if (dataLoaded) {
      setShowSkeleton(false);
      return;
    }
    const t = setTimeout(() => setShowSkeleton(true), 250);
    return () => clearTimeout(t);
  }, [dataLoaded]);

  // أول حاجة: نرسم آخر نسخة محفوظة على الجهاز فورًا (من غير انتظار الشبكة)
  useEffect(() => {
    if (!session?.uid) {
      setCachePainted(false);
      return;
    }
    const cached = readCachedSnapshot(session.uid);
    if (cached) {
      setData({ ...createEmptyUserData(), ...cached });
      setCachePainted(true);
    }
  }, [session?.uid]);

  // Load user data from Firestore with 3 retry attempts & strict write lock
  const fetchUserDataWithRetry = useCallback(async (uid) => {
    setDataLoaded(false);
    setLoadError(null);
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const cloud = await loadCloudUserData(uid);
        if (cloud && cloud.encrypted === true) {
          // مستند مشفر من نسخة قديمة فيها قفل خصوصية: مبنفتحوش ومبنكتبش فوقه
          setLoadError(
            t('app.loadError.encrypted')
          );
          setDataLoaded(false);
          return;
        }
        let merged;
        if (cloud) {
          const base = createEmptyUserData();
          merged = {
            ...base,
            ...cloud,
            habits: Array.isArray(cloud.habits) ? cloud.habits : base.habits,
            badHabits: Array.isArray(cloud.badHabits) ? cloud.badHabits : [],
            badHabitDays: cloud.badHabitDays && typeof cloud.badHabitDays === 'object' ? cloud.badHabitDays : {},
            // ترحيل مرة واحدة: الصلوات القديمة (بلا تاريخ) بتتحسب على النهاردة
            prayersByDay: cloud.prayersByDay || (cloud.prayers ? { [dateKey()]: cloud.prayers } : {}),
            workTasks: Array.isArray(cloud.workTasks) ? cloud.workTasks : [],
            prayers: cloud.prayers || base.prayers,
            extraWorship: Array.isArray(cloud.extraWorship) ? cloud.extraWorship : base.extraWorship,
            goals: migrateGoals({ ...base.goals, ...(cloud.goals || {}) }),
            monthlyPlans: cloud.monthlyPlans || {},
            calendarLogs: cloud.calendarLogs || {},
            transactionsByMonth: cloud.transactionsByMonth || base.transactionsByMonth,
            dailyCheckIn: { ...base.dailyCheckIn, ...(cloud.dailyCheckIn || {}) },
            // ترحيل مرة واحدة: المزاج القديم (بلا تاريخ) بيتحسب على النهاردة
            moodByDay: cloud.moodByDay || (cloud.dailyCheckIn ? { [dateKey()]: cloud.dailyCheckIn } : {}),
            profile: {
              ...base.profile,
              ...(cloud.profile || {}),
              // صورة جوجل بتتحط أوتوماتيك لو مفيش صورة محفوظة
              ...(!(cloud.profile || {}).avatar && authPhotoRef.current ? { avatar: authPhotoRef.current } : {}),
            },
            brainProgress: cloud.brainProgress || base.brainProgress,
            // مستخدم قديم عنده مستند فعلاً = خلص الإعداد، مفيش داعي نشوف شاشة أول مرة
            setupDone: typeof cloud.setupDone === 'boolean' ? cloud.setupDone : true,
          };
        } else {
          merged = createEmptyUserData();
          if (authPhotoRef.current) merged.profile = { ...merged.profile, avatar: authPhotoRef.current };
        }
        setData(merged);
        writeCachedSnapshot(uid, merged);
        setDataLoaded(true);
        return;
      } catch (err) {
        lastErr = err;
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 700 * attempt));
        }
      }
    }
    setLoadError(lastErr?.message || t('app.loadError.retries'));
  }, []);

  useEffect(() => {
    if (!session?.uid) return;
    fetchUserDataWithRetry(session.uid);
  }, [session?.uid, fetchUserDataWithRetry]);

  // Save user data to Firestore ONLY after initial load succeeded (no blind overwrites)
  useEffect(() => {
    if (!session?.uid || !dataLoaded || loadError) return;
    const serialized = JSON.stringify(data);
    if (serialized === lastSavedRef.current) return;
    const t = setTimeout(() => {
      lastSavedRef.current = serialized;
      saveCloudUserData(session.uid, data)
        .then(() => writeCachedSnapshot(session.uid, data))
        .catch(() => {
          showToast(t('app.toast.saveFailed'));
        });
    }, 600);
    return () => clearTimeout(t);
  }, [data, session?.uid, dataLoaded, loadError]);

  // اليوم لازم يتقلب لوحده: كل ثانية، وأول ما التاب يرجع ظاهر أو الشباك يترجع له التركيز
  // (جهاز نام أو تاب كان في الخلفية، المؤقت بيتأخر أو بيقف، فلازم نقرأ الساعة من جديد فورًا).
  useEffect(() => {
    const sync = () => setNowTime(new Date());
    const id = setInterval(sync, 1000);
    const onVisible = () => { if (document.visibilityState === 'visible') sync(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  useEffect(() => {
    if (!mathActive) return;
    const t = setInterval(() => {
      setMathTimer((prev) => {
        if (prev <= 1) {
          setMathActive(false);
          setMathFeedbackType('error');
          setMathFeedback(t('app.math.timeUp'));
          setTimeout(() => startMathRound(mathLevel), 1100);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [mathActive, mathLevel]);

  const format12Hour = (time24) => {
    const [hStr, mStr] = (time24 || '12:00').split(':');
    let h = parseInt(hStr, 10);
    const suffix = h >= 12 ? t('time.pm') : t('time.am');
    h = h % 12 || 12;
    return `${String(h).padStart(2, '0')}:${mStr} ${suffix}`;
  };

  const fetchLivePrayers = async (city) => {
    setPrayerStatus('loading');
    try {
      const res = await fetch(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Egypt&method=5`
      );
      const json = await res.json();
      if (json?.data?.timings) {
        const timings = json.data.timings;
        setPrayerTimes([
          { id: 'fajr', name: 'الفجر', time: format12Hour(timings.Fajr) },
          { id: 'dhuhr', name: 'الظهر', time: format12Hour(timings.Dhuhr) },
          { id: 'asr', name: 'العصر', time: format12Hour(timings.Asr) },
          { id: 'maghrib', name: 'المغرب', time: format12Hour(timings.Maghrib) },
          { id: 'isha', name: 'العشاء', time: format12Hour(timings.Isha) },
        ]);
        setPrayerStatus('live');
        return;
      }
      setPrayerStatus('fallback');
    } catch {
      setPrayerStatus('fallback');
    }
  };

  // "Use my location" outside the listed cities: coordinates are used for this one request and never stored.
  const fetchPrayersByCoords = async (latitude, longitude) => {
    setPrayerStatus('loading');
    try {
      const day = new Date();
      const stamp = `${String(day.getDate()).padStart(2, '0')}-${String(day.getMonth() + 1).padStart(2, '0')}-${day.getFullYear()}`;
      const res = await fetch(`https://api.aladhan.com/v1/timings/${stamp}?latitude=${latitude}&longitude=${longitude}&method=5`);
      const json = await res.json();
      const timings = json?.data?.timings;
      if (timings) {
        setPrayerTimes([
          { id: 'fajr', name: 'الفجر', time: format12Hour(timings.Fajr) },
          { id: 'dhuhr', name: 'الظهر', time: format12Hour(timings.Dhuhr) },
          { id: 'asr', name: 'العصر', time: format12Hour(timings.Asr) },
          { id: 'maghrib', name: 'المغرب', time: format12Hour(timings.Maghrib) },
          { id: 'isha', name: 'العشاء', time: format12Hour(timings.Isha) },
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
  }, [data.city, lang]);

  const timerDeadline = useRef(null);
  useEffect(() => {
    if (!timerRunning) return;
    timerDeadline.current = Date.now() + timerSeconds * 1000;
    const update = () => {
      if (timerDeadline.current === null) return;
      const seconds = Math.max(0, Math.ceil((timerDeadline.current - Date.now()) / 1000));
      if (seconds) { setTimerSeconds(seconds); return; }
      timerDeadline.current = null;
      setTimerRunning(false);
      setTimerSeconds(customMinutes * 60);
      playSuccessSound();
      showToast(t('app.toast.focusDone'));
    };
    const interval = setInterval(update, 250);
    document.addEventListener('visibilitychange', update);
    return () => { clearInterval(interval); document.removeEventListener('visibilitychange', update); timerDeadline.current = null; };
  }, [timerRunning, customMinutes]);

  const handleLogout = async () => {
    await logoutFirebase().catch(() => {});
    lastSavedRef.current = '';
    setSession(null);
    setDataLoaded(false);
    setLoadError(null);
    setData(createEmptyUserData());
    setGoogleEvents([]);
  };
  // تسجيل خروج تلقائي بعد فترة من عدم النشاط (20 دقيقة)
  useEffect(() => {
    if (!session?.uid) return;
    // 20 دقيقة افتراضيًا. masar_idle_ms بتستخدمها تجربة المتصفح بس عشان تختبر الخروج التلقائي بسرعة.
    const IDLE_LIMIT_MS =
      Number(window.localStorage.getItem('masar_idle_ms')) || 20 * 60 * 1000;
    let timer = null;
    const arm = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        showToast(t('app.toast.autoLogout'));
        handleLogout();
      }, IDLE_LIMIT_MS);
    };
    const events = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'visibilitychange'];
    events.forEach((ev) => window.addEventListener(ev, arm, { passive: true }));
    arm();
    return () => {
      if (timer) clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, arm));
    };
  }, [session?.uid]);


  const handleConnectGoogleCalendar = async () => {
    try {
      const token = await connectGoogleCalendar();
      if (token) {
        const events = await fetchTodayGoogleCalendarEvents(token, { locale, untitled: t('gcal.untitled'), allDay: t('gcal.allDay') });
        setGoogleEvents(events);
        showToast(events.length ? t('app.gcal.fetched', { n: events.length }) : t('app.gcal.none'));
      }
    } catch {
      showToast(t('app.gcal.failed'));
    }
  };

  // Habits
  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    const habit = {
      id: 'h_' + Date.now(),
      title: newHabitTitle.trim(),
      category: newHabitCat,
      time: newHabitTime,
      streak: 0,
      subHabits: [],
      week: { sat: false, sun: false, mon: false, tue: false, wed: false, thu: false, fri: false },
    };
    setData((prev) => ({ ...prev, habits: [habit, ...prev.habits] }));
    setNewHabitTitle('');
    setNewHabitTime('');
    playSuccessSound();
    showToast(t('app.toast.addedHabit'));
  };

  const toggleDatedHabit = (id, key) => {
    const today = dateKey();
    if (key > today) return;
    if (!habitDoneOn(data, id, key)) playSuccessSound();
    setData((prev) => changeHabit(prev, id, key, today));
  };
  const toggleHabitDay = (id, dayId) => toggleDatedHabit(id, keyForWeekDay(dateKey(), dayId));

  const updateDayMode = (mode, habitId) => {
    const today = dateKey();
    // تقفيل اليوم بيتفتح 8 مساءً بس. «يوم خفيف» متاح في أي وقت.
    if (mode === 'closed' && !canCloseDay()) return;
    if (mode === 'light') {
      const chosen = habitId && data.habits.some((habit) => habit.id === habitId) ? [habitId] : lightTargets(data, today);
      if (!chosen.length) return;
      setData((prev) => writeActivity(prev, today, {mode:'light', lightTargetIds:chosen}));
      return;
    }
    if (mode === 'closed') {
      const wasLight = activity(data, today).mode === 'light';
      setData((prev) => writeActivity(prev, today, {mode:'closed', closedAsLight:wasLight}));
      return;
    }
    setData((prev) => writeActivity(prev, today, {mode:'open', closedAsLight:false}));
  };
  const freezeYesterday = () => {
    const today = dateKey();
    setData((prev) => freezeAvailable(prev, today) ? writeActivity(prev, shiftDay(today, -1), { freeze: true }) : prev);
  };

  const undoFreeze = (key) => setData((prev) => activity(prev,key).freeze ? writeActivity(prev,key,{freeze:false}) : prev);

  const addSubHabit = (habitId) => {
    const text = (subHabitInputs[habitId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId ? { ...h, subHabits: [...(h.subHabits || []), { id: 'sh_' + Date.now(), title: text, done: false }] } : h
      ),
    }));
    setSubHabitInputs((p) => ({ ...p, [habitId]: '' }));
  };

  const toggleSubHabit = (habitId, subId) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) =>
        h.id === habitId ? { ...h, subHabits: (h.subHabits || []).map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) } : h
      ),
    }));
  };

  const deleteHabit = (id) => setData((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }));
  const updateHabit = (id, patch) =>
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));

  // Bad Habits (consistent names matching BadHabitsTab)
  const addBadHabit = (e) => {
    e.preventDefault();
    if (!newBadHabitTitle.trim()) return;
    const item = {
      id: 'bh_' + Date.now(),
      title: newBadHabitTitle.trim(),
      since: newBadHabitSince.trim()
        ? t(newBadHabitSinceUnit === 'day' ? 'bad.since.days' : newBadHabitSinceUnit === 'month' ? 'bad.since.months' : 'bad.since.years', { n: newBadHabitSince.trim() })
        : t('bad.sinceFallback'),
      comment: newBadHabitNote.trim(),
      cleanDays: 0,
      steps: [],
    };
    setData((prev) => ({ ...prev, badHabits: [item, ...(prev.badHabits || [])] }));
    setNewBadHabitTitle('');
    setNewBadHabitSince('');
    setNewBadHabitNote('');
    showToast(t('app.toast.addedBadHabit'));
  };

  const addBadHabitStep = (bhId) => {
    const text = (badStepInputs[bhId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) =>
        bh.id === bhId ? { ...bh, steps: [...(bh.steps || []), { id: 'bhs_' + Date.now(), title: text, done: false }] } : bh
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
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, cleanDays: bh.cleanDays + 1 } : bh)),
    }));
    showToast(t('app.toast.cleanDay'));
  };

  // علامة اليوم في جدول الشهر: فاضي ← بعدت ← رجعت ← فاضي
  const toggleBadHabitDay = (id, key) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) return;
    playSuccessSound();
    setData((prev) => {
      const all = prev.badHabitDays || {};
      const habit = { ...(all[id] || {}) };
      const next = nextBadHabitMark(habit[key]);
      if (next) habit[key] = next;
      else delete habit[key];
      return { ...prev, badHabitDays: { ...all, [id]: habit } };
    });
  };

  const resetBadHabit = (id) => {
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, cleanDays: 0 } : bh)),
    }));
    showToast(t('app.toast.startAgain'));
  };

  const deleteBadHabit = (id) => {
    setData((prev) => ({ ...prev, badHabits: (prev.badHabits || []).filter((bh) => bh.id !== id) }));
  };

  const updateBadHabitComment = (id, comment) => {
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, comment } : bh)),
    }));
  };

  // Goals
  const addGoal = (e, useAi = true) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!newGoalTitle.trim()) {
      setGoalFormError(t('app.goal.needTitleError'));
      showToast(t('app.goal.needTitle'));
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
    showToast(useAi ? t('app.goal.addedAi') : t('app.goal.added'));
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
          g.id === goalId ? { ...g, steps: (g.steps || []).map((s) => (s.id === stepId ? { ...s, done: !s.done, doneAt: !s.done ? new Date().toISOString() : '' } : s)) } : g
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

  const updateGoalComment = (scope, goalId, comment) => {
    setData((prev) => ({
      ...prev,
      goals: {
        ...prev.goals,
        [scope]: prev.goals[scope].map((g) => (g.id === goalId ? { ...g, comment } : g)),
      },
    }));
  };

  const deleteGoal = (scope, id) => {
    setData((prev) => ({ ...prev, goals: { ...prev.goals, [scope]: prev.goals[scope].filter((g) => g.id !== id) } }));
  };

  // Calendar
  const monthDaysList = useMemo(() => {
    const [yr, mo] = selectedMonth.split('-').map(Number);
    const daysCount = new Date(yr, mo, 0).getDate();
    const todayKey = getTodayDateKey();
    const totalHabits = data.habits.length;
    return Array.from({ length: daysCount }, (_, i) => {
      const dayNum = i + 1;
      const key = `${selectedMonth}-${String(dayNum).padStart(2, '0')}`;
      const log = data.calendarLogs?.[key] || { tasks: [], comment: '', completedHabitIds: [] };
      const tasks = Array.isArray(log.tasks) ? log.tasks : [];
      const hDoneIds = log.completedHabitIds || [];
      const totalItems = totalHabits + tasks.length;
      const doneItems = hDoneIds.length + tasks.filter((t) => t.done).length;
      const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
      return { dayNum, key, pct, tasksCount: tasks.length, doneCount: doneItems, isToday: key === todayKey, comment: log.comment || '' };
    });
  }, [selectedMonth, data.calendarLogs, data.habits, todayKey]);

  const monthlySummaryStats = useMemo(() => {
    const activeDays = monthDaysList.filter((d) => d.pct > 0 || d.tasksCount > 0 || (d.comment && d.comment.trim()));
    const avgPct = activeDays.length ? Math.round(activeDays.reduce((a, b) => a + b.pct, 0) / activeDays.length) : 0;
    const totalDoneTasks = monthDaysList.reduce((a, b) => a + b.doneCount, 0);
    const bestDay = [...monthDaysList].sort((a, b) => b.pct - a.pct)[0] || { key: '-', pct: 0 };
    const commentsList = monthDaysList
      .filter((d) => d.comment && d.comment.trim())
      .map((d) => ({ date: d.key, text: d.comment.trim() }));
    return { activeDaysCount: activeDays.length, avgPct, totalDoneTasks, bestDay, commentsList };
  }, [monthDaysList]);

  const activeDayLog = { tasks: [], comment: '', completedHabitIds: [], ...data.calendarLogs?.[selectedDateKey] };
  const activeDayHabitIds = activeDayLog.completedHabitIds || [];

  const activeDayTotal = data.habits.length + (activeDayLog.tasks || []).length;
  const activeDayDone = activeDayHabitIds.length + (activeDayLog.tasks || []).filter((t) => t.done).length;
  const activeDayPercent = activeDayTotal ? Math.round((activeDayDone / activeDayTotal) * 100) : 0;

  const toggleCalendarHabit = (habitId) => toggleDatedHabit(habitId, selectedDateKey);

  const addCalendarTask = (e) => {
    e.preventDefault();
    if (!newCalTask.trim()) return;
    setData((prev) => {
      const cur = prev.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
      return {
        ...prev,
        calendarLogs: {
          ...prev.calendarLogs,
          [selectedDateKey]: { ...cur, tasks: [...(cur.tasks || []), { id: 'ct_' + Date.now(), text: newCalTask.trim(), done: false }] },
        },
      };
    });
    setNewCalTask('');
  };

  const toggleCalendarTask = (taskId) => {
    const today = dateKey();
    if (selectedDateKey > today) return;
    const log = data.calendarLogs?.[selectedDateKey];
    if (log?.tasks?.some((t) => t.id === taskId && !t.done)) playSuccessSound();
    setData((prev) => {
      const cur = prev.calendarLogs?.[selectedDateKey];
      const task = cur?.tasks?.find((t) => t.id === taskId);
      if (!task) return prev;
      const next = { ...prev, calendarLogs: { ...prev.calendarLogs, [selectedDateKey]: { ...cur, tasks: cur.tasks.map((t) => t.id === taskId ? { ...t, done: !t.done } : t) } } };
      return task.done || selectedDateKey === today ? scoreTask(next, selectedDateKey, `cal:${taskId}`, !task.done) : next;
    });
  };

  const updateCalendarComment = (comment) => {
    setData((prev) => {
      const cur = prev.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
      return { ...prev, calendarLogs: { ...prev.calendarLogs, [selectedDateKey]: { ...cur, comment } } };
    });
  };

  const addMonthlyPlanItem = (e) => {
    e.preventDefault();
    if (!newMonthPlanItem.trim()) return;
    setData((prev) => ({
      ...prev,
      monthlyPlans: {
        ...(prev.monthlyPlans || {}),
        [selectedMonth]: [...(prev.monthlyPlans?.[selectedMonth] || []), { id: 'mp_' + Date.now(), text: newMonthPlanItem.trim(), done: false }],
      },
    }));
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

  // Prayers & Worship
  const togglePrayer = (id) => {
    const key = dateKey();
    if (!(data.prayersByDay?.[key] || {})[id]) playSuccessSound();
    setData((prev) => {
      const byDay = { ...(prev.prayersByDay || {}) };
      const today = { ...(byDay[key] || {}) };
      today[id] = !today[id];
      byDay[key] = today;
      // بنسيب prayers متزامنة عشان أي نسخة قديمة أو تصدير مايتكسرش
      return { ...prev, prayersByDay: byDay, prayers: { ...(prev.prayers || {}), [id]: today[id] } };
    });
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
      extraWorship: [...(prev.extraWorship || []), { id: 'ew_' + Date.now(), name: newWorshipName.trim(), done: false }],
    }));
    setNewWorshipName('');
    playSuccessSound();
  };

  // Work & Focus Timer
  const addWorkTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setData((prev) => ({
      ...prev,
      workTasks: [
        {
          id: 'w_' + Date.now(),
          title: newTaskTitle.trim(),
          project: newTaskProject.trim() || 'عام',
          priority: newTaskPriority,
          status: 'todo',
          due: newTaskDue || getTodayDateKey(),
        },
        ...(prev.workTasks || []),
      ],
    }));
    setNewTaskTitle('');
    playSuccessSound();
  };

  const addTask = (title, due) => {
    const clean = (title || '').trim();
    if (!clean) return null;
    const id = `w_${Date.now()}`;
    setData((prev) => ({
      ...prev,
      workTasks: [
        { id, title: clean, project: 'عام', priority: 'متوسطة', status: 'todo', completedAt: null, due: due || getTodayDateKey() },
        ...(prev.workTasks || []),
      ],
    }));
    return id;
  };

  const cycleTaskStatus = (id) => {
    const order = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
    const doneAt = new Date();
    if (data.workTasks?.find((t) => t.id === id)?.status === 'in_progress') playSuccessSound();
    setData((prev) => {
      const task = prev.workTasks?.find((t) => t.id === id);
      if (!task) return prev;
      const status = order[task.status] || 'in_progress';
      const next = { ...prev, workTasks: prev.workTasks.map((t) => t.id === id ? { ...t, status, completedAt: status === 'done' ? doneAt.toISOString() : null } : t) };
      if (status === 'done') return scoreTask(next, dateKey(doneAt), `work:${id}`, true);
      if (task.status === 'done' && task.completedAt) return scoreTask(next, dateKey(new Date(task.completedAt)), `work:${id}`, false);
      return next;
    });
  };

  const deleteWorkTask = (id) => {
    setData((prev) => ({
      ...prev,
      workTasks: (prev.workTasks || []).filter((t) => t.id !== id),
    }));
  };

  const setTimerPreset = (mins) => {
    const val = Math.max(1, Math.min(180, Math.round(Number(mins)) || 25));
    setCustomMinutes(val);
    setTimerSeconds(val * 60);
    setTimerRunning(false);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Finance (safe against empty months)
  const monthTransactions = useMemo(
    () => data.transactionsByMonth?.[selectedMonth] || [],
    [data.transactionsByMonth, selectedMonth]
  );
  const financeSummary = useMemo(() => summaryForMonth(monthTransactions), [monthTransactions]);
  // الفلوس اللي معاك: المبلغ اللي كتبه بنفسه + صافي الحركات بعده
  const balanceAnchors = data.balanceAnchors || [];
  // النقاط بتتكتب في المتصدرين أول ما تتغير، مش مستنية منتصف الليل ولا فتح الصفحة
  const leagueWeek = weekStartKey();
  const leagueXp = useMemo(() => windowXp(data, 'week').total, [data]);
  useEffect(() => {
    const uid = session?.uid;
    if (!uid) return undefined;
    const timer = setTimeout(() => {
      if (data?.showInLeaderboard === false) return;
      publishLeagueEntry(uid, leagueWeek, publicEntry({
        uid,
        name: session?.name || data?.profile?.name,
        photo: data?.profile?.avatar || session?.photo,
        xp: leagueXp,
        streak: streak(data, dateKey())?.count || 0,
        windows: Object.fromEntries(LEAGUE_WINDOWS.map((item) => [item.id, windowXp(data, item.id).total])),
        xpTotal: totalXp(data),
      })).catch(() => {});
    }, 600);
    return () => clearTimeout(timer);
  }, [session?.uid, session?.name, session?.photo, leagueWeek, leagueXp, data?.showInLeaderboard, data?.profile?.avatar, data?.calendarLogs, data?.activityDays]);

  // ترحيل أهداف الربع اللي فات مرة واحدة كل ربع، من غير أي خطوة يدوية
  useEffect(() => {
    if (!dataLoaded || !data?.goals) return;
    const currentKey = QUARTER_KEYS[Math.floor(new Date().getMonth() / 3)];
    if (data.goalsRolledTo === currentKey) return;
    const result = rolloverGoals(data.goals);
    setData((prev) => ({ ...prev, goals: result.goals, goalsRolledTo: currentKey }));
  }, [dataLoaded, data?.goalsRolledTo]);

  const runningTotals = useMemo(
    () => runningBalance(data.transactionsByMonth, selectedMonth, balanceAnchors),
    [data.transactionsByMonth, selectedMonth, balanceAnchors]
  );
  const financePieData = useMemo(() => financeChartRows(financeSummary), [financeSummary]);

  const editSavedTransaction = (originalMonth, id, patch) => {
    const date = ledgerDate(patch.date);
    const next = changeTransaction(data.transactionsByMonth, originalMonth, id, patch);
    if (!next || next === data.transactionsByMonth) { showToast(t('app.tx.editFailed')); return false; }
    setData((prev) => ({...prev,transactionsByMonth:changeTransaction(prev.transactionsByMonth, originalMonth,id,patch)}));
    showToast(date.slice(0,7)===originalMonth?t('app.tx.editSaved'):t('app.tx.movedMonth', { month: date.slice(0,7) }));
    return true;
  };

  const addTransactionToMonth = (title, amount, type, source = 'يدوي', method = 'cash') => {
    const tx = {
      id: 'tx_' + Date.now(),
      title,
      amount: Number(amount),
      type,
      method,
      date: dateKey(),
      source,
    };
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...(prev.transactionsByMonth || {}),
        [selectedMonth]: [tx, ...(prev.transactionsByMonth?.[selectedMonth] || [])],
      },
    }));
  };

  const importTransactions = (rows, source = 'كشف حساب') => {
    if (!Array.isArray(rows) || !rows.length) return 0;
    const stamp = Date.now();
    const txs = rows.map((row, idx) => ({
      id: `tx_${stamp}_${idx}`,
      title: (row.title || t('finance.title.statementRow')).slice(0, 80),
      amount: Number(row.amount) || 0,
      type: row.type === 'income' ? 'income' : 'expense',
      method: row.method || 'cash',
      date: row.date || new Date().toLocaleDateString('ar-EG'),
      source,
    }));
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...(prev.transactionsByMonth || {}),
        [selectedMonth]: [...txs, ...(prev.transactionsByMonth?.[selectedMonth] || [])],
      },
    }));
    return txs.length;
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newTxTitle.trim() || !newTxAmount || Number(newTxAmount) <= 0) return;
    addTransactionToMonth(newTxTitle.trim(), newTxAmount, newTxType, 'يدوي', newTxType === 'transfer' ? 'transfer' : 'cash');
    setNewTxTitle('');
    setNewTxAmount('');
    playSuccessSound();
  };

  // بيحفظ المبلغ اللي معاه في اليوم اللي كتبه. تعديله بعد كده بيضيف مبلغ جديد بتاريخه،
  // فالشهور اللي قبل التاريخ الجديد بتفضل زي ما هي.
  const balanceHidden = data.hideBalance !== false;
  const toggleBalanceVisibility = () => setData((prev) => ({ ...prev, hideBalance: !(prev.hideBalance !== false) }));

  const setTodayCheckIn = (patch) => setData((prev) => {
    const byDay = { ...(prev.moodByDay || {}) };
    byDay[todayKey] = { ...(byDay[todayKey] || {}), ...patch };
    return { ...prev, moodByDay: byDay };
  });

  const saveBalanceAnchor = (amount, date, id) => {
    const value = Math.round(Number(amount) * 100) / 100;
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? date : dateKey();
    const entryId = id || ('adj_' + Date.now());
    setData((prev) => {
      const list = (Array.isArray(prev.balanceAnchors) ? prev.balanceAnchors : []).filter((entry) => entry && (entry.id || entry.date) !== entryId);
      const next = [...list, { id: entryId, date: day, amount: value }].sort((a, b) => (a.date < b.date ? -1 : 1));
      return { ...prev, balanceAnchors: next.slice(-120) };
    });
  };

  const deleteBalanceAnchor = (id) => {
    setData((prev) => ({
      ...prev,
      balanceAnchors: (Array.isArray(prev.balanceAnchors) ? prev.balanceAnchors : []).filter((entry) => entry && (entry.id || entry.date) !== id),
    }));
  };

  const handleParseBankSms = (e) => {
    e.preventDefault();
    if (!smsText.trim()) return;
    const match = smsText.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
    if (!match) { showToast(t('app.tx.noAmount')); return; }
    const amount = parseFloat(match[1]);
    const isIncome = /إيداع|تم اضافة|استلام|تحويل وارد|راتب|credit/i.test(smsText);
    addTransactionToMonth(isIncome ? t('app.tx.smsIncome') : t('app.tx.smsExpense'), amount, isIncome ? 'income' : 'expense', 'رسالة بنك/SMS');
    setSmsText('');
    playSuccessSound();
    showToast(t('app.tx.smsDone', { amount: amount.toLocaleString(locale) }));
  };

  const deleteTransaction = (id) => {
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...(prev.transactionsByMonth || {}),
        [selectedMonth]: (prev.transactionsByMonth?.[selectedMonth] || []).filter((t) => t.id !== id),
      },
    }));
  };

  // Brain Training (non-negative subtraction!)
  const startMathRound = (lvl = mathLevel) => {
    const maxA = lvl === 'easy' ? 20 : lvl === 'medium' ? 50 : 120;
    const maxB = lvl === 'easy' ? 10 : lvl === 'medium' ? 25 : 40;
    const ops = lvl === 'easy' ? ['+', '-'] : ['+', '-', '×'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = Math.floor(Math.random() * maxA) + 4;
    let b = Math.floor(Math.random() * maxB) + 2;
    if (op === '-' && b > a) [a, b] = [b, a];
    setMathProblem({ a, b, op });
    setMathAnswer('');
    setMathFeedback('');
    setMathFeedbackType('info');
    setMathTimer(lvl === 'easy' ? 20 : lvl === 'medium' ? 15 : 10);
    setMathActive(true);
  };

  const checkMath = (e) => {
    e.preventDefault();
    const raw = normalizeArabicDigits(mathAnswer).trim();
    if (!raw || isNaN(Number(raw))) {
      setMathFeedbackType('error');
      setMathFeedback(t('app.math.needNumber'));
      return;
    }
    const { a, b, op } = mathProblem;
    const expected = op === '+' ? a + b : op === '-' ? a - b : a * b;
    if (Number(raw) === expected) {
      const pts = mathLevel === 'easy' ? 10 : mathLevel === 'medium' ? 20 : 30;
      playSuccessSound();
      setMathFeedbackType('success');
      setMathFeedback(t('app.math.correct', { pts }));
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.math?.[mathLevel] || 0;
        return writeActivity({
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, math: { ...(bp.math || {}), [mathLevel]: Math.min(100, cur + 1) } },
        }, dateKey(), { brainWins: (activity(prev, dateKey()).brainWins || 0) + 1 });
      });
      setMathActive(false);
      setTimeout(() => startMathRound(mathLevel), 850);
    } else {
      setMathFeedbackType('error');
      setMathFeedback(t('app.math.wrong', { answer: expected }));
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
      setMemoryResult(t('app.memory.needNumbers'));
      return;
    }
    if (cleanInput === target) {
      const pts = memoryLevel * 15;
      playSuccessSound();
      setMemoryFeedbackType('success');
      setMemoryResult(t('app.memory.correct', { pts }));
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.memory?.[memoryLevel] || 0;
        return writeActivity({
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, memory: { ...(bp.memory || {}), [memoryLevel]: Math.min(100, cur + 1) } },
        }, dateKey(), { memory: true, brainWins: (activity(prev, dateKey()).brainWins || 0) + 1 });
      });
      setTimeout(() => startMemoryRound(memoryLevel), 900);
    } else {
      setMemoryFeedbackType('error');
      setMemoryResult(t('app.memory.wrong', { answer: target }));
      setTimeout(() => startMemoryRound(memoryLevel), 1500);
    }
  };

  const currentRiddleList = (lang === 'en' ? FULL_RIDDLES_EN_BY_LEVEL : FULL_RIDDLES_BY_LEVEL)[riddleLevel];
  const currentRiddle = currentRiddleList[riddleIdx % currentRiddleList.length];

  const checkRiddle = (e) => {
    e.preventDefault();
    const ans = normalizeArabicDigits(riddleUserAns).trim().toLowerCase();
    if (!ans) {
      setRiddleFeedbackType('error');
      setRiddleFeedback(t('app.riddle.needAnswer'));
      return;
    }
    const matched = currentRiddle.answers.some((valid) => ans === valid || (ans.length >= 2 && (ans.includes(valid) || valid.includes(ans))));
    if (matched) {
      const pts = riddleLevel === 'easy' ? 10 : riddleLevel === 'medium' ? 20 : 30;
      playSuccessSound();
      setRiddleFeedbackType('success');
      setRiddleFeedback(t('app.riddle.correct', { pts }));
      setData((prev) => {
        const bp = prev.brainProgress || { math: {}, memory: {}, riddle: {} };
        const cur = bp.riddle?.[riddleLevel] || 0;
        return writeActivity({
          ...prev,
          brainScore: (prev.brainScore || 0) + pts,
          brainProgress: { ...bp, riddle: { ...(bp.riddle || {}), [riddleLevel]: Math.min(100, cur + 1) } },
        }, dateKey(), { riddle: true, brainWins: (activity(prev, dateKey()).brainWins || 0) + 1 });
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
      setRiddleFeedback(t('app.riddle.wrong'));
    }
  };

  const exportBackup = (fileName) => {
    // الزرار بيبعت event، فبناخد الاسم بس لو كان نص
    const name = typeof fileName === 'string' && fileName ? fileName : 'thabat-backup.json';
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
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
        showToast(t('app.backup.restored'));
      } catch {
        showToast(t('app.backup.invalid'));
      }
    };
    reader.readAsText(file);
  };

  // النتائج المؤرخة مصدر العلامات، مش عداد الأيام القديم ولا مربعات الأسبوع المتكررة.
  const todayHabitsDone = data.habits.filter((h) => habitDoneOn(data, h.id, todayKey)).length;
  const habitsPercent = data.habits.length ? Math.round(100 * todayHabitsDone / data.habits.length) : 0;
  // صلوات النهاردة بس: بترجع صفر لوحدها أول ما اليوم يتقلب
  const todayPrayers = data.prayersByDay?.[todayKey] || (data.prayersByDay ? {} : (data.prayers || {}));
  const todayCheckIn = data.moodByDay?.[todayKey] || (data.moodByDay ? {} : (data.dailyCheckIn || {}));
  const prayersDoneCount = Object.values(todayPrayers).filter(Boolean).length;
  const prayersPercent = Math.round((prayersDoneCount / 5) * 100);
  const weeklyChartData = useMemo(() => WEEK_DAYS.map((d) => ({ name: t(d.labelKey), نسبة_الإنجاز: habitRate(data, keyForWeekDay(todayKey, d.id)) })), [todayKey, data.calendarLogs, lang]);
  const gregorianStr = `${todayKey.slice(8,10)}/${todayKey.slice(5,7)}/${todayKey.slice(0,4)}`;
  const weekday = nowTime.toLocaleDateString(locale, {weekday:'long'});
  let hijriStr = '';
  try {
    hijriStr = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-islamic-nu-latn' : 'en-u-ca-islamic-nu-latn', {day:'numeric', month:'long', year:'numeric'}).format(nowTime);
  } catch { /* no fallback calendar label if browser does not support it */ }
  const timeStr = nowTime.toLocaleTimeString(locale, {hour:'2-digit', minute:'2-digit', second:'2-digit'});
  const habitStreaks = useMemo(() => Object.fromEntries(data.habits.map(({id}) => [id, streak(data, todayKey, id)])), [data.habits, data.calendarLogs, data.activityDays, todayKey]);
  const overallStreak = useMemo(() => streak(data, todayKey), [data.calendarLogs, data.activityDays, todayKey]);

  // ── الكتابة السريعة: بتصنّف النص وتحفظه في مكانه الصح ──
  const addQuickItem = (type, text, amount) => {
    const clean = (text || '').trim();
    if (!clean) return null;
    const id = `q_${type}_${Date.now()}`;
    setData((prev) => {
      const next = { ...prev };
      if (type === 'task') {
        next.workTasks = [
          { id, title: clean, project: 'عام', priority: 'متوسطة', status: 'todo', completedAt: null, due: getTodayDateKey() },
          ...(prev.workTasks || []),
        ];
      } else if (type === 'habit') {
        next.habits = [
          ...(prev.habits || []),
          { id, title: clean, category: 'تطوير', time: '', streak: 0, subHabits: [], week: {} },
        ];
      } else if (type === 'expense') {
        // حماية: مفيش مصروف بمبلغ صفر. اللي مفيش فيه مبلغ بيتحفظ كملاحظة.
        if (!(Number(amount) > 0)) {
          next.notes = [
            { id, text: clean, photo: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
            ...(prev.notes || []),
          ];
          return next;
        }
        const month = getCurrentMonthKey();
        const tx = {
          id,
          title: clean,
          amount: Number(amount),
          type: 'expense',
          date: new Date().toLocaleDateString('ar-EG'),
          source: 'كتابة سريعة',
        };
        next.transactionsByMonth = {
          ...(prev.transactionsByMonth || {}),
          [month]: [tx, ...((prev.transactionsByMonth || {})[month] || [])],
        };
      } else if (type === 'goal') {
        next.goals = {
          ...(prev.goals || {}),
          daily: [{ id, area: 'شخصي', title: clean, steps: [], comment: '' }, ...((prev.goals || {}).daily || [])],
        };
      } else {
        next.notes = [
          { id, text: clean, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
          ...(prev.notes || []),
        ];
      }
      return next;
    });
    return id;
  };

  const removeQuickItem = (type, id) => {
    setData((prev) => {
      const next = { ...prev };
      if (type === 'task') next.workTasks = (prev.workTasks || []).filter((t) => t.id !== id);
      else if (type === 'habit') next.habits = (prev.habits || []).filter((h) => h.id !== id);
      else if (type === 'expense') {
        const byMonth = { ...(prev.transactionsByMonth || {}) };
        Object.keys(byMonth).forEach((m) => {
          byMonth[m] = (byMonth[m] || []).filter((t) => t.id !== id);
        });
        next.transactionsByMonth = byMonth;
      } else if (type === 'goal') {
        const goals = { ...(prev.goals || {}) };
        Object.keys(goals).forEach((k) => {
          if (Array.isArray(goals[k])) goals[k] = goals[k].filter((g) => g.id !== id);
        });
        next.goals = goals;
      } else next.notes = (prev.notes || []).filter((n) => n.id !== id);
      return next;
    });
  };

  const addNote = (text, photo = '') => {
    const clean = (text || '').trim();
    if (!clean && !photo) return null;
    const now = new Date().toISOString();
    const id = `n_${Date.now()}`;
    setData((prev) => ({
      ...prev,
      notes: [{ id, text: clean, photo, createdAt: now, updatedAt: now }, ...(prev.notes || [])],
    }));
    return id;
  };

  const updateNote = (id, text, photo) => {
    const clean = (text || '').trim();
    setData((prev) => ({
      ...prev,
      notes: (prev.notes || []).map((n) => {
        if (n.id !== id) return n;
        const nextPhoto = photo === undefined ? n.photo || '' : photo;
        if (!clean && !nextPhoto) return n;
        return { ...n, text: clean, photo: nextPhoto, updatedAt: new Date().toISOString() };
      }),
    }));
  };

  const deleteNote = (id) => {
    setData((prev) => ({ ...prev, notes: (prev.notes || []).filter((n) => n.id !== id) }));
  };

  const handleFirstRunFinish = ({ name, goal, habit }) => {
    setSession((prev) => (prev ? { ...prev, name } : prev));
    setData((prev) => {
      const next = { ...prev, setupDone: true };
      if (goal) {
        next.goals = {
          ...(prev.goals || {}),
          daily: [
            { id: 'g_' + Date.now(), area: 'شخصي', title: goal, steps: generateSmartGoalSteps(goal, 'شخصي'), comment: '' },
            ...((prev.goals || {}).daily || []),
          ],
        };
      }
      if (habit) {
        next.habits = [
          ...(prev.habits || []),
          { id: 'h_' + Date.now(), title: habit, category: 'تطوير', time: '', streak: 0, subHabits: [], week: {} },
        ];
      }
      return next;
    });
    playSuccessSound();
    showToast(t('app.firstRun.done'));
  };

  const skipFirstRun = () => {
    setData((prev) => ({ ...prev, setupDone: true }));
  };

  // 5 تابات أساسية بس، وأي حاجة تانية تحت «المزيد»
  const primaryNav = [
    { id: 'dashboard', label: t('app.tab.today'), Icon: Home },
    { id: 'habits', label: t('app.tab.habits'), Icon: Repeat },
    { id: 'finance', label: t('app.tab.finance'), Icon: Wallet },
    { id: 'stats', label: t('app.tab.stats'), Icon: BarChart3 },
    { id: 'notes', label: t('app.tab.notes'), Icon: StickyNote },
  ];
  const moreNav = [
    { id: 'work', label: t('app.tab.work'), desc: t('app.tab.work.desc'), Icon: ListChecks, tone: 'bg-primary-50 text-primary-700' },
    { id: 'prayers', label: t('app.tab.prayers.full'), desc: t('app.tab.prayers.desc'), Icon: Moon, tone: 'bg-primary-50 text-primary-700' },
    { id: 'goals', label: t('app.tab.goals.full'), desc: t('app.tab.goals.desc'), Icon: Target, tone: 'bg-primary-50 text-primary-700' },
    { id: 'badHabits', label: t('app.tab.badHabits'), desc: t('app.tab.badHabits.desc'), Icon: ShieldOff, tone: 'bg-danger-50 text-danger-700' },
    { id: 'calendar', label: t('app.tab.calendar.full'), desc: t('app.tab.calendar.desc'), Icon: CalendarDays, tone: 'bg-accent-50 text-accent-700' },
    { id: 'brain', label: t('app.tab.brain.full'), desc: t('app.tab.brain.desc'), Icon: Brain, tone: 'bg-primary-50 text-primary-700' },
    { id: 'league', label: t('app.tab.league'), desc: t('app.tab.league.desc'), Icon: Trophy, tone: 'bg-accent-50 text-accent-700' },
  ];
  const navItems = [...primaryNav.map(({ id, label }) => ({ id, label })), ...moreNav];

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setSoundMutedState(next);
    if (!next) playSuccessSound();
  };

  // قائمة الأدوات بتقفل بالضغط برّه أو بـ Escape أو باختيار بند
  useEffect(() => {
    if (!toolsOpen) return undefined;
    const onDown = (e) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target)) setToolsOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setToolsOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [toolsOpen]);

  useEffect(() => {
    if (!moreOpen) return;
    const down = (e) => { if (headerRef.current && !headerRef.current.contains(e.target)) setMoreOpen(false); };
    const key = (e) => { if (e.key === 'Escape') setMoreOpen(false); };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [moreOpen]);

  const toolActions = (mobile) => <>
          <button
            type="button"
            role={mobile ? undefined : "menuitem"}
            onClick={() => { setToolsOpen(false); setMoreOpen(false); exportBackup(); }}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-[13px] font-medium text-ink transition hover:bg-sand-100"
          >
            <Download className="h-3.5 w-3.5 text-ink-muted" />
            {t('app.menu.export')}
          </button>
          <button
            type="button"
            role={mobile ? undefined : "menuitem"}
            onClick={() => { setToolsOpen(false); setMoreOpen(false); importInputRef.current?.click(); }}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-[13px] font-medium text-ink transition hover:bg-sand-100"
          >
            <Upload className="h-3.5 w-3.5 text-ink-muted" />
            {t('app.menu.import')}
          </button>
          <button
            type="button"
            role={mobile ? undefined : "menuitem"}
            onClick={() => { setToolsOpen(false); setMoreOpen(false); toggleSound(); }}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-[13px] font-medium text-ink transition hover:bg-sand-100"
          >
            {soundMuted ? <VolumeX className="h-3.5 w-3.5 text-ink-muted" /> : <Volume2 className="h-3.5 w-3.5 text-ink-muted" />}
            {t('app.menu.sound')}
            <span className="ms-auto text-[11px] font-bold text-ink-muted">{soundMuted ? t('app.menu.soundOff') : t('app.menu.soundOn')}</span>
          </button>
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role={mobile ? undefined : "menuitem"}
            onClick={() => { setToolsOpen(false); setMoreOpen(false); handleLogout(); }}
            className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-[13px] font-bold text-danger-600 transition hover:bg-danger-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t('app.menu.logout')}
          </button>
  </>;

  const toolsMenu = (
    <div className="relative" ref={toolsRef}>
      <button
        type="button"
        onClick={() => { setToolsOpen((v) => !v); setMoreOpen(false); }}
        aria-label={t('app.menu.tools')}
        aria-haspopup="menu"
        aria-expanded={toolsOpen}
        title={t('app.menu.tools')}
        className="hit flex items-center justify-center rounded-lg border border-line bg-sand-50 p-1.5 text-ink transition hover:bg-sand-100"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {toolsOpen && (
        <div
          role="menu"
          data-testid="tools-menu"
          className="absolute top-full z-50 mt-2 w-52 rounded-2xl border border-line bg-card p-1.5 shadow-xl ltr:right-0 rtl:left-0"
        >
          <div className="px-2 pb-1 pt-1 text-[11px] font-bold text-ink-muted">{t('app.menu.tools')}</div>
          {toolActions(false)}
        </div>
      )}
    </div>
  );

  const importInput = (
    <input ref={importInputRef} type="file" accept=".json" onChange={handleImport} className="hidden" />
  );

  if (!authReady) {
    return (
      <div dir={layoutDir} className="min-h-screen bg-sand-50 flex items-center justify-center text-sm font-bold text-ink-muted">
        {t('app.checkingSession')}
      </div>
    );
  }

  if (!isFirebaseConfigured || !session) {
    return <AuthScreen onAuthenticated={setSession} showToast={showToast} />;
  }

  if (loadError) {
    return (
      <div dir={layoutDir} className="min-h-screen bg-sand-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-danger-200 bg-card p-7 text-center shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-danger-700">{t('app.loadError.title')}</h2>
          <p className="text-xs text-ink-muted">{loadError}</p>
          <p className="text-[11px] text-ink-muted">{t('app.loadError.safe')}</p>
          <div className="flex justify-center gap-2">
            <button onClick={() => fetchUserDataWithRetry(session.uid)} className="rounded-xl bg-primary-600 px-5 py-2 text-sm font-bold text-white">
              {t('app.retry')}
            </button>
            <button onClick={handleLogout} className="rounded-xl border border-line px-4 py-2 text-sm text-ink-muted">
              {t('app.menu.logout')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const ctx = {
    session, data, setData, setActiveTab, showToast, playSuccessSound, openProfileModal: () => setProfileModalOpen(true),
    statsPeriod, setStatsPeriod, todayKey, nowTime, todayPrayers, todayCheckIn, setTodayCheckIn, habitStreaks, overallStreak, updateDayMode, freezeYesterday, undoFreeze, dataLoaded, markHabitOn: toggleDatedHabit,
    dataLoading: !dataLoaded && showSkeleton, hasCachedData: cachePainted,
    selectedDay, setSelectedDay, todayHabitsDone, habitsPercent, prayersDoneCount, prayersPercent,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    expandedHabits, setExpandedHabits,
    addHabit, toggleHabitDay, deleteHabit, updateHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
    newBadHabitTitle, setNewBadHabitTitle, newBadHabitSince, setNewBadHabitSince, newBadHabitSinceUnit, setNewBadHabitSinceUnit, newBadHabitNote, setNewBadHabitNote,
    badStepInputs, setBadStepInputs, updateBadHabitComment,
    addBadHabit, incrementCleanDay, resetBadHabit, deleteBadHabit, addBadHabitStep, toggleBadHabitStep, toggleBadHabitDay, badHabitDays: data.badHabitDays || {},
    goalScope, setGoalScope, newGoalTitle, setNewGoalTitle, newGoalArea, setNewGoalArea,
    goalInputRef, goalFormError, setGoalFormError, addGoal, deleteGoal,
    goalStepInputs, setGoalStepInputs, addCustomGoalStep, toggleGoalStep, deleteGoalStep, updateGoalComment,
    selectedMonth, setSelectedMonth, selectedDateKey, setSelectedDateKey,
    newMonthPlanItem, setNewMonthPlanItem, addMonthlyPlanItem, toggleMonthlyPlanItem,
    monthDaysList, activeDayLog, activeDayHabitIds, activeDayPercent, monthlySummaryStats,
    toggleCalendarHabit, newCalTask, setNewCalTask, addCalendarTask, toggleCalendarTask, updateCalendarComment,
    googleEvents, handleConnectGoogleCalendar,
    mathLevel, setMathLevel, mathProblem, mathAnswer, setMathAnswer, mathFeedback, mathFeedbackType, mathTimer, mathActive,
    startMathRound, checkMath,
    memoryLevel, setMemoryLevel, memorySeq, memoryVisible, memoryInput, setMemoryInput, memoryResult, memoryFeedbackType,
    startMemoryRound, checkMemory,
    riddleLevel, setRiddleLevel, riddleIdx, setRiddleIdx, riddleUserAns, setRiddleUserAns,
    setRiddleFeedback, setRiddleFeedbackType, riddleFeedback, riddleFeedbackType, showRiddleHint, setShowRiddleHint, currentRiddleList, currentRiddle, checkRiddle,
    gregorianStr, hijriStr, timeStr, prayerTimes, prayerStatus, fetchLivePrayers, togglePrayer, toggleExtraWorship,
    newWorshipName, setNewWorshipName, addCustomWorship,
    customMinutes, setTimerPreset, formatTimer, timerSeconds, timerRunning, setTimerRunning,
    newTaskTitle, setNewTaskTitle, newTaskProject, setNewTaskProject, newTaskPriority, setNewTaskPriority,
    newTaskDue, setNewTaskDue,
    addWorkTask, addTask, cycleTaskStatus, deleteWorkTask,
    addQuickItem, removeQuickItem, addNote, updateNote, deleteNote,
    financeSummary, runningTotals, balanceAnchors, saveBalanceAnchor, deleteBalanceAnchor, balanceHidden, toggleBalanceVisibility, smsText, setSmsText, handleParseBankSms,
    newTxTitle, setNewTxTitle, newTxAmount, setNewTxAmount, newTxType, setNewTxType,
    addTransactionToMonth, importTransactions,
    handleAddTransaction, monthTransactions, deleteTransaction, editSavedTransaction, financePieData,
    exportBackup, handleImport,
  };

  return (
    <div dir={layoutDir} className="min-h-screen bg-sand-50 text-ink font-sans">
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 rounded-xl bg-primary-600 px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      <BankSmsGate
        open={smsGateOpen}
        onAgree={async () => {
          try {
            localStorage.setItem('masar:sms:asked', '1');
          } catch {
            // مش مشكلة
          }
          const state = await requestSmsPermission();
          setSmsGateOpen(false);
          if (state === 'granted') {
            const messages = await takePendingSms();
            const drafts = messages.map((m) => parseSharedMessage(m.body || '', smsTitles())).filter((draft) => draft && draft.ok);
            if (drafts.length) setSmsQueue((prev) => [...prev, ...drafts]);
          }
        }}
        onLater={() => {
          try {
            localStorage.setItem('masar:sms:asked', '1');
          } catch {
            // مش مشكلة
          }
          setSmsGateOpen(false);
        }}
      />

      <SharedExpenseSheet
        open={Boolean(sharedDraft)}
        initial={sharedDraft}
        showToast={showToast}
        onClose={() => setSharedDraft(null)}
        onSave={(tx) => {
          setData((prev) => {
            const month = tx.date ? tx.date.slice(0, 7) : selectedMonth;
            const entry = {
              id: 'tx_' + Date.now(),
              title: tx.title,
              amount: Number(tx.amount),
              type: tx.type,
              method: tx.method,
              category: tx.category,
              currency: tx.currency,
              date: tx.date,
              source: 'رسالة',
            };
            return {
              ...prev,
              transactionsByMonth: {
                ...(prev.transactionsByMonth || {}),
                [month]: [entry, ...((prev.transactionsByMonth || {})[month] || [])],
              },
            };
          });
          setSharedDraft(null);
          showToast(t('app.tx.fromMessage'));
          playSuccessSound();
        }}
      />

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        session={session}
        setSession={setSession}
        data={data}
        setData={setData}
        playSuccessSound={playSuccessSound}
        showToast={showToast}
      />

      <header ref={headerRef} className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-3 sm:px-6">
          <div className="masar-brand min-w-0 sm:shrink-0">
            <h1 className="flex items-baseline gap-1.5 text-base font-extrabold text-ink sm:text-lg">
              <span>{t('app.name')}</span><button type="button" onClick={() => setProfileModalOpen(true)} aria-label={t('app.profile')} className="masar-user-link max-w-[7rem] cursor-pointer truncate rounded-sm text-xs font-semibold text-ink-muted underline decoration-line-strong decoration-1 underline-offset-2 transition hover:text-primary-700 hover:decoration-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2">{session.name?.trim().split(/\s+/)[0]}</button>
              <button type="button" data-testid="lang-toggle" onClick={toggleLanguage} aria-label={t('app.language.switch')} className="rounded-lg border border-line bg-sand-50 px-2 py-0.5 text-[11px] font-bold text-primary-800">{lang === 'ar' ? 'EN' : 'ع'}</button>
            </h1>
            <p className="masar-header-dates text-[10px] leading-tight text-ink-muted"><bdi dir="ltr">{gregorianStr}</bdi>{hijriStr && <> <span className="masar-date-separator" aria-hidden="true">·</span> <span className="masar-hijri">{hijriStr}</span></>}</p>
          </div>

          <div className="shrink-0 sm:order-3"><FlipClock now={nowTime} gregorian={gregorianStr} hijri={hijriStr} weekday={weekday} beforeOpen={()=>{setMoreOpen(false);setToolsOpen(false);}}/></div>
          <button type="button" onClick={() => { setMoreOpen((v) => !v); setToolsOpen(false); }} aria-label={t('app.sections')} aria-controls={moreOpen ? "masar-sections" : undefined} aria-expanded={moreOpen} className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-sand-50 text-ink sm:hidden">
            {moreOpen ? <X size={18}/> : <Menu size={20}/>}
          </button>

          {/* الديسكتوب: شريط واحد — الاسم يمين، التابات في النص، الأدوات شمال */}
          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 overflow-x-auto sm:flex">
            {primaryNav.map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMoreOpen(false); }}
                className={`shrink-0 whitespace-nowrap rounded-xl px-2.5 py-2 text-[11px] font-medium transition md:text-xs lg:px-3.5 lg:text-sm ${
                  activeTab === item.id ? 'bg-primary-600 text-white shadow-sm' : 'bg-sand-100 text-ink-muted hover:bg-sand-200 hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={() => { setMoreOpen((v) => !v); setToolsOpen(false); }}
              aria-expanded={moreOpen}
              className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-2.5 py-2 text-[11px] font-medium transition md:text-xs lg:px-3.5 lg:text-sm ${
                moreNav.some((m) => m.id === activeTab)
                  ? 'bg-primary-600 text-white'
                  : 'bg-sand-100 text-ink-muted hover:bg-sand-200 hover:text-ink'
              }`}
            >
              {t('app.more')}
              {moreOpen ? <X className="h-3.5 w-3.5" /> : <LayoutGrid className="h-3.5 w-3.5" />}
            </button>
          </nav>

          <div className="hidden shrink-0 sm:order-4 sm:block">{toolsMenu}</div>
        </div>

        {importInput}

        {moreOpen && (
          <div id="masar-sections" className="mx-auto max-w-7xl overflow-y-auto px-4 pb-4 sm:px-6" style={{maxHeight:"calc(100dvh - 10rem)"}}>
            <div className="rounded-2xl border border-line bg-sand-50 p-2.5">
              <button type="button" onClick={() => {setMoreOpen(false); setProfileModalOpen(true);}} aria-label={t('app.profile.open')} className="mb-2 flex w-full items-center gap-2 rounded-xl border border-line bg-card p-2 text-right sm:hidden"><Avatar src={data.profile?.avatar || session?.photo || ''} name={session.name} size={34}/><span className="text-xs font-bold text-ink">{t('app.profile')}</span></button>
              <div className="mb-2 flex items-center justify-between px-1">
                <span className="text-xs font-bold text-ink">{t('app.allSections')}</span>
                <button onClick={() => setMoreOpen(false)} aria-label={t('app.close')} className="hit rounded-lg text-ink-muted hover:bg-sand-200">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {moreNav.map(({ id, label, desc, Icon, tone }) => (
                  <button
                    key={id}
                    onClick={() => { setActiveTab(id); setMoreOpen(false); }}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-right transition active:scale-[0.99] ${
                      activeTab === id ? 'border-primary-500 bg-card shadow-sm' : 'border-line bg-card hover:border-primary-300'
                    }`}
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-ink">{label}</span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-ink-muted">{desc}</span>
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-2 border-t border-line pt-2 sm:hidden"><div className="px-2 text-xs font-bold text-ink-muted">{t('app.menu.tools')}</div>{toolActions(true)}</div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-6 sm:pt-6">
        <React.Suspense
          fallback={
            <div className="py-16 text-center text-sm font-bold text-primary-700">{t('app.loading')}</div>
          }
        >
        {activeTab === 'dashboard' && <DashboardTab ctx={ctx} />}
        {activeTab === 'habits' && <HabitsTab ctx={ctx} />}
        {activeTab === 'badHabits' && <BadHabitsTab ctx={ctx} />}
        {activeTab === 'league' && <LeaderboardTab ctx={ctx} />}
        {activeTab === 'goals' && <GoalsTab ctx={ctx} />}
        {activeTab === 'calendar' && <CalendarTab ctx={ctx} />}
        {activeTab === 'brain' && <BrainTab ctx={ctx} />}
        {activeTab === 'prayers' && <PrayersTab ctx={ctx} />}
        {activeTab === 'work' && <WorkTab ctx={ctx} />}
        {activeTab === 'finance' && <FinanceTab ctx={ctx} />}
        {activeTab === 'notes' && <NotesTab ctx={ctx} />}
        {activeTab === 'stats' && <StatsTab ctx={ctx} />}
        </React.Suspense>
      </main>

      {/* شريط التابات السفلي — ظاهر دايمًا على الموبايل */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
          {primaryNav.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => {setActiveTab(id);setMoreOpen(false);}}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold transition ${
                activeTab === id ? 'text-primary-700' : 'text-ink-muted'
              }`}
            >
              <Icon className={`h-5 w-5 ${activeTab === id ? 'text-primary-600' : 'text-ink-muted'}`} />
              {label}
            </button>
          ))}

        </div>
      </nav>

      {dataLoaded && data.setupDone === false && (
        <FirstRunSetup
          session={session}
          showToast={showToast}
          onFinish={handleFirstRunFinish}
          onSkip={skipFirstRun}
        />
      )}
    </div>
  );
}
