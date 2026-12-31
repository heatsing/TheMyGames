export const clamp=x=>Math.max(0,Math.min(1,x))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export const latch=.38
export const tasks=['Open the chips','Pop the soda','Move the chair','Turn the handle','Slide the door','Mute the phone','Lift the keys']
const friction=[.85,1,1.22,1.42,.86,1.08]
const threshold=[.91,.72,.55,latch,.88,.44]
const impulse=[.13,.27,.16,.19,.14,.22]

// Time is in seconds and travel is measured in fractions of the current
// task. The latch and door share one task, but need separate gestures.
export class Night {
  constructor(random=Math.random,extended=false){
    this.random=random
    this.route=extended?[0,1,4,2,5,3]:[0,1,2,3]
    this.index=0
    this.peek=0
    this.nextPeek=extended?3.4+random()*.9:Infinity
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
  get task(){return this.stage>=4?this.stage+1:this.stage+Number(this.stage===3&&this.progress>=latch)}
  get stop(){return this.task===3?latch:1}
  get won(){return this.state==='escaped'||this.state==='ended'&&this.awake===0}
  get score(){
    if(this.state!=='ended'||!this.won)return 0
    const time=Math.min(1,2.25*this.route.length/Math.max(1,this.elapsed))
    return Math.round(1000*(.48+.3*(1-this.peak)+.22*time))
  }
  get active(){return this.state==='ready'||this.state==='playing'}
  get sleepCue(){
    if(this.alert>=.72)return 'Let go!'
    if(this.turn>.25||this.blink>.4)return 'Stirring'
    if(this.snore>.54)return 'Snoring'
    return 'Light sleep'
  }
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
    // A sleepy glance opens one eye, kills the snore and then fades away.
    // Schedule it during a gesture, never on the transition to a new prop.
    if(this.state==='playing'&&this.index>0&&this.elapsed>=this.nextPeek&&this.turnTime<=0){
      this.peek=1.55
      this.nextPeek=this.elapsed+6.1+this.random()*2
      this.nextTurn=Math.max(this.nextTurn,this.elapsed+2.4)
    }
    this.peek=Math.max(0,this.peek-dt)
    const glance=smooth((1.55-this.peek)/.23)*smooth(this.peek/.48)
    if(this.elapsed>=this.nextTurn&&this.stage>=1&&!this.peek){
      this.turnTime=1.4
      this.nextTurn=this.elapsed+5.7+this.random()*3
    }
    this.turnTime=Math.max(0,this.turnTime-dt)
    const toss=Math.sin(this.turnTime*Math.PI/1.4)**2
    this.turn=Math.max(toss,.46*glance,.68*smooth((this.alert-.43)/.41))
    this.blink=Math.max(.7*toss,.98*glance,smooth((this.alert-.58)/.31))
    this.breath=.5-.5*Math.cos(2*Math.PI*this.phase)
    this.snore=smooth(this.phase/.13)*smooth((.54-this.phase)/.14)*(1-this.turn)*(1-glance)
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
          this.turn=this.snore=this.blink=this.peek=0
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
      const recovery=this.still>.12?.34+.11*this.snore+(this.peek?.15:0):.079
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
          this.stage=this.route[++this.index]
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
