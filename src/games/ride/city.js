export const {hypot,sin,cos,abs,round,min,max,atan2,PI}=Math
export const clamp=(v,a,b)=>min(b,max(a,v))
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const angle=a=>atan2(sin(a),cos(a))
export const snap=v=>60*round(v/60)
export const avenue=['Bay','Ash','Market','Grand','Union','King']
export const street=['North','Pine','Willow','Canal','Pearl','Harbor']
export const vertical=p=>abs(p.x-snap(p.x))<abs(p.z-snap(p.z))
export function place(x,z,side,name,meal){
 const vert=x%60===0
 return {x,z,side,name,meal,vert,face:{x:x+(vert?side*10:0),z:z+(vert?0:side*10)},road:vert?avenue[x/60]+' Ave':street[z/60]+' St'}
}
export const shops=[
 place(120,210,1,'Ember Pizza','Margherita'),place(90,240,-1,'June Café','Latte & toast'),
 place(240,150,-1,'Bao House','Soup dumplings'),place(150,60,1,'Saffron','Curry bowl'),
 place(60,90,1,'Nori','Salmon rolls'),place(210,240,1,'Bluebird','Cheeseburger')]
export const homes=[
 place(210,180,-1,'Canal Lofts'),place(60,150,-1,'Ash Court'),
 place(90,60,-1,'Pine Gardens'),place(240,90,1,'Union Place'),
 place(180,270,1,'Grand House'),place(30,180,1,'West End'),
 place(270,120,1,'Willow Court'),place(120,30,-1,'Market Flats')]
export const playable=(x,z)=>x>=-6.45&&z>=-6.45&&x<=306.45&&z<=306.45&&min(abs(x-snap(x)),abs(z-snap(z)))<=6.45
const edges=p=>{
 const v=vertical(p),a=clamp(v?p.z:p.x,0,300),b=snap(v?p.x:p.z)
 return [...new Set([Math.floor(a/60)*60,Math.ceil(a/60)*60])].map(t=>v?{x:b,z:t}:{x:t,z:b})
}
export function route(p,to){
 const v=vertical(p),origin=v?{x:snap(p.x),z:p.z}:{x:p.x,z:snap(p.z)}
 if((v&&origin.x===to.x)||(!v&&origin.z===to.z))return[origin,to]
 let best=Infinity,path
 for(const a of edges(p))for(const b of edges(to)){
  const d=dist(origin,a)+abs(a.x-b.x)+abs(a.z-b.z)+dist(b,to)
  if(d>=best)continue
  best=d
  const mid=to.vert?{x:b.x,z:a.z}:{x:a.x,z:b.z}
  path=[origin,a,mid,b,to].filter((pt,i,list)=>!i||dist(pt,list[i-1])>.01)
 }
 return path
}
export const length=path=>path.reduce((v,b,j)=>j?v+dist(path[j-1],b):0,0)
// Move sideways onto the current street, keeping distance travelled and fines.
export function recenter(p,target){
 if(vertical(p))p.x=snap(p.x);else p.z=snap(p.z)
 const next=target&&route(p,target).find(q=>q===target||dist(q,p)>8)
 p.yaw=next&&dist(next,p)>.01?atan2(next.x-p.x,p.z-next.z):angle(p.yaw+PI)
 p.speed=p.steer=p.lean=p.shiftDelay=0
 p.braking=p.parking=p.hard=p.blocked=false
}
export const signal=(x,z,t)=>((t+.13*x+.08*z)%16)<8
export function traffic(t){
 const cars=[]
 for(let i=0;i<6;i++)for(let v of [true,false])for(let dir of [-1,1]){
  const line=i*60,offset=(v?17:63)+i*31+dir*27
  let d=((t*(6+i%3)+offset+400)%360)-30
  if(dir<0)d=300-d

  const center=line+(v?-dir:dir)*2.9

  cars.push({x:v?center:d,z:v?d:center,v,dir,id:cars.length})
 }
 return cars
}
export function moveTraffic(cars,dt,t){
 for(const a of cars){
  const key=a.v?'z':'x', d=a[key], line=Math.round((a.v?a.x:a.z)/60)*60
  const next=a.dir>0?Math.ceil(d/60)*60:Math.floor(d/60)*60
  const stop=signal(a.v?line:next,a.v?next:line,t)!==a.v
  const gap=abs(d-next)-11
  const speed=6+(line/60)%3
  const delta=stop&&gap>=-1e-5?min(speed*dt,max(0,gap)):speed*dt
  a[key]+=a.dir*delta
  if(a[key]>330)a[key]-=360
  if(a[key]<-30)a[key]+=360
 }
}
export function rider(){return{x:122.6,z:274,yaw:0,speed:0,steer:0,lean:0,km:0,cool:0,bumps:0,reds:0}}
export function drive(p,controls,dt,t,rain,cars,notice){
 const {gas,brake,left,right,turn}=controls
 const steering=clamp((turn||0)+(right?1:0)-(left?1:0),-1,1)
 p.steer+=(steering-p.steer)*(1-Math.exp(-dt*9))
 const wet=rain?.69:1
 const speed=p.speed
 if(brake){
  if(speed>0){p.speed=max(0,speed-12*wet*dt);p.shiftDelay=.28}
  else if(p.shiftDelay>0)p.shiftDelay=max(0,p.shiftDelay-dt)
  else p.speed=max(-3.8,speed-3.4*dt)
 }else{
  p.shiftDelay=0
  if(gas)p.speed=min(rain?12:15,speed+(speed<0?9:5.6)*dt)
  else p.speed=Math.sign(speed)*max(0,abs(speed)-dt*(3.7+abs(speed)*.27)*wet)
 }
 const rate=p.steer*(speed<-.3?-1:1)*(2.06-.065*abs(speed))
 p.yaw=angle(p.yaw+dt*rate)
 if(!steering&&abs(p.steer)<.35){
  const delta=angle(round(p.yaw/(PI/2))*PI/2-p.yaw)
  if(abs(delta)<.27)p.yaw+=delta*(1-Math.exp(-dt*6))
 }
 p.lean+=(rate*min(abs(speed)*.02,.082)-p.lean)*dt*5
 p.cool=max(0,p.cool-dt)
 const x=p.x+sin(p.yaw)*p.speed*dt,z=p.z-cos(p.yaw)*p.speed*dt
 const hit=cars.some(a=>abs(a.x-x)<(a.v?1.36:2.57)&&abs(a.z-z)<(a.v?2.57:1.36))
 if(hit&&!p.cool&&abs(speed)>1.6){
  p.bumps++;p.cool=2;p.speed*=.22;notice('Traffic bump · Check the bag')
 }
 if(!playable(x,z)){
  if(abs(speed)>5&&!p.cool){p.bumps++;p.cool=1.5;notice('Curb hit · Turn away or reverse')}
  p.blocked=true;p.speed=0;return
 }
 if(abs(p.speed)>1)p.blocked=false
 const ix=snap(x),iz=snap(z),vx=abs(x-ix),vz=abs(z-iz)
 const north=abs(p.z-iz)>7.4&&vz<=7.4&&vx<6.6
 const east=abs(p.x-ix)>7.4&&vx<=7.4&&vz<6.6
 if((north||east)&&signal(ix,iz,t)!==north){p.reds++;notice('Red light · $1 penalty')}
 p.km+=hypot(p.x-x,p.z-z)/1000;p.x=x;p.z=z
}
export const names=['Maya','Theo','Jules','Nina','Ben','Avery','Kai','Rosa']
const cents = value => Math.round((value + Number.EPSILON) * 100) / 100
export class Shift{
 constructor(){this.p=rider();this.time=0;this.log=[];this.stage='offers';this.earn=0;this.turn=0;this.salt=Math.floor(Math.random()*389)}
 offers(){
  let i=this.log.length
  return [0,1].map(k=>{
    const shop=shops[(i*2+k+this.turn*2)%6],home=homes[(i*2+k+this.turn)%8]
    const travel=length(route(this.p,shop))+length(route(shop,home))
    const r=this.salt+i*23+k*17+this.turn*41
    return {shop,home,travel,pay:cents(4.5+travel*.019+k*.65),code:String(104+r%790),floor:2+r%7,unit:1+r%3,
     gate:String(1200+(r*7)%8800),client:names[r%8],wait:3+r%6,limit:round(69+travel/5.1),wrong:i===1,urgent:k===1}
  })
 }
 accept(o){
  if(this.o||this.stage!=='offers'||this.log.length>=3)return false
  this.pending=null;this.liftTime=0
  this.o={...o};this.start=this.time;this.mistakes=0;this.called=false;this.stage='pickup';this.target=o.shop
  this.oldHits=this.p.bumps;this.oldReds=this.p.reds;this.readyAt=this.time+o.wait+min(9,dist(this.p,o.shop)/10)
  this.rain=this.log.length===1;this.p.speed=0;return true
 }
 get left(){return this.o?this.o.limit-this.time+this.start:0}
 get room(){return this.o.floor*100+this.o.unit}
 get onRoad(){return ['pickup','drop','free'].includes(this.stage)}
 get near(){return this.target&&dist(this.p,this.target)<11.5}
 get receipt(){return this.log.at(-1)}
 get streak(){return this.receipt?.streak||0}
 get clean(){return !!this.o&&this.left>=0&&!this.mistakes&&this.p.bumps===this.oldHits&&this.p.reds===this.oldReds}
 get extraTip(){return .75*this.streak}
 get relocation(){
  if(!this.o?.wrong||this.called)return null
  const next=homes[(homes.findIndex(h=>h.name===this.o.home.name)+3)%homes.length]
  const extra=length(route(this.p,next))-length(route(this.p,this.o.home))
  return {next,seconds:max(30,Math.ceil(extra/5.1))}
 }
 get shiftTime(){return min(480,this.log.length*160+(this.o?min(159,(this.time-this.start)*160/this.o.limit):0))}
 clock(dt){
  if(!this.o||this.stage==='call'||this.stage==='payment')return
  this.time+=dt
  if(this.stage==='rising'){
   this.liftTime=(this.liftTime||0)+dt
   if(this.liftTime>this.o.floor/3+.35)this.stage='hall'
   return
  }
  if(this.stage==='drop'&&!this.called&&(this.time-this.depart>6||this.near)){
   this.stage='call';this.p.speed=0;return
  }
  if(this.onRoad&&this.near&&abs(this.p.speed)<.68){
   this.p.speed=0;this.stage=this.stage==='pickup'?'counter':'gate'
  }
 }
 // Each transition belongs to one active order. UI retries cannot skip a step.
 pack(code){
  if(this.stage!=='counter'||this.time<this.readyAt)return false
  if(code!==this.o.code){this.mistakes++;return false}
  this.stage='drop';this.target=this.o.home;this.depart=this.time
  return true
 }
 answer(){
  if(this.stage!=='call')return false
  const change=this.relocation
  this.called=true
  if(change){this.o.home=this.target=change.next;this.o.limit+=change.seconds}
  this.stage='drop'
  return true
 }
 enterCode(code){
  if(this.stage!=='gate')return false
  if(code!==this.o.gate){this.mistakes++;return false}
  this.stage='lift'
  return true
 }
 chooseFloor(n){
  if(this.stage!=='lift')return false
  if(n!==this.o.floor){this.mistakes++;return false}
  this.stage='rising';this.liftTime=0
  return true
 }
 knock(room){
  if(this.stage!=='hall')return false
  if(room!==this.room){this.mistakes++;return false}
  this.stage='handoff'
  return true
 }
 handover(){
  if(this.stage!=='handoff')return false
  // Freeze delivery time and the tip as soon as the customer takes the bag.
  this.pending=this.quote(false)
  this.stage='payment'
  return true
 }
 quote(cancel){
  const o=this.o,bumps=this.p.bumps-this.oldHits,reds=this.p.reds-this.oldReds
  const late=Math.ceil(max(0,-this.left)),stars=cancel?0:max(1,5-min(2,bumps)-min(2,this.mistakes)-Math.ceil(late/24))
  const streak=!cancel&&this.clean?this.streak+1:0,streakTip=streak?this.extraTip:0
  const tip=stars>=4?cents((stars===5?3.2:1.3)+(o.urgent?.9:0)+streakTip):0
  const pay=cancel?0:cents(o.pay),cash=cents(pay+tip),net=cents(cash-reds)
  return {shop:o.shop.name,meal:o.shop.meal,code:o.code,client:o.client,home:o.home.name,room:this.room,stars,late,bumps,reds,pay,tip,cash,net,cancel,streak,streakTip}
 }
 cancel(){
  if(!this.o||this.stage==='payment')return false
  return this.#close(this.quote(true))
 }
 collect(){
  if(this.stage!=='payment'||!this.o||!this.pending)return false
  return this.#close(this.pending)
 }
 #close(receipt){
  this.earn=cents(this.earn+receipt.net)
  this.log.push(receipt)
  this.pending=null;this.target=null;this.o=null;this.stage='receipt';this.rain=false;this.turn=0
  return true
 }
}
