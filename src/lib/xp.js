// أوزان النقاط في مكان واحد: عايز تغيّرها؟ غيّر الأرقام هنا وبس.
export const XP_RULES = {
  habitDone: 10,      // عادة معلّمة في يوم
  taskDone: 5,        // مهمة خلصت
  dayClosed: 20,      // يوم اتقفل
  taskCapPerDay: 10,  // أقصى عدد مهام بتتحسب في اليوم الواحد
  prayerDone: 10,     // صلاة واحدة؛ الخمسة بـ 50
  goalStep: 5,        // خطوة هدف خلصت
  goalDone: 20,       // هدف كامل (كل خطواته)
  quarterBonus: 10,   // ربع كامل: كل أهدافه خلصت
  quranWird: 15,      // ورد القرآن في اليوم (لسه مش متسجّل كعنصر)
  challengeWin: 5,    // تحدي/لعبة عقل اتكسبت
  badHabitClean: 10,  // يوم نضيف على عادة سيئة
  fullDayBonus: 10,   // يوم كامل: كل العادات + اليوم متقفل
};

export const XP_UNIT = 'XP';

// بداية الأسبوع: الجمعة 00:00 بالتوقيت المحلي، والتصفير معاها.
export function weekStartKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 2) % 7; // الجمعة = 0، السبت = 1 ... الخميس = 6
  d.setDate(d.getDate() - offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function weekDayKeys(startKey) {
  const [y, m, d] = startKey.split('-').map(Number);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(y, m - 1, d + index, 12);
    return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
  });
}

const dayStamp = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// النقاط بتتحسب من البيانات نفسها مش من عدّاد بيتزوّد، فمفيش حساب مزدوج.
// كل يوم ليه أجزاء واحدة بس (dayParts)، وكل الشاشات بتجمع نفس الأجزاء دي.
export function dayParts(data, key) {
  const habitTotal = (data?.habits || []).length;
  const doneHabits = (data?.calendarLogs?.[key]?.completedHabitIds || []).length;
  const prayers = Object.values(data?.prayersByDay?.[key] || {}).filter(Boolean).length;
  const isClosed = data?.activityDays?.[key]?.mode === 'closed' || (habitTotal > 0 && doneHabits >= habitTotal);
  const dayTasks = [...(data?.calendarLogs?.[key]?.tasks || []), ...(data?.workTasks || []).filter((task) => task.status === 'done' && dayStamp(task.completedAt) === key)];
  const tasks = Math.min(XP_RULES.taskCapPerDay, dayTasks.filter((task) => task.done || task.status === 'done').length);
  const fullDays = isClosed && habitTotal > 0 && doneHabits >= habitTotal ? 1 : 0;
  // يوم نضيف على عادة سيئة: العلامة متسجّلة في badHabitDays[id][key] = 'clean'
  const cleanBadDays = Object.values(data?.badHabitDays || {}).filter((marks) => marks?.[key] === 'clean').length;
  // لعبة عقل/تحدي اتكسبت: بتتسجّل في activityDays[key].brainWins
  const brainWins = Number(data?.activityDays?.[key]?.brainWins) || 0;
  return {
    habits: doneHabits,
    prayers,
    tasks,
    closed: isClosed ? 1 : 0,
    fullDays,
    cleanBadDays,
    brainWins,
    total: doneHabits * XP_RULES.habitDone
      + prayers * XP_RULES.prayerDone
      + tasks * XP_RULES.taskDone
      + (isClosed ? XP_RULES.dayClosed : 0)
      + fullDays * XP_RULES.fullDayBonus
      + cleanBadDays * XP_RULES.badHabitClean
      + brainWins * XP_RULES.challengeWin,
  };
}

const emptyParts = () => ({ habits: 0, prayers: 0, tasks: 0, closed: 0, fullDays: 0, cleanBadDays: 0, brainWins: 0, total: 0 });

function sumDays(data, keys) {
  const sum = emptyParts();
  for (const key of keys) {
    const part = dayParts(data, key);
    for (const field of Object.keys(sum)) sum[field] += part[field];
  }
  return sum;
}

export function weeklyXp(data, startKey = weekStartKey()) {
  return sumDays(data, weekDayKeys(startKey));
}

const keyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// كل الأيام من يوم لليوم (شاملين)
export function dayKeysBetween(startKey, endKey = keyOf(new Date())) {
  const [y, m, d] = String(startKey).split('-').map(Number);
  const out = [];
  const cursor = new Date(y, m - 1, d, 12);
  const end = new Date(`${endKey}T12:00:00`);
  let guard = 0;
  while (cursor <= end && guard < 800) {
    out.push(keyOf(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return out;
}

// نفس حساب النقاط لكن على أي مجموعة أيام
export function xpForDays(data, keys) {
  return sumDays(data, keys);
}

// نقاط يوم واحد كامل (بما فيها الأهداف اللي اتحققت فيه)
export function dayXp(data, key) {
  const base = dayParts(data, key);
  const goals = goalsXp(data, key, key);
  return { ...base, goals, total: base.total + goals.total };
}

// فترات الترتيب الطويلة: شهر، شهرين، ٤، ٦، ٨، ١٠، ١٢، والسنة
export const LEAGUE_WINDOWS = [
  { id: 'week', months: 0 },
  { id: 'm1', months: 1 }, { id: 'm2', months: 2 }, { id: 'm4', months: 4 },
  { id: 'm6', months: 6 }, { id: 'm8', months: 8 }, { id: 'm10', months: 10 },
  { id: 'm12', months: 12 },
];

export function windowStartKey(id, now = new Date()) {
  if (id === 'week') return weekStartKey(now);
  if (id === 'year') return `${now.getFullYear()}-01-01`;
  const spec = LEAGUE_WINDOWS.find((w) => w.id === id);
  const months = spec ? spec.months : 1;
  const d = new Date(now.getFullYear(), now.getMonth() - months, now.getDate(), 12);
  return keyOf(d);
}

export function windowXp(data, id, now = new Date()) {
  const start = windowStartKey(id, now);
  const keys = id === 'week' ? weekDayKeys(weekStartKey(now)) : dayKeysBetween(start, keyOf(now));
  const base = xpForDays(data, keys);
  const goals = goalsXp(data, start, keyOf(now));
  return { ...base, goals, total: base.total + goals.total };
}

// مجموع النقاط من أول يوم مسجّل: منه بتتحسب المستويات، وعمره ما بيتصفّر
export function totalXp(data) {
  return totalXpBase(data) + goalsXp(data).total;
}

function totalXpBase(data) {
  const keys = new Set([
    ...Object.keys(data?.calendarLogs || {}),
    ...Object.keys(data?.activityDays || {}),
    ...(data?.workTasks || []).map((task) => dayStamp(task.completedAt)).filter(Boolean),
    ...Object.values(data?.badHabitDays || {}).flatMap((marks) => Object.keys(marks || {})),
  ]);
  if (!keys.size) return 0;
  return xpForDays(data, [...keys]).total;
}

// نقاط الأهداف: خطوة ٥، هدف كامل ٢٠ زيادة، ربع كامل ١٠ زيادة. بتتحسب من البيانات نفسها.
export function goalsXp(data, fromKey = '', toKey = '') {
  const quarters = ['q1', 'q2', 'q3', 'q4'];
  const inRange = (iso) => {
    if (!fromKey && !toKey) return true;
    const day = dayStamp(iso);
    if (!day) return false;
    if (fromKey && day < fromKey) return false;
    if (toKey && day > toKey) return false;
    return true;
  };
  let steps = 0; let doneGoals = 0; let bonusQuarters = 0;
  const perQuarter = {};
  // مكافأة الربع بتتحسب مرة واحدة، في الفترة اللي بتحتوي الربع كله بعد ما يخلص.
  const year = new Date().getFullYear();
  const quarterSpan = (index) => {
    const start = new Date(year, index * 3, 1);
    const end = new Date(year, index * 3 + 3, 0);
    return [keyOf(start), keyOf(end)];
  };
  const todayKey = keyOf(new Date());
  for (const key of quarters) {
    const goals = data?.goals?.[key] || [];
    let quarterSteps = 0;
    let allDone = goals.length > 0;
    for (const goal of goals) {
      const list = goal?.steps || [];
      const doneSteps = list.filter((step) => step?.done && inRange(step.doneAt));
      quarterSteps += doneSteps.length;
      if (list.length > 0 && list.every((step) => step?.done)) doneGoals += 1;
      else allDone = false;
    }
    steps += quarterSteps;
    perQuarter[key] = quarterSteps * XP_RULES.goalStep;
    const [qStart, qEnd] = quarterSpan(quarters.indexOf(key));
    const coversQuarter = (!fromKey || fromKey <= qStart) && (!toKey || toKey >= qEnd) && qEnd <= todayKey;
    if (allDone && goals.length > 0 && coversQuarter) { bonusQuarters += 1; perQuarter[key] += XP_RULES.quarterBonus; }
  }
  const total = steps * XP_RULES.goalStep + doneGoals * XP_RULES.goalDone + bonusQuarters * XP_RULES.quarterBonus;
  return { steps, doneGoals, bonusQuarters, perQuarter, total };
}
