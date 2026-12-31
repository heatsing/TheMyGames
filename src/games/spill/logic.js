export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
export const skidSpeed=1.48
// A grip near the bottom still needs room to brake. In the last few
// pixels begin at a tiptoe instead of requiring a swipe off the screen.
export function paceAt(start,current,height){
  const distance=Math.min(130,height*.25),down=Math.max(0,height-start)
  const offset=down<24?distance:0
  const delta=start-current-offset
  return 1.85+clamp(delta/(delta>0?distance:Math.min(distance,Math.max(24,down*.76))),-1,1)*(delta>0?1.25:.9)
}
const routes=[
  [['guest',-1,.63],['waiter',1,.81],['cat',-1,1.04]],
  [['waiter',1,.74],['guest',-1,.94],['cat',1,1.18],['guest',1,.71]],
  [['cat',-1,1.12],['guest',1,.93],['waiter',-1,.8],['cat',1,1.19],['waiter',1,.77]]
]
export const orders=routes.length
// Ellipse radii are shared with the floor art in both renderers.
const patches=[
  [[-.44,6.9,.83,.84]],
  [[.55,5.9,.81,.86],[-.64,12.1,.74,.93]],
  [[-.63,4.4,.74,.82],[.36,10.1,.9,.94],[-.5,16.3,.85,.79]]
]
// Coordinates are metres from the kitchen. A diner steps out of a booth
// as you approach. You can yield, pass behind them, or risk a sprint.
export class Delivery {
  constructor(index=0){
    this.index=index
    this.length=15+4*index
    this.x=this.y=this.vx=this.vy=this.time=this.stride=0
    this.roll=this.pitch=this.dr=this.dp=this.stun=this.hits=0
    this.soup=1
    this.sliding=this.slips=this.skid=0
    this.puddles=patches[index].map(([x,y,rx,ry])=>({x,y,rx,ry,skated:false}))
    this.people=routes[index].map(([kind,side,speed],i)=>{
      const start=i?1.76:1.36
      return {kind,side,speed,x:start*side,seat:(start+.32)*side,y:5+4*i,hit:false,reaction:0,moving:false,rise:kind==='guest'?0:1,
        trigger:kind==='cat'?4.75:clamp(1.05+1.8*start/speed,3.6,5)}
    })
  }
  get wetAhead(){
    return this.puddles.some(p=>!p.skated&&p.y-this.y<3.7&&p.y-this.y>0&&Math.abs(this.x-p.x)<p.rx+.12)
  }
  get speed(){return Math.hypot(this.vx,this.vy)}
  get pace(){
    if(this.stun)return 'Bumped'
    if(this.sliding)return 'Skidding'
    if(this.speed<.12)return 'Still'
    if(this.speed<skidSpeed)return 'Tiptoe'
    return this.speed>2.15?'Rush':'Walk'
  }
  get over(){return this.soup<.15||this.y>=this.length}
  get lookDown(){
    let dip=0
    for(const p of this.people){
      if(p.kind==='cat'){
        const gap=p.y-this.y
        dip=Math.max(dip,clamp((5.4-gap)/2,0,1)*clamp((gap+.2)/1.15,0,1))
      }
    }
    return dip
  }
  get served(){return this.over&&this.soup>=.60}
  get score(){
    const speed=Math.min(1,this.length/Math.max(.01,this.time)/2.18)
    return this.served?Math.round(1000*this.soup*(.82+.18*speed)):0
  }
  advance(seconds,aim,speed){
    const before=this.soup
    let bump,meow=false,slipped=false,stood=false
    while(seconds>1e-8&&!this.over){
      const dt=Math.min(seconds,1/120)
      seconds-=dt
      this.time+=dt
      this.stun=Math.max(0,this.stun-dt)
      this.sliding=Math.max(0,this.sliding-dt*(speed>1.25?1:1.8))
      for(const patch of this.puddles){
        if(patch.skated||this.sliding||this.stun||this.speed<skidSpeed)continue
        if(((this.x-patch.x)/patch.rx)**2+((this.y-patch.y)/patch.ry)**2>1)continue
        patch.skated=slipped=true
        this.slips++
        this.skid=Math.abs(this.vx)>.3?Math.sign(this.vx):Math.sign(this.x-patch.x)||1
        this.sliding=.48
        this.dr-=this.skid*1.42
        this.dp+=1.18
      }
      // On a slick tile the feet carry on sliding. Letting go restores
      // traction sooner, and a slow approach avoids the skid entirely.
      const grip=1-.85*Math.min(1,this.sliding/.32)
      const steering=clamp(25*(clamp(aim,-1.16,1.16)-this.x)-8*this.vx,-7,7)
      const ax=grip*steering+(1-grip)*this.skid*3.6
      const ay=clamp(((this.stun?0:speed)-this.vy)*6,-4.3,speed>2?4.6:2.15)*grip
      this.vx+=ax*dt
      this.vy+=ay*dt
      this.x=clamp(this.x+this.vx*dt,-1.16,1.16)
      this.y=clamp(this.y+this.vy*dt,0,this.length)
      this.stride+=Math.hypot(this.vx,this.vy)*dt/.79
      for(const p of this.people){
        const gap=p.y-this.y,cat=p.kind==='cat'
        p.reaction=Math.max(0,p.reaction-dt*1.65)
        if(p.rise<1&&gap<p.trigger+1.32){
          if(!p.rise)stood=true
          p.rise=Math.min(1,p.rise+dt/.42)
        }
        if(gap>p.trigger||p.x*p.side < -2.8)continue
        if(!p.moving&&cat)meow=true
        p.moving=true
        p.x-=p.side*dt*(p.hit?2.65:p.speed)
        if(!p.hit&&gap>-.08&&gap<(cat?1.28:.99)&&Math.abs(this.x-p.x)<(cat?.46:p.kind==='waiter'?.75:.59)){
          p.hit=true
          p.reaction=1
          bump=p.kind
          this.hits++
          this.stun=.36
          this.vy=-.55
          this.dp-=3.3
          this.dr+=p.side*2.5
          this.soup=Math.max(0,this.soup-(cat?.11:.155))
        }
      }
      // Two damped rocking modes. Acceleration pushes the free surface
      // against the opposite rim. Lost broth leaves more room for the next wave.
      this.dr+=(-95*this.roll-6.2*this.dr-3.2*ax+Math.sin(this.stride*Math.PI)*this.vy*1.4)*dt
      this.dp+=(-86*this.pitch-5.3*this.dp+3.25*ay+Math.sin(this.stride*2*Math.PI)*this.vy)*dt
      this.roll+=this.dr*dt
      this.pitch+=this.dp*dt
      const excess=Math.hypot(this.roll,this.pitch)-(.157+.27*(1-this.soup))
      if(excess>0)this.soup=Math.max(0,this.soup-excess*dt*2.35)
    }
    return {bump,meow,slipped,stood,lost:before-this.soup}
  }
}
