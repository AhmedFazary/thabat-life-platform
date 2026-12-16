import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Download, Upload, LogOut } from 'lucide-react';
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
  DEFAULT_PRAYERS,
  WEEK_DAYS,
  FULL_RIDDLES_BY_LEVEL,
  playSuccessSound,
  getTodayDayId,
  getTodayDateKey,
  getCurrentMonthKey,
  getDailyTip,
  normalizeArabicDigits,
  generateSmartGoalSteps,
  createEmptyUserData,
} from './constants/data';
import AuthScreen from './components/AuthScreen';
import ProfileModal from './components/ProfileModal';
import DashboardTab from './components/DashboardTab';
import HabitsTab from './components/HabitsTab';
import BadHabitsTab from './components/BadHabitsTab';
import GoalsTab from './components/GoalsTab';
import CalendarTab from './components/CalendarTab';
import BrainTab from './components/BrainTab';
import PrayersTab from './components/PrayersTab';
import WorkTab from './components/WorkTab';
import FinanceTab from './components/FinanceTab';

export default function App() {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);
  const [data, setData] = useState(createEmptyUserData);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [nowTime, setNowTime] = useState(new Date());
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Habits
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitCategory, setNewHabitCategory] = useState('صحة');
  const [newHabitTime, setNewHabitTime] = useState('صباحاً');
  const [subHabitInputs, setSubHabitInputs] = useState({});

  // Bad Habits
  const [newBadTitle, setNewBadTitle] = useState('');
  const [newBadDuration, setNewBadDuration] = useState('');
  const [newBadNote, setNewBadNote] = useState('');
  const [badHabitStepInputs, setBadHabitStepInputs] = useState({});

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

  // Work & Worship
  const [newWorkTitle, setNewWorkTitle] = useState('');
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
  const todayDayId = getTodayDayId();

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  // Subscribe to real Firebase Auth state
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    const unsub = subscribeAuth((fbUser) => {
      if (fbUser) {
        setSession({
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'مستخدم',
          email: (fbUser.email || '').toLowerCase(),
          provider: fbUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
        });
      } else {
        setSession(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load user data from Firestore when authenticated
  useEffect(() => {
    if (!session?.uid || !isFirebaseConfigured) return;
    let active = true;
    loadCloudUserData(session.uid)
      .then((cloud) => {
        if (!active) return;
        if (cloud) setData({ ...createEmptyUserData(), ...cloud });
        else setData(createEmptyUserData());
      })
      .catch(() => {
        if (active) setData(createEmptyUserData());
      });
    return () => { active = false; };
  }, [session?.uid]);

  // Save user data to Firestore (debounced)
  useEffect(() => {
    if (!session?.uid || !isFirebaseConfigured) return;
    const t = setTimeout(() => {
      saveCloudUserData(session.uid, data).catch(() => {});
    }, 600);
    return () => clearTimeout(t);
  }, [data, session?.uid]);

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

  const handleLogout = async () => {
    await logoutFirebase().catch(() => {});
    setSession(null);
    setData(createEmptyUserData());
    setGoogleEvents([]);
  };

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
      category: newHabitCategory,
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

  // Bad Habits
  const addBadHabit = (e) => {
    e.preventDefault();
    if (!newBadTitle.trim()) return;
    const item = {
      id: 'bh_' + Date.now(),
      title: newBadTitle.trim(),
      durationText: newBadDuration.trim() || 'لم تُحدد بعد',
      note: newBadNote.trim(),
      cleanDays: 0,
      steps: [],
    };
    setData((prev) => ({ ...prev, badHabits: [item, ...(prev.badHabits || [])] }));
    setNewBadTitle('');
    setNewBadDuration('');
    setNewBadNote('');
    showToast('تمت إضافة العادة وخطتك الشخصية');
  };

  const addBadHabitStep = (bhId) => {
    const text = (badHabitStepInputs[bhId] || '').trim();
    if (!text) return;
    setData((prev) => ({
      ...prev,
      badHabits: (prev.badHabits || []).map((bh) =>
        bh.id === bhId ? { ...bh, steps: [...(bh.steps || []), { id: 'bhs_' + Date.now(), text, done: false }] } : bh
      ),
    }));
    setBadHabitStepInputs((p) => ({ ...p, [bhId]: '' }));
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

  const markBadHabitCleanDay = (id) => {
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
      let hDoneIds = log.completedHabitIds || [];
      if (key === todayKey) {
        const liveTodayIds = data.habits.filter((h) => h.week[todayDayId]).map((h) => h.id);
        hDoneIds = Array.from(new Set([...hDoneIds, ...liveTodayIds]));
      }
      const totalItems = totalHabits + log.tasks.length;
      const doneItems = hDoneIds.length + log.tasks.filter((t) => t.done).length;
      const pct = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
      return { dayNum, key, pct, tasksCount: log.tasks.length, doneCount: doneItems, isToday: key === todayKey, comment: log.comment };
    });
  }, [selectedMonth, data.calendarLogs, data.habits, todayDayId]);

  const monthSummary = useMemo(() => {
    const activeDays = monthDaysList.filter((d) => d.pct > 0 || d.tasksCount > 0 || (d.comment && d.comment.trim()));
    const avgPct = activeDays.length ? Math.round(activeDays.reduce((a, b) => a + b.pct, 0) / activeDays.length) : 0;
    const totalTasksDone = monthDaysList.reduce((a, b) => a + b.doneCount, 0);
    const bestDay = [...monthDaysList].sort((a, b) => b.pct - a.pct)[0];
    const plans = data.monthlyPlans?.[selectedMonth] || [];
    const plansDone = plans.filter((p) => p.done).length;
    return { activeDaysCount: activeDays.length, avgPct, totalTasksDone, bestDay, plansTotal: plans.length, plansDone };
  }, [monthDaysList, data.monthlyPlans, selectedMonth]);

  const activeDayLog = data.calendarLogs?.[selectedDateKey] || { tasks: [], comment: '', completedHabitIds: [] };
  const activeDayHabitIds = useMemo(() => {
    const base = activeDayLog.completedHabitIds || [];
    if (selectedDateKey === getTodayDateKey()) {
      const liveIds = data.habits.filter((h) => h.week[todayDayId]).map((h) => h.id);
      return Array.from(new Set([...base, ...liveIds]));
    }
    return base;
  }, [activeDayLog.completedHabitIds, selectedDateKey, data.habits, todayDayId]);

  const activeDayTotal = data.habits.length + activeDayLog.tasks.length;
  const activeDayDone = activeDayHabitIds.length + activeDayLog.tasks.filter((t) => t.done).length;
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
          [selectedDateKey]: { ...cur, tasks: [...cur.tasks, { id: 'ct_' + Date.now(), text: newCalTask.trim(), done: false }] },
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
          [selectedDateKey]: { ...cur, tasks: cur.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)) },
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

  const addExtraWorship = (e) => {
    e.preventDefault();
    if (!newWorshipName.trim()) return;
    setData((prev) => ({
      ...prev,
      extraWorship: [...(prev.extraWorship || []), { id: 'ew_' + Date.now(), name: newWorshipName.trim(), done: false }],
    }));
    setNewWorshipName('');
  };

  // Work & Timer
  const addWorkTask = (e) => {
    e.preventDefault();
    if (!newWorkTitle.trim()) return;
    setData((prev) => ({
      ...prev,
      workTasks: [{ id: 'w_' + Date.now(), title: newWorkTitle.trim(), done: false }, ...prev.workTasks],
    }));
    setNewWorkTitle('');
  };

  const toggleWorkTask = (id) => {
    playSuccessSound();
    setData((prev) => ({
      ...prev,
      workTasks: prev.workTasks.map((w) => (w.id === id ? { ...w, done: !w.done } : w)),
    }));
  };

  const setTimerMinutes = (mins) => {
    const val = Math.max(1, Math.min(180, Number(mins) || 25));
    setCustomMinutes(val);
    setTimerSeconds(val * 60);
    setTimerRunning(false);
  };

  // Finance
  const monthTransactions = useMemo(() => data.transactionsByMonth?.[selectedMonth] || [], [data.transactionsByMonth, selectedMonth]);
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
      transactionsByMonth: { ...prev.transactionsByMonth, [selectedMonth]: [tx, ...(prev.transactionsByMonth?.[selectedMonth] || [])] },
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
        ...prev.transactionsByMonth,
        [selectedMonth]: (prev.transactionsByMonth[selectedMonth] || []).filter((t) => t.id !== id),
      },
    }));
  };

  // Brain Training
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

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'thabat-backup.json';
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

  // Computed stats
  const habitsDoneToday = useMemo(() => data.habits.filter((h) => h.week[todayDayId]).length, [data.habits, todayDayId]);
  const todayHabitPercent = useMemo(() => (data.habits.length ? Math.round((habitsDoneToday / data.habits.length) * 100) : 0), [habitsDoneToday, data.habits.length]);
  const prayersDoneCount = useMemo(() => Object.values(data.prayers).filter(Boolean).length, [data.prayers]);

  const weeklyChartData = useMemo(() => {
    return WEEK_DAYS.map((d) => {
      const done = data.habits.filter((h) => h.week[d.id]).length;
      const pct = data.habits.length ? Math.round((done / data.habits.length) * 100) : 0;
      return { day: d.label, الالتزام: pct };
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

  const navItems = [
    { id: 'dashboard', label: 'الرئيسية' },
    { id: 'habits', label: 'العادات اليومية' },
    { id: 'badHabits', label: 'عادات أبطلها' },
    { id: 'goals', label: 'الأهداف والتقسيم' },
    { id: 'calendar', label: 'جدول الشهر' },
    { id: 'brain', label: 'تنشيط الذاكرة' },
    { id: 'prayers', label: 'الصلوات والعبادات' },
    { id: 'work', label: 'العمل والتركيز' },
    { id: 'finance', label: 'المصروفات' },
  ];

  if (!authReady) {
    return (
      <div dir="rtl" className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-bold text-slate-500">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!isFirebaseConfigured || !session) {
    return <AuthScreen onAuthenticated={setSession} showToast={showToast} />;
  }

  const ctx = {
    session, data, setData, setActiveTab, showToast, openProfileModal: () => setProfileModalOpen(true),
    habitsDoneToday, todayHabitPercent, prayersDoneCount,
    dailyTip, weeklyChartData, todayDayId,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCategory, setNewHabitCategory,
    addHabit, toggleHabitDay, deleteHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
    newBadTitle, setNewBadTitle, newBadDuration, setNewBadDuration, newBadNote, setNewBadNote,
    addBadHabit, markBadHabitCleanDay, resetBadHabit, deleteBadHabit,
    badHabitStepInputs, setBadHabitStepInputs, addBadHabitStep, toggleBadHabitStep,
    goalScope, setGoalScope, newGoalTitle, setNewGoalTitle, newGoalArea, setNewGoalArea,
    goalInputRef, goalFormError, setGoalFormError, addGoal, deleteGoal,
    goalStepInputs, setGoalStepInputs, addCustomGoalStep, toggleGoalStep, deleteGoalStep, updateGoalComment,
    selectedMonth, setSelectedMonth, selectedDateKey, setSelectedDateKey,
    newMonthPlanItem, setNewMonthPlanItem, addMonthlyPlanItem, toggleMonthlyPlanItem,
    monthDaysList, activeDayLog, activeDayHabitIds, activeDayPercent, monthSummary,
    newCalTask, setNewCalTask, addCalendarTask, toggleCalendarTask, updateCalendarComment,
    googleEvents, handleConnectGoogleCalendar,
    mathLevel, setMathLevel, mathProblem, mathAnswer, setMathAnswer, mathFeedback, mathFeedbackType, mathTimer, mathActive,
    startMathRound, checkMath,
    memoryLevel, setMemoryLevel, memorySeq, memoryVisible, memoryInput, setMemoryInput, memoryResult, memoryFeedbackType,
    startMemoryRound, checkMemory,
    riddleLevel, setRiddleLevel, riddleIdx, setRiddleIdx, riddleUserAns, setRiddleUserAns,
    riddleFeedback, riddleFeedbackType, showRiddleHint, setShowRiddleHint, currentRiddleList, currentRiddle, checkRiddle,
    gregorianStr, hijriStr, prayerTimes, prayerStatus, fetchLivePrayers, togglePrayer, toggleExtraWorship,
    newWorshipName, setNewWorshipName, addExtraWorship,
    customMinutes, setTimerMinutes, timerSeconds, timerRunning, setTimerRunning, setTimerSeconds,
    newWorkTitle, setNewWorkTitle, addWorkTask, toggleWorkTask,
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
      />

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
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition ${
                activeTab === item.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'dashboard' && <DashboardTab ctx={ctx} />}
        {activeTab === 'habits' && <HabitsTab ctx={ctx} />}
        {activeTab === 'badHabits' && <BadHabitsTab ctx={ctx} />}
        {activeTab === 'goals' && <GoalsTab ctx={ctx} />}
        {activeTab === 'calendar' && <CalendarTab ctx={ctx} />}
        {activeTab === 'brain' && <BrainTab ctx={ctx} />}
        {activeTab === 'prayers' && <PrayersTab ctx={ctx} />}
        {activeTab === 'work' && <WorkTab ctx={ctx} />}
        {activeTab === 'finance' && <FinanceTab ctx={ctx} />}
      </main>
    </div>
  );
}
