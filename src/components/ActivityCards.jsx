import React, {useEffect, useRef, useState} from 'react';
import {CalendarCheck, CheckCircle2, Shield, Snowflake, Star, ArrowLeft, Moon, Check, ChevronLeft, ChevronRight} from 'lucide-react';
import {useLanguage} from '../i18n';
import {activity, earned, freezeAvailable, habitDoneOn, habitRate, weekKeys, shiftDay, dateFromKey, dateKey, WEEK_TARGET, monthFreezes, MONTH_FREEZE_LIMIT, canCloseDay, taskDoneOn, minutesUntilClose, lightPlan} from '../lib/activity';

const number=(n)=>n.toLocaleString('en-US');
const percent=(done,total)=>total?Math.min(100,Math.round(done*100/total)):0;
const primary='min-h-11 rounded-xl bg-primary-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50';
const soft='min-h-11 rounded-xl border border-line-strong bg-sand-50 px-3 py-2 text-sm font-bold text-ink disabled:opacity-50';

export function DayCard({ctx}) {
  const {t} = useLanguage();
  const {data,todayKey,nowTime,todayHabitsDone,prayersDoneCount,updateDayMode,freezeYesterday,undoFreeze,overallStreak,dataLoaded,setActiveTab,markHabitOn}=ctx;
  // نفس ساعة التطبيق بدل ساعة خاصة بترتيبها 30 ثانية، عشان بوابة التقفيل واليوم يفضلوا متسقين
  const now=nowTime instanceof Date ? nowTime : new Date();
  const day=activity(data,todayKey);
  const month=todayKey.slice(0,7);
  const missedMonth=shiftDay(todayKey,-1).slice(0,7);
  const freezes=monthFreezes(data,month);
  const undoKeys=missedMonth===month?freezes:[...monthFreezes(data,missedMonth),...freezes];
  const canFreeze=freezeAvailable(data,todayKey);
  const light=day.mode==='light';
  const closed=day.mode==='closed';
  const closable=canCloseDay(now);
  const plan=lightPlan(data,todayKey);
  const wait=minutesUntilClose(now);
  const waitHours=Math.floor(wait/60), waitMinutes=wait%60;
  const hoursText=waitHours===1?t('day.hourOne'):waitHours===2?t('day.hourTwo'):t('day.hours',{n:waitHours});
  const minutesText=t('day.minutes',{n:waitMinutes});
  const waitText=waitHours&&waitMinutes?t('day.waitJoin',{a:hoursText,b:minutesText}):waitHours?hoursText:minutesText;
  // مهمة خلصت امبارح مش بتتحسب خلصت النهاردة: بنقرا تاريخ الإنجاز مش العلم الثابت
  const tasks=[...data.workTasks.filter((t)=>t.due===todayKey).map((t)=>taskDoneOn(t,todayKey)),...(data.calendarLogs?.[todayKey]?.tasks||[]).map((t)=>t.done)];
  const columns=[[t('day.col.habits'),todayHabitsDone,data.habits.length],[t('day.col.prayers'),Math.min(5,prayersDoneCount),5],[t('day.col.tasks'),tasks.filter(Boolean).length,tasks.length]];
  const subtitle=closed?(day.closedAsLight?t('day.sub.closedLight'):t('day.sub.closed'))
    :light?t('day.sub.light')
    :t('day.sub.open');
  return <section aria-label={t('day.title')} className="space-y-3 rounded-2xl border border-primary-200 bg-card p-4 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-start gap-2"><CalendarCheck className="mt-0.5 h-5 w-5 text-primary-700"/><div><h2 className="text-sm font-extrabold text-ink">{t('day.title')}</h2><p className="mt-1 text-xs text-ink-muted">{subtitle}</p></div></div>
      <button type="button" onClick={()=>setActiveTab('stats')} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary-50 px-2.5 text-xs font-bold text-primary-800" aria-label={t('day.pointsAria')}><Star size={14}/>{t('day.points',{n:earned(day)})} <ArrowLeft size={13} className="ltr:rotate-180"/></button>
    </div>
    <div className="grid grid-cols-3 gap-3">{columns.map(([name,done,total])=><div key={name}><div className="flex flex-wrap justify-between gap-1 text-[11px] font-bold text-ink"><span>{name}</span><bdi>{total?`${done}/${total}`:'—'}</bdi></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-100"><div className="h-full rounded-full bg-primary-600" style={{width:`${percent(done,total)}%`}}/></div></div>)}</div>

    {light&&!closed&&<div data-testid="light-target" className="rounded-xl border border-line bg-sand-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-ink"><span>{t('day.light.title')}</span><span data-testid="light-progress"><bdi>{plan.done.length}/{plan.ids.length}</bdi></span></div>
      <ul className="mt-2 space-y-1.5">{plan.ids.map((id)=>{const habit=data.habits.find((h)=>h.id===id);if(!habit) return null;const done=habitDoneOn(data,id,todayKey);return <li key={id}>
        <button type="button" disabled={!dataLoaded} aria-pressed={done} onClick={()=>markHabitOn(id,todayKey)} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-right text-[13px] font-bold transition ${done?'border-primary-600 bg-primary-50 text-primary-800':'border-line bg-card text-ink'}`}>
          <span className={done?'line-through decoration-primary-600/60':''}>{habit.title}</span><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${done?'border-primary-600 bg-primary-600 text-white':'border-line-strong text-transparent'}`}><Check size={12}/></span>
        </button></li>;})}</ul>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{plan.complete?t('day.light.done'):t('day.light.hint')}</p>
    </div>}

    {closed?<div className="flex items-center justify-between gap-3"><p className="flex items-center gap-1.5 text-xs font-bold text-primary-800" role="status"><CheckCircle2 size={16}/>{day.closedAsLight?t('day.status.closedLight'):t('day.status.closed')}</p><button type="button" disabled={!dataLoaded} className={soft} onClick={()=>updateDayMode('open')}>{t('day.reopen')}</button></div>:
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={!dataLoaded||!closable} aria-describedby={closable?undefined:'day-close-note'} className={primary} onClick={()=>updateDayMode('closed')}>{t('day.close')}</button>
          <button type="button" disabled={!dataLoaded||!data.habits.length} className={soft} onClick={()=>updateDayMode(light?'open':'light')}><span className="inline-flex items-center gap-1.5"><Moon size={15}/>{light?t('day.backToFull'):t('day.lightButton')}</span></button>
        </div>
        {!closable&&<p id="day-close-note" data-testid="close-gate" role="status" className="text-[11px] leading-relaxed text-ink-muted">{t('day.gate',{wait:waitText})}</p>}
        {light&&!data.habits.length&&<p className="text-[11px] text-ink-muted">{t('day.light.noHabits')}</p>}
      </div>}
    <div className="space-y-1 border-t border-line pt-2 text-xs text-ink-muted">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-1.5"><Shield size={15} className="text-primary-700"/><span>{t('day.streakLabel')} <strong className="text-ink">{canFreeze&&overallStreak.count===0?t('day.streakStopped'):t('day.streakDays',{n:overallStreak.count})}</strong>{overallStreak.frozen>0?' · '+t('day.streakFrozen'):''}</span></div>
      {canFreeze&&<button type="button" disabled={!dataLoaded} onClick={freezeYesterday} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary-50 px-2 text-xs font-bold text-primary-800"><Snowflake size={14}/>{t('day.freeze')}</button>}</div>
      <p>{t('day.freezeQuota',{left:Math.max(0,MONTH_FREEZE_LIMIT-freezes.length),total:MONTH_FREEZE_LIMIT})}{canFreeze&&overallStreak.count===0?' '+t('day.freezeExplain'):''}</p>
      {undoKeys.length>0&&<div className="flex flex-wrap gap-1.5">{undoKeys.map(key=><button key={key} type="button" disabled={!dataLoaded} onClick={()=>undoFreeze(key)} className="min-h-11 rounded-lg px-2 font-bold text-primary-800 underline">{t('day.undoFreeze')} <bdi>{key.slice(8,10)}/{key.slice(5,7)}</bdi></button>)}</div>}
    </div>
  </section>;
}

const dayLabel=(key,locale)=>dateFromKey(key).toLocaleDateString(locale,{weekday:'long'});
const SHORT_DAY_KEYS=['day.short.sun','day.short.mon','day.short.tue','day.short.wed','day.short.thu','day.short.fri','day.short.sat'];
const shortDay=(key,t)=>t(SHORT_DAY_KEYS[dateFromKey(key).getDay()]);
const shortDate=(key)=>`${key.slice(8,10)}/${key.slice(5,7)}`;
function monthMove(first,by){ const d=dateFromKey(first); return dateKey(new Date(d.getFullYear(),d.getMonth()+by,1,12)); }

export function PeriodNav({value,prev,next,atLatest,unit}) {
  const {t,dir} = useLanguage();
  const PrevIcon = dir==='rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir==='rtl' ? ChevronLeft : ChevronRight;
  return <div className="flex flex-wrap items-center justify-between gap-1.5">
    <button type="button" onClick={prev} aria-label={t('nav.prev',{unit})} className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-card text-primary-800"><PrevIcon size={17}/></button>
    <span className="text-xs font-bold text-ink" aria-live="polite">{value}</span>
    <button type="button" onClick={next} disabled={atLatest} aria-label={t('nav.next',{unit})} className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-card text-primary-800 disabled:opacity-40"><NextIcon size={17}/></button>
  </div>;
}

function MonthMatrix({data,todayKey}) {
  const {t,locale} = useLanguage();
  const [monthOffset,setMonthOffset]=useState(0);
  const scroller=useRef(null);
  const first=monthMove(`${todayKey.slice(0,7)}-01`,monthOffset);
  const d=dateFromKey(first);
  const length=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  const days=Array.from({length},(_,i)=>shiftDay(first,i));
  const title=d.toLocaleDateString(locale,{month:'long',year:'numeric'});
  useEffect(()=>{
    const el=scroller.current;
    if(!el) return;
    el.scrollLeft=0;
    if(monthOffset===0&&el.scrollWidth>el.clientWidth) {
      const cell=el.querySelector('thead th:nth-child(2)');
      if(cell) el.scrollLeft=-Math.max(0,(Number(todayKey.slice(8))-4)*cell.offsetWidth);
    }
  },[first,monthOffset,todayKey,data.habits.length]);
  return <section aria-label={t('matrix.regionAria')} className="min-w-0 rounded-2xl border border-line bg-card p-4 shadow-sm">
    <h3 className="mb-2 text-sm font-extrabold text-ink">{t('matrix.title')}</h3>
    <PeriodNav value={title} unit={t('matrix.unit')} prev={()=>setMonthOffset(n=>n-1)} next={()=>setMonthOffset(n=>Math.min(0,n+1))} atLatest={monthOffset===0}/>
    {data.habits.length>0?<>
      <div ref={scroller} role="region" aria-label={t('matrix.scrollAria')} tabIndex={0} className="habit-matrix-scroll mt-3 overflow-x-auto rounded-xl border border-line focus-visible:outline-primary-700">
        <table className="habit-matrix w-full border-separate border-spacing-0 text-center text-[11px]" data-testid="month-matrix">
          <thead><tr><th scope="col" className="habit-matrix-name border-b border-line bg-sand-100 px-2 py-2 text-right font-bold">{t('matrix.habit')}</th>{days.map(key=><th key={key} scope="col" title={`${dayLabel(key)} ${shortDate(key)}`} className={`border-b border-line px-1 py-2 ${key===todayKey?'bg-primary-100 text-primary-900':'bg-sand-50 text-ink'}`}><span className="sr-only">{dayLabel(key)} </span>{Number(key.slice(8))}</th>)}</tr></thead>
          <tbody>{data.habits.map(habit=><tr key={habit.id}><th scope="row" className="habit-matrix-name break-words border-b border-line bg-card px-2 py-2 text-right font-bold text-ink">{habit.title}</th>{days.map(key=>{
            const log=data.calendarLogs?.[key];
            const done=key<=todayKey&&habitDoneOn(data,habit.id,key);
            const tracked=key<=todayKey&&(done||log?.trackedHabitIds?.includes(habit.id));
            const label=key>todayKey?t('matrix.future'):done?t('matrix.done'):tracked?t('matrix.partial'):t('matrix.none');
            return <td key={key} title={`${habit.title}: ${label}`} className={`border-b border-line px-0.5 text-center ${key===todayKey?'bg-primary-50':''}`}>
              <span className="sr-only">{label}</span><span aria-hidden="true" className={`mx-auto grid h-6 w-6 place-items-center rounded-md ${done?'bg-primary-700 text-white':tracked?'border border-line-strong bg-card text-ink-muted':'text-ink-muted'}`}>{done?<Check size={13}/>:tracked?'○':key>todayKey?'':'·'}</span>
            </td>;
          })}</tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-ink-muted">{t('matrix.legend')}</p>
    </>:<p className="mt-3 text-xs text-ink-muted">{t('matrix.empty')}</p>}
  </section>;
}

export function PointsDashboard({data,todayKey}) {
  const {t,locale} = useLanguage();
  const [weekOffset,setWeekOffset]=useState(0);
  const week=weekKeys(shiftDay(todayKey,7*weekOffset));
  const pointsByDay=week.map((key)=>{
    const day=activity(data,key);
    const hasScoreRecord=Array.isArray(day.habitIds)||Array.isArray(day.taskIds)||day.memory||day.riddle||day.mode==='closed'||day.mode==='light';
    return {key,points:key<=todayKey&&hasScoreRecord?earned(day):null};
  });
  const total=pointsByDay.reduce((sum,row)=>sum+(row.points||0),0);
  const today=earned(activity(data,todayKey));
  return <section aria-label={t('points.title')} className="space-y-3">
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-primary-200 bg-primary-50 p-4 shadow-sm"><h2 className="flex items-center gap-2 text-sm font-extrabold text-primary-900"><Star size={17}/>{t('points.heading')}</h2>
        <div className="mt-2"><PeriodNav value={<bdi>{shortDate(week[0])} – {shortDate(week[6])}</bdi>} unit={t('points.unit')} prev={()=>setWeekOffset(n=>n-1)} next={()=>setWeekOffset(n=>Math.min(0,n+1))} atLatest={!weekOffset}/></div>
        <div className="mt-2 grid grid-cols-2 gap-3"><div className="rounded-xl bg-card p-3"><div className="text-xs text-ink-muted">{t('points.today')}</div><strong data-testid="day-points" className="text-2xl text-ink">{today}</strong></div><div className="rounded-xl bg-card p-3"><div className="text-xs text-ink-muted">{weekOffset?t('points.weekSelected'):t('points.weekThis')}</div><strong data-testid="week-points" className="text-2xl text-ink">{number(total)}</strong> <small className="block text-ink-muted">{t('points.target')} <bdi>{number(WEEK_TARGET)}</bdi></small></div></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary-100"><div className="h-full rounded-full bg-primary-700" style={{width:`${percent(total,WEEK_TARGET)}%`}}/></div>
        <h3 className="mb-1 mt-3 text-xs font-extrabold text-primary-900">{t('points.perDay')}</h3>
        <div data-testid="daily-points" className="grid grid-cols-7 gap-1">{pointsByDay.map(({key,points})=><div key={key} data-date={key} aria-label={`${dayLabel(key,locale)} ${shortDate(key)}: ${points===null?t('points.noneRecorded'):t('day.points',{n:points})}`} className="min-w-0 rounded-lg bg-card px-0.5 py-1 text-center"><div className="text-[10px] text-ink-muted">{shortDay(key,t)}</div><div className="text-sm font-extrabold text-primary-900">{points??'—'}</div></div>)}</div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">{t('points.rules')}</p>
      </div>
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><h3 className="text-sm font-extrabold text-ink">{t('points.weekRate')}</h3><div className="mt-3 flex gap-1.5"><div className="flex h-28 flex-col justify-between text-[10px] text-ink-muted" dir="ltr" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div><div className="grid min-w-0 flex-1 grid-cols-7 gap-1.5">{week.map((key)=>{const rate=key<=todayKey?habitRate(data,key):null;return <div key={key} className="min-w-0 text-center" aria-label={`${dayLabel(key)}: ${rate===null?t('points.noLog'):`${rate}%`}`}><div className="relative flex h-28 items-end justify-center rounded-md bg-sand-50"><span className="absolute inset-x-0 top-1/2 border-t border-dashed border-line-strong" aria-hidden="true"/>{rate!==null?<div className="z-10 w-3/5 max-w-8 rounded-t-sm bg-primary-600" style={{height:rate?`${rate}%`:'2px'}}/>:<span className="z-10 pb-1 text-ink-muted">·</span>}</div><div className="mt-1 truncate text-[10px] text-ink-muted">{shortDay(key,t)}</div></div>;})}</div></div><p className="mt-2 text-[11px] text-ink-muted">{t('points.grayDot')}</p></div>
    </div>
    <MonthMatrix data={data} todayKey={todayKey}/>
  </section>;
}
