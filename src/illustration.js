import {paintSea} from './sea.js'
import {GOAL,SOURCE,trace} from './optics.js'

const {sin,cos,PI}=Math
const TAU=2*PI
export const tints={gold:['#fee984','#ffab46','#fffde3'],ice:['#8bf9ff','#48aefc','#f0ffff'],rose:['#ffacc0','#ff667d','#fff3e4']}
const poly=(c,pts,col)=>{
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()
}
function line(c,a,b,x,y,width,color){
  c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function oval(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill()}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function glow(c,x,y,r,col,a){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(.24,col+'88');g.addColorStop(1,col+'00')
  c.save();c.globalAlpha=a;c.globalCompositeOperation='lighter';box(c,x-r,y-r,2*r,2*r,g);c.restore()
}
function pole(c,x,y,h,s){
  line(c,x,y,x,y-h,s*2.7,'#091829')
  poly(c,[x,y-h,x-8*s,y-h+1,x-21*s,y-h-2,x-30*s,y-h+4,x-18*s,y-h+5,x-8*s,y-h+9,x,y-h+8],'#ef7049')
}
function rocks(c) {
  poly(c,[910,591,941,567,962,562,980,520,1005,513,1030,480,1084,457,1135,472,1200,443,1200,700,1105,701,1076,651,1030,646,1010,616,970,610],'#101f31')
  poly(c,[930,578,982,520,1008,513,1032,474,1105,450,1174,460,1200,434,1200,552,1153,547,1117,512,1059,536,1031,562,1005,561,985,585],'#254052')
  poly(c,[1135,471,1112,505,1157,530,1166,519,1200,516,1200,454],'#152537')
  poly(c,[972,548,990,520,1011,519,1000,556,976,566],'#415062')
  poly(c,[1020,501,1038,479,1064,474,1040,512,1010,531],'#694c54')
  poly(c,[1007,611,1057,565,1095,557,1112,588,1165,602,1200,568,1200,700,966,700,972,637],'#09182a')
  poly(c,[1200,489,1164,531,1175,574,1200,566],'#060f20')
  for(let i=0;i<17;i++){
    const x=942+i*17,y=591+sin(i*17)*11+Math.max(0,i-5)*7
    poly(c,[x-24,y+4,x-9,y-9,x+9,y-14,x+23,y+5],i%3?'#0c2032':'#172a3e')
    line(c,x-28,y+6,x+16,y+6,.9,'#94dae948')
  }
}
function tower(c,t,p,color){
  rocks(c)
  c.save();c.translate(GOAL.x,GOAL.y)
  const dark='#091d2f',edge='#111c2c',cream='#eed7a9'
  // Lightkeeper's cottage and a winding parapet on the cliff.
  for(let i=0;i<=7;i++){const x=-118+i*13,y=233-i*6
    line(c,x,y,x,y-14,2,dark);line(c,x,y-10,x+13,y-16,1.3,dark)}
  box(c,36,142,77,34,'#863d36');box(c,45,138,29,39,'#dbc5a0')
  poly(c,[34,145,57,122,103,122,124,145],'#0c1a2e')
  box(c,92,112,7,18,dark);box(c,51,150,9,26,dark)
  for(const x of [67,81,98]){box(c,x,149,7,10,'#ffc980');glow(c,x+3,154,16,'#ffb452',.35)}
  pole(c,122,158,78,.75)
  const surface=c.createLinearGradient(-38,0,37,0)
  ;['#d3855c','#ffe2ab','#dfc8a9','#8b8b8c','#455568','#1e3346'].forEach((col,i)=>surface.addColorStop(i/5,col))
  poly(c,[-22,31,22,31,40,183,-40,183],surface)
  for(const [a,b] of [[56,88],[124,157]]){
    const l=22+(a-31)*.118,u=22+(b-31)*.118
    poly(c,[-l,a,l,a,u,b,-u,b],'#b94236')
    poly(c,[-l,a,-9,a,-11,b,-u,b],'#ee6746')
    poly(c,[6,a,l,a,u,b,6,b],'#7c3236')
    poly(c,[14,a,l,a,u,b,19,b],'#402a3a')
  }
  for(const y of [45,103,138]){box(c,-10,y-4,9,15,dark);box(c,-9,y-3,6,9,p>.5?'#ffcd72':'#425764');line(c,-11,y+11,1,y+11,2,cream)}
  box(c,-41,173,82,12,'#233348')
  box(c,-47,184,94,5,edge)
  box(c,-15,157,14,23,edge);oval(c,-8,158,7,6,edge)
  for(const x of [-23,-14,0,14,23])line(c,x,15,x*.87,35,3,edge)
  box(c,-33,17,66,8,dark);box(c,-25,15,50,3,cream)
  for(let i=-3;i<=3;i++)line(c,i*11,4,i*11,20,1.5,edge)
  line(c,-33,5,33,5,1.5,edge)
  box(c,-21,-17,42,33,'#0c2135')
  box(c,-17,-14,34,27,p>.01?color[0]:'#385364')
  for(const x of [-19,-10,10,19])line(c,x,-16,x,15,2,dark)
  box(c,-26,-20,52,5,edge)
  poly(c,[-25,-20,-6,-37,6,-37,25,-20],'#a64339')
  poly(c,[-25,-20,-6,-37,1,-37,-11,-20],'#fa9256')
  poly(c,[12,-20,1,-37,6,-37,25,-20],'#401f34')
  line(c,0,-36,0,-62,2,edge);oval(c,0,-42,4,4,'#c38b4c')
  if(p>0){
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=p*.5
    const g=c.createLinearGradient(-600,0,0,0)
    g.addColorStop(0,color[1]+'00');g.addColorStop(1,color[0]+'dd')
    let h=Math.sin(t*.9)*105
    poly(c,[0,9,-720,h+100,-720,h-100,0,-9],g)
    c.restore();glow(c,0,0,167,color[1],p*.7);glow(c,0,0,52,color[0],p)
  }
  c.restore()
}

function pier(c,t,color){
  c.save();c.translate(SOURCE.x,SOURCE.y)
  const rail='#0b1c2a'
  poly(c,[-104,63,12,56,39,69,55,96,81,106,108,175,148,185,160,262,-104,262],'#0b192c')
  poly(c,[-104,54,-10,52,36,65,56,94,6,78,-15,103,-75,124,-104,183],'#303d4b')
  poly(c,[9,67,61,89,82,125,48,119],'#202f40')
  poly(c,[-104,74,-67,87,-42,155,25,158,46,226,79,250,-104,250],'#061323')
  for(const x of [-96,-60,-20,17]){line(c,x,48,x,75,6,rail);line(c,x-2,45,x-2,49,6,'#a07249')}
  line(c,-104,48,31,48,5,rail);line(c,-104,45,31,45,2,'#d49156')
  line(c,0,0,0,47,10,rail);line(c,-4,10,-4,44,2,'#ffc075')
  for(let i=0;i<4;i++)line(c,-92+i*23,36,-92+i*23,49,2,rail)
  line(c,-104,34,-23,34,2,rail)
  line(c,-104,18,0,-18,1.3,rail)
  for(let i=0;i<6;i++) {let x=-92+i*15,y=-16-x*.34+sin(i*1.6)*2;oval(c,x,y,1.6,2.4,color[0]);glow(c,x,y,9,color[1],.6)}
  glow(c,0,0,80,color[1],.38+.04*sin(t*3))
  box(c,-12,-13,24,28,rail);box(c,-9,-11,18,20,color[0])
  poly(c,[-18,-14,0,-28,18,-14],rail);line(c,0,-28,0,-36,3,rail)
  box(c,-15,12,30,4,rail)
  glow(c,0,0,28,color[1],.95);glow(c,0,0,9,color[2],.9)
  c.restore()
}
function boat(c,t,lit){
  c.save()
  const x=679+lit*79+sin(t*.19)*8, y=525+sin(t*1.38)*2-lit*18
  c.translate(x,y)
  for(let i=0;i<25;i++){
    const a=sin(i*4.47+t)*6,r=2+cos(i*3.1+t*.9)*1.3
    box(c,a-9,3+i*2.7,r*7,1.5,'#ffb04c73')
    if(i<10)box(c,a-45,i*3.5+2,r*28,2.5,'#101d2dcd')
  }
  c.rotate(sin(t*1.38)*.022)
  line(c,-55,1,55,1,2,'#bde6e499')
  poly(c,[-43,-16,48,-20,30,0,-32,0],'#101f2d')
  poly(c,[-41,-16,49,-21,41,-16,-38,-12],'#bb593e')
  box(c,-24,-39,33,23,'#d59458');box(c,-26,-42,38,4,'#102233');box(c,-20,-35,26,10,'#ffdb8d')
  for(const j of [-13,-3])box(c,j,-36,2,13,'#152c36')
  line(c,17,-20,17,-73,2,'#142537');line(c,16,-63,-41,-16,.9,'#162638')
  line(c,17,-54,40,-20,1,'#243047')
  pole(c,17,-55,18,.54)
  glow(c,-5,-30,25,'#ffc04f',.38)
  oval(c,17,-74,2,2,'#ffdfaa');glow(c,17,-74,8,'#ffde84',.55)
  c.restore()
}
export function ray(c,from,to,color,t,phase=0){
  const u=to.x-from.x,v=to.y-from.y,len=Math.hypot(u,v)
  if(len<.1)return
  c.save();c.translate(from.x,from.y);c.rotate(Math.atan2(v,u))
  c.globalCompositeOperation='lighter'
  for(const [w,a,col] of [[34,.045,color[1]],[17,.085,color[1]],[8,.19,color[1]],[4,.68,color[0]],[1.8,.89,color[2]]]){
    c.globalAlpha=a;line(c,0,0,len,0,w,col)
  }
  c.globalAlpha=1
  for(let j=0;j<5;j++){
    const x=(t*85+phase*66+j*111)%len
    const h=3+sin(t+.2*j)*4
    oval(c,x,h*cos(x*.1),1.2,1.2,color[0])
  }
  c.restore()
}
export function paint(ctx,t,scene,light){
  const {color,theme,mirrors}=scene
  const p=tints[color];const result=trace(mirrors)
  paintSea(ctx,t,theme,light)
  boat(ctx,t,light);pier(ctx,t,p);tower(ctx,t,light,p)
  const path=result.points
  for(let i=1;i<path.length;i++)ray(ctx,path[i-1],path[i],p,t,i)
  for(const m of path.slice(1,-1))glow(ctx,m.x,m.y,88,p[1],.4)
  if(result.won)glow(ctx,GOAL.x,GOAL.y,48,p[2],.66)
  // Edge wash leaves the central playing surface bright.
  let g=ctx.createLinearGradient(0,0,0,700)
  g.addColorStop(0,'#000e2150');g.addColorStop(.22,'#06132800');g.addColorStop(.72,'#07142400');g.addColorStop(1,'#02102382')
  box(ctx,0,0,1200,700,g)
}
