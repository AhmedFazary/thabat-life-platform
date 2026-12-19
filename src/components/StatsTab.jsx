import React, { useMemo, useState } from 'react';
import { useLanguage } from '../i18n';

const SHORT_DAY_KEY = { sat: 'day.short.sat', sun: 'day.short.sun', mon: 'day.short.mon', tue: 'day.short.tue', wed: 'day.short.wed', thu: 'day.short.thu', fri: 'day.short.fri' };
import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { TrendingUp, CheckCircle2, Circle, CalendarDays } from 'lucide-react';
import { WEEK_DAYS } from '../constants/data';
import { PointsDashboard } from './ActivityCards';
import { dateFromKey } from '../lib/activity';
import { goalsXp } from '../lib/xp';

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
  { id: 'day', labelKey: 'stats.period.day' },
  { id: 'week', labelKey: 'stats.period.week' },
  { id: 'month', labelKey: 'stats.period.month' },
  { id: 'year', labelKey: 'stats.period.year' },
];

export default function StatsTab({ ctx }) {
  const { todayKey, data, dailyTip, setActiveTab, statsPeriod, setStatsPeriod } = ctx;
  const { t, locale } = useLanguage();
  const [localPeriod, setLocalPeriod] = useState('week');
  // الفترة بقت مشتركة مع الرئيسية: الضغط على شريط الأسبوع بيفتح التاب على الأسبوعي
  const period = statsPeriod || localPeriod;
  const setPeriod = setStatsPeriod || setLocalPeriod;

  const habitsCount = (data.habits || []).length;
  const today = useMemo(() => { const d=dateFromKey(todayKey); d.setHours(0,0,0,0); return d; },[todayKey]);

  const dayStats = (d) => {
    const key = toKey(d);
    const log = data.calendarLogs?.[key];
    const habitsDone = (log?.completedHabitIds || []).length;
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
    if (d > today) return { done: 0, expected: 0 };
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
          label: d.toLocaleDateString(locale, { month: 'short' }),
          done,
          expected,
          percent: expected ? Math.min(100, Math.round((done / expected) * 100)) : 0,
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
            ? (() => { const w = WEEK_DAYS.find((x) => x.id === dayIdOf(d)); return w ? t(w.labelKey) : ''; })()
            : period === 'day'
            ? d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })
            : String(d.getDate()),
        axisLabel:
          period === 'week'
            ? (() => { const w = WEEK_DAYS.find((x) => x.id === dayIdOf(d)); return w ? t(SHORT_DAY_KEY[w.id]) : ''; })()
            : undefined,
        done: st.done,
        expected: st.expected,
        percent: st.expected ? Math.min(100, Math.round((st.done / st.expected) * 100)) : 0,
        runDone: run.runDone,
        runExpected: run.runExpected,
        cumPercent: run.runExpected ? Math.min(100, Math.round((run.runDone / run.runExpected) * 100)) : 0,
        isToday: toKey(d) === toKey(today),
      };
    });
  }, [days, period, yearRunning, data.calendarLogs, data.workTasks, data.habits, habitsCount, firstActiveKey]);

  const totals = rows.reduce(
    (acc, r) => ({ done: acc.done + r.done, expected: acc.expected + r.expected }),
    { done: 0, expected: 0 }
  );
  const overall = totals.expected ? Math.min(100, Math.round((totals.done / totals.expected) * 100)) : 0;

  const latestRun = rows.length ? rows[rows.length - 1] : { cumPercent: 0, runDone: 0, runExpected: 0 };

  const tasks = data.workTasks || [];
  const tasksDone = tasks.filter((t) => t.status === 'done').length;
  const tasksOpen = tasks.length - tasksDone;

  const periodLabel =
    period === 'day' ? t('stats.period.today') : period === 'week' ? t('stats.period.thisWeek') : period === 'month' ? t('stats.period.thisMonth') : t('stats.period.thisYear');

  return (
    <div className="space-y-4">
      <PointsDashboard data={data} todayKey={todayKey}/>
      <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-line bg-card p-1.5 shadow-sm">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`rounded-xl py-2 text-sm font-bold transition ${
              period === p.id ? 'bg-primary-600 text-white shadow-sm' : 'text-ink-muted hover:bg-sand-100'
            }`}
          >
            {t(p.labelKey)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-primary-200 bg-primary-50 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold text-primary-800">
            <TrendingUp className="h-4 w-4" />
            <span>{t('stats.completion', {period: periodLabel})}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-primary-700">{overall}%</span>
          </div>
          <p className="mt-1 text-[11px] text-primary-900/80">
            {t('stats.doneOf', {done: totals.done, expected: totals.expected})}
          </p>
          <p className="mt-1 text-[11px] font-bold text-primary-700" data-testid="goals-points">
            {t('stats.goalsPoints', { n: goalsXp(data).total.toLocaleString(locale) })}
          </p>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-card/70">
            <div className="h-full rounded-full bg-primary-600" style={{ width: `${Math.min(100, overall)}%` }} />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-card p-5 shadow-sm">
          <span className="text-sm text-ink-muted">{t('stats.tasks')}</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-ink">{tasksDone}</span>
            <span className="text-xs text-ink-muted">{t('stats.tasksDoneOf', {total: tasks.length})}</span>
          </div>
          <p className="mt-2 text-[11px] text-ink-muted">{t('stats.tasksOpen', {n: tasksOpen})}</p>
          <button onClick={() => setActiveTab('work')} className="mt-3 text-xs font-semibold text-primary-700 hover:underline">
            {t('stats.goToTasks')}
          </button>
        </div>

        <div className="rounded-2xl border border-accent-200 bg-accent-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-accent-700">
            <span>{t('stats.tipOfDay')}</span>
            <span>{t('stats.dayOfYear', {n: dailyTip.dayOfYear})}</span>
          </div>
          <p className="mt-2 text-xs font-medium leading-relaxed text-ink">{dailyTip.text}</p>
        </div>
      </div>

      {period === 'month' && (
        <div className="rounded-2xl border border-primary-200 bg-primary-50/70 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-primary-800">{t('stats.yearToDate')}</span>
            <span className="text-xl font-extrabold text-primary-700">{Math.min(100, latestRun.cumPercent)}%</span>
          </div>
          <p className="mt-1 text-[11px] text-primary-800/80">
            {t('stats.yearRun', {done: latestRun.runDone, expected: latestRun.runExpected})}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-card/70">
            <div className="h-full rounded-full bg-primary-600" style={{ width: `${Math.min(100, latestRun.cumPercent)}%` }} />
          </div>
        </div>
      )}

      {period !== 'day' && (
        <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
            <CalendarDays className="h-4 w-4 text-primary-600" />
            {period === 'year' ? t('stats.chartMonth') : period === 'week' ? t('stats.chartDay') : t('stats.chartDayInMonth')}
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3DED3" />
                <XAxis dataKey={(row) => row.axisLabel ?? row.label} stroke="#6B665A" fontSize={11} interval={period === 'month' ? 3 : 0} />
                <YAxis stroke="#6B665A" fontSize={11} domain={[0, 100]} />
                <Tooltip formatter={(v, name) => [`${Math.min(100, v)}%`, name]} />
                {period === 'month' && <Legend wrapperStyle={{ fontSize: 11 }} />}
                <Bar dataKey="percent" name={t('stats.series.today')} fill="#4F6F52" radius={[6, 6, 0, 0]} />
                {period === 'month' && (
                  <Line type="monotone" dataKey="cumPercent" name={t('stats.series.cumulative')} stroke="#8A6845" strokeWidth={2.5} dot={false} />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-line bg-card p-4 shadow-sm">
        <table className="w-full text-right">
          <thead>
            <tr className="border-b border-line text-[11px] text-ink-muted">
              <th className="pb-2 font-medium">{period === 'year' ? t('stats.col.month') : t('stats.col.day')}</th>
              <th className="pb-2 font-medium">{t('stats.col.done')}</th>
              <th className="pb-2 font-medium">{t('stats.col.expected')}</th>
              <th className="pb-2 font-medium">%</th>
              {period === 'month' && <th className="pb-2 font-medium">{t('stats.col.cumulative')}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-sm">
            {rows.map((r) => (
              <tr key={r.key} className={r.isToday ? 'bg-primary-50/60' : ''}>
                <td className="py-2 font-medium text-ink">{r.label}</td>
                <td className="py-2 text-primary-700">
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> {r.done}
                  </span>
                </td>
                <td className="py-2 text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Circle className="h-3.5 w-3.5" /> {r.expected}
                  </span>
                </td>
                <td className="py-2 font-bold text-ink">{r.expected ? `${r.percent}%` : '—'}</td>
                {period === 'month' && (
                  <td className="py-2 font-bold text-primary-700">{r.runExpected ? `${Math.min(100, r.cumPercent)}%` : '—'}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
