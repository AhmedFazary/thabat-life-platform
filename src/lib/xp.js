// أوزان النقاط في مكان واحد: عايز تغيّرها؟ غيّر الأرقام هنا وبس.
export const XP_RULES = {
  habitDone: 10,      // عادة معلّمة في يوم
  taskDone: 5,        // مهمة خلصت
  dayClosed: 20,      // يوم اتقفل
  taskCapPerDay: 10,  // أقصى عدد مهام بتتحسب في اليوم الواحد
  prayerDone: 10,     // صلاة واحدة؛ الخمسة بـ 50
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
// سقف المهام اليومي بيتفرض هنا: أكتر من taskCapPerDay مهام في يوم واحد مبيتحسبوش.
export function weeklyXp(data, startKey = weekStartKey()) {
  const habitTotal = (data?.habits || []).length;
  let habits = 0;
  let prayers = 0;
  let tasks = 0;
  let closed = 0;
  let fullDays = 0;
  for (const key of weekDayKeys(startKey)) {
    const doneHabits = (data?.calendarLogs?.[key]?.completedHabitIds || []).length;
    prayers += Object.values(data?.prayersByDay?.[key] || {}).filter(Boolean).length;
    const isClosed = data?.activityDays?.[key]?.mode === 'closed';
    const dayTasks = [...(data?.calendarLogs?.[key]?.tasks || []), ...(data?.workTasks || []).filter((task) => task.status === 'done' && dayStamp(task.completedAt) === key)];
    const doneTasks = Math.min(XP_RULES.taskCapPerDay, dayTasks.filter((task) => task.done || task.status === 'done').length);
    habits += doneHabits;
    tasks += doneTasks;
    if (isClosed) closed += 1;
    if (isClosed && habitTotal > 0 && doneHabits >= habitTotal) fullDays += 1;
  }
  return {
    habits,
    prayers,
    tasks,
    closed,
    fullDays,
    total: habits * XP_RULES.habitDone + prayers * XP_RULES.prayerDone + tasks * XP_RULES.taskDone + closed * XP_RULES.dayClosed + fullDays * XP_RULES.fullDayBonus,
  };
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
  const habitTotal = (data?.habits || []).length;
  let habits = 0; let prayers = 0; let tasks = 0; let closed = 0; let fullDays = 0;
  for (const key of keys) {
    const doneHabits = (data?.calendarLogs?.[key]?.completedHabitIds || []).length;
    prayers += Object.values(data?.prayersByDay?.[key] || {}).filter(Boolean).length;
    const isClosed = data?.activityDays?.[key]?.mode === 'closed';
    const dayTasks = [...(data?.calendarLogs?.[key]?.tasks || []), ...(data?.workTasks || []).filter((task) => task.status === 'done' && dayStamp(task.completedAt) === key)];
    const doneTasks = Math.min(XP_RULES.taskCapPerDay, dayTasks.filter((task) => task.done || task.status === 'done').length);
    habits += doneHabits; tasks += doneTasks;
    if (isClosed) closed += 1;
    if (isClosed && habitTotal > 0 && doneHabits >= habitTotal) fullDays += 1;
  }
  return { habits, prayers, tasks, closed, fullDays, total: habits * XP_RULES.habitDone + prayers * XP_RULES.prayerDone + tasks * XP_RULES.taskDone + closed * XP_RULES.dayClosed + fullDays * XP_RULES.fullDayBonus };
}

// فترات الترتيب الطويلة: شهر، شهرين، ٤، ٦، ٨، ١٠، ١٢، والسنة
export const LEAGUE_WINDOWS = [
  { id: 'week', months: 0 },
  { id: 'm1', months: 1 }, { id: 'm2', months: 2 }, { id: 'm4', months: 4 },
  { id: 'm6', months: 6 }, { id: 'm8', months: 8 }, { id: 'm10', months: 10 },
  { id: 'm12', months: 12 }, { id: 'year', months: 0, year: true },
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
  return xpForDays(data, keys);
}

// مجموع النقاط من أول يوم مسجّل: منه بتتحسب المستويات، وعمره ما بيتصفّر
export function totalXp(data) {
  const keys = new Set([
    ...Object.keys(data?.calendarLogs || {}),
    ...Object.keys(data?.activityDays || {}),
    ...(data?.workTasks || []).map((task) => dayStamp(task.completedAt)).filter(Boolean),
  ]);
  if (!keys.size) return 0;
  return xpForDays(data, [...keys]).total;
}
