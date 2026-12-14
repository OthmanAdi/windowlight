import React,{useRef} from 'react'

const lines={
  next:'M5 12h14m-6-6 6 6-6 6',prev:'M19 12H5m6-6-6 6 6 6',
  sound:'M4 10v4m4-8v12m4-16v20m4-15v10m4-7v4',
  muted:'M4 10v4m4-8v12m4-14v16m4-11 5 6m0-6-5 6',
  reset:'M4 11a8 8 0 1 1 2.4 7M4 5v6h6',
  gear:'M8 5 2 12l6 7m8-14 6 7-6 7M14 4l-4 16',
  help:'M9 8a3.3 3.3 0 1 1 5 3c-1.6 1-2 2-2 3m0 3v.2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  lift:'M13 3h8v8m0-8L10 14m0-9H4v15h15v-6',
  dock:'M4 4v7h7M4 11l7-7m4 1h5v15H4v-5',
  close:'M6 6l12 12M6 18 18 6',
  hint:'M9 18H15m-5 3h4M8 15c0-2-3-3-3-7a7 7 0 0 1 14 0c0 4-3 5-3 7',
  check:'M5 13l4 4L20 6',
  turn:'M19 6a9 9 0 1 0 2 9M19 2v5h-5',
  move:'M12 2v20M2 12h20m-3-3 3 3-3 3M5 9l-3 3 3 3M9 5l3-3 3 3M9 19l3 3 3-3',
  dice:'M3 3h18v18H3zM7 7h.1M7 17h.1M12 12h.1M17 7h.1M17 17h.1',
  sun:'M2 12h3m14 0h3m-10 7v3m0-20v3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0'
}
export function Icon({id,size=20}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round"><path d={lines[id]}/></svg>}
export function Mark(){return <svg aria-hidden="true" viewBox="0 0 46 46" width="40" height="40" fill="none">
  <path d="M22 1l2.4 17L45 22 24.4 24.5 22 44 19 24.5 1 22l18-4Z" fill="currentColor"/>
  <circle cx="22" cy="22" r="15.3" stroke="currentColor" strokeDasharray="1 3" strokeWidth="2"/><circle cx="22" cy="22" r="4" fill="var(--night)"/></svg>}
export function Dial({m,i,hot,onChange,mode='turn',active,choose,frame,external=false,hint}){
  const drag=useRef(null)
  const turn=(d)=>onChange(i,{angle:m.angle+d})
  const press=e=>{
    if(e.button!==0)return
    choose(i)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,...{mx:m.x,my:m.y,a:m.angle},moved:false,mode:e.shiftKey&&!external?'move':mode}
  }
  const move=e=>{
    const d=drag.current
    if(!d)return
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(Math.hypot(dx,dy)<3&&!d.moved)return
    d.moved=true
    const bounds=frame.current.getBoundingClientRect()
    if(d.mode==='move'&&!external)onChange(i,{x:d.mx+dx*1200/bounds.width,y:d.my+dy*700/bounds.height})
    else onChange(i,{angle:d.a+(dx-dy)*.34})
  }
  const release=e=>{
    if(drag.current&&!drag.current.moved&&drag.current.mode==='turn')turn(5)
    drag.current=null
  }
  const keys=e=>{
    const dir={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key]
    if(!dir)return
    e.preventDefault();e.stopPropagation()
    if(mode==='move'&&!external) onChange(i,e.key==='ArrowRight'||e.key==='ArrowLeft'?{x:m.x+dir*6}:{y:m.y-dir*6})
    else turn(dir*(e.shiftKey?5:1))
  }
  return <button type="button" className={'dial'+(hot?' hot':'')+(active?' active':'')+(external?' lifted':'')+' '+mode}
    style={external?{}:{left:(m.x/12)+'%',top:(m.y/7)+'%'}} aria-label={'Mirror '+(i+1)+' at '+Math.round(m.angle)+' degrees. '+(mode==='turn'?'Drag horizontally to turn or use arrow keys.':'Drag to reposition.')}
    onPointerDown={press} onPointerMove={move} onPointerUp={release} onPointerCancel={()=>drag.current=null}
    onLostPointerCapture={()=>drag.current=null} onKeyDown={keys} onFocus={()=>choose(i)} onClick={e=>{if(e.detail===0)turn(5)}}>
    <svg aria-hidden="true" viewBox="-58 -58 116 116" className="rim">
      <circle r="50" fill="var(--glass)" stroke="currentColor" strokeWidth=".9"/>
      <circle r="39" fill="none" stroke="currentColor" strokeWidth=".9" opacity=".53"/>
      {Array.from({length:48},(_,k)=><path key={k} d={'M0 -47v'+(k%6?3:7)} transform={'rotate('+7.5*k+')'} stroke="currentColor" opacity={k%6?'.65':'1'} strokeWidth={k%6?1:1.75}/>)}
      {hint!=null&&<path d="M-38 0h76" stroke="var(--white)" strokeWidth="3" strokeDasharray="4 4" transform={'rotate('+hint+')'}/>}
      <g transform={'rotate('+m.angle+')'}><path d="M-37 0H37" stroke="currentColor" strokeWidth="9" strokeLinecap="round"/><path d="M-36 0H36" stroke="var(--white)" strokeWidth="4" strokeLinecap="round"/>
      <path d="M-54 0l6-3v6ZM54 0l-6-3v6Z" fill="currentColor"/></g>
      <circle r="5" fill="var(--night)" stroke="currentColor" strokeWidth="2.5"/><circle r="1.9" fill="currentColor"/>
    </svg>
    <span className="angle">{String(i+1).padStart(2,'0')} / {Math.round(m.angle)}°</span>
  </button>
}
