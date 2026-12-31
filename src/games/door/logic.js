// Times refer to the instant feet reach the threshold. The grace period
// lets a waiting shopper pass, but never lets the door touch a person.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const approach=4.15
export const patience=.68
export function waitLeft(g){
  const e=g.events[g.next]
  if(!e||e.bird||!g.lives||g.time<e.at)return 0
  return clamp(1-(g.time-e.at)/patience)
}
export const shiftSize=18
// Couriers cover the same distance faster. They still wait for a late door.
export const distanceToDoor=(e,time)=>(e.at-time)*(e.express?1.68:1)

// A passerby gets close, checks their phone and veers away before the
// animal reaches the sensor. Decoys never count as missed customers.
export function turnAway(e,time){
  if(!e.decoy)return null
  const t=time-e.at+.94
  if(t< -2.15||t>=.88)return null
  const walk=clamp(-t/2.15),turn=clamp((t-.14)/.74)
  return {distance:.46+walk*2.8+turn*.78,turn,age:t}
}

function arrivals(random){
  const list=[]
  let t=1.1,side=-1
  // Keep the original "bird" flag for every visitor that must stay out.
  // Vary their appearance without adding or removing scored events.
  function add(bird,offset,style,tail=false){
    const e={bird,at:t,side:offset,style,tail}
    list.push(e)
    return e
  }
  for(let i=0;i<shiftSize;i++){
    const pace=i/(shiftSize-1)
    const coat=i===0?0:Math.floor(random()*6)
    // Keep the same maximum score every shift. Randomize the way a
    // pigeon approaches, never the number of scoring opportunities.
    const express=i%5===1,decoy=i%5===3
    const tail=i>=2&&!express&&!decoy&&(i%4===2||random()<.24)
    add(false,side,coat,tail).express=express
    let visitor
    if(tail){
      // This bird follows the suitcase. Allow enough time to close,
      // even when the shopper is let through at the end of their wait.
      t+=1.38
      visitor=add(true,-side,i%4,true)
    }else if(i===0||i%5!==1){
      t+=1.82-.41*pace+random()*.25
      visitor=add(true,-side,i%4)
    }
    if(visitor){
      visitor.animal=i===2?'cat':i===3?'dog':i<2?'pigeon':['cat','dog','pigeon','pigeon'][Math.floor(random()*4)]
      if(decoy)visitor.decoy={style:(coat+2)%6,side,quip:Math.floor(random()*3)}
    }
    if(i>3&&i%5===4){
      t+=.72
      add(true,side,3).animal='pigeon'
    }
    side=random()<.5?-1:1
    t+=1.58-.54*pace+random()*.28
  }
  return list
}

export class Shift{
  constructor(random=Math.random){
    this.events=arrivals(random)
    this.time=0
    this.gap=0
    this.lives=3
    this.customers=0
    this.blocked=0
    this.streak=0
    this.bestStreak=0
    this.sensor=0
    this.next=0
    this.endAt=Infinity
    this.state='ready'
  }
  start(){
    if(this.state==='ready'||this.state==='paused')this.state='playing'
  }
  pause(){
    if(this.state==='playing')this.state='paused'
  }
  advance(seconds,held){
    const results=[]
    if(this.state!=='playing')return results
    // Small substeps keep arrivals and the safety sensor independent of FPS.
    while(seconds>1e-8 && this.state==='playing'){
      const dt=Math.min(1/90,seconds)
      this.time+=dt
      seconds-=dt
      const open=held||this.time<this.sensor
      this.gap=clamp(this.gap+dt*(open?3.7:-4.4))
      const e=this.events[this.next]
      if(e&&this.lives>0&&this.time>=e.at){
        const clear=this.gap>=(e.bird?.25:.72)
        if(e.bird||clear||this.time>=e.at+patience){
          e.resolved=this.time
          e.entered=clear
          e.good=e.bird?!clear:clear
          this.next++
          if(e.good){
            if(e.bird)this.blocked++
            else this.customers++
            this.streak++
            this.bestStreak=Math.max(this.bestStreak,this.streak)
          }else{
            this.lives--
            this.streak=0
          }
          if(clear)this.sensor=this.time+(e.bird?.11:.26)
          if(!this.lives||this.next===this.events.length)this.endAt=this.time+.92
          results.push(e)
        }
      }
      if(this.time>=this.endAt)this.state='ended'
    }
    return results
  }
}
