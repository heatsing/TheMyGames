const {abs,cos,sin,max,min,PI}=Math
export const clamp=(n,a,b)=>max(a,min(b,n))
export function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
export function layout(width,height){
 const scale=min(width/920,height/585)
 return {scale,ox:width/2,oy:height*.695}
}
export const HOLD=.22, LIMIT=2.45
const ease=t=> t*t*(3-2*t)
const mix=(a,b,k)=>a+(b-a)*k
export class Study{
 constructor(seed=32){
  this.rand=random(seed)
  this.time=0;this.age=0;this.burn=0;this.ash=16
  this.swirls=[];this.puffs=[];this.flecks=[];this.drift=0
  this.cloud=[];this.breathFlow=0;this.drops=0;this.shedAt=65
  this.drawTime=0;this.amount=0;this.inhale=0;this.exhale=0
  this.breathAge=0;this.breathDuration=0;this.breathSize=0
  this.lift=0;this.held=false;this.spent=false;this.started=false
  this.heat=.25;this.tilt=0;this.pull=0;this.knock=0
  this.stopped=false;this.cooled=0;this.automatic=false
  // The scene opens on a lit ember. The paper waits for the first draw.
  for(let i=0;i<246;i++)this.step(1/60,true)
 }
 get stick(){
  const lift=ease(this.lift),tilt=this.tilt,knock=this.knock
  const a=mix(.065,-.66,lift)+tilt*(.19+this.burn*.00065)+sin(knock*19)*knock*.116
  const paper=335-this.burn,center=190-this.burn*.55
  const len=paper+131
  // Rotate around the glass notch, then lift towards the foreground.
  const ex=mix(-187+(len-center)*cos(a),-47-.32*this.burn,lift)
  const ey=mix(-21+(len-center)*sin(a),-128+sin(this.time*3)*2.6,lift)-knock*11
  const x=ex-len*cos(a),y=ey-len*sin(a)
  return {x,y,a,ex,ey,paper,tipX:ex+this.ash*cos(a),tipY:ey+this.ash*sin(a)}
 }
 hit(x,y,pad=40){
  const s=this.stick,dx=x-s.x,dy=y-s.y,u=dx*cos(s.a)+dy*sin(s.a)
  return abs(dy*cos(s.a)-dx*sin(s.a))<=pad&&u>-pad&&u<s.paper+131+this.ash+pad
 }
 get finished(){return this.stopped&&this.cooled>(this.automatic?3.1:1.85)}
 get life(){return 1-this.burn/330}
 begin(){
  if(this.stopped||this.held)return
  this.held=true;this.spent=false;this.drawTime=0;this.amount=0
 }
 finishDraw(){
  if(this.amount>0){
   this.breathSize=clamp(this.amount/32,.14,1.2)
   this.breathAge=-.18
   this.breathDuration=.6+this.breathSize*1.28
   this.amount=0
  }
  this.inhale=0;this.spent=true
 }
 release(cancel=false){
  if(this.held&&!this.spent){
   if(cancel){this.inhale=0;this.amount=0}
   else this.finishDraw()
  }
  this.held=false;this.pull=0
 }
 blow(x,y,vx,vy){
  if(this.stopped||!Number.isFinite(vx+vy))return
  const dx=clamp(vx,-1e3,1e3),dy=clamp(vy,-1e3,1e3)
  this.swirls.push({x,y,dx,dy,age:0})
  if(this.swirls.length>9)this.swirls.shift()
  for(const bunch of [this.puffs,this.cloud])for(const p of bunch){
   const r=((p.x-x)**2+(p.y-y)**2)/36000
   const f=.13*max(0,1-r)
   p.vx+=dx*f;p.vy+=dy*f
  }
 }
 tap(){
  if(this.stopped)return
  this.knock=.48
  this.scatter()
 }
 scatter(){
  // Tapping an already clean tip can't produce another pile of ash.
  if(this.ash<3)return
  const r=this.rand,s=this.stick,n=clamp(Math.ceil(this.ash*.56),3,32)
  this.drops++
  for(let j=0;j<n;j++){
   const along=r()*this.ash
   const x=s.ex+along*cos(s.a),y=s.ey+along*sin(s.a)+22*(r()-.5)
   const endY=31+32*r()
   const size=j===0?min(15,3+this.ash*.22):.8+4.2*r()
   this.flecks.push({x,y,vx:96*(r()-.39),vy:-18-r()*65,spin:r()*6,omega:16*(r()-.5),endY,bounced:false,radius:size,tone:r()})
  }
  if(this.flecks.length>240)this.flecks.splice(0,this.flecks.length-240)
  this.ash=1;this.shedAt=59+r()*16
 }
 extinguish(automatic=false){
  if(this.stopped)return
  this.release(!automatic)
  this.stopped=true;this.automatic=automatic
  this.scatter()
 }
 step(seconds,warm=false){
  if(!Number.isFinite(seconds)||seconds<=0)return
  // Keep identical timing at 15, 30, 60 and 120 Hz, even on slower phones.
  let remaining=min(.25,seconds)
  while(remaining>1e-8){
   const dt=min(1/60,remaining)
   this.advance(dt,warm)
   remaining-=dt
  }
 }
 advance(dt,warm){
  this.time+=dt
  const r=this.rand,t=this.time
  if(!warm&&!this.stopped){
   this.age+=dt
   let used=0
   if(this.held&&!this.spent){
    this.drawTime+=dt
    const active=clamp(this.drawTime-HOLD,0,LIMIT)
    if(active>0){
     this.started=true
     this.breathDuration=0
     this.inhale=(1-Math.exp(-active*6))*(1-.24*(active/LIMIT)**3)
     used=dt*17.6*this.inhale
     this.amount+=used
     if(active>=LIMIT)this.finishDraw()
    }
   }
   // Slow smouldering between draws, much faster consumption during one.
   if(this.started){
    const d=min(330-this.burn,used+dt*(.35+.36*this.heat))
    this.burn+=d;this.ash+=d*.78
   }
   if(this.ash>=this.shedAt&&this.lift<.17)this.scatter()
   if(this.burn>=330)this.extinguish(true)
  }
  if(this.stopped)this.cooled+=dt
  const target=this.stopped?0:.18+.04*sin(t*2.4)+.04*sin(t*5)+this.inhale*.88
  this.heat+=(target-this.heat)*(1-Math.exp(-dt*(this.stopped?5:this.inhale?9:2.3)))
  this.knock=max(0,this.knock-dt)
  this.lift=clamp(this.lift+dt*(this.inhale?2.35:-2.9),0,1)
  this.tilt+=((this.stopped?1:this.pull)-this.tilt)*(1-Math.exp(-dt*14))
  const s=this.stick
  for(const f of this.flecks){
   if(f.rest)continue
   f.vy+=dt*610;f.x+=f.vx*dt;f.y+=f.vy*dt;f.spin+=f.omega*dt
   if(f.y>=f.endY){
    f.y=f.endY
    if(f.bounced){f.rest=true;continue}
    f.bounced=true;f.vy=-.18*f.vy;f.vx*=.45
   }
  }
  for(const w of this.swirls)w.age+=dt
  while(this.swirls[0]?.age>.48)this.swirls.shift()
  for(const p of this.puffs){
   p.age+=dt
   const k=p.age,roll=sin(.012*p.y+1.6*t+.005*p.x)
   const ax=sin(t*.87-.017*p.y)*49+roll*42+cos(.025*p.x+.011*p.y)*38
   p.vx+=(ax*min(1,k*.95)-p.vx)*dt*2.1
   p.vy+=(-101-k*13+p.tone*15+23*cos(.015*p.x+roll)-p.vy)*dt*1.65
   p.x+=(p.vx+k*p.jitter*3)*dt;p.y+=p.vy*dt
  }
  while(this.puffs.length&&(this.puffs[0].age>5.4||this.puffs.length>250))this.puffs.shift()
  if(this.cooled<.55){
   this.drift+=dt*(36+this.heat*13)*(1-.81*this.inhale)
   while(this.drift>=1){
    this.drift--
    this.puffs.push({x:s.ex+1+r()*4,y:s.ey-14,vx:(r()-.5)*12,vy:-86-this.heat*55,tone:r(),jitter:r()*2-1,age:0})
   }
  }
  this.breathAge+=dt
  const phase=this.breathDuration?this.breathAge/this.breathDuration:1
  this.exhale=phase>0&&phase<1?Math.sqrt(this.breathSize)*Math.sin(PI*phase**.72)**.72:0
  if(this.exhale){
   this.breathFlow+=dt*(32+62*this.exhale)
   while(this.breathFlow>=1){
    this.breathFlow--
    const wave=sin(this.breathAge*6.8),power=330+this.exhale*235
    this.cloud.push({x:-443+12*r(),y:-40+wave*9+28*(r()-.5),
     vx:power*(.85+r()*.32),vy:-power*(.24+.13*wave+r()*.3),
     age:0,tone:r(),jitter:r()*2-1,strength:this.exhale})
   }
  }
  // A released breath travels horizontally first, then rolls and rises.
  for(const p of this.cloud){
   p.age+=dt
   const u=p.age,spin=p.jitter*3+u*4+sin(t*2+p.x*.013)
   p.vx+=dt*(86*sin(spin)+20-p.vx*.85)
   p.vy+=dt*(103*cos(spin)-93+32*p.jitter-p.vy*.89)
   p.x+=p.vx*dt;p.y+=p.vy*dt
  }
  while(this.cloud.length&&(this.cloud[0].age>3.75||this.cloud.length>330))this.cloud.shift()
 }
}
