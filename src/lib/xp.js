// أوزان النقاط في مكان واحد: عايز تغيّرها؟ غيّر الأرقام هنا وبس.
export const XP_RULES = {
  habitDone: 10,      // عادة معلّمة في يوم
  taskDone: 5,        // مهمة خلصت
  dayClosed: 20,      // يوم اتقفل
  taskCapPerDay: 10,  // أقصى عدد مهام بتتحسب في اليوم الواحد
  fullDayBonus: 10,   // يوم كامل: كل العادات + اليوم متقفل
};

export const XP_UNIT = 'XP';

// بداية الأسبوع: الاثنين 00:00 بالتوقيت المحلي، والتصفير معاها.
export function weekStartKey(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (d.getDay() + 6) % 7; // الاثنين = 0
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
  let tasks = 0;
  let closed = 0;
  let fullDays = 0;
  for (const key of weekDayKeys(startKey)) {
    const doneHabits = (data?.calendarLogs?.[key]?.completedHabitIds || []).length;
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
    tasks,
    closed,
    fullDays,
    total: habits * XP_RULES.habitDone + tasks * XP_RULES.taskDone + closed * XP_RULES.dayClosed + fullDays * XP_RULES.fullDayBonus,
  };
}
