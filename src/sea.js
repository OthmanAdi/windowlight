// The last light over the sound. All coordinates are in the 1200 x 700 playfield.
const W = 1200, H = 700, SHORE = 410, MX = 882, MY = 113, TAU = Math.PI * 2
const { sin, cos, exp, pow, max, min, abs } = Math
const colors = {
  dusk: {
    sky: ['#07152e','#132f50','#344d72','#796488','#cf7982','#f99973','#ffc693'],
    rock: ['#b77989','#846482','#555379','#354663','#213854','#132943','#0b1e33'],
    face: '#ffc29a', air: '#ffac90', shadow: '#0c203e', cloud: '#313d67',
    moon: ['#fff8d7','#ffe8b7','#ffc692'], glow: '#ffb583',
    water: ['#9b7581','#435777','#25435f','#102e47','#091f35','#061629'],
    sheen: '#ffac84', shine: '#ffe6ad', swell: '#6fadc3', haze: '#9abbd1'
  },
  aurora: {
    sky: ['#060f29','#0c2945','#0d425a','#216475','#4fa593','#91c9a1','#b0d7b6'],
    rock: ['#629b92','#4d8789','#336476','#23445f','#142f4d','#0d223a','#081932'],
    face: '#8de5c7', air: '#a5dcbd', shadow: '#091735', cloud: '#14355a',
    moon: ['#ffffe4','#d6fff1','#9ee4de'], glow: '#9cfbeb',
    water: ['#589697','#286273','#14495b','#0e354e','#08263d','#081633'],
    sheen: '#60e1bc', shine: '#cdffdd', swell: '#4dbeaa', haze: '#a0ebde'
  },
  storm: {
    sky: ['#080e20','#182639','#36475d','#536783','#768396','#c6a194','#efc295'],
    rock: ['#847c86','#6f7782','#4a6078','#374660','#253650','#16263e','#0f1a2e'],
    face: '#a7b3b9', air: '#b2bdc7', shadow: '#091731', cloud: '#14283e',
    moon: ['#edeee1','#d0dfde','#aebfc2'], glow: '#9db9ca',
    water: ['#8c8581','#495977','#334861','#1d374d','#12283a','#081827'],
    sheen: '#a2b9c9', shine: '#d9e3e3', swell: '#83a4b9', haze: '#b3c4cf'
  }
}

function randomStream(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function surface(width, height, scale = 1) {
  const b = document.createElement('canvas')
  b.width = width * scale
  b.height = height * scale
  const c = b.getContext('2d')
  c.scale(scale, scale)
  return c
}

function grad(c, y0, y1, stops, paints) {
  const g = c.createLinearGradient(0, y0, 0, y1)
  stops.forEach((v, i) => g.addColorStop(v, paints[i]))
  return g
}

function poly(c, color, pts, path=c) {
  c.fillStyle = color
  if (path===c) c.beginPath()
  path.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) path.lineTo(pts[i], pts[i+1])
  path.closePath()
  if(path===c) c.fill()
  else c.fill(path)
}

function disc(c, color, x, y, r) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}

function glow(c, x, y, rx, ry, color, strength) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(0.42, color+'68')
  g.addColorStop(1, color+'00')
  c.globalAlpha *= strength
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}

function spark(c, x, y, size, color) {
  poly(c, color, [x-size,y, x-size*.16,y-size*.2, x,y-size*1.35,
    x+size*.16,y-size*.2, x+size,y, x+size*.15,y+size*.2, x,y+size*1.35, x-size*.15,y+size*.2],new Path2D())
}

// Folded curtains follow different heights, so each pass casts light on the next.
function northernLights(sky, r) {
  // Composite all the ribbons in a single pass so screen blending stays inexpensive.
  const c = surface(W, 355)
  c.globalCompositeOperation = 'lighter'
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -36; x < W+80; x += 2) {
      const f = x*.007+layer*1.1
      const y = 113+layer*40+sin(f*1.38)*27+sin(2.9*f)*7-48*cos(f*.85)+x*.018
      const h = 166+60*sin(f*.69)+12*r()
      const a = (.53+.29*sin(f*1.85+1)+.17*cos(4*f))*(.7+.3*r())
      const lean = (x-570)*.065
      c.globalAlpha = a*.36
      const g = grad(c, y-h, y+35, [0,.45,.72,.81,.87,1],
        ['#603dbe00','#657faa3e','#29dda1c9','#62f5b5','#3ba2bc49','#3ba2bc00'])
      poly(c, g, [x+lean-1,y-h,x+lean+6,y-h, x+3.5,y+35, x,y+35])
    }
  }
  sky.save()
  sky.globalCompositeOperation = 'screen'
  sky.drawImage(c.canvas,0,0)
  sky.restore()
}

function moon(c, p, r) {
  const radius = 46
  c.save()
  c.translate(MX, MY)
  glow(c, -6, 8, 262, 223, p.glow, .2)
  glow(c, 0, 0, 141, 141, p.glow, .31)
  glow(c, 0, 0, 80, 80, p.moon[1], .58)
  disc(c, p.glow+'09', 0, 0, 102)
  disc(c, p.glow+'0d', 0, 0, 72)
  disc(c, p.moon[1]+'55', 0, 0, radius+.8)
  disc(c, grad(c, -radius, radius, [0,.53,1],p.moon), 0, 0, radius)
  c.clip()
  // Broken, barely visible maria and a bright crescent along the lit limb.
  for (let i = 0; i < 16; i++) {
    const x = (r()-.53)*87, y = (r()-.43)*87, size = 2+r()*13
    const points = []
    for (let j = 0; j < 17; j++) {
      const a = TAU*j/17, d = size*(.58+r()*.52)
      points.push(x+cos(a)*d,y+sin(a)*d)
    }
    poly(c, i%3 ? p.glow+'38' : '#fffde02b', points)
  }
  for (let i = 0; i < 330; i++) {
    disc(c, i%2 ? '#f69b6326' : '#fffde841', r()*94-47, r()*94-47, .12+r()**4*1.4)
  }
  glow(c, 15, -23, 68, 61, p.moon[0], .48)
  c.strokeStyle = '#fff6db93'
  c.lineWidth = 1.4
  c.beginPath()
  c.arc(0, 0, radius-.6, -2.72, .29)
  c.stroke()
  c.restore()
}

// Taper the ends of every cloud. Hatching below their bases catches the sunset.
function wisp(c, r, x, y, w, h, color, lip, alpha) {
  c.save()
  c.globalAlpha = alpha
  const top = [], bottom = []
  const phase = r()*TAU
  for (let i = 0; i <= 76; i++) {
    const u = i/76, f = sin(Math.PI*u), xx = x+u*w
    const yy = y + h*(u-.5)*.24 + h*.08*sin(u*8+phase)
    top.push(xx, yy-h*f*(.35+.26*sin(u*8+phase)+.12*sin(u*24)+.17*r()))
    bottom.unshift(xx, yy+h*f*(.15+.04*sin(u*13)+.04*r()))
  }
  poly(c, color, top.concat(bottom))
  for (let i = 0; i < 5; i++) {
    const u = r()*.74, xx = x+w*u, yy = y+h*(r()*.44+.04)
    const ww = w*(.06+r()*.26)
    poly(c, lip, [xx,yy, xx+ww*.62,yy-h*.07, xx+ww,yy+h*.035, xx+ww*.34,yy+h*.04])
  }
  c.restore()
}

function sky(c, p, r, stars) {
  c.fillStyle = grad(c,0,SHORE,[0,.27,.5,.68,.82,.94,1], p.sky)
  c.fillRect(0,0,W,SHORE+2)
  glow(c, 806, 374, 374, 147, p.glow, .68)
  glow(c, 190, 315, 364, 203, p.cloud, .26)
  if (p === colors.aurora) northernLights(c,r)
  for (let i = 0; i < 415; i++) {
    const x = r()*W, y = r()*268, size = .19 + r()**5*.94
    if ((x-MX)**2+(y-MY)**2 < 4100) continue
    c.globalAlpha = (.38 + r()*.62)*(1-(y/271)**2)
    if (p === colors.storm) c.globalAlpha *= .23
    const col = i%4 ? '#f1f3ea' : '#ffdaaa'
    disc(c,col,x,y,size)
    if (size>.89) {
      glow(c,x,y,6,6,col,.19)
      if (i%2) spark(c,x,y,2+r()*1.7,col)
      stars.push({x,y,size,phase:i,alpha:c.globalAlpha})
    }
  }
  c.globalAlpha = 1
  moon(c,p,r)
  const storm = p === colors.storm
  // Leave the central sky quiet for the optics.
  for (const [x,y,w,h,a] of [
    [-65,102,270,11,.33],[-80,150,404,17,.47],[14,157,332,6,.45],
    [299,206,235,8,.35],[1046,95,260,8,.48],[808,159,309,7,.38],
    [901,152,408,16,.47],[1002,175,300,9,.48],[974,224,312,17,.36],
    [533,232,237,6,.29],[723,246,268,9,.3],[-108,218,429,26,.36]
  ]) wisp(c,r,x,y,w,h,p.cloud,p.air+'96',a)
  for (let i = 0; i < 57; i++) {
    const y = 252 + r()*124
    wisp(c,r,r()*1490-290,y,62+r()*280,1.3+r()*8,p.cloud,p.moon[1],.06+r()*.18)
  }
  if (storm) {
    for (let i = 0; i < 57; i++) {
      const y = r()*295
      wisp(c,r,r()*1660-610,y,230+r()*470,19+r()*65,p.cloud,p.face+'45',.13+r()*.44)
    }
  }
}

// Separate the interlocking headlands at slightly different waterlines.
const ridges = [
  [0,410, [0,303, 235,314, 336,313, 411,337, 489,311, 504,316, 530,302, 545,303,
    559,291, 581,303, 606,292, 635,320, 654,324, 676,345, 709,339, 725,348, 744,343,
    790,359, 805,358, 838,372, 896,360, 963,368, 1200,251]],
  [1,411, [0,253, 247,298, 307,284, 334,313, 362,305, 408,334, 461,339, 491,331,
    519,338, 543,356, 575,353, 595,366, 627,374, 664,372, 689,381, 739,384, 775,397, 820,406]],
  [1,411, [694,405, 713,395, 769,379, 809,349, 829,353, 843,338, 859,333, 888,304,
    915,323, 949,309, 982,316, 1020,290, 1143,313, 1200,289]],
  [2,412, [0,233, 172,263, 219,292, 251,298, 269,311, 303,327, 352,317, 366,323,
    381,320, 402,331, 417,347, 435,347, 456,364, 502,369, 516,382, 573,391, 633,409]],
  [2,411, [754,411, 793,403, 823,399, 858,376, 891,368, 921,344, 940,337, 962,307,
    999,285, 1019,286, 1039,251, 1050,247, 1072,261, 1103,242, 1137,253, 1167,219, 1200,225]],
  [3,413, [0,206, 67,236, 100,236, 140,262, 172,269, 215,308, 237,311, 251,330,
    295,348, 315,345, 341,368, 360,370, 381,382, 413,389, 444,397, 473,399, 516,413]],
  [3,415, [815,415, 865,397, 886,391, 922,367, 947,367, 965,349, 987,341, 1004,323,
    1042,302, 1072,308, 1124,281, 1200,225]],
  [4,418, [0,239, 51,247, 71,262, 83,284, 104,281, 122,294, 130,318, 175,326, 202,359,
    224,368, 267,376, 284,393, 321,399, 328,405, 360,410, 395,418]],
  [4,420, [897,420, 911,414, 951,407, 983,390, 1000,367, 1033,371, 1051,355, 1095,343,
    1112,304, 1147,298, 1174,278, 1200,261]],
  [5,430, [0,263, 22,274, 42,304, 61,310, 87,348, 138,369, 160,393, 178,397, 206,412, 244,418, 277,430]],
  [6,441, [0,305, 16,313, 29,329, 30,354, 53,371, 69,406, 87,409, 102,420, 139,428, 157,441]],
  [6,441, [996,441, 1035,429, 1082,424, 1100,406, 1114,397, 1126,362, 1148,355,
    1162,318, 1186,306, 1200,308]]
]

function pine(c, x, y, h, color) {
  poly(c, color,[x-h*.23,y,x-h*.11,y-h*.33,x-h*.18,y-h*.28,x-h*.08,y-h*.6,
    x-h*.12,y-h*.56,x,y-h,x+h*.09,y-h*.58,x+h*.06,y-h*.6,x+h*.19,y-h*.29,
    x+h*.11,y-h*.34,x+h*.21,y])
}

// Subdivide each sketched skyline. Large facets and dry-brush fissures share the same ridge.
function headland(c, p, r, layer, yBase, line) {
  const edge = [line[0],line[1]]
  const last = line.length-2, left = line[0], right = line[last]
  function roughen(x,y,xx,yy) {
    if (xx-x < 2) { edge.push(xx,yy); return }
    const midX = (x+xx)*.5
    const midY = min(yBase, (y+yy)*.5 + (r()-.5)*((xx-x)**.6)*1.21)
    roughen(x,y,midX,midY)
    roughen(midX,midY,xx,yy)
  }
  for (let i=0; i<last; i+=2) roughen(line[i],line[i+1],line[i+2],line[i+3])
  const base = p.rock[layer]
  c.save()
  poly(c,base,[...edge,right,yBase,left,yBase])
  c.clip()
  for (let i=0; i<last; i+=2) {
    const x = line[i], y = line[i+1], xx = line[i+2], yy = line[i+3]
    const litFace = (yy-y)*(MX-x)>0
    const tint = litFace ? p.face : p.shadow
    const fall = (x>MX ? 1 : -1)*((litFace ? .47:-.22)+r()*.46)
    c.globalAlpha = (.035+r()*.092)*(litFace ? 1-layer*.114 : 1)
    poly(c,tint,[x-1,y-9,xx+1,yy-9,xx+fall*(yBase-yy),yBase,
      x+fall*(yBase-y)*.57,yBase, x+(xx-x)*.24,y+(yBase-y)*.29])
    for (let j=0; j<(xx-x)*.58; j++) {
      const u = r(), ax=x+u*(xx-x), ay=y+u*(yy-y)+r()**3*26
      const length=(yBase-ay)*(.12+r()*.76), size=r()**3*8+.4
      c.globalAlpha = (.02+r()*.067)*(1-layer*.09)
      poly(c,tint,[ax,ay-1,ax+size,ay+1,ax+size*.22+length*fall*.32,ay+length*.38,
        ax+length*fall,ay+length, ax+length*fall*.42,ay+length*.46])
    }
  }
  // Backlit snow clings to the notches of the high, distant peaks.
  if (layer<3) {
    for(let i=2;i<last;i+=2) {
      const x=line[i], y=line[i+1], next=x>MX ? i-2:i+2
      if(y>326 || line[i-1]<y || line[i+3]<y) continue
      const sign=x>MX ? -1:1, span=min(abs(line[next]-x)*.9,27)
      const h=(line[next+1]-y)*.8
      c.globalAlpha=.19-layer*.035
      poly(c,p.moon[1],[x-sign*5,y-3,x+span*sign,y+h-5,
        x+span*sign*.81,y+h+3,x+span*sign*.45,y+h*.6,
        x+span*sign*.27,y+h*.6+3,x+span*sign*.21,y+h*.48,
        x-sign*4,y+11,x-sign*1.5,y+2,x-sign*9,y+8])
    }
  }
  c.globalAlpha = 1
  const mist = grad(c,yBase-84,yBase,[0,1],[p.air+'00',p.air+(layer<3?'34':layer===3?'20':'0b')])
  c.fillStyle=mist
  c.fillRect(left,yBase-84,right-left,84)
  c.restore()

  if (layer >= 3) {
    for(let i=0; i<edge.length; i+=2) {
      const y=edge[i+1]
      if (yBase-y < 14 || r()<.24) continue
      const h = (1+r()**3*3)*(layer-2)*(.73+.24*sin(edge[i]*.14))
      pine(c,edge[i],y+1.6,h,base)
    }
  }
  // Narrow, broken wakes at the foot of the rocks.
  c.fillStyle = base
  for (let i=0; i<(right-left)*.39; i++) {
    const x = left+r()*(right-left)
    c.globalAlpha = r()*.54
    c.fillRect(x,yBase+1+r()**2*(1+layer*1.7),1+r()*17,.35+r()*.94)
  }
  c.globalAlpha=1
}

function village(c, p, r, lamps, start, end, yBase, grade, scale) {
  // Gables and little sheds step down the rock to the water.
  const ground = x => min(yBase-1,yBase-abs(grade)*(grade>0 ? end-x : x-start))
  const quay = [start-24,yBase,start-15,min(yBase-1,ground(start)+3)]
  for(let x=start-6;x<=end+6;x+=3) quay.push(x,ground(x)-2+sin(x*1.57)*1.3)
  quay.push(end+11,min(yBase-1,ground(end)+3),end+22,yBase)
  poly(c,p.rock[4],quay)
  for(let x=start;x<end;x+=5) {
    const y=ground(x)
    poly(c,p.rock[5]+'73',[x-9,yBase,x,y,x+2,min(yBase,y+sin(x)*3),x+4,yBase])
  }
  for (let x=start; x<end; x+=scale*(3+r()*15)) {
    const w=scale*(2+r()*7), h=scale*(2+r()*4)
    const y=ground(x)-r()*3.8
    const roof=y-h
    const foot=min(yBase,y+3)
    poly(c,p.rock[5],[x-w*.65,foot,x,y-1,x+w+1,y-1,x+w*1.57,foot])
    c.fillStyle=r()<.52 ? '#54506a' : '#23324e'
    c.fillRect(x,roof,w,h)
    poly(c,'#1c2a42',[x-.65,roof+.1,x+w*.29,roof-w*.32,x+w*.8,roof-w*.32,
      x+w+.5,roof,x+w*.55,roof,x+w*.29,roof-w*.25,x+w*.06,roof])
    if (r()<.32) continue
    for (let j=0;j<w-1;j+=2.75) {
      if (r()<.21) continue
      const X=x+j+.68,Y=roof+.85
      const col = r()<.68?'#ffcd85':'#ffe6b4'
      glow(c,X,Y,7,5,'#ff9348',.39)
      c.fillStyle=col
      c.fillRect(X,Y,1.08,1.26)
      if (j===0) {
        lamps.push({x:X,y:Y,phase:r()*TAU})
        glow(c,X,yBase+5,3,14,'#ffc177',.15)
        for(let k=0;k<11;k++) {
          const d=r()**2
          c.globalAlpha=(1-d)*r()*.63
          c.fillRect(X-1.6+r()*3-d*3,yBase+1+d*31,1+r()*3+d*4,.45+r()*.54)
        }
        c.globalAlpha=1
      }
    }
  }
}

// A calligraphic stroke, slightly peaked and split at the trailing edge.
function ripple(c,x,y,w,h,path=c) {
  if(path===c) c.beginPath()
  path.moveTo(x-w,y+.24*h)
  path.lineTo(x-w*.29,y-h*.53)
  path.lineTo(x+w*.1,y-h*.31)
  path.lineTo(x+w*.48,y-h*.46)
  path.lineTo(x+w,y+.29*h)
  path.lineTo(x-.12*w,y+.45*h)
  path.closePath()
  if(path===c) c.fill()
  else c.fill(path)
}

function water(c,p,r,glints) {
  c.save()
  c.beginPath()
  c.rect(0,SHORE,W,H-SHORE)
  c.clip()
  c.fillStyle=grad(c,SHORE,H,[0,.044,.18,.46,.78,1],p.water)
  c.fillRect(0,SHORE,W,H-SHORE)
  glow(c, MX, SHORE-8,322,118,p.sheen,.48)
  glow(c, MX, SHORE+38,74,236,p.sheen,.27)
  glow(c, MX, SHORE,31,185,p.shine,.22)
  glow(c, 120, SHORE+20,438,170,p.shadow,.76)
  if (p===colors.aurora) {
    for(const x of [70,192,244,505,556,1012]) glow(c,x,SHORE,91,170,p.sheen,.17)
  }
  const swell = p===colors.storm ? 1.65:1
  for(let i=0;i<4700;i++){
    const u = r(), depth = u**1.7, y=SHORE+(H-SHORE)*depth, x=r()*(W+36)-18
    const w = (.8+r()**2*20)*(depth*1.5+.34)
    c.fillStyle = r()>.51 ? p.swell : '#031326'
    c.globalAlpha = .042 + r()**2*.19
    ripple(c,x,y,w,(.65+r()*3.32*depth)*swell)
    if(i%7===0) ripple(c,x+w*1.1,y-.78-depth,w*.56,.44+depth*1.2)
  }
  for(let i=0;i<560;i++){
    const d = pow(r(),1.72), y = SHORE+1+(H-SHORE)*d
    const spread = 26+138*d, s = (r()+r()+r()-1.5)
    const x = MX+spread*s+sin(y*.17)*5
    const shade = r()
    const strength = (.19+r()*.58)*(1-.79*d)*max(.14,1-abs(s))
    c.fillStyle = shade>.48 ? p.shine : p.sheen
    c.globalAlpha = strength
    const w=1.1+r()*(8+15*d), h=.71+r()*(1.12+1.9*d)
    ripple(c,x,y,w,h)
    if(i%4===0) glints.push({x,y,w,h,d,phase:r()*TAU,a:strength})
  }
  c.restore()
}

// Grain is fixed to the illustration, independent of frame rate and canvas scale.
function paper(c,r) {
  const size=227, tile=surface(size,size)
  const img=tile.createImageData(size,size)
  for(let i=0;i<img.data.length;i+=4) {
    const n=(r()+r()+r()-1.5)
    img.data[i]=img.data[i+1]=img.data[i+2]=n>0 ? 255:0
    img.data[i+3]=abs(n)*14
  }
  tile.putImageData(img,0,0)
  c.save()
  c.scale(.69,.69)
  c.fillStyle=c.createPattern(tile.canvas,'repeat')
  c.fillRect(0,0,W/.69,H/.69)
  c.restore()
}

function panorama(p) {
  const c=surface(W,H,2), stars=[], lamps=[], glints=[], swells=[], rain=[]
  const r=randomStream(7622)
  sky(c,p,r,stars)
  water(c,p,randomStream(5519),glints)
  const hills=randomStream(53426)
  for(const [layer,base,line] of ridges) {
    headland(c,p,hills,layer,base,line)
    if(layer===3 && line[0]===0) village(c,p,hills,lamps,370,475,413,.16,.74)
    if(layer===3 && line[0]>0) village(c,p,hills,lamps,837,918,415,-.22,.84)
    if(layer===4 && line[0]===0) village(c,p,hills,lamps,257,365,418,.2,1.08)
    if(layer===4 && line[0]>0) village(c,p,hills,lamps,927,985,420,-.21,.96)
  }
  // Soften the edges and drop the deepest water back under the controls.
  glow(c,693,409,144,6,p.glow,.22)
  const v=c.createRadialGradient(658,310,159,658,310,741)
  v.addColorStop(0,'#00091b00')
  v.addColorStop(.64,'#00091b18')
  v.addColorStop(1,'#00091b74')
  c.fillStyle=v
  c.fillRect(0,0,W,H)
  paper(c,randomStream(16921))
  const fog=surface(580,55,1)
  for(let j=0;j<68;j++) {
    glow(fog,108+r()*356,26+r()*11,25+r()*80,3+r()*15,p.haze,.018+r()*.042)
  }
  for(let i=0;i<116;i++){
    const d=r()**1.3, x=r()*W
    swells.push({x,y:SHORE+14+d*270,d,w:(.4+d)*(2+r()*21),phase:r()*TAU})
  }
  if(p===colors.storm) {
    for(let i=0;i<215;i++) rain.push({x:r()*1260,y:r()*740,d:.47+r()*.82})
  }
  return { image:c.canvas, fog:fog.canvas, p, stars, lamps, glints, swells, rain }
}

// A caller's current path isn't part of the canvas save/restore stack.
// Use independent paths for moving details drawn directly on the playfield.
function gannets(c,t) {
  // A slow glide interrupted by a pair of wing beats.
  const turn = ((t+11)%53)/53
  if (turn>.78) return
  const x = 1210-turn*1776
  c.fillStyle='#182a42'
  for(const [dx,dy,size,phase] of [[0,0,8,2],[27,-12,6,3],[46,-6,5.2,.7],[63,-17,4,0],[24,9,5,4]]) {
    c.save()
    c.translate(x+dx,166+dy+sin(t*.72+phase)*1.8-26*sin(turn*7.2))
    c.scale(size,size)
    c.rotate(.18*sin(t*.9+phase))
    const b = -.33+.42*sin(t*5+phase)*pow(.5+.5*cos(t*1.6+phase),4)
    const bird=new Path2D()
    bird.moveTo(-1,b+.04)
    bird.quadraticCurveTo(-.52,b-.24,0,-.12)
    bird.quadraticCurveTo(.47,b-.24,1,b-.13)
    bird.quadraticCurveTo(.35,b-.05,.06,.12)
    bird.lineTo(-.09,.12)
    bird.quadraticCurveTo(-.57,b-.1,-1,b+.04)
    c.fill(bird)
    c.restore()
  }
}

function livingWater(c,scene,t,lit) {
  const {p,swells,glints}=scene
  c.fillStyle = p.swell
  for(const a of swells){
    const v=t*(.87+.28*a.d)+a.phase
    c.globalAlpha = (.035+.13*(.5+.5*sin(v)))*(1-.46*a.d)
    ripple(c,a.x+(5+a.d*8)*sin(v*.56),a.y+sin(v)*a.d*1.85,a.w*(.82+.2*cos(v)),.96+a.d*1.69,new Path2D())
  }
  c.fillStyle=p.shine
  for(const a of glints) {
    const v=t*(1.9-.83*a.d)+a.phase
    const f=.5+.5*sin(v)
    c.globalAlpha = min(1,(1+lit*.23)*a.a*f*f*1.46)
    ripple(c,a.x+cos(v)*a.w*.9,a.y+sin(v)*(.68+a.d*2),a.w*(.36+f),a.h*.92,new Path2D())
  }
  c.globalAlpha=1
}

let cached
export function paintSea(ctx,t=0,theme='dusk',lit=0) {
  const p=colors[theme]||colors.dusk
  if (!cached || cached.p!==p) cached=panorama(p)
  ctx.save()
  ctx.drawImage(cached.image,0,0,W,H)
  for(const a of cached.stars){
    ctx.globalAlpha = a.alpha*(.35+.35*sin(t*1.26+a.phase))
    spark(ctx,a.x,a.y,a.size*2.9,p.moon[0])
  }
  ctx.globalAlpha=1
  if (p!==colors.storm) gannets(ctx,t)
  const fog = cached.fog
  const mist = p===colors.storm ? 1 : .61
  ctx.globalAlpha = mist
  ctx.drawImage(fog,-133+sin(t*.078)*89,329,807,65)
  ctx.globalAlpha = mist*.84
  ctx.drawImage(fog,610+cos(t*.091)*120,343,601,58)
  ctx.globalAlpha = mist*.53
  ctx.drawImage(fog,257+sin(t*.12)*83,379,589,48)
  ctx.fillStyle='#fff9c1'
  for(const a of cached.lamps) {
    ctx.globalAlpha=.4+.26*sin(t*2+a.phase)+lit*.3
    ctx.fillRect(a.x-.5,a.y-.4,1.92,1.6)
  }
  livingWater(ctx,cached,t,lit)
  if (p===colors.storm) {
    const drops=new Path2D()
    for(const a of cached.rain) {
      const x=(a.x+1260-t*a.d*94%1260)%1260-30
      const y=(a.y+t*a.d*337)%740-20
      drops.moveTo(x,y)
      drops.lineTo(x-4.2*a.d,y+15*a.d)
    }
    ctx.lineWidth=.73
    ctx.strokeStyle='#c1edff2b'
    ctx.stroke(drops)
  }
  ctx.restore()
}
