export const clamp=x=>Math.max(0,Math.min(1,x))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export const latch=.38
export const tasks=['Open the chips','Pop the soda','Move the chair','Turn the handle','Slide the door']
const friction=[.85,1,1.22,1.42]
const threshold=[.91,.72,.55,latch]
const impulse=[.13,.27,.16,.19]

// Time is in seconds and travel is measured in fractions of the current
// task. The latch and door share one task, but need separate gestures.
export class Night {
  constructor(random=Math.random){
    this.random=random
    this.state='ready'
    this.previous=''
    this.stage=0
    this.t=this.elapsed=this.phase=this.progress=this.target=0
    this.alert=this.peak=this.turn=this.speed=this.still=this.delay=0
    this.breath=this.snore=this.blink=this.awake=0
    this.period=3.55
    this.nextTurn=6.5+random()*2.6
    this.turnTime=0
    this.snaps=0
    this.events=[]
  }
  get task(){return this.stage+Number(this.stage===3&&this.progress>=latch)}
  get stop(){return this.task===3?latch:1}
  get won(){return this.state==='escaped'||this.state==='ended'&&this.awake===0}
  get score(){
    if(this.state!=='ended'||!this.won)return 0
    const time=Math.min(1,9/Math.max(1,this.elapsed))
    return Math.round(1000*(.48+.3*(1-this.peak)+.22*time))
  }
  get active(){return this.state==='ready'||this.state==='playing'}
  start(){
    if(this.state==='ready')this.state='playing'
  }
  move(goal){
    if(this.state==='playing'&&Number.isFinite(goal)){
      this.target=Math.min(this.stop,Math.max(this.target,goal))
    }
  }
  pause(){
    if(!['playing','between'].includes(this.state))return
    this.previous=this.state
    this.state='paused'
    this.target=this.progress
    this.speed=0
  }
  resume(){if(this.state==='paused')this.state=this.previous}
  sleep(dt){
    this.phase+=dt/this.period
    if(this.phase>=1){
      this.phase-=1
      this.period=3.05+this.random()*1.15
    }
    if(this.elapsed>=this.nextTurn&&this.stage>=1){
      this.turnTime=1.4
      this.nextTurn=this.elapsed+5.7+this.random()*3
    }
    this.turnTime=Math.max(0,this.turnTime-dt)
    const toss=Math.sin(this.turnTime*Math.PI/1.4)**2
    this.turn=Math.max(toss,.68*smooth((this.alert-.43)/.41))
    this.blink=Math.max(.7*toss,smooth((this.alert-.58)/.31))
    this.breath=.5-.5*Math.cos(2*Math.PI*this.phase)
    this.snore=smooth(this.phase/.13)*smooth((.54-this.phase)/.14)*(1-this.turn)
  }
  advance(seconds){
    this.events.length=0
    if(this.state==='paused'||this.state==='ended')return this.events
    while(seconds>1e-8&&this.state!=='ended'){
      const dt=Math.min(1/120,seconds)
      seconds-=dt
      this.t+=dt
      if(this.state==='caught'||this.state==='escaped'){
        this.delay+=dt
        if(this.state==='caught'){
          this.awake=smooth(this.delay/.32)
          this.turn=this.snore=this.blink=0
        }else this.sleep(dt)
        if(this.delay>1.18)this.state='ended'
        continue
      }
      this.sleep(dt)
      if(this.state==='ready')continue
      if(this.state==='playing')this.elapsed+=dt
      const before=this.progress
      // A short damped follow-through filters coalesced touch events.
      // Large flings still travel through every noisy point on the path.
      const delta=this.target-before
      const dx=delta<.00045?delta:Math.min(4.5*dt,delta*(1-Math.exp(-dt/.056)))
      this.progress+=dx
      this.speed+=(dx/dt-this.speed)*(1-Math.exp(-dt/.047))
      this.still=dx>.00002?0:this.still+dt
      const masking=(1-.68*this.snore)*(1+.72*this.turn)
      const crossed=before<threshold[this.stage]&&this.progress>=threshold[this.stage]
      let noise=friction[this.stage]*dx*(.17+.69*Math.pow(this.speed,.92))
      if(crossed){
        noise+=impulse[this.stage]
        this.snaps++
        this.events.push('snap')
      }
      if(this.stage===3&&this.progress>.74&&this.progress<.89)noise+=.58*dx
      const recovery=this.still>.12?.34+.11*this.snore:.079
      this.alert=clamp(this.alert+noise*masking-recovery*dt)
      this.peak=Math.max(this.peak,this.alert)
      if(this.alert>=1){
        this.state='caught'
        this.delay=this.speed=0
        this.events.push('caught')
      }else if(this.state==='between'){
        this.delay+=dt
        if(this.delay>=1.04){
          this.state='playing'
          this.delay=this.target=this.progress=this.speed=0
          this.stage++
          this.events.push('next')
        }
      }else if(this.progress>=1){
        this.delay=this.speed=0
        this.state=this.stage===3?'escaped':'between'
        this.events.push(this.state)
      }else if(this.stage===3&&crossed)this.events.push('unlatched')
    }
    return this.events
  }
}
