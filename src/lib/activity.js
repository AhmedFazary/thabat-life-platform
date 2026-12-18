export const WEEK_TARGET = 1000;
export const MONTH_FREEZE_LIMIT = 2;
export const DAY_CLOSE_HOUR = 20;
export const LIGHT_TARGET_MAX = 3;
export const DAY_IDS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const dateFromKey = (key) => { const [y,m,d] = key.split('-').map(Number); return new Date(y,m-1,d,12); };
export const shiftDay = (key, days) => { const d = dateFromKey(key); d.setDate(d.getDate()+days); return dateKey(d); };
export const weekStart = (key) => shiftDay(key,-((dateFromKey(key).getDay()+1)%7));
export const weekKeys = (key) => Array.from({length:7},(_,i)=>shiftDay(weekStart(key),i));
export const keyForWeekDay = (key,id) => weekKeys(key)[(DAY_IDS.indexOf(id)+1)%7];
const EMPTY = Object.freeze({});
export const activity = (data,key) => data.activityDays?.[key] || EMPTY;
export const habitDoneOn = (data,id,key) => (data.calendarLogs?.[key]?.completedHabitIds || []).includes(id);
const hasActivity = (data,key,id) => id ? habitDoneOn(data,id,key) : (data.calendarLogs?.[key]?.completedHabitIds || []).length > 0;

export function writeActivity(data, key, patch) {
  return { ...data, activityDays:{...data.activityDays,[key]:{...activity(data,key),...patch}} };
}

export function earned(day) {
  return 10 * new Set(day.habitIds || []).size + 10 * Math.min(5,new Set(day.taskIds || []).size) + (day.memory ? 25 : 0) + (day.riddle ? 25 : 0);
}
export function scoreTask(data,key,id,on) {
  if (on) return writeActivity(data,key,{taskIds:[...new Set([...(activity(data,key).taskIds || []),id])]});
  if (!activity(data,key).taskIds?.includes(id)) return data;
  return writeActivity(data,key,{taskIds:activity(data,key).taskIds.filter((v)=>v!==id)});
}

export function streak(data,today,id) {
  let key = hasActivity(data,today,id) ? today : shiftDay(today,-1);
  let count=0;
  let frozen=0;
  const seen = Object.keys(data.calendarLogs || {}).length + Object.keys(data.activityDays || {}).length;
  for (let walked=0;walked<=seen;walked++,key=shiftDay(key,-1)) {
    if (hasActivity(data,key,id)) count++;
    else if (activity(data,key).freeze && hasActivity(data,shiftDay(key,-1),id)) frozen++;
    else break;
  }
  return {count,frozen};
}

export const canCloseDay = (now = new Date()) => now.getHours() >= DAY_CLOSE_HOUR;
export const closeOpensAt = (now = new Date()) => { const d = new Date(now); d.setHours(DAY_CLOSE_HOUR,0,0,0); return d; };
export function minutesUntilClose(now = new Date()) {
  if (canCloseDay(now)) return 0;
  return Math.max(0, Math.round((closeOpensAt(now) - now) / 60000));
}

/**
 * هدف «يوم خفيف»: لحد 3 عادات — اللي لسه معمولش النهارده الأول،
 * وأضعفهم في آخر 7 أيام قبل الأقوى، وبعدها ترتيب العادات نفسه.
 * النتيجة ثابتة لأن الأيديه بتتخزن مع اليوم.
 */
export function lightTargets(data, key) {
  const days = Array.from({length:7},(_,i)=>shiftDay(key,-i));
  const rank = (habit,index) => ({id:habit.id,index,doneToday:habitDoneOn(data,habit.id,key)?1:0,week:days.filter((day)=>habitDoneOn(data,habit.id,day)).length});
  return data.habits.map(rank)
    .sort((a,b)=>a.doneToday-b.doneToday||a.week-b.week||a.index-b.index)
    .slice(0,LIGHT_TARGET_MAX)
    .map((item)=>item.id);
}

export function lightPlan(data, key) {
  const day = activity(data, key);
  const ids = (day.lightTargetIds || []).filter((id)=>data.habits.some((habit)=>habit.id===id));
  const done = ids.filter((id)=>habitDoneOn(data,id,key));
  return {ids, done, complete: ids.length>0 && done.length===ids.length};
}

export const monthFreezes = (data,month) => Object.entries(data.activityDays || {}).filter(([key,day])=>key.startsWith(`${month}-`) && day.freeze).map(([key])=>key).sort();
export function freezeAvailable(data,today) {
  const missed=shiftDay(today,-1);
  return !hasActivity(data,missed) && hasActivity(data,shiftDay(missed,-1)) &&
    !activity(data,missed).freeze && monthFreezes(data,missed.slice(0,7)).length<MONTH_FREEZE_LIMIT;
}

export function changeHabit(data,id,key,today) {
  if (key>today || !data.habits.some((habit)=>habit.id===id)) return data;
  const prev=data.calendarLogs?.[key] || {};
  const ids=new Set(prev.completedHabitIds || []);
  const marked=ids.has(id);
  if (marked) ids.delete(id); else ids.add(id);
  const tracked = prev.trackedHabitIds ?? (key===today ? data.habits.map((habit)=>habit.id) : [...ids]);
  const next={...data, calendarLogs:{...data.calendarLogs,[key]:{...prev, completedHabitIds:[...ids],trackedHabitIds:[...new Set([...tracked,id])],habitTotal:prev.habitTotal ?? data.habits.length}}};
  const points=new Set(activity(data,key).habitIds || []);
  if (marked && points.has(id)) points.delete(id);
  else if (!marked && key===today) points.add(id);
  else return next;
  return writeActivity(next,key,{habitIds:[...points]});
}

export function habitRate(data,key) {
  const log=data.calendarLogs?.[key];
  if (!Array.isArray(log?.completedHabitIds) || !(log.habitTotal>0)) return null;
  return Math.min(100,Math.round(100*new Set(log.completedHabitIds).size/log.habitTotal));
}
