// Coordinates are in screen CSS pixels. The two viewports can have different
// browser chrome, so measure each inset independently. See README for zoom limits.
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
export function origin(w){
  const inset=Math.max(0,(w.outerWidth-w.innerWidth)/2)
  return {x:w.screenX+inset,y:w.screenY+Math.max(0,w.outerHeight-w.innerHeight-inset)}
}
export function subpoint(parent,child,frame){
  const a=origin(parent),b=origin(child)
  return {x:(b.x+child.innerWidth/2-a.x-frame.left)*1200/frame.width,
    y:(b.y+child.innerHeight/2-a.y-frame.top)*700/frame.height}
}
export function bounds(ms,i){
  return [i ? ms[i-1].x+145:210,i<ms.length-1 ? ms[i+1].x-145:935]
}
export function within(p,ms,i){
  const [a,b]=bounds(ms,i)
  return {x:Math.round(clamp(p.x,a,b)),y:Math.round(clamp(p.y,125,530))}
}
export function openMirror(frame,mirror){
  const old=origin(window)
  const width=254,height=260
  const centerX=old.x+frame.left+mirror.x*frame.width/1200
  const centerY=old.y+frame.top+mirror.y*frame.height/700
  const x=centerX-width/2-7
  const y=centerY-height/2-65
  const opts='popup=yes,width='+width+',height='+height+',left='+Math.round(x)+',top='+Math.round(y)
  const child=window.open('','_blank',opts)
  if(!child)return null
  const d=child.document
  d.title='Drag to steer • Windowlight'
  d.documentElement.lang='en'
  d.body.className='satellite'
  for(const node of document.querySelectorAll('style, link[rel="stylesheet"], link[rel="icon"]')){
    const sheet=node.cloneNode(true)
    if(node.href)sheet.href=node.href
    d.head.append(sheet)
  }
  const mount=d.createElement('main')
  mount.id='relay'
  d.body.append(mount)
  // Place the *glass*, rather than the top-left corner of the title bar,
  // over the original pivot. Never adjust a tab that opened at full size.
  return {child,mount,index:mirror.id-1,centerX,centerY}
}
