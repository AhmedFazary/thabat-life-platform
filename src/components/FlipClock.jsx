import React, {useEffect, useRef, useState} from 'react';
import {Maximize2, X} from 'lucide-react';
import {createPortal} from 'react-dom';
import {useLanguage} from '../i18n';

const pad=(n)=>String(n).padStart(2,'0');
const getTime=(now)=>({hh:pad(now.getHours()%12||12),mm:pad(now.getMinutes()),ss:pad(now.getSeconds()),pm:now.getHours()>=12?'pm':'am'});
const nativeElement=()=>document.fullscreenElement || document.webkitFullscreenElement;

export default function FlipClock({now, gregorian, hijri, weekday,beforeOpen}) {
  const {t,dir}=useLanguage();
  const [open,setOpen]=useState(false);
  const trigger=useRef(null);
  const overlay=useRef(null);
  const closeButton=useRef(null);
  const {hh,mm,ss,pm}=getTime(now);
  const pmText=t(pm==='pm'?'time.pm':'time.am');
  const label=`${hh}:${mm}:${ss} ${pmText}`;
  function openClock() {
    const el=overlay.current;
    if (!el) return;
    beforeOpen?.();
    el.hidden=false;
    setOpen(true);
    try {
      const request=el.requestFullscreen || el.webkitRequestFullscreen;
      if (request) Promise.resolve(request.call(el)).catch(()=>{}); // العرض داخل الصفحة موجود بالفعل
    } catch { /* fallback is already visible */ }
  }
  async function closeClock() {
    if (nativeElement()===overlay.current) {
      try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* still close in-app */ }
    }
    setOpen(false);
  }
  useEffect(()=>{
    if(!open) return;
    const overflow=document.body.style.overflow;
    const root=document.getElementById('root');
    const priorInert=root?.inert;
    document.body.style.overflow='hidden';
    closeButton.current?.focus({preventScroll:true});
    if(root) root.inert=true;
    let entered=nativeElement()===overlay.current;
    const changed=()=>{ if(nativeElement()===overlay.current) entered=true; else if(entered) setOpen(false); };
    const keys=(e)=>{
      if(e.key==='Escape'&&!nativeElement()) {e.preventDefault();setOpen(false);}
      if(e.key==='Tab') {e.preventDefault();closeButton.current?.focus();}
    };
    document.addEventListener('fullscreenchange',changed);
    document.addEventListener('webkitfullscreenchange',changed);
    document.addEventListener('keydown',keys);
    return ()=>{
      document.body.style.overflow=overflow;
      if(root) root.inert=priorInert;
      document.removeEventListener('fullscreenchange',changed);
      document.removeEventListener('webkitfullscreenchange',changed);
      document.removeEventListener('keydown',keys);
      trigger.current?.focus({preventScroll:true});
    };
  },[open]);
  return <>
    <button ref={trigger} type="button" className="flip-mini" dir="ltr" onClick={openClock} aria-haspopup="dialog" aria-label={t('flip.open')}>
      <span className="sr-only">{label}</span><span aria-hidden="true" className="flip-mini-tile">{hh}</span><span aria-hidden="true">:</span><span aria-hidden="true" className="flip-mini-tile">{mm}</span><span aria-hidden="true" className="flip-mini-seconds">{ss}</span><span aria-hidden="true">{pm}</span><Maximize2 aria-hidden="true" size={12}/>
    </button>
    {createPortal(<div ref={overlay} hidden={!open} className="flip-screen" role="dialog" aria-modal="true" aria-label={t('flip.dialog')} dir="ltr">
      {open && <>
        <button type="button" ref={closeButton} className="flip-close" onClick={closeClock} aria-label={t('flip.close')}><X size={22}/></button>
        <div className="flip-date" dir={dir}><span>{weekday}</span> <span aria-hidden="true">·</span> <bdi dir="ltr">{gregorian}</bdi></div>
        <div className="sr-only">{label}</div>
        <div className="flip-pair" aria-hidden="true">
          <div className="flip-tile"><span key={`h${hh}`} className="flip-digit">{hh}</span><span className="flip-period">{pmText}</span></div>
          <span className="flip-colon">:</span>
          <div className="flip-tile"><span key={`m${mm}`} className="flip-digit">{mm}</span><span className="flip-seconds">{ss}</span></div>
        </div>
        {hijri && <div className="flip-date" dir={dir}>{hijri}</div>}
      </>}
    </div>,document.body)}
  </>;
}
