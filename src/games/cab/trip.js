import {place,route,length,dist,clamp,snap,rider,signal,angle,recenter,traffic,moveTraffic} from '../ride/city.js'
const {abs,min,max,sign,round,sin,cos,PI}=Math
export const stops=[
 place(120,210,1,'Hotel Nova'),place(90,240,-1,'Arts Center'),place(210,180,1,'Central Station'),place(60,90,1,'City Clinic'),
 place(240,150,1,'Skyline Mall'),place(150,60,1,'Opera House'),place(60,210,-1,'Bay Market'),place(180,270,1,'Harbor Inn'),
 place(270,120,1,'East Terminal'),place(30,180,1,'West Pier'),place(120,90,-1,'Tech Park'),place(210,240,1,'Orchard Plaza')]
export const names=['Ava','Miles','Lena','Noah','Jade','Alex','Mina','Theo','Zoe','Luis','Aya','Sam']
export const meters=(p,q)=>Math.round(length(route(p,q)))
export const cash=n=>(n<0?'−':'')+'$'+abs(n).toFixed(2)
export function parkable(p,q){
 const along=q.vert?p.z-q.z:p.x-q.x,across=(q.vert?p.x-q.x:p.z-q.z)*q.side
 return abs(along)<9&&across>1&&across<6.1
}
// Work in road coordinates so prompts stay useful even after a missed stop.
function approach(p,q){
 if(!q)return null
 const along=q.vert?p.z-q.z:p.x-q.x,across=q.vert?p.x-q.x:p.z-q.z
 const heading=q.vert?cos(p.yaw):sin(p.yaw)
 if(abs(heading)<.71||abs(along)>27||abs(across)>6)return null
 return {ahead:along*sign(heading)*(q.vert?1:-1),side:heading*q.side>0?'right':'left',correct:across*q.side>1}
}
function nextLight(p,t){
 const ns=abs(cos(p.yaw))>.86
 if(!ns&&abs(sin(p.yaw))<=.86)return null
 const forward=ns?-cos(p.yaw):sin(p.yaw),a=ns?p.z:p.x,b=ns?p.x:p.z
 const ix=snap(b),iz=snap(a+sign(forward)*20)
 const distance=(iz-a)*sign(forward)-8
 if(distance<=0||distance>35||abs(b-ix)>6||iz<0||iz>300)return null
 const x=ns?ix:iz,z=ns?iz:ix
 return {red:signal(x,z,t)!==ns,distance:Math.ceil(distance),seconds:Math.ceil(8-(t+.13*x+.08*z)%8)}
}
export function simulate(p,input,dt,t,wet,cars,warn,stop=null){
 const steering=clamp(input.turn||0,-1,1),v=p.speed
 p.steer+=(steering-p.steer)*(1-Math.exp(-10*dt))
 const grip=wet?.78:1
 p.braking=!!input.brake&&v>0
 // A sustained press on the brake shifts into reverse only after a brief stop.
 if(input.brake){
  if(v>0){p.speed=max(0,v-10*grip*dt);p.shiftDelay=.42}
  else if(p.shiftDelay>0)p.shiftDelay=max(0,p.shiftDelay-dt)
  else p.speed=max(-4,v-3*dt)
 }else{
  p.shiftDelay=0
  if(input.gas)p.speed=min(wet?13:16,v+(v<0?9:4.8)*dt)
  else p.speed=sign(v)*max(0,abs(v)-dt*(3.8+abs(v)*.24)*grip)
 }
 // Ease into a pickup at city speed, without steering across the centre line.
 // Holding the accelerator still allows passing the zone.
 if(stop&&stop.ahead>-9&&p.speed>0&&!input.brake&&abs(steering)<.4){
  const limit=Math.sqrt((stop.correct?36:64)+12*max(0,stop.ahead-6))
  if(p.speed>limit)p.speed=max(limit,v-6*dt)
 }
 // Ease off the accelerator into tight corners.
 if(abs(p.steer)>.38&&p.speed>7.5)p.speed=max(7.5,p.speed-15*dt)
 if(input.brake&&v>10&&!p.hard){p.harsh++;p.hard=true;warn('Hard braking')}
 if(!input.brake)p.hard=false
 // Bicycle steering, with speed-sensitive lock and a small assist on straight roads.
 p.yaw=angle(p.yaw+dt*p.steer*clamp(v/4.8,-1.52,1.52)*(wet?.88:1))
 const delta=angle(round(p.yaw/(PI/2))*PI/2-p.yaw)
 if(!steering&&abs(p.steer)<.4&&abs(delta)<.32&&abs(v)>.1){
  p.yaw=angle(p.yaw+delta*(1-Math.exp(-dt*8)))
 }
 const shift=p.speed*dt
 let x=p.x+sin(p.yaw)*shift,z=p.z-cos(p.yaw)*shift
 // Gentle lane centering after a turn. Manual steering always wins.
 if(abs(delta)<.08&&!steering&&abs(p.steer)<.12&&p.speed>1){
  const vertical=abs(cos(p.yaw))>.8
  const cross=vertical?x:z,along=vertical?z:x
  const side=sign(vertical?cos(p.yaw):sin(p.yaw))
  const offset=cross-snap(cross)
  if(abs(along-snap(along))>8&&(offset*side>-.65||stop?.correct)){
   const lane=stop?.correct?4.35*sign(offset):2.8*side
   const shift=clamp(lane-offset,-1.4,1.4)*dt
   if(vertical)x+=shift;else z+=shift
  }
 }
 const ix=snap(x),iz=snap(z),dx=abs(x-ix),dz=abs(z-iz)
 p.cool=max(0,p.cool-dt)
 let curb=min(dx,dz)>5.85||min(x,z)<-5.85||max(x,z)>305.85
 // A glancing scrape follows the curb. A head-on impact still needs reverse.
 if(curb&&abs(delta)<.44){
  const followsStreet=abs(cos(p.yaw))>.8
  const cross=followsStreet?x:z
  const along=followsStreet?z:x
  if(abs(cross-snap(cross))>5.85&&along>=-5.85&&along<=305.85){
   if(followsStreet)x=p.x;else z=p.z
   p.yaw=angle(p.yaw+delta);p.speed=clamp(p.speed,-2,4)
   curb=false
  }
 }
 const collision=cars.some(c=>abs(c.x-x)<(c.v?1.88:3.03)&&abs(c.z-z)<(c.v?3.03:1.88)&&dist(c,{x,z})<dist(c,p))
 if(curb||collision){
  if(!p.cool){
   if(abs(v)>3.5)p.bumps++
   p.cool=1.6;warn(curb?'Curb · Reverse or recenter':'Car ahead · Brake or change lanes')
  }
  p.blocked=true;p.speed=0;return
 }
 if(abs(p.speed)>1)p.blocked=false
 const ns=abs(p.z-iz)>8&&dz<=8&&dx<6
 const ew=abs(p.x-ix)>8&&dx<=8&&dz<6
 if((ns||ew)&&signal(ix,iz,t)!==ns){p.reds++;warn('Red light · $1.50 fine')}
 p.x=x;p.z=z;p.km+=abs(shift)/1000
}
export class Cab {
 constructor(){
  this.p={...rider(),harsh:0};this.phase='offers';this.log=[];this.batch=0;this.t=0
  this.cars=traffic(0);this.seed=Math.floor(Math.random()*12);this.ride=null;this.target=null;this.rain=false
 }
 get road(){return ['pickup','trip','via','free'].includes(this.phase)}
 get light(){return nextLight(this.p,this.t)}
 get approach(){return approach(this.p,this.target)}
 get near(){return this.target&&parkable(this.p,this.target)}
 get precise(){
  const p=this.p,q=this.target
  return this.near&&this.phase!=='via'&&!this.ride?.assisted&&abs(q.vert?p.z-q.z:p.x-q.x)<=2.5
 }
 get keptPromise(){
  const promise=this.ride?.promise
  if(!promise)return false
  const rules=[['harsh','bumps'],['harsh','bumps','reds'],[],['reds']][this.log.length]
  return rules.every(key=>promise[key]===this.p[key])
 }
 get total(){return this.log.reduce((a,b)=>a+b.net,0)}
 get left(){return this.ride?this.ride.due-this.t:0}
 get aboard(){return ['trip','via','request','waiting','exit'].includes(this.phase)}
 offers(){
  const n=this.log.length
  return [0,1].map(k=>{
   const i=([0,4,8,2][n]+this.batch*2+k)%12
   const from=stops[i],to=stops[(i+[2,5,7,9][n])%12]
   const distance=meters(from,to),approach=meters(this.p,from)
   const id=(this.seed+i)%12
   return {id,name:names[id],from,to,approach,distance,price:round(390+distance*3.1+(n===1?220:0)+k*95)/100,
    rating:(4.71+(id*7%28)/100).toFixed(2),priority:!!k,extra:stops[(i+3)%12],weather:n===1}
  })
 }
 accept(o){
  this.ride={...o,due:this.t+44+o.approach/5,asked:false,bonus:0,wait:0,miss:0,start:{...this.p}}
  this.rain=o.weather;this.phase='pickup';this.target=o.from;this.p.speed=0
 }
 reset(){
  const p=this.p
  recenter(p,this.target)
  if(this.target&&dist(p,this.target)<14){
   const a=this.target
   if(a.vert)p.x=a.x+3*a.side;else p.z=a.z+3*a.side
   if(this.ride)this.ride.assisted=true
  }
 }
 verify(id){
  const r=this.ride
  if(id!==r.id){r.miss++;return false}
  this.phase='boarding';this.anim=0;return true
 }
 reply(yes){
  const r=this.ride
  if(yes&&this.log.length===2){
   r.due+=30+max(0,meters(this.p,r.extra)+meters(r.extra,r.to)-meters(this.p,r.to))/5
   r.bonus=3;this.target=r.extra;this.phase='via'
  }else{
   if(yes)r.promise={...this.p}
   this.phase='trip'
  }
 }
 tick(dt,input,warn){
  if(!this.road&&!['boarding','exit','waiting'].includes(this.phase))return
  const r=this.ride,p=this.p
  this.t+=dt
  for(const car of this.cars){
   const along=(car.v?p.z-car.z:p.x-car.x)*car.dir
   const across=abs(car.v?p.x-car.x:p.z-car.z)
   if(along>0&&along<4.3&&across<1.9)continue
   moveTraffic([car],dt,this.t)
  }
  if(!this.road){
   // Boarding and exiting are automatic and cannot make a rider late.
   r.due+=dt
   // Straighten a diagonally parked car during the passenger animation.
   const axis=this.target.vert?0:PI/2
   const parallel=axis+PI*round((p.yaw-axis)/PI)
   p.yaw=angle(p.yaw+angle(parallel-p.yaw)*min(1,dt/max(.001,1.35-this.anim)))
   this.anim+=dt
   if(this.anim<2.2)return
   if(this.phase==='exit'){this.finish();return}
   if(this.phase==='boarding'){
    r.pickLate=max(0,-this.left);r.depart=this.t;r.tripStart=p.km
    r.due=this.t+(r.priority?34:48)+r.distance/5
   }
   this.phase='trip';this.target=r.to;return
  }
  const approach=this.approach
  if(input.park&&this.near)p.parking=true
  if(input.gas||input.brake||input.turn||!this.near)p.parking=false
  // Honour a late tap on Stop here at the far line of the parking bay.
  if(p.parking&&approach&&9+sign(p.speed)*approach.ahead<=abs(p.speed)*dt+.01)p.speed=0
  simulate(p,input,dt,this.t,this.rain,this.cars,warn,approach)
  if(this.phase==='free')return
  if(r.assisted&&dist(p,this.target)>=14)r.assisted=false
  if(this.near){
   if(!input.gas&&!input.brake){
    const decel=p.parking?10:6
    p.speed=sign(p.speed)*max(0,abs(p.speed)-dt*decel)
   }
   if(abs(p.speed)<.45&&!input.gas){
    if(this.precise)r.curbTip=(r.curbTip||0)+.5
    r.assisted=false
    p.parking=false
    p.speed=p.steer=0;this.anim=0
    this.phase=this.phase==='pickup'?'verify':this.phase==='via'?'waiting':'exit'
    return
   }
  }
  if(this.phase==='trip'&&!r.asked&&this.t-r.depart>5&&dist(p,r.to)>25){
   r.asked=true;this.phase='request'
  }
 }
 finish(cancel=false){
  const r=this.ride,p=this.p
  const late=Math.ceil((r.pickLate||0)+max(0,-this.left)),bumps=p.bumps-r.start.bumps,reds=p.reds-r.start.reds,harsh=p.harsh-r.start.harsh
  const stars=cancel?0:max(1,5-bumps-reds-min(1,r.miss)-Math.floor(harsh/2)-Math.ceil(late/25))
  if(r.promise)r.bonus=this.keptPromise?1:0
  const curbTip=cancel?0:r.curbTip||0
  const fare=cancel?0:r.price+r.bonus,tip=(stars===5?3:stars===4?1:0)+curbTip
  const cost=round((p.km-r.start.km)*85)/100+reds*1.5+bumps
  const bonus=cancel?0:r.bonus,distance=Math.round((p.km-r.start.km)*1000)
  this.log.push({name:r.name,stars,fare,bonus,tip,curbTip,cost,distance,net:fare+tip-cost,late,bumps,reds,harsh,cancel})
  this.p.speed=0;this.ride=this.target=null;this.phase='receipt';this.rain=false;this.batch=0
 }
}
