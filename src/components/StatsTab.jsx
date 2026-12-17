import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { TrendingUp, CheckCircle2, Circle, CalendarDays } from 'lucide-react';
import { WEEK_DAYS } from '../constants/data';

const toKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const dayIdOf = (d) => ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][d.getDay()];

// بداية الأسبوع عندنا السبت
function startOfWeek(base) {
  const d = new Date(base);
  const shift = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - shift);
  d.setHours(0, 0, 0, 0);
  return d;
}

const PERIODS = [
  { id: 'day', label: 'يومي' },
  { id: 'week', label: 'أسبوعي' },
  { id: 'month', label: 'شهري' },
  { id: 'year', label: 'سنوي' },
];

export default function StatsTab({ ctx }) {
  const { data, dailyTip, setActiveTab, statsPeriod, setStatsPeriod } = ctx;
  const [localPeriod, setLocalPeriod] = useState('week');
  // الفترة بقت مشتركة مع الرئيسية: الضغط على شريط الأسبوع بيفتح التاب على الأسبوعي
  const period = statsPeriod || localPeriod;
  const setPeriod = setStatsPeriod || setLocalPeriod;

  const habitsCount = (data.habits || []).length;
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  // إحصائيات يوم واحد: الأسبوع الحالي من علامات العادة، والأيام اللي فاتت من سجل التقويم
  const dayStats = (d) => {
    const key = toKey(d);
    const inThisWeek = startOfWeek(d).getTime() === startOfWeek(today).getTime();
    const log = data.calendarLogs?.[key];
    const habitsDone = inThisWeek
      ? (data.habits || []).filter((h) => h.week?.[dayIdOf(d)]).length
      : (log?.completedHabitIds || []).length;
    const tasksDone = (data.workTasks || []).filter(
      (t) => t.status === 'done' && t.completedAt && toKey(new Date(t.completedAt)) === key
    ).length;
    const tasksPlanned = (log?.tasks || []).length;
    return { done: habitsDone + tasksDone, expected: habitsCount + tasksPlanned };
  };

  // أول يوم فيه نشاط: الأيام اللي قبله مش بنحسبها عشان النسبة متبقاش مضللة
  const firstActiveKey = useMemo(() => {
    const keys = Object.keys(data.calendarLogs || {});
    (data.workTasks || []).forEach((t) => {
      if (t.completedAt) keys.push(toKey(new Date(t.completedAt)));
    });
    keys.push(toKey(startOfWeek(today)));
    return keys.sort()[0];
  }, [data.calendarLogs, data.workTasks, today]);

  const statsFor = (d) => {
    const key = toKey(d);
    if (key < firstActiveKey) return { done: 0, expected: 0 };
    return dayStats(d);
  };

  // تراكمي السنة: من أول يناير لحد اليوم، بيتحسب مرة واحدة
  const yearRunning = useMemo(() => {
    const map = new Map();
    let runDone = 0;
    let runExpected = 0;
    const cursor = new Date(today.getFullYear(), 0, 1);
    while (cursor <= today) {
      const st = statsFor(cursor);
      runDone += st.done;
      runExpected += st.expected;
      map.set(toKey(cursor), { runDone, runExpected });
      cursor.setDate(cursor.getDate() + 1);
    }
    return map;
  }, [today, firstActiveKey, data.calendarLogs, data.workTasks, data.habits, habitsCount]);

  const days = useMemo(() => {
    if (period === 'day') return [new Date(today)];
    if (period === 'year') {
      return Array.from({ length: 12 }, (_, m) => new Date(today.getFullYear(), m, 1));
    }
    if (period === 'week') {
      const start = startOfWeek(today);
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const list = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) list.push(new Date(d));
    return list;
  }, [period, today]);

  const rows = useMemo(() => {
    if (period === 'year') {
      return days.map((d) => {
        const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        let done = 0;
        let expected = 0;
        for (let day = 1; day <= monthEnd; day++) {
          const cur = new Date(d.getFullYear(), d.getMonth(), day);
          if (cur > today) break;
          const st = statsFor(cur);
          done += st.done;
          expected += st.expected;
        }
        return {
          key: toKey(d),
          label: d.toLocaleDateString('ar-EG-u-nu-latn', { month: 'short' }),
          done,
          expected,
          percent: expected ? Math.round((done / expected) * 100) : 0,
          runDone: 0,
          runExpected: 0,
          cumPercent: 0,
          isToday: false,
        };
      });
    }
    return days.map((d) => {
      const st = statsFor(d);
      const run = yearRunning.get(toKey(d)) || { runDone: 0, runExpected: 0 };
      return {
        key: toKey(d),
        label:
          period === 'week'
            ? WEEK_DAYS.find((w) => w.id === dayIdOf(d))?.label || ''
            : period === 'day'
            ? d.toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })
            : String(d.getDate()),
        done: st.done,
        expected: st.expected,
        percent: st.expected ? Math.round((st.done / st.expected) * 100) : 0,
        runDone: run.runDone,
        runExpected: run.runExpected,
        cumPercent: run.runExpected ? Math.round((run.runDone / run.runExpected) * 100) : 0,
        isToday: toKey(d) === toKey(today),
      };
    });
  }, [days, period, yearRunning, data.calendarLogs, data.workTasks, data.habits, habitsCount, firstActiveKey]);

  const totals = rows.reduce(
    (acc, r) => ({ done: acc.done + r.done, expected: acc.expected + r.expected }),
    { done: 0, expected: 0 }
  );
  const overall = totals.expected ? Math.round((totals.done / totals.expected) * 100) : 0;

  const latestRun = rows.length ? rows[rows.length - 1] : { cumPercent: 0, runDone: 0, runExpected: 0 };

  const tasks = data.workTasks || [];
  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const tasksOpen = tasks.length - tasksDone;

  const periodLabel =
    period === 'day' ? 'النهاردة' : period === 'week' ? 'الأسبوع ده' : period === 'month' ? 'الشهر ده' : 'السنة دي';

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`rounded-xl py-2 text-sm font-bold transition ${
              period === p.id ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <TrendingUp className="h-4 w-4" />
            <span>نسبة الإنجاز — {periodLabel}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-emerald-700">{overall}%</span>
          </div>
          <p className="mt-1 text-[11px] text-emerald-900/80">
            خلّصت {totals.done} من {totals.expected} بند محتاج تنفيذ
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/70">
            <div className="h-full rounded-full bg-emerald-600" style={{ width: `${overall}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-sm text-slate-500">المهام</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-slate-900">{tasksDone}</span>
            <span className="text-xs text-slate-500">منجزة من {tasks.length}</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">فاضل {tasksOpen} مهمة مفتوحة</p>
          <button onClick={() => setActiveTab('work')} className="mt-3 text-xs font-semibold text-emerald-700 hover:underline">
            روح للمهام ←
          </button>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800">
            <span>نصيحة اليوم</span>
            <span>يوم {dailyTip.dayOfYear} / 365</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-slate-800">{dailyTip.text}</p>
        </div>
      </div>

      {period === 'month' && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-900">التراكمي من أول السنة لحد النهاردة</span>
            <span className="text-xl font-extrabold text-indigo-700">{latestRun.cumPercent}%</span>
          </div>
          <p className="mt-1 text-[11px] text-indigo-900/80">
            {latestRun.runDone} بند منجز من {latestRun.runExpected} — كل شهر بيتراكم على اللي قبله
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/70">
            <div className="h-full rounded-full bg-indigo-600" style={{ width: `${latestRun.cumPercent}%` }} />
          </div>
        </div>
      )}

      {period !== 'day' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <CalendarDays className="h-4 w-4 text-emerald-600" />
            {period === 'year' ? 'الإنجاز شهر بشهر' : period === 'week' ? 'الإنجاز يوم بيوم' : 'الإنجاز يوم بيوم في الشهر'}
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={11} interval={period === 'month' ? 3 : 0} />
                <YAxis stroke="#64748b" fontSize={11} domain={[0, 100]} />
                <Tooltip formatter={(v, name) => [`${v}%`, name]} />
                {period === 'month' && <Legend wrapperStyle={{ fontSize: 11 }} />}
                <Bar dataKey="percent" name="اليوم" fill="#10b981" radius={[6, 6, 0, 0]} />
                {period === 'month' && (
                  <Line type="monotone" dataKey="cumPercent" name="التراكمي" stroke="#4f46e5" strokeWidth={2.5} dot={false} />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <table className="w-full text-right">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] text-slate-500">
              <th className="pb-2 font-medium">{period === 'year' ? 'الشهر' : 'اليوم'}</th>
              <th className="pb-2 font-medium">تم</th>
              <th className="pb-2 font-medium">مطلوب</th>
              <th className="pb-2 font-medium">%</th>
              {period === 'month' && <th className="pb-2 font-medium">التراكمي</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {rows.map((r) => (
              <tr key={r.key} className={r.isToday ? 'bg-emerald-50/60' : ''}>
                <td className="py-2 font-medium text-slate-800">{r.label}</td>
                <td className="py-2 text-emerald-700">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {r.done}
                  </span>
                </td>
                <td className="py-2 text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Circle className="h-3.5 w-3.5" /> {r.expected}
                  </span>
                </td>
                <td className="py-2 font-bold text-slate-900">{r.expected ? `${r.percent}%` : '—'}</td>
                {period === 'month' && (
                  <td className="py-2 font-bold text-indigo-700">{r.runExpected ? `${r.cumPercent}%` : '—'}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
