import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Download, Upload, LogOut, Volume2, VolumeX, Home, Repeat, Wallet, BarChart3, StickyNote, MoreHorizontal, X, ChevronLeft } from 'lucide-react';
import {
  isFirebaseConfigured,
  logoutFirebase,
  subscribeAuth,
  loadCloudUserData,
  saveCloudUserData,
  connectGoogleCalendar,
  fetchTodayGoogleCalendarEvents,
} from './firebase';
import {
  isEncryptedDocument,
  isWebCryptoAvailable,
  readLockInfo,
  createLockedDocument,
  sealDataWithKey,
  unlockDocument,
  PrivacyLockError,
} from './lib/privacyLock';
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
  getDailyTip,
  normalizeArabicDigits,
  generateSmartGoalSteps,
  createEmptyUserData,
} from './constants/data';
import AuthScreen from './components/AuthScreen';
import PrivacyLockScreen from './components/PrivacyLockScreen';
import ProfileModal from './components/ProfileModal';
import DashboardTab from './components/DashboardTab';
import FirstRunSetup from './components/FirstRunSetup';
const HabitsTab = React.lazy(() => import('./components/HabitsTab'));
const BadHabitsTab = React.lazy(() => import('./components/BadHabitsTab'));
const GoalsTab = React.lazy(() => import('./components/GoalsTab'));
const CalendarTab = React.lazy(() => import('./components/CalendarTab'));
const BrainTab = React.lazy(() => import('./components/BrainTab'));
const PrayersTab = React.lazy(() => import('./components/PrayersTab'));
const WorkTab = React.lazy(() => import('./components/WorkTab'));
const FinanceTab = React.lazy(() => import('./components/FinanceTab'));
const NotesTab = React.lazy(() => import('./components/NotesTab'));
const StatsTab = React.lazy(() => import('./components/StatsTab'));

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [data, setData] = useState(createEmptyUserData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [nowTime, setNowTime] = useState(new Date());
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const todayDayId = getTodayDayId();
  const [selectedDay, setSelectedDay] = useState(todayDayId);

  // Habits
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCat, setNewHabitCat] = useState('صحة');
  const [newHabitTime, setNewHabitTime] = useState('صباحاً');
  const [subHabitInputs, setSubHabitInputs] = useState({});
  const [expandedHabits, setExpandedHabits] = useState({});

  // Bad Habits
  const [newBadHabitTitle, setNewBadHabitTitle] = useState('');
  const [newBadHabitSince, setNewBadHabitSince] = useState('');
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

  // قفل الخصوصية (اختياري): off = بيانات عادية، locked = مستند مشفر مستني الكلمة، unlocked = مفتوح
  const [lockStatus, setLockStatus] = useState('off');
  const [lockBusy, setLockBusy] = useState(false);
  const [lockError, setLockError] = useState('');
  const lockKeyRef = useRef(null);
  const lockInfoRef = useRef(null);
  const lockedDocRef = useRef(null);
  const lockStatusRef = useRef('off');
  const lastSavedRef = useRef('');
  const authPhotoRef = useRef('');

  // Work & Worship
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskProject, setNewTaskProject] = useState('عام');
  const [newTaskPriority, setNewTaskPriority] = useState('متوسطة');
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

  const dailyTip = useMemo(() => getDailyTip(), []);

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
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'مستخدم',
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

  // Load user data from Firestore with 3 retry attempts & strict write lock
  const fetchUserDataWithRetry = useCallback(async (uid) => {
    setDataLoaded(false);
    setLoadError(null);
    let lastErr = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const cloud = await loadCloudUserData(uid);
        if (isEncryptedDocument(cloud)) {
          // مستند مشفر: ممنوع عرض البيانات أو أي كتابة على Firestore قبل ما القفل يتفتح
          lockKeyRef.current = null;
          lockInfoRef.current = readLockInfo(cloud);
          lockedDocRef.current = cloud;
          lockStatusRef.current = 'locked';
          setLockStatus('locked');
          setDataLoaded(false);
          return;
        }
        if (lockStatusRef.current === 'locked') {
          lockStatusRef.current = 'off';
          setLockStatus('off');
        }
        if (cloud) {
          const base = createEmptyUserData();
          setData({
            ...base,
            ...cloud,
            habits: Array.isArray(cloud.habits) ? cloud.habits : base.habits,
            badHabits: Array.isArray(cloud.badHabits) ? cloud.badHabits : [],
            workTasks: Array.isArray(cloud.workTasks) ? cloud.workTasks : [],
            prayers: cloud.prayers || base.prayers,
            extraWorship: Array.isArray(cloud.extraWorship) ? cloud.extraWorship : base.extraWorship,
            goals: { ...base.goals, ...(cloud.goals || {}) },
            monthlyPlans: cloud.monthlyPlans || {},
            calendarLogs: cloud.calendarLogs || {},
            transactionsByMonth: cloud.transactionsByMonth || base.transactionsByMonth,
            dailyCheckIn: { ...base.dailyCheckIn, ...(cloud.dailyCheckIn || {}) },
            profile: {
              ...base.profile,
              ...(cloud.profile || {}),
              // صورة جوجل بتتحط أوتوماتيك لو مفيش صورة محفوظة
              ...(!(cloud.profile || {}).avatar && authPhotoRef.current ? { avatar: authPhotoRef.current } : {}),
            },
            brainProgress: cloud.brainProgress || base.brainProgress,
            // مستخدم قديم عنده مستند فعلاً = خلص الإعداد، مفيش داعي نشوف شاشة أول مرة
            setupDone: typeof cloud.setupDone === 'boolean' ? cloud.setupDone : true,
          });
        } else {
          const fresh = createEmptyUserData();
          if (authPhotoRef.current) fresh.profile = { ...fresh.profile, avatar: authPhotoRef.current };
          setData(fresh);
        }
        setDataLoaded(true);
        return;
      } catch (err) {
        lastErr = err;
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 700 * attempt));
        }
      }
    }
    setLoadError(lastErr?.message || 'تعذر الاتصال بقاعدة البيانات بعد 3 محاولات.');
  }, []);

  useEffect(() => {
    if (!session?.uid) return;
    fetchUserDataWithRetry(session.uid);
  }, [session?.uid, fetchUserDataWithRetry]);

  // Save user data to Firestore ONLY after initial load succeeded (no blind overwrites).
  // لو قفل الخصوصية مفعّل، البيانات بتتشفر هنا قبل الكتابة والمستند بيتستبدل بالكامل.
  useEffect(() => {
    if (!session?.uid || !dataLoaded || loadError) return;
    if (lockStatus === 'locked') return;
    const serialized = JSON.stringify(data);
    if (serialized === lastSavedRef.current) return;
    const t = setTimeout(async () => {
      try {
        if (lockStatus === 'unlocked' && lockKeyRef.current && lockInfoRef.current) {
          const sealed = await sealDataWithKey({
            key: lockKeyRef.current,
            salt: lockInfoRef.current.salt,
            iterations: lockInfoRef.current.iterations,
            data,
            meta: { lockedAt: lockInfoRef.current.lockedAt },
          });
          lockedDocRef.current = sealed;
          await saveCloudUserData(session.uid, sealed, { replace: true });
        } else {
          await saveCloudUserData(session.uid, data);
        }
        lastSavedRef.current = serialized;
      } catch {
        showToast('تعذر حفظ التعديل سحابياً، تحقق من الإنترنت');
      }
    }, 600);
    return () => clearTimeout(t);
  }, [data, session?.uid, dataLoaded, loadError, lockStatus]);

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
          setMathFeedbackType('error');
          setMathFeedback('انتهى الوقت! جاري عرض السؤال التالي...');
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
    const suffix = h >= 12 ? 'م' : 'ص';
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

  // فتح قفل الخصوصية: مفيش أي كتابة هنا — لو الكلمة غلط بنرجع رسالة ونعرض المحاولة تاني
  const handleUnlockPrivacy = async (passphrase) => {
    if (!session?.uid) return false;
    setLockBusy(true);
    setLockError('');
    try {
      const { data: plain, key, salt, iterations, lockedAt } = await unlockDocument({
        passphrase,
        doc: lockedDocRef.current,
      });
      const merged = { ...createEmptyUserData(), ...plain };
      lockKeyRef.current = key;
      lockInfoRef.current = { salt, iterations, lockedAt };
      lockStatusRef.current = 'unlocked';
      setLockStatus('unlocked');
      setData(merged);
      // النسخة دي هي نفسها المحفوظة، ففتح القفل نفسه مش بيكتب حاجة
      lastSavedRef.current = JSON.stringify(merged);
      setDataLoaded(true);
      return true;
    } catch (err) {
      setLockError(
        err instanceof PrivacyLockError ? err.message : 'تعذر فتح القفل. تأكد من الكلمة وجرّب تاني.'
      );
      return false;
    } finally {
      setLockBusy(false);
    }
  };

  // تفعيل قفل الخصوصية: تشفير كامل للبيانات ثم استبدال المستند (عشان الحقول العادية تتمسح)
  const handleEnablePrivacyLock = async (passphrase) => {
    if (!session?.uid) throw new PrivacyLockError('not-authenticated', 'لازم تكون مسجل دخول.');
    const previousStatus = lockStatusRef.current;
    lockStatusRef.current = 'locked'; // امنع أي كتابة غير مشفرة أثناء التبديل
    setLockBusy(true);
    try {
      const snapshot = data;
      const { doc, key, salt, iterations, lockedAt } = await createLockedDocument({ passphrase, data: snapshot });
      await saveCloudUserData(session.uid, doc, { replace: true });
      lockKeyRef.current = key;
      lockInfoRef.current = { salt, iterations, lockedAt };
      lockedDocRef.current = doc;
      lockStatusRef.current = 'unlocked';
      setLockStatus('unlocked');
      lastSavedRef.current = JSON.stringify(snapshot);
      playSuccessSound();
      showToast('تم تفعيل قفل الخصوصية — بياناتك بقت مشفرة');
      return true;
    } catch (err) {
      lockStatusRef.current = previousStatus;
      throw err instanceof PrivacyLockError
        ? err
        : new PrivacyLockError('save-failed', 'تعذر حفظ النسخة المشفرة في السحابة. القفل ما اتفعّلش وبياناتك زي ما هي.');
    } finally {
      setLockBusy(false);
    }
  };

  // إلغاء القفل: لازم كلمة القفل الحالية (بنتحقق منها على آخر نسخة محفوظة فعلًا)، وبعدها البيانات تتحفظ عادية
  const handleDisablePrivacyLock = async (passphrase) => {
    if (!session?.uid) throw new PrivacyLockError('not-authenticated', 'لازم تكون مسجل دخول.');
    const previousStatus = lockStatusRef.current;
    setLockBusy(true);
    try {
      const latest = await loadCloudUserData(session.uid);
      if (!isEncryptedDocument(latest)) {
        throw new PrivacyLockError('not-encrypted', 'المستند المحفوظ مش مشفر، فمفيش قفل يتلغى.');
      }
      await unlockDocument({ passphrase, doc: latest });
      lockStatusRef.current = 'locked'; // امنع الكتابة المشفرة أثناء التبديل
      const snapshot = data;
      await saveCloudUserData(session.uid, snapshot, { replace: true });
      lockKeyRef.current = null;
      lockInfoRef.current = null;
      lockedDocRef.current = null;
      lockStatusRef.current = 'off';
      setLockStatus('off');
      lastSavedRef.current = JSON.stringify(snapshot);
      showToast('تم إلغاء قفل الخصوصية — البيانات بقت تتحفظ عادية');
      return true;
    } catch (err) {
      lockStatusRef.current = previousStatus;
      throw err instanceof PrivacyLockError
        ? err
        : new PrivacyLockError('save-failed', 'تعذر إلغاء القفل. بياناتك المشفرة زي ما هي، جرّب تاني.');
    } finally {
      setLockBusy(false);
    }
  };

  const handleLogout = async () => {
    await logoutFirebase().catch(() => {});
    lockKeyRef.current = null;
    lockInfoRef.current = null;
    lockedDocRef.current = null;
    lockStatusRef.current = 'off';
    lastSavedRef.current = '';
    setLockStatus('off');
    setLockError('');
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
        showToast('تم تسجيل الخروج تلقائيًا بعد فترة من عدم النشاط');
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
        const events = await fetchTodayGoogleCalendarEvents(token);
        setGoogleEvents(events);
        showToast(events.length ? `تم جلب ${events.length} حدث من تقويم Google` : 'تم ربط التقويم — لا توجد أحداث اليوم');
      }
    } catch {
      showToast('تعذر ربط تقويم Google');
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
    playSuccessSound();
    showToast('تمت إضافة العادة');
  };

  const toggleHabitDay = (habitId, dayId) => {
    const todayKey = getTodayDateKey();
    setData((prev) => {
      let becameDone = false;
      const updatedHabits = prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextVal = !h.week[dayId];
        if (nextVal) becameDone = true;
        return { ...h, week: { ...h.week, [dayId]: nextVal }, streak: nextVal ? h.streak + 1 : Math.max(0, h.streak - 1) };
      });
      if (becameDone) playSuccessSound();

      let nextCalLogs = prev.calendarLogs || {};
      if (dayId === todayDayId) {
        const existingDay = nextCalLogs[todayKey] || { tasks: [], comment: '', completedHabitIds: [] };
        const currentIds = new Set(existingDay.completedHabitIds || []);
        if (becameDone) currentIds.add(habitId);
        else currentIds.delete(habitId);
        nextCalLogs = { ...nextCalLogs, [todayKey]: { ...existingDay, completedHabitIds: Array.from(currentIds) } };
      }
      return { ...prev, habits: updatedHabits, calendarLogs: nextCalLogs };
    });
  };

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
      since: newBadHabitSince.trim() || 'من فترة',
      comment: newBadHabitNote.trim(),
      cleanDays: 0,
      steps: [],
    };
    setData((prev) => ({ ...prev, badHabits: [item, ...(prev.badHabits || [])] }));
    setNewBadHabitTitle('');
    setNewBadHabitSince('');
    setNewBadHabitNote('');
    showToast('تمت إضافة العادة وخطتك الشخصية');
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
    showToast('عاش! اتسجل يوم نظيف جديد');
  };

  const resetBadHabit = (id) => {
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) => (bh.id === id ? { ...bh, cleanDays: 0 } : bh)),
    }));
    showToast('ابدأ من جديد بقوة');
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
          g.id === goalId ? { ...g, steps: (g.steps || []).map((s) => (s.id === stepId ? { ...s, done: !s.done } : s)) } : g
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
      let hDoneIds = log.completedHabitIds || [];
      if (key === todayKey) {
        const liveTodayIds = data.habits.filter((h) => h.week[todayDayId]).map((h) => h.id);
        hDoneIds = Array.from(new Set([...hDoneIds, ...liveTodayIds]));
      }
      const totalItems = totalHabits + tasks.length;
      const doneItems = hDoneIds.length + tasks.filter((t) => t.done).length;
      const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
      return { dayNum, key, pct, tasksCount: tasks.length, doneCount: doneItems, isToday: key === todayKey, comment: log.comment || '' };
    });
  }, [selectedMonth, data.calendarLogs, data.habits, todayDayId]);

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

  const activeDayLog = data.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
  const activeDayHabitIds = useMemo(() => {
    const base = activeDayLog.completedHabitIds || [];
    if (selectedDateKey === getTodayDateKey()) {
      const liveIds = data.habits.filter((h) => h.week[todayDayId]).map((h) => h.id);
      return Array.from(new Set([...base, ...liveIds]));
    }
    return base;
  }, [activeDayLog.completedHabitIds, selectedDateKey, data.habits, todayDayId]);

  const activeDayTotal = data.habits.length + (activeDayLog.tasks || []).length;
  const activeDayDone = activeDayHabitIds.length + (activeDayLog.tasks || []).filter((t) => t.done).length;
  const activeDayPercent = activeDayTotal ? Math.round((activeDayDone / activeDayTotal) * 100) : 0;

  const toggleCalendarHabit = (habitId) => {
    if (selectedDateKey === getTodayDateKey()) {
      toggleHabitDay(habitId, todayDayId);
      return;
    }
    setData((prev) => {
      const cur = prev.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
      const exists = (cur.completedHabitIds || []).includes(habitId);
      if (!exists) playSuccessSound();
      const nextIds = exists
        ? (cur.completedHabitIds || []).filter((id) => id !== habitId)
        : [...(cur.completedHabitIds || []), habitId];
      return { ...prev, calendarLogs: { ...prev.calendarLogs, [selectedDateKey]: { ...cur, completedHabitIds: nextIds } } };
    });
  };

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
    playSuccessSound();
    setData((prev) => {
      const cur = prev.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
      return {
        ...prev,
        calendarLogs: {
          ...prev.calendarLogs,
          [selectedDateKey]: { ...cur, tasks: (cur.tasks || []).map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) },
        },
      };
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
    if (!data.prayers[id]) playSuccessSound();
    setData((prev) => ({ ...prev, prayers: { ...prev.prayers, [id]: !prev.prayers[id] } }));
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
        },
        ...(prev.workTasks || []),
      ],
    }));
    setNewTaskTitle('');
    playSuccessSound();
  };

  const cycleTaskStatus = (id) => {
    const order = { todo: 'in_progress', in_progress: 'done', done: 'todo' };
    setData((prev) => ({
      ...prev,
      workTasks: (prev.workTasks || []).map((t) => {
        if (t.id !== id) return t;
        const nextStatus = order[t.status] || 'in_progress';
        if (nextStatus === 'done') playSuccessSound();
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === 'done' ? new Date().toISOString() : null,
        };
      }),
    }));
  };

  const deleteWorkTask = (id) => {
    setData((prev) => ({
      ...prev,
      workTasks: (prev.workTasks || []).filter((t) => t.id !== id),
    }));
  };

  const setTimerPreset = (mins) => {
    const val = Math.max(1, Math.min(180, Number(mins) || 25));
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
  const financeSummary = useMemo(() => {
    const income = monthTransactions.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const expenses = monthTransactions.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const saving = monthTransactions.filter((t) => t.type === 'saving').reduce((a, b) => a + b.amount, 0);
    return { income, expenses, saving, balance: income - expenses - saving };
  }, [monthTransactions]);

  const financePieData = useMemo(() => {
    const items = [
      { name: 'المصاريف', value: financeSummary.expenses, color: '#f43f5e' },
      { name: 'الادخار', value: financeSummary.saving, color: '#f59e0b' },
      { name: 'المتبقي', value: Math.max(0, financeSummary.balance), color: '#10b981' },
    ].filter((x) => x.value > 0);
    return items.length ? items : [{ name: 'لا توجد بيانات', value: 1, color: '#cbd5e1' }];
  }, [financeSummary]);

  const addTransactionToMonth = (title, amount, type, source = 'يدوي') => {
    const tx = { id: 'tx_' + Date.now(), title, amount: Number(amount), type, date: new Date().toLocaleDateString('ar-EG'), source };
    setData((prev) => ({
      ...prev,
      transactionsByMonth: {
        ...(prev.transactionsByMonth || {}),
        [selectedMonth]: [tx, ...(prev.transactionsByMonth?.[selectedMonth] || [])],
      },
    }));
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!newTxTitle.trim() || !newTxAmount || Number(newTxAmount) <= 0) return;
    addTransactionToMonth(newTxTitle.trim(), newTxAmount, newTxType, 'يدوي');
    setNewTxTitle('');
    setNewTxAmount('');
    playSuccessSound();
  };

  const handleParseBankSms = (e) => {
    e.preventDefault();
    if (!smsText.trim()) return;
    const match = smsText.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
    if (!match) { showToast('لم يتم العثور على مبلغ في الرسالة'); return; }
    const amount = parseFloat(match[1]);
    const isIncome = /إيداع|تم اضافة|استلام|تحويل وارد|راتب|credit/i.test(smsText);
    addTransactionToMonth(isIncome ? 'إيداع بنكي (SMS)' : 'خصم بنكي (SMS)', amount, isIncome ? 'income' : 'expense', 'رسالة بنك/SMS');
    setSmsText('');
    playSuccessSound();
    showToast(`تم تسجيل ${amount.toLocaleString()} ج.م تلقائياً`);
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
      setMathFeedback('من فضلك اكتب رقم صحيح أولاً');
      return;
    }
    const { a, b, op } = mathProblem;
    const expected = op === '+' ? a + b : op === '-' ? a - b : a * b;
    if (Number(raw) === expected) {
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
        showToast('تم استرجاع بياناتك');
      } catch {
        showToast('الملف غير صالح');
      }
    };
    reader.readAsText(file);
  };

  // Computed stats (exact names used by DashboardTab & Recharts)
  const todayHabitsDone = useMemo(() => data.habits.filter((h) => h.week[selectedDay]).length, [data.habits, selectedDay]);
  const habitsPercent = useMemo(() => (data.habits.length ? Math.round((todayHabitsDone / data.habits.length) * 100) : 0), [todayHabitsDone, data.habits.length]);
  const prayersDoneCount = useMemo(() => Object.values(data.prayers).filter(Boolean).length, [data.prayers]);
  const prayersPercent = useMemo(() => Math.round((prayersDoneCount / 5) * 100), [prayersDoneCount]);

  const weeklyChartData = useMemo(() => {
    return WEEK_DAYS.map((d) => {
      const done = data.habits.filter((h) => h.week[d.id]).length;
      const pct = data.habits.length ? Math.round((done / data.habits.length) * 100) : 0;
      return { name: d.label, نسبة_الإنجاز: pct };
    });
  }, [data.habits]);

  const gregorianStr = nowTime.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  let hijriStr = '';
  try {
    hijriStr = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' }).format(nowTime);
  } catch {
    hijriStr = '';
  }
  const timeStr = nowTime.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // ── الكتابة السريعة: بتصنّف النص وتحفظه في مكانه الصح ──
  const addQuickItem = (type, text, amount) => {
    const clean = (text || '').trim();
    if (!clean) return null;
    const id = `q_${type}_${Date.now()}`;
    setData((prev) => {
      const next = { ...prev };
      if (type === 'task') {
        next.workTasks = [
          { id, title: clean, project: 'عام', priority: 'متوسطة', status: 'todo', completedAt: null },
          ...(prev.workTasks || []),
        ];
      } else if (type === 'habit') {
        next.habits = [
          ...(prev.habits || []),
          { id, title: clean, category: 'تطوير', time: '', streak: 0, subHabits: [], week: {} },
        ];
      } else if (type === 'expense') {
        const month = getCurrentMonthKey();
        const tx = {
          id,
          title: clean,
          amount: Number(amount) || 0,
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

  const updateNote = (id, text) => {
    const clean = (text || '').trim();
    if (!clean) return;
    setData((prev) => ({
      ...prev,
      notes: (prev.notes || []).map((n) =>
        n.id === id ? { ...n, text: clean, updatedAt: new Date().toISOString() } : n
      ),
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
    showToast('جاهز — ابدأ بأول مهمة');
  };

  const skipFirstRun = () => {
    setData((prev) => ({ ...prev, setupDone: true }));
  };

  // 5 تابات أساسية بس، وأي حاجة تانية تحت «المزيد»
  const primaryNav = [
    { id: 'dashboard', label: 'النهاردة', Icon: Home },
    { id: 'habits', label: 'عاداتي', Icon: Repeat },
    { id: 'finance', label: 'فلوسي', Icon: Wallet },
    { id: 'stats', label: 'إنجازي', Icon: BarChart3 },
    { id: 'notes', label: 'ملاحظاتي', Icon: StickyNote },
  ];
  const moreNav = [
    { id: 'work', label: 'العمل والتركيز' },
    { id: 'prayers', label: 'الصلوات والعبادات' },
    { id: 'goals', label: 'الأهداف والتقسيم' },
    { id: 'badHabits', label: 'عادات أبطلها' },
    { id: 'calendar', label: 'جدول الشهر' },
    { id: 'brain', label: 'تنشيط الذاكرة' },
  ];
  const navItems = [...primaryNav.map(({ id, label }) => ({ id, label })), ...moreNav];

  if (!authReady) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-bold text-slate-600">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!isFirebaseConfigured || !session) {
    return <AuthScreen onAuthenticated={setSession} showToast={showToast} />;
  }

  if (lockStatus === 'locked') {
    return (
      <PrivacyLockScreen
        email={session.email}
        busy={lockBusy}
        error={lockError}
        onUnlock={handleUnlockPrivacy}
        onLogout={handleLogout}
      />
    );
  }

  if (loadError) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-xl space-y-4">
          <h2 className="text-lg font-bold text-rose-700">تعذر تحميل بياناتك</h2>
          <p className="text-xs text-slate-600">{loadError}</p>
          <p className="text-[11px] text-slate-500">لم يتم حفظ أي بيانات فارغة فوق بياناتك الأصلية.</p>
          <div className="flex justify-center gap-2">
            <button onClick={() => fetchUserDataWithRetry(session.uid)} className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white">
              إعادة المحاولة
            </button>
            <button onClick={handleLogout} className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600">
              خروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!dataLoaded) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-bold text-emerald-700">
        جاري تحميل بياناتك...
      </div>
    );
  }

  const ctx = {
    session, data, setData, setActiveTab, showToast, playSuccessSound, openProfileModal: () => setProfileModalOpen(true),
    selectedDay, setSelectedDay, todayHabitsDone, habitsPercent, prayersDoneCount, prayersPercent,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    expandedHabits, setExpandedHabits,
    addHabit, toggleHabitDay, deleteHabit, updateHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
    newBadHabitTitle, setNewBadHabitTitle, newBadHabitSince, setNewBadHabitSince, newBadHabitNote, setNewBadHabitNote,
    badStepInputs, setBadStepInputs, updateBadHabitComment,
    addBadHabit, incrementCleanDay, resetBadHabit, deleteBadHabit, addBadHabitStep, toggleBadHabitStep,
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
    riddleFeedback, riddleFeedbackType, showRiddleHint, setShowRiddleHint, currentRiddleList, currentRiddle, checkRiddle,
    gregorianStr, hijriStr, timeStr, prayerTimes, prayerStatus, fetchLivePrayers, togglePrayer, toggleExtraWorship,
    newWorshipName, setNewWorshipName, addCustomWorship,
    customMinutes, setTimerPreset, formatTimer, timerSeconds, timerRunning, setTimerRunning,
    newTaskTitle, setNewTaskTitle, newTaskProject, setNewTaskProject, newTaskPriority, setNewTaskPriority,
    addWorkTask, cycleTaskStatus, deleteWorkTask,
    addQuickItem, removeQuickItem, updateNote, deleteNote,
    financeSummary, smsText, setSmsText, handleParseBankSms,
    newTxTitle, setNewTxTitle, newTxAmount, setNewTxAmount, newTxType, setNewTxType,
    handleAddTransaction, monthTransactions, deleteTransaction, financePieData,
    exportBackup, handleImport,
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        session={session}
        setSession={setSession}
        data={data}
        setData={setData}
        playSuccessSound={playSuccessSound}
        showToast={showToast}
        privacyLock={{
          status: lockStatus,
          busy: lockBusy,
          cryptoAvailable: isWebCryptoAvailable(),
          onEnable: handleEnablePrivacyLock,
          onDisable: handleDisablePrivacyLock,
          onExportBackup: () => exportBackup('masar-backup-before-lock.json'),
        }}
      />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">مَسار — منصة حياتي</h1>
            <p className="text-xs text-slate-500">
              {gregorianStr} {hijriStr ? `• ${hijriStr}` : ''} • <span className="font-mono font-bold text-emerald-600">{timeStr}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                const next = !soundMuted;
                setSoundMuted(next);
                setSoundMutedState(next);
                if (!next) playSuccessSound();
              }}
              aria-label={soundMuted ? 'تشغيل صوت الإنجاز' : 'كتم صوت الإنجاز'}
              title={soundMuted ? 'الصوت مقفول' : 'الصوت مفتوح'}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {soundMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button onClick={exportBackup} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">تصدير</span>
            </button>
            <label className="flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">استيراد</span>
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            <button
              onClick={() => setMoreOpen((v) => !v)}
              aria-label="المزيد"
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:hidden"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
              <span>المزيد</span>
            </button>
            <button onClick={handleLogout} className="flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100">
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <nav className="mx-auto hidden max-w-7xl items-center gap-1.5 overflow-x-auto px-4 pb-3 sm:flex sm:px-6">
          {primaryNav.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setMoreOpen(false); }}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                activeTab === item.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
              moreNav.some((m) => m.id === activeTab)
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            المزيد
            {moreOpen ? <X className="h-3.5 w-3.5" /> : <MoreHorizontal className="h-3.5 w-3.5" />}
          </button>
        </nav>

        {moreOpen && (
          <div className="mx-auto max-w-7xl px-4 pb-3 sm:px-6">
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:grid-cols-3">
              {moreNav.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setMoreOpen(false); }}
                  className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium ${
                    activeTab === item.id ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'
                  }`}
                >
                  {item.label}
                  <ChevronLeft className="h-3.5 w-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-6 sm:pt-6">
        <React.Suspense
          fallback={
            <div className="py-16 text-center text-sm font-bold text-emerald-700">جاري التحميل...</div>
          }
        >
        {activeTab === 'dashboard' && <DashboardTab ctx={ctx} />}
        {activeTab === 'habits' && <HabitsTab ctx={ctx} />}
        {activeTab === 'badHabits' && <BadHabitsTab ctx={ctx} />}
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
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-1">
          {primaryNav.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-bold transition ${
                activeTab === id ? 'text-emerald-700' : 'text-slate-500'
              }`}
            >
              <Icon className={`h-5 w-5 ${activeTab === id ? 'text-emerald-600' : 'text-slate-400'}`} />
              {label}
            </button>
          ))}
        </div>
      </nav>

      {data.setupDone === false && (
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
