import {clamp,latch,smooth} from './logic.js'
import {drawSnack,grip} from './snacks.js'

const ink='#211930',tau=2*Math.PI
function grad(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function shape(c,d,color,line,width=4){
  const p=new Path2D(d)
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
}
function oval(c,x,y,w,h,color,a=0){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
}
function box(c,x,y,w,h,r,color,edge,b=3){
  c.beginPath();c.roundRect(x,y,w,h,r)
  c.fillStyle=color;c.fill()
  if(edge){c.strokeStyle=edge;c.lineWidth=b;c.stroke()}
}
function desk(c,w,h,s,stage){
  c.save();c.translate(w/2,h);c.scale(s,s)
  const edge=w/s/2
  box(c,-edge-1,-268,2*edge+2,275,0,grad(c,-290,-278,165,120,'#aa6054','#925050','#553047','#352439'),ink,9)
  box(c,-edge-1,-264,2*edge+2,5,0,'#e78e66')
  for(let i=0;i<4;i++){
    const y=-239+i*68
    box(c,-edge-1,y,2*edge+2,2,0,'#391e3877')
    box(c,-edge-1,y+2,2*edge+2,1,0,'#f8aa6855')
    for(let j=-6;j<7;j++)oval(c,j*165+Math.cos(i+j)*74,y+31+20*Math.sin(i*3+j),30+14*Math.cos(41*j),1.7,'#280e2b33')
  }
  // A phone on the desk provides the only clock in the room.
  c.save();c.translate(-445,-144);c.transform(1,-.23,.46,.6,0,0)
  box(c,-90,-124,222,319,35,'#311c3280')
  box(c,-93,-157,188,319,30,'#504666',ink,6)
  box(c,-95,-171,188,319,30,'#211b35',ink,6)
  box(c,-86,-160,170,298,25,grad(c,0,-150,100,125,'#26516c','#50407c','#a36281'))
  box(c,-28,-153,56,11,10,ink)
  c.textAlign='center';c.fillStyle='#ffeabc';c.font='900 51px N,sans-serif'
  c.fillText('2:13',0,-47)
  oval(c,0,32,29,29,'#ffdf8b');oval(c,11,20,25,25,'#50437b')
  box(c,-27,122,54,4,2,'#ffeed3')
  c.restore()
  c.save();c.translate(478,-90);c.transform(1,.13,-.56,.66,0,0)
  for(let i=0;i<2;i++){
    c.rotate(i?-.3:0)
    box(c,-124,25-i*106,281,212,16,i?'#46758c':'#935e72',ink,6)
    box(c,-119,14-i*106,275,200,13,'#d1a483',ink,4)
    box(c,-126,-i*106,282,202,14,i?'#3c6885':'#794258',ink,5)
  }
  box(c,-100,-94,7,179,4,'#244161')
  box(c,-74,-80,196,140,4,'#2a446c','#6494a3')
  for(let i=0;i<12;i++)oval(c,17+80*Math.sin(i*7.7),-10+51*Math.cos(i*4.3),2,2,'#e9ad81')
  oval(c,14,-9,36,36,'#efa76b')
  oval(c,4,-15,27,28,'#ffca81')
  shape(c,'M-20 -7 C-104 51 136 -48 44 -23',null,'#e8c1a0',6)
  c.restore()
  oval(c,25,-26,296,62,'#210c2677')
  if(stage)for(let i=0;i<21;i++)oval(c,Math.sin(i*12.3)*287,-64+86*Math.sin(i*7.1),3+i%6,2+i%3,'#eda158',i)
  c.restore()
}
function hand(c,stage){
  const offset=stage?-8:0
  c.save();c.translate(offset,0)
  const skin=grad(c,28,287,97,453,'#ffdea3','#f0a671','#d46e5f','#903d54')
  shape(c,'M-12 488Q-9 420 13 384L66 329Q92 292 117 285C141 278 161 292 148 318L119 369Q140 423 91 483Z',skin,ink,6)
  shape(c,'M14 387Q52 378 66 345T114 289',null,'#fff0ac',5)
  shape(c,'M104 292C126 275 146 285 143 304L133 319Q115 323 101 304Z','#ffd3a3','#b26053',2.5)
  shape(c,'M77 363Q92 374 103 370M72 369Q88 380 97 378',null,'#b05c4b',3)
  c.restore()
}
function chair(c,held,t){
  c.save()
  oval(c,8,391,173,23,'#20133188')
  const timber=grad(c,-140,0,140,20,'#985045','#ec995b','#b66141','#673447')
  const spindle=grad(c,-20,0,20,0,'#b55f44','#ffc476','#b85e42','#713346')
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    shape(c,'M96 246L109 391Q122 401 133 391L129 242Z',timber,ink,5)
    shape(c,'M73 234L78 356Q89 361 97 356L106 237Z','#89434a',ink,4)
    c.restore()
  }
  c.rotate(held?.008*Math.sin(36*t):0)
  box(c,-107,319,214,15,7,timber,ink,5)
  for(let i=-2;i<=2;i++){
    c.save();c.translate(i*38,78);c.rotate(-i*.045)
    box(c,-11,0,22,145,9,spindle,ink,4)
    box(c,-15,24,30,9,4,'#ffd37e','#823e33')
    c.restore()
  }
  for(const side of [-1,1]){
    c.save();c.translate(side*118,49);c.rotate(-side*.091)
    box(c,-15,0,30,205,10,spindle,ink,5)
    oval(c,0,-2,19,20,ink);oval(c,0,-2,15,15,spindle)
    oval(c,-4,-9,7,3,'#ffdc9b',-.5)
    c.restore()
  }
  shape(c,'M-137 53Q-2 -1 137 53L137 106Q0 63 -137 106Z',timber,ink,6)
  shape(c,'M-131 58Q-8 10 129 58',null,'#ffcd83',5)
  shape(c,'M-98 68Q-60 51 -11 58T90 70M-83 77Q-18 62 27 70',null,'#8d423786',3)
  for(const side of [-1,1])oval(c,side*116,75,5,5,'#6d3743')
  shape(c,'M-108 189Q0 179 108 189L154 251V276Q0 295 -154 276V251Z',timber,ink,5)
  shape(c,'M-125 186Q-119 168 -83 169H90Q119 170 125 186L151 229Q163 257 144 262Q0 276 -144 262Q-164 258 -151 229Z',
    grad(c,0,174,0,269,'#439d9c','#4a839a','#325676','#274066'),ink,5)
  shape(c,'M-137 238Q0 248 139 238M-110 189Q-45 177 58 184',null,'#8cc5ba',4)
  for(const x of [-60,60])oval(c,x,212,13,4,'#2054728c')
  c.restore()
}
function door(c,w,h,x,y,s,p){
  const angle=smooth(p/latch)*1.04,opening=clamp((p-latch)/(1-latch))
  if(opening>0){
    c.save()
    c.globalAlpha*=smooth(opening/.55)
    const source=x-35*s
    const shaft=grad(c,source,h*.6,source-w*.58,h,'#ffdb7e88','#ffdf8840','#ff8c3e00')
    shape(c,'M'+source+' '+h*.45+'L'+source+' '+h+'H0Z',shaft)
    c.restore()
  }
  c.save();c.translate(x,y);c.scale(s,s)
  const u=w/s,v=h/s
  box(c,0,-v,u,v*2,0,grad(c,0,0,240,0,'#f9b765','#c66a4d','#934858','#5c324b'),ink,8)
  for(let i=0;i<7;i++)box(c,65+i*108,-v,4,v*2,1,'#52233d55')
  box(c,2,-v,14,v*2,0,opening?'#ffeca4':'#ffd596')
  for(const zz of [-1,1]){
    const top=zz===1?153:-v
    box(c,74,top,u,v-153,18,'#613149','#783948',6)
    box(c,91,top+15,u,v-184,12,grad(c,91,0,390,0,'#733447','#a74f4c','#6c354c'),'#cc7053',7)
  }
  c.translate(96,0)
  box(c,-48,-88,96,211,36,'#61303788')
  box(c,-51,-101,92,215,33,grad(c,-52,0,44,30,'#ffca6d','#cd8045','#9a5150'),ink,6)
  box(c,-43,-95,76,204,28,'#97504d','#ffdf8c',3)
  for(const y of [-78,96]){
    oval(c,-6,y,6,6,'#582a42');oval(c,-7,y-1,4,4,'#ffdc97')
  }
  oval(c,-6,63,14,17,ink)
  shape(c,'M-11 63L-18 85H6L-1 63Z',ink)
  oval(c,-3,2,45,45,ink)
  oval(c,-3,2,41,40,grad(c,0,-37,0,42,'#ffea95','#eaa554','#a45842'))
  c.rotate(angle)
  box(c,-20,-16,187,52,25,'#5822398c')
  box(c,-27,-25,198,48,25,grad(c,0,-26,1,23,'#ffe084','#fef4a7','#e79e4b','#9a5150'),ink,6)
  box(c,-15,-17,161,6,3,'#fff4d4')
  oval(c,0,0,7,7,'#95514e')
  c.restore()
}

// Gesture distances are computed in CSS pixels from the same geometry as the art.
export function layout(w,h,g){
  const bw=Math.min(1.12*w,.972*h),bed={x:(w-bw)/2,y:.496*h-bw/2,w:bw,h:bw/2}
  const p=g.progress
  if(g.stage<2){
    const s=Math.min(w/508,h/765),left=w/2-300*s,top=h-425*s
    const pt=grip(g.stage,p)
    return {bed,s,left,top,x:left+pt.x*s,y:top+pt.y*s,
      dx:g.stage===0?340*s:0,dy:g.stage===1?-161*s:0}
  }
  if(g.stage===2){
    const s=Math.min(w/605,h/870),dx=-Math.min(w*.49,s*512),top=h*.49
    const x=w/2+(p-.5)*dx
    return {bed,s,x,y:top+s*62,top,dx,dy:0}
  }
  const s=Math.min(w/710,h/761),dx=Math.min(w*.226,330*s),dy=143*s
  const start=Math.min(w*.49,w-294*s)
  const left=start+dx*clamp((p-latch)/(1-latch))
  const top=h*.658,angle=1.04*smooth(p/latch)
  return {bed,s,left,top,x:left+s*(96+131*Math.cos(angle)),y:top+131*s*Math.sin(angle),
    dx:g.task===4?dx/(1-latch):0,dy:g.task===3?dy/latch:0}
}
export function hit(w,h,g,L,x,y){
  const {s,top,left}=L
  const pad=24
  if(Math.hypot(x-L.x,y-L.y)<Math.max(50,73*s))return true
  if(g.stage<=1)return Math.abs(x-w/2)<=218*s+pad&&y>top+34*s-pad
  if(g.stage===2)return Math.abs(x-L.x)<=166*s+pad&&y>top-pad
  return x>=left-pad&&y>top-120*s-pad
}
export function props(c,w,h,g,L,held,entrance=0){
  const {stage,progress:p,t}=g,{s,left,top}=L
  c.save()
  c.lineJoin=c.lineCap='round'
  let slide=0
  if(g.state==='between'||g.state==='paused'&&g.previous==='between')slide=smooth((g.delay-.5)/.54)
  else if(g.won)slide=smooth(g.delay)
  if(stage<2){
    const lower=stage===1?slide:0
    c.save();c.translate(0,lower*h*.4)
    desk(c,w,h,s,stage)
    c.restore()
    c.translate(left,top+(slide+entrance)*h*.72)
    c.scale(s,s)
    c.save();c.translate(300,425)
    c.rotate((held?.012*Math.sin(16*t):.003*Math.sin(t*2.2))+(stage?-.065:0)*slide)
    c.translate(-300,-425)
    drawSnack(c,stage,p,t,held)
    hand(c,stage)
    if(!stage){c.translate(600,0);c.scale(-1,1);hand(c,stage)}
    c.restore()
  }else if(stage===2){
    c.translate(L.x+slide*L.dx*.7,top)
    c.scale(s,s)
    chair(c,held,t)
  }else{
    door(c,w,h,left+slide*w*.6+g.awake*w*.16,top,s,p)
  }
  c.restore()
}
