const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const healAt=3
export class Walk {
  constructor(random=Math.random){
    this.random=random
    this.distance=0;this.hearts=3;this.bones=0;this.streak=0
    this.x=0;this.owner=-.21;this.velocity=0;this.strain=0;this.stress=0
    this.invulnerable=0;this.squirreltime=0;this.side=1;this.squirrelIn=3.6
    this.offset=0;this.time=0;this.target=null;this.tapTime=0;this.left=this.right=false
    this.objects=[{x:-.65,y:.9,type:'cone'},{x:0,y:.92,type:'bone'}]
    this.nextRow=1.47;this.started=false
  }
  steer(value){
    this.started=true;this.tapTime=0
    this.target=clamp(value,-.87,.87)
  }
  stop(tap=false){
    // A quick tap can start and finish between frames. Carry it through one
    // short sidestep, unless the player interrupts it with a new command.
    if(tap&&this.target!==null)this.tapTime=.28
    else{this.target=null;this.tapTime=0}
  }
  get rescueDirection(){
    if(this.invulnerable>0||!this.hearts)return 0
    if(this.strain>.76)return Math.sign(this.owner-this.x)
    return this.squirreltime>1.55?-this.side:0
  }
  hit(why){
    if(this.invulnerable>0)return
    this.hearts--;this.streak=0
    this.invulnerable=1.45;this.stress=0
    return why
  }
  row(){
    const lanes=[-.66,0,.66]
    const safe=lanes.splice(Math.floor(this.random()*3),1)[0]
    const obstacles=this.distance>70&&this.random()<.62?2:1
    this.objects.push({x:safe,y:1.11,type:'bone'})
    for(let i=0;i<obstacles;i++)this.objects.push({
      x:lanes.splice(Math.floor(this.random()*lanes.length),1)[0],
      y:1.11,type:'cone'
    })
    this.nextRow=.56+this.random()*.16
  }
  // Vertical positions are fractions of the park view, lateral positions
  // fractions of the usable path. The same routes work on either screen.
  step(dt){
    if(!this.started||!this.hearts)return
    this.time+=dt
    if(this.tapTime>0){
      this.tapTime=Math.max(0,this.tapTime-dt)
      if(!this.tapTime)this.target=null
    }
    this.invulnerable=Math.max(0,this.invulnerable-dt)
    this.squirrelIn-=dt
    let event
    if(this.squirrelIn<=0){
      this.side=this.x>.08?-1:1
      this.squirreltime=2.15;this.squirrelIn=5.7+this.random()*2.4
      event='squirrel'
    }
    this.squirreltime=Math.max(0,this.squirreltime-dt)
    const chase=this.squirreltime>0&&this.squirreltime<1.55
    const speed=(.28+Math.min(.26,this.distance*.0016))*(chase?1.4:1)
    const dy=dt*speed
    this.offset+=dy;this.distance+=dy*24
    this.nextRow-=dy
    if(this.nextRow<=0)this.row()
    const keyed=Number(this.right)-Number(this.left)
    if(keyed)this.steer((this.target??this.x)+keyed*2.35*dt)
    const desired=this.target??(chase?this.side*.94:Math.sin(this.time*2.3)*.46)
    const pull=chase?this.side*11:0
    this.velocity+=((desired-this.x)*92+pull-this.velocity*16)*dt
    this.x=clamp(this.x+this.velocity*dt,-.87,.87)
    this.owner+=(this.x-this.owner)*dt*2.96
    const gap=Math.abs(this.owner-this.x)
    this.strain=clamp(gap/.83+(chase?.14:0),0,1)
    this.stress=clamp(this.stress+dt*(this.strain>.9?1:-.62),0,.34)
    if(this.stress>=.34&&this.invulnerable<=0)event=this.hit('tug')
    for(const item of this.objects){
      const before=item.y
      item.y-=dy
      if(item.y>.666||before<.666)continue
      const dx=Math.abs(item.x-this.x)
      if(item.type==='cone'&&dx<.235){
        event=this.hit('cone')||event
        item.kicked=true
      }else if(item.type==='bone'){
        if(dx>=.29){this.streak=0;continue}
        this.bones++;item.taken=true
        event=event||'bone'
        if(this.hearts>0&&this.hearts<3&&++this.streak===healAt){
          this.streak=0;this.hearts++
          event='heal'
        }
      }
    }
    this.objects=this.objects.filter(item=>item.y>-.15&&!item.taken)
    return event
  }
  get score(){return Math.floor(this.distance)+this.bones*10}
}
