import React, { useMemo, useState } from 'react';
import { Check, Circle, Plus, Trash2, Clock, X } from 'lucide-react';

const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function todayKey() {
  return keyOf(new Date());
}

function shiftKey(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return keyOf(d);
}

// نهاية الأسبوع عندنا السبت (زي باقي التطبيق)
function endOfWeekKey() {
  const d = new Date();
  const shift = (d.getDay() + 1) % 7; // sat = 0
  d.setDate(d.getDate() + (6 - shift));
  return keyOf(d);
}

const GROUP_DEFS = [
  { id: 'overdue', label: 'متأخرة', tone: 'text-rose-600', dot: 'bg-rose-500' },
  { id: 'today', label: 'النهاردة', tone: 'text-emerald-700', dot: 'bg-emerald-500' },
  { id: 'tomorrow', label: 'بكرة', tone: 'text-sky-700', dot: 'bg-sky-500' },
  { id: 'week', label: 'الأسبوع ده', tone: 'text-indigo-700', dot: 'bg-indigo-500' },
  { id: 'later', label: 'لاحقًا', tone: 'text-slate-600', dot: 'bg-slate-400' },
  { id: 'none', label: 'بدون موعد', tone: 'text-slate-500', dot: 'bg-slate-300' },
];

function dueLabel(due, today, tomorrow) {
  if (!due) return 'بدون موعد';
  if (due === today) return 'النهاردة';
  if (due === tomorrow) return 'بكرة';
  try {
    const [y, m, d] = due.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('ar-EG-u-nu-latn', { day: 'numeric', month: 'short' });
  } catch {
    return due;
  }
}

export default function TaskList({
  tasks = [],
  onToggle,
  onDelete,
  onAdd,
  compact = false,
  compactLimit = 3,
  onlyGroups = null,
  emptyHint = 'مفيش مهام هنا. اضغط + واكتب أول مهمة.',
}) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(todayKey());

  const today = todayKey();
  const tomorrow = shiftKey(1);
  const weekEnd = endOfWeekKey();

  const groups = useMemo(() => {
    const buckets = { overdue: [], today: [], tomorrow: [], week: [], later: [], none: [] };
    (tasks || []).forEach((task) => {
      if (task.status === 'done' && !compact) {
        // المنجز بيتعرض في آخر القائمة تحت «خلصتها»
        buckets.done = buckets.done || [];
        buckets.done.push(task);
        return;
      }
      if (task.status === 'done') return;
      let g = 'none';
      if (task.due) {
        if (task.due < today) g = 'overdue';
        else if (task.due === today) g = 'today';
        else if (task.due === tomorrow) g = 'tomorrow';
        else if (task.due <= weekEnd) g = 'week';
        else g = 'later';
      }
      buckets[g].push(task);
    });
    return buckets;
  }, [tasks, today, tomorrow, weekEnd, compact]);

  const visibleDefs = GROUP_DEFS.filter((g) => (!onlyGroups || onlyGroups.includes(g.id)) && (groups[g.id] || []).length);
  const doneTasks = groups.done || [];

  const submit = () => {
    const clean = title.trim();
    if (!clean) return;
    onAdd(clean, due);
    setTitle('');
    setAdding(false);
  };

  const row = (task) => {
    const isDone = task.status === 'done';
    return (
      <div key={task.id} className="group flex items-center gap-2.5 border-b border-slate-100 px-1 py-2.5 last:border-0">
        <button
          onClick={() => onToggle(task.id)}
          aria-label={isDone ? 'إرجاع المهمة' : 'إنهاء المهمة'}
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
            isDone ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 text-transparent hover:border-emerald-500'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>
        <div className="min-w-0 flex-1">
          <div className={`truncate text-sm ${isDone ? 'text-slate-400 line-through' : 'font-medium text-slate-800'}`}>
            {task.title}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Clock className="h-3 w-3" />
            <span>{dueLabel(task.due, today, tomorrow)}</span>
            {task.project && task.project !== 'عام' && <span className="text-slate-400">• {task.project}</span>}
            {task.priority === 'عالية' && !isDone && (
              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">عالية</span>
            )}
          </div>
        </div>
        <button
          onClick={() => onDelete(task.id)}
          aria-label="حذف المهمة"
          className="shrink-0 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-500 group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2.5">
        <span className="text-xs font-bold text-slate-700">
          {compact ? 'مهام النهاردة' : 'كل المهام'}
        </span>
        <button
          onClick={() => setAdding((v) => !v)}
          aria-label="إضافة مهمة"
          className="flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
        >
          {adding ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {adding ? 'إلغاء' : 'مهمة'}
        </button>
      </div>

      {adding && (
        <div className="border-b border-slate-100 bg-slate-50/70 p-2.5">
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
              if (e.key === 'Escape') setAdding(false);
            }}
            placeholder="اسم المهمة..."
            aria-label="اسم المهمة الجديدة"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="mt-2 flex items-center gap-2">
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              aria-label="موعد المهمة"
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-xs"
            />
            <button onClick={submit} className="mr-auto rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">
              إضافة
            </button>
          </div>
        </div>
      )}

      <div className="px-2 pb-2">
        {visibleDefs.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-slate-500">{emptyHint}</p>
        )}
        {visibleDefs.map((def) => {
          const list = compact ? groups[def.id].slice(0, compactLimit) : groups[def.id];
          if (!list.length) return null;
          return (
            <div key={def.id} className="mt-2">
              <div className="flex items-center gap-1.5 px-1 py-1">
                <span className={`h-1.5 w-1.5 rounded-full ${def.dot}`} />
                <span className={`text-[11px] font-bold ${def.tone}`}>{def.label}</span>
                <span className="text-[10px] text-slate-400">({groups[def.id].length})</span>
              </div>
              {list.map(row)}
            </div>
          );
        })}
        {!compact && doneTasks.length > 0 && (
          <div className="mt-2">
            <div className="flex items-center gap-1.5 px-1 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-700">خلصتها</span>
              <span className="text-[10px] text-slate-400">({doneTasks.length})</span>
            </div>
            {doneTasks.slice(0, 10).map(row)}
          </div>
        )}
      </div>
    </div>
  );
}
