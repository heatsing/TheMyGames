import {dot,rect,text,tau} from './art.js'
import {reach} from './logic.js'

const amber='#ffd36a', mint='#60ffb8'
function stroke(c,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()
}
function trail(c,x,y,u,v,t,color=amber){
 const length=Math.hypot(u-x,v-y)
 if(length<26)return
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
 c.beginPath();c.moveTo(0,0);c.lineTo(length-8,0)
 c.setLineDash([2,8]);c.lineDashOffset=-t*24;stroke(c,color,2.6);c.setLineDash([])
 c.beginPath();c.moveTo(length-9,-6);c.lineTo(length,0);c.lineTo(length-9,6);stroke(c,color,3)
 c.restore()
}
function ring(c,x,y,t,color){
 const r=36+Math.sin(t*4)*3
 c.beginPath();c.arc(x,y,r,0,tau);stroke(c,color+'bf',2)
 c.beginPath();c.arc(x,y,r+6,0,tau);stroke(c,color+'38',2)
}
function flash(c,x,y,t){
 c.save();c.translate(x,y);c.globalAlpha=1-t
 c.beginPath();c.arc(0,0,14+t*50,0,tau);stroke(c,mint,4-t*3)
 for(let i=0;i<10;i++){
  c.rotate(tau/10);c.beginPath();c.moveTo(28+t*50,0);c.lineTo(35+t*58,0);stroke(c,i%2?mint:'#fffacc',3)
 }
 c.restore()
}
// Keep the alignment visible above a thumb without revealing the unlit phone.
function sight(c,g){
 const {x,y}=g.phone,dx=g.plug.x-x,r=g.portRadius
 const aligned=Math.abs(dx)<r
 rect(c,x-71,y-73,142,32,16,'#05151ee8')
 rect(c,x-59,y-59,118,4,2,'#677578')
 rect(c,x-r*.5,y-61,r,8,4,mint)
 const px=x+Math.max(-59,Math.min(59,dx*.5))
 dot(c,px,y-57,9,'#071d1c')
 dot(c,px,y-57,6,aligned?mint:amber)
}
export function cues(c,g,t,pulse){
 const {phone:f,plug:p,n}=g
 if(g.phase==='lost')return
 if(pulse>0)flash(c,f.x,f.y,1-pulse)
 if(g.phase==='won')return
 const idle=!g.drag
 if(n===2){
  rect(c,-116,686,52,34,6,'#b9b9ae');rect(c,-113,690,46,30,6,'#eeeae1')
  dot(c,-90,703,4,g.reachable?mint:'#f68f38')
  if(!g.reachable||g.drag?.kind==='phone'){
   c.save()
   c.beginPath();c.arc(-90,720,reach,-1.99,-.58)
   c.setLineDash([5,7]);stroke(c,g.reachable?mint:g.taut?'#ff7858':amber,2.5)
   c.restore()
   if(!g.reachable){
    if(idle){
     ring(c,f.x,f.y-76,t,amber)
     trail(c,f.x-24,f.y-38,-33,465,t)
    }
    return
   }
  }
 }
 if(n===4&&!g.power){
  if(g.block){
   if(g.adapter.y<545)trail(c,0,g.adapter.y+70,0,606,t)
   else if(g.adapter.y>547)ring(c,0,g.adapter.y+12,t,mint)
  }else if(idle)trail(c,p.x-32,p.y-34,14,477,t)
  else if(Math.hypot(p.x,p.y-463)<48)ring(c,p.x,p.y+10,t,mint)
  return
 }
 if(n===3&&!g.solved||g.blocked)return
 if(!g.lock){
  const dist=Math.hypot(p.x-f.x,p.y-f.y)
  if(n!==1&&g.drag?.kind==='plug'&&dist<141&&!g.fill)sight(c,g)
  if(n!==1||dist<100){
   const color=g.near()?mint:amber
   c.save();c.shadowColor=color;c.shadowBlur=12
   rect(c,f.x-15,f.y+7,30,4,2,color)
   c.restore()
   if(!idle&&dist<92){
    for(const dir of [-1,1]){
     c.beginPath();c.moveTo(f.x+dir*24,f.y+7);c.lineTo(f.x+dir*31,f.y+26)
     stroke(c,color+'ad',2.5)
    }
   }
  }
  if(idle){
   ring(c,p.x,p.y+45,t,amber)
   if(n===0)trail(c,p.x,p.y-10,f.x,f.y+22,t)
  }
 }
 if(n===5&&g.lock){
  const {x,y}=f
  function arc(start,end,color,w){
   c.beginPath();c.arc(x,y,124,Math.PI/2-end,Math.PI/2-start);stroke(c,color,w)
  }
  arc(-1,1,'#061919dc',17);arc(g.target-.18,g.target+.18,mint,12)
  const X=x+124*Math.sin(g.angle),Y=y+124*Math.cos(g.angle)
  dot(c,X,Y,12,'#071d1c');dot(c,X,Y,9,g.contact?mint:'white')
  if(idle)ring(c,X,Y,t,amber)
 }
 if(g.fill>0||n===5&&g.lock){
  if(g.holdTime>=1){
   const remaining=Math.ceil((1-g.fill)*g.holdTime*10)/10
   rect(c,f.x-73,f.y-95,146,58,16,'#05151ee8')
   text(c,(g.contact?'Hold ':'')+remaining.toFixed(1)+'s',f.x,f.y-68,19,g.contact?mint:amber)
  }
  rect(c,f.x-66,f.y-60,132,14,7,'#091c23')
  if(g.fill>0)rect(c,f.x-63,f.y-57,126*g.fill,8,4,g.contact?mint:amber)
 }
}
export function alerts(c,g){
 const msgs=['Are you there?','Your ride is here','Dinner at eight?','Call me back','Photo received']
 g.messages.forEach((id,i)=>{
  let x=g.drag?.index===i?g.drag.delta:0,y=368-i*104
  c.save()
  c.globalAlpha=Math.max(.35,1-Math.abs(x)/230)
  rect(c,x-159,y+5,318,86,18,'#0004')
  rect(c,x-159,y,318,86,18,Math.abs(x)>70?'#c9ffe9':'#fffdf8fa')
  dot(c,x-122,y+43,21,['#db583b','#287766','#7567c0'][id%3])
  text(c,['M','J','A'][id%3],x-122,y+50,20)
  text(c,msgs[id%msgs.length],x+20,y+37,20,'#162329')
  text(c,Math.abs(x)>70?'Release':'←   Swipe away   →',x+20,y+63,15,'#415451')
  c.restore()
 })
}
