import React, { useState } from 'react';
import { CheckCircle2, Circle, Trash2, Check, ChevronDown, ChevronUp, Edit3 } from 'lucide-react';
import { WEEK_DAYS } from '../constants/data';

export default function HabitsTab({ ctx }) {
  const {
    data,
    newHabitTitle, setNewHabitTitle, newHabitTime, setNewHabitTime, newHabitCat, setNewHabitCat,
    expandedHabits, setExpandedHabits,
    addHabit, updateHabit, toggleHabitDay, deleteHabit, subHabitInputs, setSubHabitInputs, addSubHabit, toggleSubHabit,
  } = ctx;

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');
  const [editCat, setEditCat] = useState('صحة');

  const startEdit = (h) => {
    setEditingId(h.id);
    setEditTitle(h.title);
    setEditTime(h.time || '');
    setEditCat(h.category || 'صحة');
  };

  const saveEdit = (e, id) => {
    e.preventDefault();
    if (!editTitle.trim()) return;
    updateHabit(id, { title: editTitle.trim(), time: editTime.trim() || 'أي وقت', category: editCat });
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={addHabit} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
        <input
          type="text"
          value={newHabitTitle}
          onChange={(e) => setNewHabitTitle(e.target.value)}
          placeholder="اسم العادة اليومية..."
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm md:col-span-2"
        />
        <input
          type="text"
          value={newHabitTime}
          onChange={(e) => setNewHabitTime(e.target.value)}
          placeholder="الوقت (مثلاً 07:00 ص)"
          className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
        />
        <div className="flex gap-2">
          <select value={newHabitCat} onChange={(e) => setNewHabitCat(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm">
            <option value="صحة">صحة</option>
            <option value="تطوير">تطوير</option>
            <option value="شغل">شغل</option>
            <option value="عبادة">عبادة</option>
          </select>
          <button type="submit" className="whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-500">
            إضافة
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.habits.map((h) => {
          const isExp = !!expandedHabits[h.id];
          const isEditing = editingId === h.id;
          const subs = h.subHabits || [];
          const subsDone = subs.filter((s) => s.done).length;
          return (
            <div key={h.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              {isEditing ? (
                <form onSubmit={(e) => saveEdit(e, h.id)} className="space-y-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="اسم العادة..."
                    className="w-full rounded-xl border border-emerald-400 px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      placeholder="الوقت..."
                      className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <select value={editCat} onChange={(e) => setEditCat(e.target.value)} className="rounded-xl border border-slate-300 px-2 py-1.5 text-xs">
                      <option value="صحة">صحة</option>
                      <option value="تطوير">تطوير</option>
                      <option value="شغل">شغل</option>
                      <option value="عبادة">عبادة</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">حفظ</button>
                    <button type="button" onClick={() => setEditingId(null)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-600">إلغاء</button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{h.title}</span>
                      <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{h.category}</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      الوقت: {h.time || 'أي وقت'} • فروع منجزة: {subsDone}/{subs.length}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setExpandedHabits((p) => ({ ...p, [h.id]: !p[h.id] }))} className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 flex items-center gap-1">
                      <span>الفروع ({subs.length})</span>
                      {isExp ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    </button>
                    <button onClick={() => startEdit(h)} aria-label="تعديل العادة" className="text-slate-400 hover:text-emerald-600">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button onClick={() => deleteHabit(h.id)} aria-label="حذف العادة" className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {isExp && (
                <div className="border-t border-slate-100 pt-3 space-y-2">
                  {subs.map((s) => (
                    <button key={s.id} onClick={() => toggleSubHabit(h.id, s.id)} className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-right text-xs ${s.done ? 'border-emerald-200 bg-emerald-50 line-through text-slate-500' : 'border-slate-200 bg-slate-50'}`}>
                      {s.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-slate-400" />}
                      <span>{s.title}</span>
                    </button>
                  ))}
                  <div className="flex gap-2">
                    <input type="text" value={subHabitInputs[h.id] || ''} onChange={(e) => setSubHabitInputs((p) => ({ ...p, [h.id]: e.target.value }))} placeholder="أضف فرع داخل العادة..." className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs" />
                    <button onClick={() => addSubHabit(h.id)} className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white">إضافة</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-lg font-bold">جدول العادات الأسبوعي</h3>
        <table className="w-full min-w-[640px] text-right">
          <thead>
            <tr className="border-b border-slate-200 text-xs text-slate-500">
              <th className="pb-3 font-medium">العادة</th>
              <th className="pb-3 font-medium">الوقت</th>
              {WEEK_DAYS.map((d) => <th key={d.id} className="pb-3 text-center font-medium">{d.label}</th>)}
              <th className="pb-3 text-center font-medium">الاستمرار</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.habits.map((h) => (
              <tr key={h.id}>
                <td className="py-3 font-medium">{h.title}</td>
                <td className="py-3 text-xs text-slate-500">{h.time || 'أي وقت'}</td>
                {WEEK_DAYS.map((d) => {
                  const checked = !!h.week[d.id];
                  return (
                    <td key={d.id} className="py-3 text-center">
                      <button onClick={() => toggleHabitDay(h.id, d.id)} className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border ${checked ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 bg-white'}`}>
                        {checked && <Check className="h-4 w-4 stroke-[3]" />}
                      </button>
                    </td>
                  );
                })}
                <td className="py-3 text-center">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">{h.streak} يوم</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
