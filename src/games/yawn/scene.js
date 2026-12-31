import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {ink,portrait} from './art.js'

const cream='#fff5ce',yellow='#ffda4c',aqua='#72ffe1',pink='#fd6087'
const palette={
  office:['#80d8df','#5295bf','#347397','#4d8aaa','#28577e'],
  cinema:['#741d59','#861946','#52174b','#771f4c','#43133d'],
  train:['#88e0cf','#44989b','#2a6584','#41759b','#245378'],
  class:['#64bb89','#22716e','#205271','#397889','#193f61']
}
const clamp=n=>Math.min(1,Math.max(0,n))

function windowView(c,x,y,w,h,night){
  c.save();c.translate(x,y)
  rect(c,-5,-5,w+10,h+10,'#e6f7ee','#233552',4,10)
  rect(c,0,0,w,h,gradient(c,0,0,0,h,...(night?['#344b86','#e9889e']:['#61c4fa','#e6fcff'])),ink,2,7)
  c.clip()
  if(night){
    circle(c,w*.82,h*.22,18,cream)
    for(let i=0;i<15;i++)circle(c,w*(i*7%15)/15,h*(i*13%17)/17,1.9,cream)
  }else{
    for(let i=0;i<2;i++){
      const cx=w*(.2+i*.52),cy=h*(.2+i*.2)
      oval(c,cx,cy,37,10,'#fffeef')
      circle(c,cx+8,cy-6,12,'#fffeef')
    }
  }
  for(let i=0;i<9;i++){
    const x=i*w/9,y=h*(1-(.15+((i*5)%9)/20))
    rect(c,x,y,w/9+2,h,night?'#385584':'#85bddb')
    for(let j=0;j<4;j++)rect(c,x+3,y+3+j*8,w/9-7,4,night?yellow:'#caedfb')
  }
  for(const i of [-.35,.15])poly(c,[w*i,0,w*(i+.15),0,w*(i+.6),h,w*(i+.45),h],'#fff6d83d')
  line(c,w/2,0,w/2,h,'#d8f5fa',6)
  c.restore()
}
function plant(c,x,y){
  c.save();c.translate(x,y)
  oval(c,1,3,41,9,'#151d433d')
  for(let j=-2;j<=2;j++){
    c.save();c.translate(0,-28);c.rotate(j*.37)
    path(c,'M0 0Q-28 -37 -4 -67Q21 -36 0 0Z',j%2?'#35bc84':'#70e68c',ink,3)
    line(c,0,-5,-3,-41,'#148283',3)
    c.restore()
  }
  poly(c,[-25,-33,25,-33,18,0,-18,0],'#ed7a51',ink,3)
  rect(c,-27,-38,54,11,'#ffbf6b',ink,3,4)
  c.restore()
}
function curtains(c,w,h){
  for(let j=0;j<=w;j+=34){
    rect(c,j-15,-20,34,h*.31+(j%4)*13,gradient(c,j-15,0,j+19,0,'#8f1844','#f7465b','#9a1e46'),'#571343',2,15)
  }
  for(const d of [-1,1]){
    c.save();c.translate(d===1?0:w,0);c.scale(d,1)
    path(c,'M0 0H190Q180 158 38 312L99 700H0Z','#c6224a','#501947',4)
    path(c,'M100 0Q85 170 14 309L51 700',null,'#941343',14)
    line(c,0,319,42,311,yellow,14)
    c.restore()
  }
}

// Paint the backdrop only on resize or a room change.
export function background(c,w,h,room,small){
  const {theme}=room,colors=palette[theme],edge=small?183:159
  rect(c,0,0,w,h,gradient(c,0,0,0,h,...colors))
  for(let y=edge;y<h;y+=76){
    for(let x=-76;x<w;x+=76)if(((x+y-edge)/76)%2)rect(c,x,y,76,76,'#141e3e12')
    line(c,0,y,w,y,'#19234313',2)
  }
  rect(c,0,edge-20,w,20,'#254166')
  rect(c,0,edge-23,w,8,'#a0d9de')
  if(theme==='cinema')curtains(c,w,h)
  else if(theme==='class'){
    rect(c,8,5,w-16,edge-31,'#1e6656','#dc8d55',8,5)
    label(c,'Z + Z = ?',small?45:84,92,small?15:24,'#c3f8e5')
    for(let x=w-90;x<w-20;x+=18)line(c,x,82,x+12,98,'#bcf4db',3)
    rect(c,w-135,edge-40,69,15,cream,ink,2,3)
  }else{
    for(const d of [-1,1]){
      const size=small?159:234
      windowView(c,d===-1?12:w-size-12,8,size,edge-45,theme==='train'||room.level===4)
    }
    if(theme==='train'){
      line(c,0,16,w,16,'#193656',11)
      line(c,0,13,w,13,cream,3)
      for(const x of [38,w-38]){
        line(c,x,15,x,52,ink,7)
        circle(c,x,65,17,null,ink,10)
        circle(c,x,65,17,null,yellow,6)
      }
    }
  }
  if(!small){
    if(theme==='office'||theme==='class'){
      plant(c,58,255);plant(c,w-63,262)
      plant(c,59,h-37);plant(c,w-62,h-38)
    }
    for(const x of [70,w-70]){
      line(c,x,0,x,40,ink,4)
      circle(c,x,55,17,cream,ink,3)
      poly(c,[x-29,53,x-12,30,x+12,30,x+29,53],yellow,ink,3)
    }
  }
}
export function banner(c,w,small,room,outcome){
  const y=small?42:35,sw=small?352:406
  const bg=outcome?(outcome.perfect?aqua:cream):ink
  for(const d of [-1,1])line(c,w/2+d*sw*.35,0,w/2+d*sw*.35,y,ink,5)
  rect(c,w/2-sw*.5,y-23,sw,52,'#12214091',null,0,19)
  rect(c,w/2-sw*.5,y-26,sw,52,bg,outcome?ink:'#8ddcef',3,19)
  const x=w/2-sw*.5+28
  if(outcome){
    label(c,outcome.count+' / '+room.total+' yawning'+(outcome.perfect?'!':''),w/2,y+2,small?26:28,ink)
  }else{
    circle(c,x,y,17,yellow)
    label(c,String(room.level+1),x,y+1,21,ink)
    label(c,room.name,w/2+14,y+1,small?25:27,cream)
  }
}

function chair(c,theme){
  oval(c,0,82,73,10,'#10163447')
  const seat=theme==='cinema'?['#eb3862','#a11950']:theme==='train'?['#647fec','#32429a']:['#50d3d4','#197ca3']
  rect(c,-60,-39,120,118,seat[1],ink,4,26)
  rect(c,-58,-37,116,98,seat[0],null,0,24)
  for(const d of [-1,1]){
    line(c,52*d,-10,52*d,28,seat[1],3)
    rect(c,59*d-10,43,20,37,seat[1],ink,3,7)
  }
}
function cup(c){
  oval(c,1,2,16,4,'#77344580')
  circle(c,11,-11,6,cream,ink,2.6)
  rect(c,-11,-20,22,22,cream,ink,2.6,5)
  rect(c,-10,-13,20,7,pink)
  oval(c,0,-20,11,4,'#84444b',ink,2.4)
}
function surface(c,theme,id){
  if(theme==='cinema'){
    c.save();c.translate(43,77)
    poly(c,[-17,-27,17,-27,12,4,-12,4],cream,ink,3)
    for(const d of [-1,0,1])line(c,9*d,-25,7*d,2,pink,4)
    for(const [x,y] of [[-8,-26],[9,-27],[3,-33],[1,-25]])circle(c,x,y,7,'#ffe894',ink,2)
    c.restore();return
  }
  if(theme==='train')return
  rect(c,-71,65,142,24,'#ba654e',ink,4,7)
  rect(c,-71,62,142,15,'#ffd589',ink,3,5)
  for(const x of [-58,-16,31])line(c,x,69,x+13,69,'#e5955d',2)
  c.save();c.translate(id%2?44:-43,73)
  if(theme==='office'&&id%3!==2)cup(c)
  else{
    rect(c,-19,-8,38,10,'#9adfcc',ink,2.6,3)
    rect(c,-15,-18,35,11,cream,ink,2.6,3)
    line(c,-7,-13,14,-13,'#da9676',3)
  }
  c.restore()
}
function video(c,character,pose){
  oval(c,0,80,68,9,'#10163447')
  rect(c,-26,57,52,24,'#396083',ink,3)
  rect(c,-47,76,94,10,'#739db9',ink,3,4)
  rect(c,-71,-66,142,136,'#394163',ink,4,13)
  circle(c,0,-60,3,'#ff7668')
  c.save()
  rect(c,-63,-55,126,111,'#c6f3fb',ink,2,7);c.clip()
  poly(c,[-63,-33,-44,-55,-19,-55,-63,-6],'#fff8')
  c.translate(0,5);c.scale(.83,.83);portrait(c,character,pose)
  c.restore()
  rect(c,-36,40,72,26,'#272747',ink,2,9)
  circle(c,-24,53,4.5,pink)
  label(c,'BOSS',7,54,16,cream)
}
function phone(c,t){
  c.save();c.translate(7,21+Math.sin(t*2)*2);c.rotate(-.08)
  rect(c,-22,-18,44,61,'#232643',ink,3,7)
  rect(c,-18,-14,36,48,'#6ee6ff',null,0,5)
  for(let j=0;j<3;j++)rect(c,-13,-9+j*13,18+4*j,8,j===1?pink:cream,null,0,4)
  for(const d of [-1,1])oval(c,21*d,22,8,12,'#ffbd88',ink,3)
  c.restore()
}
function snooze(c,t){
  for(let j=0;j<2;j++){
    const k=(t*.58+.5*j)%1
    c.save();c.translate(36+12*k,3-70*k);c.rotate(.33-.6*k)
    c.globalAlpha=clamp((1-k)*6)
    label(c,'Z',0,0,33-13*k,aqua,'center',ink,5)
    c.restore()
  }
}
export function occupant(c,room,seat,p,pose,t,selected){
  c.save();c.translate(p.x,p.y);c.scale(p.scale,p.scale)
  if(selected||pose.open>.07){
    const active=pose.open>.07
    rect(c,-76,-81,152,172,active?'#ffe25c25':'#e6fff32a',active?yellow:cream,5.7,39)
  }
  if(seat.boss)video(c,seat.character,pose)
  else{
    chair(c,room.theme)
    c.save();c.translate(pose.holding?Math.sin(t*27)*1.9:0,pose.bob)
    portrait(c,seat.character,pose)
    c.restore()
    surface(c,room.theme,seat.id)
    if(seat.phone)phone(c,t)
  }
  if(pose.open>.36){
    for(const d of [-1,1]){
      for(let j=0;j<2;j++)line(c,d*50,-31-12*j,d*(58+7*pose.open),-31-17*j,cream,4)
    }
    c.save();c.translate(-37,-54);c.rotate(-.16)
    label(c,seat.boss?'YAWN':seat.character%2?'Aah':'Ahh',0,0,23,yellow,'center',ink,4)
    c.restore()
  }
  if(pose.asleep>.16)snooze(c,t+seat.id)
  if(seat.need===2&&!pose.open&&!pose.asleep){
    const x=46,y=-51
    rect(c,x-25,y-17,50,34,pose.holding?yellow:pink,ink,3.5,15)
    label(c,pose.holding?'×1':'×2',x,y+1,21,pose.holding?ink:'#fff')
  }
  c.restore()
}

export function route(c,a,b,small,phase,t,reduced){
  const vertical=a.x===b.x
  c.save()
  c.translate((a.x+b.x)/2,(a.y+b.y)/2+(vertical?6:0))
  c.rotate(Math.atan2(b.y-a.y,b.x-a.x))
  if(phase==='block'){
    rect(c,-7,-37,14,74,'#92aaca',ink,3,6)
    for(let j=-1;j<=1;j++)line(c,-2,j*15,2,j*15,cream,4)
  }else{
    const active=typeof phase==='number'&&phase>=0
    const dx=vertical?(small?19:11.5):(small?14:34)
    if(phase==='off')c.globalAlpha=.31
    if(!reduced&&phase==='idle')c.translate(1.5*Math.sin(t*3),0)
    const fill=active?aqua:yellow
    poly(c,[-dx,-5,dx-15,-5,dx-15,-13,dx+1,0,dx-15,13,dx-15,5,-dx,5],fill,ink,3.3)
    if(active&&phase<1){
      const x=(phase-.5)*dx*3
      circle(c,x,0,9.5,aqua,ink,3)
      circle(c,x-2,-3,3.5,'#fff')
      circle(c,x-14,0,4,cream)
    }
  }
  c.restore()
}
