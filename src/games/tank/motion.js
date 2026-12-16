const {sin,cos,atan2,hypot,min,max,abs,exp,PI}=Math
export const clamp=(v,l,h)=>min(h,max(l,v))
const species=[
 // scale, cruising speed, beat, turn rate
 [1.05,42,1.01,1.65],[1.17,61,.92,1.32],[.94,34,.78,1.52],
 [.7,58,1.47,2.4],[.99,38,.82,1.38],[1.21,49,.91,1.24]
]
const mix=(x,y,k,dt)=>x+(y-x)*(1-exp(-k*dt))
const range=(l,h)=>l+Math.random()*(h-l)
export function spawnFish(i,W,mark){
 let loc=[[.28,182,89],[.7,293,36],[.39,398,-21],[.7,103,18],[.52,239,-80],[.28,330,92],[.6,420,-60],[.75,205,50]][i%8]
 return {i,x:loc[0]*W,y:loc[1],z:loc[2],yaw:i%2?PI+.19:.08,turn:0,pitch:0,curve:0,bank:0,
 speed:34,bite:0,phase:range(0,6),effort:.32,mark,dx:W*(i%2?.16:.84),dy:loc[1]+range(-65,65),dz:range(-100,100),
 timer:range(3,8),rest:range(.8,3),pulse:0,panic:0,drift:range(0,6),target:null,depth:.5,size:1}
}
export function flee(actors,p,W){
 for(const f of actors){
  let d=hypot(p.x-f.x,p.y-f.y)
  if(d>400)continue
  f.panic=1.2+range(0,.7)-d/640;f.target=null
  f.dx=clamp(f.x+(f.x>p.x?1:-1)*range(170,390),80,W-80)
  f.dy=clamp(f.y+(f.y>p.y?1:-1)*range(85,165),92,435)
  f.dz=range(-165,-100);f.timer=f.panic+.5;f.pulse=.45
 }
}
export function swim(f,actors,a,food,interest,W,t,dt,night,eat){
 const [scale,cruise,beat,agility]=species[a.i]
 f.depth=(f.z+180)/360
 f.size=scale*(a.baby?.49+.86*a.age:1+.35*a.age)*(.81+.37*f.depth)*min(1.17,.81+W/3000)
 const reach=54*f.size
 const mx=f.x+reach*cos(f.yaw)*cos(f.pitch),my=f.y-reach*sin(f.pitch),mz=f.z+reach*sin(f.yaw)*cos(f.pitch)
 f.panic=max(0,f.panic-dt);f.bite=max(0,f.bite-dt*3.7);f.timer-=dt
 f.pulse=max(0,f.pulse-dt);f.rest-=dt
 if(f.rest<=0){f.pulse=range(.35,.94);f.rest=f.pulse+range(.6,2.9)}
 if(f.timer<0||(!f.panic&&hypot(f.dx-f.x,f.dy-f.y,f.dz-f.z)<62)){
   f.dx=f.x<W*.5?range(W*.58,W-85):range(85,W*.42)
   f.dy=range(a.i===2?75:115,a.i===1?443:389);f.dz=range(-128,128)
   f.timer=range(5.2,13)
 }
 let prey=null,dist=1e5
 if(!f.panic&&a.full<.88)for(let p of food){
   if(p.y>=p.base)continue
   let d=hypot(p.x-mx,p.y-my,p.z-mz)
   let value=d*(f.target===p?.67:1)
   if(actors.some(other=>other!==f&&other.target===p))value+=100
   if(value<dist){prey=p;dist=value}
 }
 f.target=prey
 if(prey){
  dist=hypot(prey.x-mx,prey.y-my,prey.z-mz)
  if(dist<32)f.bite=max(f.bite,.7)
  if(dist<16){eat(prey);prey=f.target=null;f.timer=0;f.bite=1}
 }
 const curious=interest&&!prey&&!f.panic&&hypot(interest.x-f.x,interest.y-f.y)<min(550,W*.7)
 let dx=f.dx-f.x,dy=f.dy-f.y,dz=f.dz-f.z
 if(prey){dx=prey.x-f.x;dy=prey.y-f.y;dz=prey.z-f.z}
 else if(curious){
  // Stagger the curious fish across the front pane. Only one noses the exact spot.
  let slot=actors.indexOf(f)
  const theta=slot*2.4+sin(t*.29)*.23
  let spread=slot===0?0:Math.min(188,96+slot*18)
  dx=clamp(interest.x+cos(theta)*spread,70,W-70)-f.x
  dy=clamp(interest.y+sin(theta)*spread*.84,74,441)-f.y
  dz=202-10*slot-f.z
 }else if(!f.panic){
  dy+=sin(t*.72+f.mark)*23;dz+=sin(t*.46+f.mark)*20
 }
 if(!prey&&!f.panic)for(const b of actors)if(b!==f){
   let x=f.x-b.x,y=f.y-b.y,z=f.z-b.z
   let d=hypot(x,y*1.52,z*.68),avoid=clamp((158-d)/88,0,1)
   dx+=x*3.5*avoid;dy+=y*4.1*avoid;dz+=z*(curious?.48:2.4)*avoid
 }
 let gap=hypot(dx,dy,dz)
 if(!prey){
   const margin=min(W*.25,90*f.size+38)
   dx+=max(0,margin-f.x)*6-max(0,f.x+margin-W)*6
   dy+=max(0,80-f.y)*4-max(0,f.y-438)*4
   if(!curious)dz+=max(0,-132-f.z)*6-max(0,f.z-132)*6
 }
 let err=atan2(dz,dx)-f.yaw
 err=atan2(sin(err),cos(err))
 const cap=f.panic?5.5:prey?3.25:curious?2.2:agility
 const pitch=clamp(atan2(-dy,hypot(dx,dz)),prey?-1.12:-.55,prey?1.12:.55)
 f.turn=mix(f.turn,clamp(err*3.5,-cap,cap),f.panic?13:6.7,dt)
 f.yaw+=dt*f.turn
 f.pitch=mix(f.pitch,pitch,prey?6:2.55,dt)
 f.bank=mix(f.bank,clamp(f.turn*.18,-.42,.42),4,dt)
 f.curve=mix(f.curve,clamp(f.turn*.56,-1.2,1.2),5.8,dt)
 let effort=f.panic?1:prey?.87:curious?.56:f.pulse>0?.67:.09
 let aim=f.panic?224:prey?min(168,max(-32,(gap-reach)*1.85+5)):curious?clamp(gap-reach-8,1,91):cruise*(f.pulse>0?1.55:.49)*(night?.57:1)
 if(prey&&gap<reach-6)aim=-28
 if(curious&&gap<reach+38)effort=.13
 if(!prey&&!f.panic&&!curious&&abs(err)>1.7)aim=cruise*.64
 if(aim>0)aim*=.1+.9*max(0,cos(err))
 f.effort=mix(f.effort,clamp(effort+abs(f.turn)*.17,0,1),5.7,dt)
 f.speed=mix(f.speed,aim,prey?5.6:f.panic?7.4:f.pulse>0?3.4:1.14,dt)
 f.phase+=dt*beat*(2.6+f.effort*5+abs(f.speed)*.032+abs(f.turn)*.6)
 const movement=dt*f.speed*(1-.08*cos(2*f.phase))
 f.x=clamp(f.x+movement*cos(f.yaw)*cos(f.pitch),reach+3,W-reach-3)
 f.y=clamp(f.y-movement*sin(f.pitch)+dt*1.7*sin(t*1.6+f.mark),max(42,reach*.84),482)
 f.z=clamp(f.z+movement*sin(f.yaw)*cos(f.pitch),-175,175)
}
