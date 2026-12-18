import React from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { MOOD_OPTIONS } from '../constants/data';
import TaskList from './TaskList';
import FocusFace from './FocusFace';

export default function WorkTab({ ctx }) {
  const { data, setData, customMinutes, setTimerPreset, formatTimer, timerSeconds, timerRunning, setTimerRunning, addTask, cycleTaskStatus, deleteWorkTask } = ctx;

  return (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <TaskList
                tasks={data.workTasks || []}
                onToggle={cycleTaskStatus}
                onDelete={deleteWorkTask}
                onAdd={addTask}
              />

            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-line bg-card p-5 text-center shadow-sm space-y-3">
                <div className="text-sm font-semibold text-primary-600">مؤقت التركيز (حدد وقتك)</div>
                <div className="flex justify-center gap-1.5">
                  {[15, 25, 45, 60].map((m) => (
                    <button key={m} onClick={() => setTimerPreset(m)} className={`rounded-lg px-2.5 py-1 text-xs font-bold ${customMinutes === m ? 'bg-primary-600 text-white' : 'bg-sand-100 text-ink'}`}>
                      {m} د
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-2">
                  <input type="number" min="1" max="180" value={customMinutes} onChange={(e) => setTimerPreset(e.target.value)} className="w-20 rounded-xl border border-line-strong px-2 py-1 text-center text-xs font-bold" />
                  <span className="text-xs text-ink-muted">دقيقة مخصصة</span>
                </div>
                <FocusFace seconds={timerSeconds} minutes={customMinutes} running={timerRunning}/>
                <div dir="ltr" aria-label="الوقت المتبقي" className="my-2 font-mono text-5xl font-bold">{formatTimer(timerSeconds)}</div>
                <div className="flex items-center justify-center gap-2">
                  <button onClick={() => setTimerRunning((r) => !r)} className="flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-sm font-bold text-white">
                    {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    <span>{timerRunning ? 'إيقاف' : 'ابدأ'}</span>
                  </button>
                  <button onClick={() => setTimerPreset(customMinutes)} aria-label="إعادة ضبط المؤقت" className="rounded-xl border border-line p-2"><RotateCcw className="h-4 w-4" /></button>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-card p-5 shadow-sm space-y-4">
                <h3 className="font-bold">دنيتك إزاي النهارده؟</h3>
                <div className="grid grid-cols-2 gap-2">
                  {MOOD_OPTIONS.map((m) => (
                    <button key={m.id} onClick={() => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, mood: m.id } }))} className={`rounded-xl border p-2.5 text-xs font-medium ${data.dailyCheckIn.mood === m.id ? 'border-primary-500 bg-primary-50' : 'border-line bg-sand-50'}`}>
                      {m.label}
                    </button>
                  ))}
                </div>
                <textarea rows={2} value={data.dailyCheckIn.focusNote} onChange={(e) => setData((prev) => ({ ...prev, dailyCheckIn: { ...prev.dailyCheckIn, focusNote: e.target.value } }))} placeholder="اكتب تركيزك النهارده..." className="w-full rounded-xl border border-line-strong p-2.5 text-xs" />
              </div>
            </div>
          </div>
  );
}
