import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Renderer} from '@openuidev/react-lang'
import {trace,solution,angleDelta} from './optics.js'
import {readProgram,transcribe} from './program.js'
import {openMirror,within} from './window.js'
import {Icon,Mark} from './controls.jsx'
import {Play,library} from './field.jsx'
import {makeSound} from './sound.js'
import dusk from './maps/dusk.json'
import aurora from './maps/aurora.json'
import storm from './maps/storm.json'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/fraunces/index.css'
import './style.css'

const charts=[dusk,aurora,storm].map(doc=>({...doc,board:readProgram(doc.response)}))
const atBoot=()=>{try{
 const source=new URLSearchParams(location.hash.slice(1)).get('route')
 if(source)return {board:readProgram(source),index:-1}
}catch{}return {board:charts[0].board,index:0}}
const first=atBoot()
const wrap=a=>(a%180+180)%180
function Tool({symbol,label,act,selected,children,other=''}) {
  return <button className={'tool '+other} aria-pressed={selected} title={label} aria-label={label} onClick={act}><Icon id={symbol}/>{children}</button>
}
function Sheet({type,close,board,record,apply}){
 const ref=useRef(null)
 const [text,setText]=useState(transcribe(board)),[notice,announce]=useState('')
 useEffect(()=>{const d=ref.current;d.showModal();return()=>d.close()},[])
 const start=()=>{try{apply(readProgram(text));close()}catch(e){announce(e.message)}}
 const copy=async()=>{try{const u=new URL(location.href);u.hash=new URLSearchParams({route:transcribe(readProgram(text))});await navigator.clipboard.writeText(u.href);announce('Link copied. The route travels inside the URL.')}catch{announce('Check the program or copy it by hand.')}}
 function remix(){
   const b=readProgram(charts[Math.floor(Math.random()*3)].response)
   b.name=['Little Sound','Herring Bay','West Point','Night Crossing','Salt Island'][Math.floor(Math.random()*5)]
   b.color=['gold','ice','rose'][Math.floor(Math.random()*3)]
   b.mirrors=b.mirrors.map(m=>({...m,y:145+Math.round(Math.random()*340),angle:Math.floor(Math.random()*180)}))
   setText(transcribe(b));announce('Remixed locally. Choose Play route to try it.')
 }
 return <dialog ref={ref} onCancel={close} className="sheet" aria-label={type==='code'?'OpenUI workshop':'How to play'} onClick={e=>{if(e.target===ref.current) close()}}>
  <section><div className="between"><div className="sigil"><Mark/>Windowlight</div><Tool symbol="close" label="Close" act={close}/></div>
  {type==='code'?<>
   <h2>Make a crossing</h2>
   <p>These are the OpenUI instructions running the harbor. Each Mirror is a control you can lift into its own window.</p>
   <textarea aria-label="OpenUI Lang program" spellCheck={false} rows={7} value={text} onChange={e=>{setText(e.target.value);announce('')}}/>
   <p className="details">Mirror(number, x, y, angle). Use x 210–935, y 125–530, angles 0–179°. Light can be gold, ice or rose. Choose dusk, aurora or storm.</p>
   {record&&<details><summary>Original model reply · {record.model}</summary><p>{record.request.prompt.split('\n')[0]}</p><pre>{record.response}</pre><p>A recorded local model reply seeds this crossing. The positions above reflect your moves. The browser runs each edit with OpenUI Lang.</p></details>}
   {notice&&<p role="status">{notice}</p>}
   <div className="actions"><button className="primary" onClick={start}>Play route <Icon id="next"/></button><button onClick={remix}><Icon id="dice"/>Remix</button><button onClick={copy}>Copy link</button></div>
  </>:<>
   <h2>Bring the boat home</h2>
   <p>Steer the light from the pier through each mirror in order. Catch it in the glass at the top of the lighthouse.</p>
   <ol><li><b>Turn.</b> Drag a mirror sideways, or tap to turn five degrees. The arrow keys make fine adjustments.</li>
   <li><b>Move.</b> Choose Move and drag the mirror itself. The lamp follows the first mirror. Mirrors stay in order.</li>
   <li><b>Split.</b> On desktop, select a mirror and lift it out. Drag the new window by its title bar. Try raising it until the ray hits the tower. Close it to dock it again.</li></ol>
   <p>Leave both windows on the same display at the same zoom. If your browser opens a tab or blocks the window, use Move instead.</p>
   <button className="primary" onClick={close}>Back to the harbor</button>
  </>}
  </section>
 </dialog>
}

function App(){
 const [initial,setInitial]=useState(first.board),[board,setBoard]=useState(first.board)
 const [index,setIndex]=useState(first.index),[mode,setMode]=useState('turn'),[focus,choose]=useState(0)
 const [sheet,show]=useState(''),[sound,setSound]=useState(false),[touched,touch]=useState(false),[hint,toggleHint]=useState(false)
 const [popup,setPopup]=useState(null),[notice,notify]=useState(''),[complete,setComplete]=useState(()=>{
  try{const x=JSON.parse(localStorage.getItem('wl-cleared'));return Array.isArray(x)?x:[]}catch{return []}
 })
 const audio=useRef(null),frame=useRef(null),lastTick=useRef(0),winTimeout=useRef(null)
 if(!audio.current)audio.current=makeSound()
 const result=trace(board.mirrors),prev=useRef(result),doc=transcribe(board)
 const [won,celebrate]=useState(false)
 const change=(i,patch)=>{
  if('angle' in patch&&performance.now()-lastTick.current>90){audio.current.play('tick',i);lastTick.current=performance.now()}
  touch(true);notify('')
  setBoard(b=>{
   const mirrors=b.mirrors.map((m,k)=>i===k?{...m,...('angle' in patch?{angle:wrap(Math.round(patch.angle))}:within({...m,...patch},b.mirrors,i))}:m)
   return {...b,mirrors}
  })
 }
 function dock(){
   if(popup&&!popup.child.closed)popup.child.close()
   setPopup(null)
 }
 function lift(){
  if(popup){dock();return}
  let p=null
  try{p=openMirror(frame.current.getBoundingClientRect(),board.mirrors[focus])}catch{}
  if(!p){setMode('move');notify('Window blocked. Drag the mirror here instead.');return}
  setPopup(p);notify('');touch(true);audio.current.play('lift',focus)
 }
 function reset(b=initial,k=index){
  dock();setBoard(b);setInitial(b);setIndex(k);touch(false);choose(0);setMode('turn');toggleHint(false);notify('');celebrate(false)
  prev.current=trace(b.mirrors);audio.current.play('start',0)
  if(location.hash)history.replaceState(null,'',location.pathname+location.search)
 }
 function to(k){reset(charts[k].board,k)}
 useEffect(()=>{
   if(!popup)return
  const exit=()=>{if(!popup.child.closed)popup.child.close()}
   const check=setTimeout(()=>{
     if(!popup.child.closed&&popup.child.innerWidth>560 && popup.child.innerWidth>=innerWidth-30){
       dock();setMode('move');notify('This browser opened a tab. Move the mirror here instead.')
     }
   },500)
  window.addEventListener('pagehide',exit)
   return ()=>{clearTimeout(check);window.removeEventListener('pagehide',exit)}
 },[popup])
 useEffect(()=>{
   const prior=prev.current
   if(result.hits>prior.hits){audio.current.play('link',result.hits-1);if(!popup)choose(result.hits-1)}
   if(result.hits<prior.hits)audio.current.play('lost',result.hits)
   prev.current=result
 },[result.hits])
 useEffect(()=>{
   if(!result.won){celebrate(false);return}
   winTimeout.current=setTimeout(()=>{
     celebrate(true);audio.current.play('win',result.hits);toggleHint(false)
     if(index>=0)setComplete(old=>{
       const next=Array.from(new Set([...old,index]))
       try{localStorage.setItem('wl-cleared',JSON.stringify(next))}catch{}
       return next
     })
   },330)
   return ()=>clearTimeout(winTimeout.current)
 },[result.won,index])
 function toggleAudio(){audio.current.set(!sound);if(!sound)audio.current.play('start');setSound(!sound)}
 const g={board,change,choose,focus,popup,dock,frame,mode,result,hint}
 const crowded=board.mirrors.some(m=>m.x<590&&m.y<211)
 const nextMirror=result.hits-1,delta=angleDelta(board.mirrors[nextMirror].angle,solution(board.mirrors)[nextMirror])
 const line=won?'The boat is heading home.':notice||(popup?'Drag the new window by its title bar.':hint?'Turn mirror '+(nextMirror+1)+' '+Math.abs(Math.round(delta))+'° '+(delta>0?'clockwise.':'counterclockwise.'):mode==='turn'?'Drag the mirror sideways to aim the light.':'Drag a mirror across the sky to steer the beam.')
 return <div className="wrap">
   <header className="bar"><div className="sigil"><Mark/>Windowlight</div>
    <div className="tools">
     <Tool symbol="gear" label="Edit OpenUI program" act={()=>show('code')} other="editor">OpenUI</Tool>
     <Tool symbol={sound?'sound':'muted'} label={sound?'Mute sound':'Enable sound'} act={toggleAudio} selected={sound}/>
     <Tool symbol="help" label="How to play" act={()=>show('help')}/>
    </div>
   </header>
   <div className="stage">
    <Play.Provider value={g}><Renderer library={library} response={doc} isStreaming={false}/></Play.Provider>
    <div className={'intro'+(crowded?' compact':'')}><div className="kicker">{index<0?'Custom crossing':'Crossing '+(index+1)+' of 3'}</div><h1>{won?'Light restored':board.name}</h1>
     <p role="status">{line}</p>
    </div>
    {!touched&&!won&&index===0&&<div className="hintmark"><Icon id="turn" size={16}/>Turn me</div>}
    <div className="stage-controls">
     <div className="pair">{['turn','move'].map(k=><Tool key={k} symbol={k} label={k==='move'?'Move mirrors':'Turn mirrors'} selected={mode===k} act={()=>{setMode(k);notify('')}}>{k==='move'?'Move':'Turn'}</Tool>)}</div>
     {won?<button className="primary next" onClick={()=>to((index+1)%3)}>{index===2?'Play again':'Next crossing'} <Icon id="next"/></button>:
     <button className="primary lift" onClick={lift}><Icon id={popup?'dock':'lift'} size={18}/>{popup?'Dock mirror':'Lift mirror into a window'}</button>}
     {!won&&<button className="primary mobile-action" onClick={()=>{choose(nextMirror);change(nextMirror,{angle:board.mirrors[nextMirror].angle+(delta>0?1:-1)})}}><Icon id="turn" size={18}/>Nudge mirror {nextMirror+1} into place</button>}
     <div className="tools help">
      <Tool symbol="hint" label="Show angle hint" act={()=>{notify('');toggleHint(!hint)}} selected={hint}/>
      <Tool symbol="reset" label="Reset crossing" act={()=>reset()}/>
     </div>
    </div>
   </div>
   <footer><nav aria-label="Choose a crossing">{charts.map(({board:b},k)=><button key={k} aria-current={k===index?'step':undefined} onClick={()=>to(k)}>
    <span>{complete.includes(k)?<Icon id="check" size={15}/>:'0'+(k+1)}</span>{b.name}</button>)}</nav>
    <div className="maker">By <a href="https://github.com/OthmanAdi" target="_blank" rel="noreferrer">Othman Adi</a></div>
   </footer>
   {sheet&&<Sheet type={sheet} close={()=>show('')} board={board} record={charts[index]} apply={b=>reset(b,-1)}/>}
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
