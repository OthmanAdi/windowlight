import React,{useEffect,useRef,useContext,createContext,useLayoutEffect} from 'react'
import {createPortal} from 'react-dom'
import {SOURCE,GOAL,trace,solution} from './optics.js'
import {subpoint,within,origin} from './window.js'
import {paint,tints,ray} from './illustration.js'
import {Icon,Dial} from './controls.jsx'
import {makeLibrary} from './program.js'

export const Play=createContext(null)
const pos=m=>({left:m.x/12+'%',top:m.y/7+'%'})
export function Harbor({props,renderNode}) {
  const {frame,board,result}=useContext(Play)
  const canvas=useRef(null)
  const live=useRef()
  live.current={board,result}
  useEffect(()=>{
    const c=canvas.current
    const ctx=c.getContext('2d',{alpha:false})
    let af,last=-100,brightness=0,stopped=false,prev
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    function loop(ms) {
      if(stopped)return
      af=requestAnimationFrame(loop)
      let {board,result}=live.current
      const w=Math.min(2400,Math.max(900,Math.round(c.clientWidth*Math.min(devicePixelRatio,2))))
      const change=w!==c.width
      if(change){ c.width=w;c.height=Math.round(w*7/12) }
      if(!change&&prev===board&&(mq.matches||ms-last<1000/48))return
      prev=board;last=ms
      brightness=mq.matches?Number(result.won):brightness+(Number(result.won)-brightness)*.09
      ctx.setTransform(w/1200,0,0,c.height/700,0,0)
      paint(ctx,mq.matches?0:ms*.001,board,brightness)
    }
    loop(performance.now())
    return ()=>{stopped=true;cancelAnimationFrame(af)}
  },[])
  return <section className={'field '+props.theme+(result.won?' awake':'')} ref={frame} aria-label={board.name+' lighthouse puzzle'}>
    <canvas ref={canvas} aria-hidden="true"/>
    {renderNode(props.items)}
  </section>
}

function Beacon({props}) {
  return <span aria-label={props.color+' light source'} className="origin" style={pos(SOURCE)} />
}
function Tower(){
  const {result}=useContext(Play)
  return <div className={'target'+(result.won?' on':'')} style={pos(GOAL)} aria-label={result.won?'The lighthouse is lit':'Aim here'}>
    <i/><span>{result.won?'Lit':'Aim here'}</span>
  </div>
}
function Mirror({props}){
  const g=useContext(Play)
  const i=props.id-1,m=g.board.mirrors[i]
  if(!m)return null
  const raised=g.popup?.index===i
  const opts={i,m,hot:g.result.hits>i,onChange:g.change,choose:g.choose,active:g.focus===i,frame:g.frame,hint:g.hint&&g.result.hits-1===i?solution(g.board.mirrors)[i]:null}
  if(!raised)return <Dial {...opts} mode={g.mode}/>
  return <><span className="anchor" style={pos(m)}>{props.id}</span>{createPortal(<Relay api={g} opts={opts}/>,g.popup.mount)}</>
}

function Relay({api:g,opts}){
  const pane=useRef(null),active=useRef()
  active.current=g
  useLayoutEffect(()=>{
    const {popup}=g
    const {child,index}=popup
    const cn=pane.current,ctx=cn.getContext('2d')
    let raf=0,stopped=false,p=null,frames=0
    const closed=()=>{if(!stopped){stopped=true;active.current.dock()}}
    const loop=t=>{
      if(stopped)return
      if(child.closed||!active.current.frame.current){closed();return}
      const {board,frame,result,change}=active.current
      const rect=frame.current.getBoundingClientRect()
      const m=board.mirrors[index]
      frames++
      if(frames===3&&child.innerWidth>0&&child.innerWidth<520){
        const b=origin(child)
        const left=popup.centerX-child.innerWidth/2-(b.x-child.screenX)
        const top=popup.centerY-child.innerHeight/2-(b.y-child.screenY)
        child.moveTo(Math.round(left),Math.round(top))
      }
      const raw=frames<6?m:subpoint(window,child,rect)
      const location=within(raw,board.mirrors,index)
      if(!p||location.x!==p.x||location.y!==p.y){
        p=location
        if(m.x!==p.x||m.y!==p.y)change(index,p)
      }
      const w=child.innerWidth,h=child.innerHeight,d=Math.min(2,child.devicePixelRatio)
      if(cn.width!==Math.round(w*d)||cn.height!==Math.round(h*d)){cn.width=Math.round(w*d);cn.height=Math.round(h*d)}
      ctx.setTransform(d,0,0,d,w*d/2,h*d/2)
      ctx.fillStyle='#0a1a2c';ctx.fillRect(-w/2,-h/2,w,h)
      const scale=rect.width/1200
      const parentCanvas=frame.current.querySelector('canvas')
      if(parentCanvas)ctx.drawImage(parentCanvas,-m.x*scale,-m.y*scale,rect.width,rect.height)
      ctx.fillStyle='#07172b59';ctx.fillRect(-w/2,-h/2,w,h)
      if(result.hits>index){
        const path=result.points
        for(const target of [path[index],path[index+2]]) if(target)
          ray(ctx,{x:0,y:0},{x:(target.x-m.x)*scale,y:(target.y-m.y)*scale},tints[board.color],t*.001)
      }
      raf=window.requestAnimationFrame(loop)
    }
    child.addEventListener('pagehide',closed)
    raf=window.requestAnimationFrame(loop)
    return ()=>{stopped=true;window.cancelAnimationFrame(raf);child.removeEventListener('pagehide',closed)}
  },[g.popup])
  return <div className="relay">
    <canvas ref={pane} aria-hidden="true"/><strong>{g.result.won?'Light restored':'Move this window'}</strong>
    <Dial {...opts} mode="turn" external/>
    <button className="recall" onClick={g.dock}><Icon id="dock" size={16}/>Dock mirror</button>
  </div>
}
export const library=makeLibrary({Harbor,Mirror,Beacon,Tower})
