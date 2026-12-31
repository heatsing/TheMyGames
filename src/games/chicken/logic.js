// Positions refer to the chicken's feet, in meters. Camera zoom never enters the physics.
export const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export const height=11
export const deg=Math.PI/180
const step=1/120, gravity=13.4
export const snapTime=.115
const modes=['boost','glide','spin','dive']
export const aimSpeed=p=>4+44*p
export const minimumPower=.085
export function validPull(saved,score){
  return score>0&&saved?.score===score&&Number.isFinite(saved.power)&&saved.power>=minimumPower&&saved.power<=1&&
    Number.isFinite(saved.angle)&&saved.angle>=4*deg&&saved.angle<=83*deg
}

// Only the sling settings are transferable. A repeat gets new wind and moves.
export function repeatPull(previous){
  if(previous.state!=='landed')return null
  const next=new Flight(previous.random)
  next.aim(previous.power,previous.angle)
  return next
}

export function recordGap(score,target){
  if(!target)return ''
  if(score===target)return 'Best matched!'
  if(score>target)return '+'+(score-target)+' m over best'
  return (target-score)+' m to best'
}

export class Flight {
  constructor(random=Math.random){
    this.random=random
    this.state='ready'
    this.power=this.time=this.clock=this.x=this.vx=this.vy=0
    this.angle=37*deg
    this.y=height
    this.accumulator=this.landing=this.impact=0
    this.mode=''
    this.duration=this.age=this.moves=0
    this.events=[]
  }
  get score(){return Math.floor(this.x)}
  get active(){return this.state==='ready'||this.state==='aim'}
  get speed(){return Math.hypot(this.vx,this.vy)}
  aim(power,angle){
    if(!this.active||!Number.isFinite(power)||!Number.isFinite(angle))return
    this.state='aim'
    this.power=clamp(power)
    this.angle=clamp(angle,4*deg,83*deg)
  }
  cancel(){
    if(!this.active)return
    this.state='ready'
    this.power=0
  }
  release(){
    if(this.state!=='aim')return false
    if(this.power<minimumPower){this.cancel();return false}
    this.state='snap'
    this.time=0
    this.next=.46+this.random()*.26
    this.breeze=this.random()*Math.PI*2
    this.drift=(this.random()-.5)*2.8
    const v=aimSpeed(this.power)
    this.vx=v*Math.cos(this.angle)
    this.vy=v*Math.sin(this.angle)
    return true
  }
  maneuver(){
    // The previous maneuver can't immediately repeat. An early dive needs room to recover.
    const choices=modes.filter(m=>m!==this.last&&(m!=='dive'||this.y>9))
    this.mode=this.last=choices[Math.floor(this.random()*choices.length)]
    this.moves++
    this.age=0
    this.duration=(this.mode==='glide'?1.05:this.mode==='spin'?.8:.64)*(.85+.3*this.random())
    this.strength=(.73+.54*this.random())*(.28+.72*this.power)
    this.next=this.time+this.duration+.42+this.random()*.54
    this.events.push(this.mode)
  }
  tick(){
    this.clock+=step
    if(this.active||this.state==='landed')return
    if(this.state==='snap'){
      this.time+=step
      if(this.time>=snapTime){this.state='fly';this.time=0}
      return
    }
    if(this.state==='tumble'){
      this.landing+=step
      if(this.landing>=.88){this.state='landed';this.events.push('end')}
      return
    }
    this.time+=step
    if(this.time>=this.next&&this.moves<6&&this.y>1.2)this.maneuver()
    this.age+=step
    if(this.age>=this.duration)this.mode=''
    const u=this.mode?this.age/this.duration:0
    const pulse=this.mode?Math.sin(u*Math.PI)*this.strength:0
    let ax=this.drift+1.35*Math.sin(this.breeze+this.time*3.1),ay=-gravity
    ay+=Math.sin(this.breeze+this.time*7.5)*3.5
    switch(this.mode){
      case 'boost':ax+=15*pulse;ay+=29*pulse;break
      case 'glide':ax+=4*pulse;ay+=20*pulse;break
      case 'spin':ax-=5*pulse;ay+=32*pulse*Math.cos(Math.PI*u);break
      case 'dive':ax+=16*pulse;ay-=29*pulse;break
    }
    this.vx=clamp(this.vx+(ax-this.vx*this.vx*.0022)*step,1,63)
    this.vy=clamp(this.vy+(ay-this.vy*Math.abs(this.vy)*.002)*step,-48,51)
    if(this.y+this.vy*step>0){
      this.x+=this.vx*step
      this.y+=this.vy*step
    }else{
      // Interpolate the first ground intersection. Feathers and the comic rebound are visual only.
      this.x+=this.vx*this.y/-this.vy
      this.y=0
      this.impact=clamp(this.speed/50,.28,1)
      this.vx=this.vy=0
      this.state='tumble'
      this.mode=''
      this.events.push('impact')
    }
  }
  advance(dt){
    this.events.length=0
    if(!Number.isFinite(dt)||dt<=0)return this.events
    this.accumulator+=Math.min(dt,30)
    while(this.accumulator+1e-10>=step){
      this.accumulator-=step
      this.tick()
    }
    return this.events
  }
}
