import React, {useEffect, useRef, useState} from 'react';
import {Volume2, VolumeX} from 'lucide-react';
import {playFocusTick} from '../lib/focusTick';
import {useLanguage} from '../i18n';

const TICK_KEY='masar-focus-tick';
export default function FocusFace({seconds,minutes,running}) {
  const {t}=useLanguage();
  const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(TICK_KEY)==='1'}catch{return false}});
  const audio=useRef(null);
  const clockMark=useRef(null);
  const lastSecond=useRef(seconds);
  const unlock=()=>{
    try {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(!Audio) return;
      if(!audio.current) audio.current=new Audio();
      if(audio.current.state==='suspended') audio.current.resume().catch(()=>{});
    } catch{/* browser refused audio */}
  };
  const toggle=()=>{
    if(!enabled) unlock();
    setEnabled(!enabled);
    try{localStorage.setItem(TICK_KEY,enabled?'0':'1')}catch{/* browser storage not available */}
  };
  useEffect(()=>{
    if(!enabled) return;
    // Browser may suspend sound until this view sees a user gesture.
    const resume=()=>{ if(clockMark.current) unlock(); };
    document.addEventListener('pointerdown',resume);
    document.addEventListener('keydown',resume);
    return ()=>{document.removeEventListener('pointerdown',resume);document.removeEventListener('keydown',resume);};
  },[enabled]);
  useEffect(()=>{
    const elapsed=seconds<lastSecond.current;
    lastSecond.current=seconds;
    if(elapsed&&enabled&&running&&document.visibilityState==='visible') {
      try{playFocusTick(audio.current, seconds % 2)}catch{/* clock still runs */}
    }
  },[seconds,enabled,running]);
  useEffect(()=>()=>{ const ctx=audio.current; audio.current=null; if(ctx && ctx.state!=='closed') ctx.close().catch(()=>{}); },[]);
  const fraction=Math.max(0,Math.min(1,seconds/(minutes*60||1)));
  const hand=(1-fraction)*360;
  return <div ref={clockMark} className="space-y-1">
    <svg viewBox="0 0 200 200" aria-hidden="true" className="mx-auto block w-40 max-w-full sm:w-44">
      <circle cx="100" cy="100" r="93" fill="#f7f4ee" stroke="#dbd4c6" strokeWidth="2"/>
      <circle cx="100" cy="100" r="86" fill="none" stroke="#e8e2d5" strokeWidth="3"/>
      <circle cx="100" cy="100" r="86" fill="none" stroke="#63734f" strokeWidth="3" pathLength="100" strokeDasharray={`${100*fraction} 100`} transform="rotate(-90 100 100)"/>
      {Array.from({length:60},(_,i)=><line key={i} x1="100" y1={i%5===0?22:26} x2="100" y2="31" stroke={i%5===0?'#6b665a':'#bdb3a1'} strokeWidth={i%5===0?1.5:1} transform={`rotate(${i*6} 100 100)`}/>)}
      {[[100,49,'12'],[155,104,'3'],[100,158,'6'],[45,104,'9']].map(([x,y,label])=><text key={label} x={x} y={y} textAnchor="middle" fontSize="12" fontWeight="700" fill="#4e4b42">{label}</text>)}
      <line x1="100" y1="111" x2="100" y2="42" stroke="#667650" strokeWidth="4" strokeLinecap="round" transform={`rotate(${hand} 100 100)`}/>
      <line x1="100" y1="108" x2="100" y2="35" stroke="#9a704b" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${(60-seconds%60)%60*6} 100 100)`}/>
      <circle cx="100" cy="100" r="5" fill="#4f603e"/>
    </svg>
    <button type="button" role="switch" aria-label={t('focus.tickAria')} aria-checked={enabled} className="mx-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-line-strong bg-sand-50 px-3 text-xs font-bold text-ink" onClick={toggle}>{enabled?<Volume2 size={15}/>:<VolumeX size={15}/>}{t('focus.tick')} {enabled?t('focus.tickOn'):t('focus.tickOff')}</button>
  </div>;
}
