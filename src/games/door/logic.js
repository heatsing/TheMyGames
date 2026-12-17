// Times refer to the instant feet reach the threshold. The grace period
// lets a waiting shopper pass, but never lets the door touch a person.
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const approach=4.15
export const patience=.68
export const shiftSize=18

function arrivals(random){
  const list=[]
  let t=1.1,side=-1
  function add(bird,offset,style,tail=false){
    list.push({bird,at:t,side:offset,style,tail})
  }
  for(let i=0;i<shiftSize;i++){
    const pace=i/(shiftSize-1)
    const coat=i===0?0:Math.floor(random()*6)
    // Keep the same maximum score every shift. Randomize the way a
    // pigeon approaches, never the number of scoring opportunities.
    const tail=i>=2&&i%5!==1&&(i%4===2||random()<.24)
    add(false,side,coat,tail)
    if(tail){
      // This bird follows the suitcase. Allow enough time to close,
      // even when the shopper is let through at the end of their wait.
      t+=1.38
      add(true,-side,i%4,true)
    }else if(i===0||i%5!==1){
      t+=1.82-.41*pace+random()*.25
      add(true,-side,i%4)
    }
    if(i>3&&i%5===4){
      t+=.72
      add(true,side,3)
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
