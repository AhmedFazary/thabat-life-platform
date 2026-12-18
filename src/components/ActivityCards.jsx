import React, {useEffect, useRef, useState} from 'react';
import {CalendarCheck, CheckCircle2, Shield, Snowflake, Star, ArrowLeft, Moon, Check, ChevronLeft, ChevronRight} from 'lucide-react';
import {activity, earned, freezeAvailable, habitDoneOn, habitRate, weekKeys, shiftDay, dateFromKey, dateKey, WEEK_TARGET, monthFreezes, MONTH_FREEZE_LIMIT, canCloseDay, minutesUntilClose, lightPlan} from '../lib/activity';

const number=(n)=>n.toLocaleString('en-US');
const percent=(done,total)=>total?Math.min(100,Math.round(done*100/total)):0;
const primary='min-h-11 rounded-xl bg-primary-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50';
const soft='min-h-11 rounded-xl border border-line-strong bg-sand-50 px-3 py-2 text-sm font-bold text-ink disabled:opacity-50';

export function DayCard({ctx}) {
  const {data,todayKey,todayHabitsDone,prayersDoneCount,updateDayMode,freezeYesterday,undoFreeze,overallStreak,dataLoaded,setActiveTab,markHabitOn}=ctx;
  const [now,setNow]=useState(()=>new Date());
  useEffect(()=>{const id=setInterval(()=>setNow(new Date()),30000);return ()=>clearInterval(id);},[]);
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
  const hoursText=waitHours===1?'ساعة':waitHours===2?'ساعتين':`${waitHours} ساعات`;
  const waitText=waitHours&&waitMinutes?`${hoursText} و${waitMinutes} دقيقة`:waitHours?hoursText:`${waitMinutes} دقيقة`;
  const tasks=[...data.workTasks.filter((t)=>t.due===todayKey).map((t)=>t.status==='done'),...(data.calendarLogs?.[todayKey]?.tasks||[]).map((t)=>t.done)];
  const columns=[['عادات',todayHabitsDone,data.habits.length],['صلوات',Math.min(5,prayersDoneCount),5],['مهام',tasks.filter(Boolean).length,tasks.length]];
  const subtitle=closed?(day.closedAsLight?'اليوم اتقفل كيوم خفيف':'اليوم اتقفل، ولو عدّلت إنجاز نقاطه بتتحدّث')
    :light?'يوم خفيف: هدف النهاردة صغير ومحدد تحت'
    :'راجع اللي عملته قبل ما تقفل اليوم';
  return <section aria-label="تقفيل اليوم" className="space-y-3 rounded-2xl border border-primary-200 bg-card p-4 shadow-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-start gap-2"><CalendarCheck className="mt-0.5 h-5 w-5 text-primary-700"/><div><h2 className="text-sm font-extrabold text-ink">تقفيل اليوم</h2><p className="mt-1 text-xs text-ink-muted">{subtitle}</p></div></div>
      <button type="button" onClick={()=>setActiveTab('stats')} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-primary-50 px-2.5 text-xs font-bold text-primary-800" aria-label="نقاط النهاردة، افتح إنجازي"><Star size={14}/>{earned(day)} نقطة <ArrowLeft size={13}/></button>
    </div>
    <div className="grid grid-cols-3 gap-3">{columns.map(([name,done,total])=><div key={name}><div className="flex flex-wrap justify-between gap-1 text-[11px] font-bold text-ink"><span>{name}</span><bdi>{total?`${done}/${total}`:'—'}</bdi></div><div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sand-100"><div className="h-full rounded-full bg-primary-600" style={{width:`${percent(done,total)}%`}}/></div></div>)}</div>

    {light&&!closed&&<div data-testid="light-target" className="rounded-xl border border-line bg-sand-50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-ink"><span>هدف اليوم الخفيف</span><span data-testid="light-progress"><bdi>{plan.done.length}/{plan.ids.length}</bdi></span></div>
      <ul className="mt-2 space-y-1.5">{plan.ids.map((id)=>{const habit=data.habits.find((h)=>h.id===id);if(!habit) return null;const done=habitDoneOn(data,id,todayKey);return <li key={id}>
        <button type="button" disabled={!dataLoaded} aria-pressed={done} onClick={()=>markHabitOn(id,todayKey)} className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-right text-[13px] font-bold transition ${done?'border-primary-600 bg-primary-50 text-primary-800':'border-line bg-card text-ink'}`}>
          <span className={done?'line-through decoration-primary-600/60':''}>{habit.title}</span><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${done?'border-primary-600 bg-primary-600 text-white':'border-line-strong text-transparent'}`}><Check size={12}/></span>
        </button></li>;})}</ul>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-muted">{plan.complete?'الهدف خلص ✓ اليوم بيتحسب في السلسلة زي أي يوم فيه إنجاز.':'اختار من العادات دي اللي عملته النهارده. اليوم بيتحسب لما الهدف يخلص.'}</p>
    </div>}

    {closed?<div className="flex items-center justify-between gap-3"><p className="flex items-center gap-1.5 text-xs font-bold text-primary-800" role="status"><CheckCircle2 size={16}/>{day.closedAsLight?'اتقفل كيوم خفيف':'اليوم اتقفل'}</p><button type="button" disabled={!dataLoaded} className={soft} onClick={()=>updateDayMode('open')}>افتح اليوم تاني</button></div>:
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={!dataLoaded||!closable} aria-describedby={closable?undefined:'day-close-note'} className={primary} onClick={()=>updateDayMode('closed')}>اقفل اليوم</button>
          <button type="button" disabled={!dataLoaded||!data.habits.length} className={soft} onClick={()=>updateDayMode(light?'open':'light')}><span className="inline-flex items-center gap-1.5"><Moon size={15}/>{light?'رجّع اليوم كامل':'يوم خفيف'}</span></button>
        </div>
        {!closable&&<p id="day-close-note" data-testid="close-gate" role="status" className="text-[11px] leading-relaxed text-ink-muted">تقفيل اليوم بيفتح الساعة 8 مساءً، وفاضل {waitText}.</p>}
        {light&&!data.habits.length&&<p className="text-[11px] text-ink-muted">ضيف عادة الأول عشان اليوم الخفيف يختار هدف.</p>}
      </div>}
    <div className="space-y-1 border-t border-line pt-2 text-xs text-ink-muted">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-1.5"><Shield size={15} className="text-primary-700"/><span>سلسلة العادات: <strong className="text-ink">{canFreeze&&overallStreak.count===0?'متوقفة':`${overallStreak.count} يوم`}</strong>{overallStreak.frozen>0?' · فيها يوم متجمّد':''}</span></div>
      {canFreeze&&<button type="button" disabled={!dataLoaded} onClick={freezeYesterday} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-primary-50 px-2 text-xs font-bold text-primary-800"><Snowflake size={14}/>جمّد امبارح</button>}</div>
      <p>متاح {Math.max(0,MONTH_FREEZE_LIMIT-freezes.length)} من {MONTH_FREEZE_LIMIT} تجميد الشهر ده.{canFreeze&&overallStreak.count===0?' التجميد يرجّع السلسلة اللي كانت شغّالة قبل امبارح.':''}</p>
      {undoKeys.length>0&&<div className="flex flex-wrap gap-1.5">{undoKeys.map(key=><button key={key} type="button" disabled={!dataLoaded} onClick={()=>undoFreeze(key)} className="min-h-11 rounded-lg px-2 font-bold text-primary-800 underline">إلغاء تجميد <bdi>{key.slice(8,10)}/{key.slice(5,7)}</bdi></button>)}</div>}
    </div>
  </section>;
}

const dayLabel=(key)=>dateFromKey(key).toLocaleDateString('ar-EG',{weekday:'long'});
const shortDay=(key)=>['أحد','إثن','ثلا','أرب','خمي','جمع','سبت'][dateFromKey(key).getDay()];
const shortDate=(key)=>`${key.slice(8,10)}/${key.slice(5,7)}`;
function monthMove(first,by){ const d=dateFromKey(first); return dateKey(new Date(d.getFullYear(),d.getMonth()+by,1,12)); }

function PeriodNav({value,prev,next,atLatest,unit}) {
  return <div className="flex flex-wrap items-center justify-between gap-1.5">
    <button type="button" onClick={prev} aria-label={`${unit} اللي فات`} className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-card text-primary-800"><ChevronRight size={17}/></button>
    <span className="text-xs font-bold text-ink" aria-live="polite">{value}</span>
    <button type="button" onClick={next} disabled={atLatest} aria-label={`${unit} اللي بعده`} className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-card text-primary-800 disabled:opacity-40"><ChevronLeft size={17}/></button>
  </div>;
}

function MonthMatrix({data,todayKey}) {
  const [monthOffset,setMonthOffset]=useState(0);
  const scroller=useRef(null);
  const first=monthMove(`${todayKey.slice(0,7)}-01`,monthOffset);
  const d=dateFromKey(first);
  const length=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
  const days=Array.from({length},(_,i)=>shiftDay(first,i));
  const title=d.toLocaleDateString('ar-EG-u-nu-latn',{month:'long',year:'numeric'});
  useEffect(()=>{
    const el=scroller.current;
    if(!el) return;
    el.scrollLeft=0;
    if(monthOffset===0&&el.scrollWidth>el.clientWidth) {
      const cell=el.querySelector('thead th:nth-child(2)');
      if(cell) el.scrollLeft=-Math.max(0,(Number(todayKey.slice(8))-4)*cell.offsetWidth);
    }
  },[first,monthOffset,todayKey,data.habits.length]);
  return <section aria-label="جدول عادات الشهر" className="min-w-0 rounded-2xl border border-line bg-card p-4 shadow-sm">
    <h3 className="mb-2 text-sm font-extrabold text-ink">متابعة العادات خلال الشهر</h3>
    <PeriodNav value={title} unit="الشهر" prev={()=>setMonthOffset(n=>n-1)} next={()=>setMonthOffset(n=>Math.min(0,n+1))} atLatest={monthOffset===0}/>
    {data.habits.length>0?<>
      <div ref={scroller} role="region" aria-label="جدول العادات والأيام، ممكن تسحبه بالعرض" tabIndex={0} className="habit-matrix-scroll mt-3 overflow-x-auto rounded-xl border border-line focus-visible:outline-primary-700">
        <table className="habit-matrix w-full border-separate border-spacing-0 text-center text-[11px]" data-testid="month-matrix">
          <thead><tr><th scope="col" className="habit-matrix-name border-b border-line bg-sand-100 px-2 py-2 text-right font-bold">العادة</th>{days.map(key=><th key={key} scope="col" title={`${dayLabel(key)} ${shortDate(key)}`} className={`border-b border-line px-1 py-2 ${key===todayKey?'bg-primary-100 text-primary-900':'bg-sand-50 text-ink'}`}><span className="sr-only">{dayLabel(key)} </span>{Number(key.slice(8))}</th>)}</tr></thead>
          <tbody>{data.habits.map(habit=><tr key={habit.id}><th scope="row" className="habit-matrix-name break-words border-b border-line bg-card px-2 py-2 text-right font-bold text-ink">{habit.title}</th>{days.map(key=>{
            const log=data.calendarLogs?.[key];
            const done=key<=todayKey&&habitDoneOn(data,habit.id,key);
            const tracked=key<=todayKey&&(done||log?.trackedHabitIds?.includes(habit.id));
            const label=key>todayKey?'يوم لسه مجاش':done?'تمت':tracked?'مش مكتملة':'مفيش تسجيل';
            return <td key={key} title={`${habit.title}: ${label}`} className={`border-b border-line px-0.5 text-center ${key===todayKey?'bg-primary-50':''}`}>
              <span className="sr-only">{label}</span><span aria-hidden="true" className={`mx-auto grid h-6 w-6 place-items-center rounded-md ${done?'bg-primary-700 text-white':tracked?'border border-line-strong bg-card text-ink-muted':'text-ink-muted'}`}>{done?<Check size={13}/>:tracked?'○':key>todayKey?'':'·'}</span>
            </td>;
          })}</tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-ink-muted">✓ تمت · ○ غير مكتملة · النقطة تعني مفيش تسجيل. على الموبايل اسحب يمين وشمال عشان تشوف باقي الأيام، اسم العادة ثابت.</p>
    </>:<p className="mt-3 text-xs text-ink-muted">ضيف أول عادة عشان تشوف متابعتها هنا.</p>}
  </section>;
}

export function PointsDashboard({data,todayKey}) {
  const [weekOffset,setWeekOffset]=useState(0);
  const week=weekKeys(shiftDay(todayKey,7*weekOffset));
  const pointsByDay=week.map((key)=>{
    const day=activity(data,key);
    const hasScoreRecord=Array.isArray(day.habitIds)||Array.isArray(day.taskIds)||day.memory||day.riddle||day.mode==='closed'||day.mode==='light';
    return {key,points:key<=todayKey&&hasScoreRecord?earned(day):null};
  });
  const total=pointsByDay.reduce((sum,row)=>sum+(row.points||0),0);
  const today=earned(activity(data,todayKey));
  return <section aria-label="لوحة النقاط والعادات" className="space-y-3">
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="min-w-0 rounded-2xl border border-primary-200 bg-primary-50 p-4 shadow-sm"><h2 className="flex items-center gap-2 text-sm font-extrabold text-primary-900"><Star size={17}/>النقاط</h2>
        <div className="mt-2"><PeriodNav value={<bdi>{shortDate(week[0])} – {shortDate(week[6])}</bdi>} unit="الأسبوع" prev={()=>setWeekOffset(n=>n-1)} next={()=>setWeekOffset(n=>Math.min(0,n+1))} atLatest={!weekOffset}/></div>
        <div className="mt-2 grid grid-cols-2 gap-3"><div className="rounded-xl bg-card p-3"><div className="text-xs text-ink-muted">النهارده</div><strong data-testid="day-points" className="text-2xl text-ink">{today}</strong></div><div className="rounded-xl bg-card p-3"><div className="text-xs text-ink-muted">الأسبوع {weekOffset?'المختار':'ده'}</div><strong data-testid="week-points" className="text-2xl text-ink">{number(total)}</strong> <small className="block text-ink-muted">الهدف <bdi>{number(WEEK_TARGET)}</bdi></small></div></div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary-100"><div className="h-full rounded-full bg-primary-700" style={{width:`${percent(total,WEEK_TARGET)}%`}}/></div>
        <h3 className="mb-1 mt-3 text-xs font-extrabold text-primary-900">النقاط لكل يوم</h3>
        <div data-testid="daily-points" className="grid grid-cols-7 gap-1">{pointsByDay.map(({key,points})=><div key={key} data-date={key} aria-label={`${dayLabel(key)} ${shortDate(key)}: ${points===null?'مفيش نقاط مسجلة':`${points} نقطة`}`} className="min-w-0 rounded-lg bg-card px-0.5 py-1 text-center"><div className="text-[10px] text-ink-muted">{shortDay(key)}</div><div className="text-sm font-extrabold text-primary-900">{points??'—'}</div></div>)}</div>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted">العادة 10، المهمة 10 (لحد 5 مهام يومياً)، أول تمرين ذاكرة صحيح 25، وأول لغز صحيح 25. الصلوات مش من النقاط.</p>
      </div>
      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm"><h3 className="text-sm font-extrabold text-ink">نسبة التزام العادات في الأسبوع المختار</h3><div className="mt-3 flex gap-1.5"><div className="flex h-28 flex-col justify-between text-[10px] text-ink-muted" dir="ltr" aria-hidden="true"><span>100%</span><span>50%</span><span>0%</span></div><div className="grid min-w-0 flex-1 grid-cols-7 gap-1.5">{week.map((key)=>{const rate=key<=todayKey?habitRate(data,key):null;return <div key={key} className="min-w-0 text-center" aria-label={`${dayLabel(key)}: ${rate===null?'مفيش سجل':`${rate}%`}`}><div className="relative flex h-28 items-end justify-center rounded-md bg-sand-50"><span className="absolute inset-x-0 top-1/2 border-t border-dashed border-line-strong" aria-hidden="true"/>{rate!==null?<div className="z-10 w-3/5 max-w-8 rounded-t-sm bg-primary-600" style={{height:rate?`${rate}%`:'2px'}}/>:<span className="z-10 pb-1 text-ink-muted">·</span>}</div><div className="mt-1 truncate text-[10px] text-ink-muted">{shortDay(key)}</div></div>;})}</div></div><p className="mt-2 text-[11px] text-ink-muted">النقطة الرمادية معناها مفيش نسبة مسجلة، مش صفر.</p></div>
    </div>
    <MonthMatrix data={data} todayKey={todayKey}/>
  </section>;
}
