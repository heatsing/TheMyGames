// Volumes are in full pump strokes. The inlet and outlet are one-way valves.
export const capacity=12.5
export class Balloon {
  constructor(random=Math.random){
    this.limit=9+random()*(capacity-9)
    this.position=0
    this.air=0
    this.state='ready'
  }
  get finished(){return this.state==='banked'||this.state==='popped'}
  get fill(){return this.air/this.limit}
  get points(){
    return this.state==='banked'?Math.min(9999,Math.max(1,Math.floor(this.fill*10000))):0
  }
  // Geometry follows the actual air volume, independent of the hidden burst limit.
  get size(){return Math.cbrt(.085+.915*this.air/capacity)}
  move(position){
    if(this.finished||!Number.isFinite(position))return 0
    const next=Math.max(0,Math.min(1,position))
    const delta=next-this.position
    this.position=next
    if(delta>0){
      this.air+=delta
      this.state='playing'
      if(this.air>=this.limit-1e-10){
        this.air=this.limit
        this.state='popped'
      }
    }
    return delta
  }
  bank(){
    if(this.state==='playing')this.state='banked'
  }
}
