import {rect,oval,circle,path,poly,line,label,gradient} from '../mini/art.js'
import {ink,ivory,rider,whiff} from './art.js'
import {cast,onset,wrap,flagAlpha} from './logic.js'

const {max,min,sin,cos,PI}=Math
const gold='#ffce4a',mint='#84fff0',rose='#ff7475'
const palettes=[['#417ca0','#364060'],['#796591','#43436b'],['#438483','#265365'],['#946379','#483c60'],['#587ab1','#313659']]
function cab(c,b,floor){
 const {w,h,dx,dy,cx,cy}=b
 const [wall,shade]=palettes[floor]
 const side=(w-3*dx)/2
 rect(c,0,0,w,h,gradient(c,0,16,0,h,wall,shade,'#251e43'))
 for(let i=0;i<6;i++){
  const x=side+dx*i/2
  rect(c,x,0,dx/2,h,gradient(c,x,0,x+dx/2,0,'#10244377','#678ab511','#96d4ff30','#14274250'))
  line(c,x,0,x,h,'#101630ab',3)
  line(c,x+3,0,x+3,h,'#95e6f53b',2)
 }
 for(const y of [cy-dy+42,cy+42]){
  rect(c,0,y,w,15,'#1c1c3b88')
  rect(c,0,y-8,w,13,gradient(c,0,y-8,0,y+5,'#fffcd8','#eca554','#825171'),ink,2)
 }
 const ground=cy+dy+48
 rect(c,0,ground,w,h-ground,gradient(c,0,ground,0,h,shade,'#212645'),ink,4)
 for(let i=-4;i<=4;i++)line(c,cx+i*60,ground,cx+i*92,h,'#1b1e3967',3)
 for(const d of [-1,1]){
  c.save();c.translate(d===-1?0:w,0);c.scale(-d,1)
  const rail=side+5
  rect(c,-2,0,rail,h,gradient(c,0,0,rail,0,'#20213b','#627298','#344165','#bcd6e6','#5a7397'),ink,3)
  if(rail>60&&d===-1){
   rect(c,13,102,rail-28,365,'#233254',ink,3,15)
   rect(c,22,116,rail-46,290,'#7391ac',ink,2,10)
   for(let i=0;i<6;i++){
    const y=147+i*45
    circle(c,rail/2,y,16,i===floor?gold:'#3c5073',ink,2.5)
    label(c,String(i+1),rail/2,y+1,17,i===floor?ink:ivory)
   }
   rect(c,27,421,rail-54,29,'#f15856',ink,3,8)
   line(c,rail/2-7,435,rail/2+7,435,ivory,3)
  }else if(rail>60){
   rect(c,13,102,rail-28,106,'#283a5b',ink,3,15)
   circle(c,rail/2,143,27,'#576485',ink,3)
   circle(c,rail/2,143,17,'#15314d',ink,2)
   circle(c,rail/2+6,139,5,'#598bb7')
   circle(c,rail/2-5,149,2,mint)
   rect(c,rail/2-9,187,18,7,'#ff666d',ink,1.5,4)
   for(let i=0;i<12;i++)rect(c,21,296+i*12,rail-42,5,'#273254',ink,1.5,3)
  }
  c.restore()
 }
 rect(c,0,-1,w,60,gradient(c,0,-1,0,60,'#b3c3df','#7586a6','#43507a'),ink,4)
 for(const d of [-1,1]){
  const x=(cx-99)/2
  rect(c,cx+d*(cx-x)-x+9,20,x*2-18,18,'#eeaa5c',ink,2,6)
  rect(c,cx+d*(cx-x)-x+14,24,x*2-28,8,ivory,null,0,5)
 }
 rect(c,0,h-25,w,30,'#29263e',ink,3)
 for(let i=-1;i<w/38+1;i++){
  const x=38*i
  poly(c,[x,h-20,x+22,h-20,x+9,h-4,x-13,h-4],gold)
 }
}

function sign(c,b,s){
 const {cx}=b,{index,phase,clock,slow}=s
 rect(c,cx-98,5,196,61,'#434463',ink,3.8,14)
 rect(c,cx-91,10,182,49,'#10182e',ink,3,12)
 if(phase==='watch'&&clock>=onset&&clock<onset+.75){
  label(c,'PFFFFT!',cx+2*sin(clock*64),36,30,'#d2ff52')
 }else if(slow&&phase==='watch')label(c,'REPLAY',cx,36,24,mint)
 else if(phase==='truth'&&clock<.48)label(c,'◀◀',cx,36,24,mint)
 else{
  poly(c,[cx-72,39,cx-61,26,cx-50,39],gold)
  label(c,'0'+(index+1),cx-26,35,30,gold)
  for(let i=0;i<5;i++)circle(c,cx+9+i*14,35,5.2,index>=i?mint:'#344662')
 }
}
function vent(c,b,s){
 const {cx,cy,k}=b,{phase,clock,time}=s
 const air=s.round.wind,truth=phase==='truth'&&clock>=.48
 c.save();c.translate(cx,cy);c.scale(k,k)
 rect(c,-55,-65,110,134,'#30314d',ink,4,19)
 rect(c,-52,-64,104,127,'#889dc0',ink,3,16)
 rect(c,-47,-58,94,116,'#1d2544',ink,3,12)
 const message=truth?cast[s.round.riders[s.round.source]]:air?'FAN ON':'FAN OFF'
 if(truth||phase==='ready'){
  circle(c,0,-14,35,truth?(s.guess===s.round.source?mint:rose):gold,ink,3.6)
  label(c,truth?(s.guess===s.round.source?'YES':'NO'):'?',0,-12,truth?27:53,ink)
 }else{
  circle(c,0,-14,36,'#393e62','#647999',3)
  c.save();c.translate(0,-14)
  if(air)c.rotate(time*air*3.7)
  for(let j=0;j<4;j++){
   c.rotate(PI/2)
   path(c,'M0 0C-8 -6 -21 -27 1 -29C16 -28 15 -17 1 -1Z',air?mint:'#7c8dad',ink,2.4)
  }
  c.restore()
  circle(c,0,-14,8,air?gold:'#5a6185',ink,2.5)
 }
 label(c,message,0,39,17,truth?ivory:air?mint:'#c4d3e5')
 c.restore()
}
function puff(c,b,s){
 const {source,wave,wind}=s.round
 const {x,y}=b.places[source]
 const t=s.clock-.49
 if(t<0)return
 const scale=min(1,t*4)
 const dx=(b.cx-x)/b.dx,dy=(b.cy-y)/b.dy
 const bx=x+scale*(dx||-.9)*(dy?73:42),by=y+scale*(dy||-1)*66
 c.save()
 c.translate(bx,by);c.scale(scale*.9,scale*.9)
 whiff(c,t)
 c.restore()
 wave.forEach((r,i)=>{
  if(!r.first)return
  const p=b.places[i]
  for(let j=0;j<5;j++){
   const u=(t*.8+j/5)%1
   if(u>t*1.5)continue
   circle(c,bx+u*(p.x-bx),by+u*(p.y-by)+6*sin(t*6+j),4+7*(1-u),'#b7eb47','#5c9448',1.8)
  }
 })
}
function arrows(c,b,s){
 const wind=s.round.wind
 if(!wind)return
 b.places.forEach((p,i)=>{
  const q=b.places[wrap(i+wind)]
  const dx=Math.sign(q.x-p.x),dy=Math.sign(q.y-p.y)
  c.save()
  const lane=dy?Math.sign(p.x-b.cx)*(b.w<b.h?49:67):0
  c.translate((p.x+q.x)*.5+lane,(p.y+q.y)*.5+(dx?23:5))
  if(b.w<b.h)c.scale(.82,.82)
  c.rotate(Math.atan2(dy,dx))
  c.translate(3*sin(s.time*5),0)
  poly(c,[-17,-6,1,-6,1,-15,17,0,1,15,1,6,-17,6],mint,ink,3)
  c.restore()
 })
}
function alert(c,x,y,t){
 c.save();c.translate(x,y-3*sin(t*6))
 c.rotate(.16)
 const k=1+max(0,1-t*3)*.33
 c.scale(k,k)
 circle(c,0,0,18,'#ff9428',ink,3.5)
 label(c,'!',0,1,29,ivory)
 c.restore()
}
function tag(c,name,i,focus,accused,culprit){
 const tint=culprit?mint:accused?rose:focus?gold:'#323252'
 rect(c,-46,56,92,25,tint,ink,2.6,11)
 circle(c,-33,68.5,9,focus||accused||culprit?ink:ivory)
 label(c,i+1,-33,69.5,14,focus||accused||culprit?ivory:ink)
 label(c,name,9,69.5,16,focus||accused||culprit?ink:ivory)
}

export function scene(c,b,s){
 const {phase,focus,guess,time,clock,round}=s
 const truth=phase==='truth'&&clock>=.48
 const rewind=phase==='truth'&&!truth
 const tick=phase==='watch'?clock:phase==='choose'?4:rewind?4*(1-clock/.48):truth?onset+clock-.48:0
 cab(c,b,s.index)
 sign(c,b,s);vent(c,b,s)
 if(truth)puff(c,b,s)
 const flags=[]
 b.places.forEach(({x,y},i)=>{
  const id=round.riders[i],r=round.wave[i],age=tick-r.at
  const witness=r.first&&age>=0,culprit=truth&&i===round.source
  const marked=phase==='truth'&&i===guess,aim=phase==='choose'&&focus===i
  const bop=age<0?0:max(0,1-age*2.4)*sin(age*PI*2.4)
  const ant=round.antics[i]
  const copy=!truth&&r.copyAt!=null&&tick>=r.copyAt
  const face=culprit?'blush':witness||copy?'pinch':age>=0?(age<.55||i%3===0?'gasp':ant):'glance'
  const look=culprit?0:witness?Math.sign(b.places[round.source].x-x):Math.round(cos(time*1.65+id))
  c.save();c.translate(x,y-10*bop)
  c.scale(b.k,b.k)
  if(aim||marked||culprit){
   const tint=culprit?mint:marked?rose:gold
   rect(c,-57,-64,114,148,tint+'38',tint,4,32)
  }
  c.save()
  if(culprit)c.rotate(.065*sin(time*21))
  if(rewind)c.translate(3*sin(clock*72),0)
  if(age<0&&Math.abs(tick-onset)<.2)c.translate(0,-4*cos((tick-onset)*7))
  rider(c,id,{time,face,look})
  c.restore()
  tag(c,cast[id],i,aim,marked,culprit)
  c.restore()
  if(witness)flags.push([x+39*b.k,y-44*b.k,age])
 })
 if(!truth)arrows(c,b,s)
 for(const args of flags){
  c.save();c.globalAlpha=flagAlpha(s.index,args[2],truth)
  alert(c,...args)
  c.restore()
 }
 if(rewind){
  rect(c,0,0,b.w,b.h,'#1834644a')
  for(let y=0;y<b.h;y+=10)rect(c,0,y,b.w,2,'#c6f4ff55')
 }
}
