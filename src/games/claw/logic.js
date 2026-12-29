const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
export const species=['Bear','Bunny','Kitten','Frog','Star cat','Chick','Royal bear']
export function collection(data){
  return species.map((_,i)=>{
    const count=Array.isArray(data)?data[i]:0
    return Number.isSafeInteger(count)&&count>0?count:0
  })
}
export const valueOfToy=kind=>kind===6?300:kind===4?200:100
// Royal bears appear on the exposed row so the player always has a shot.
export const rareSlot=(count,roll)=>roll<.32?Math.floor(roll/.32*count):-1

// Damped pendulum in the moving carriage frame. A longer cable swings
// slower. Use the actual acceleration after the motor's velocity limit.
export function swingStep(swing,spin,accel,length,dt){
  const gravity=3650/length
  const damping=1.5+Math.sqrt(gravity)*.32
  spin-=(gravity*swing+damping*spin+accel*.57)*dt
  const limit=Math.min(length*.56,48)
  const next=swing+spin*dt
  if(Math.abs(next)>limit)spin*=-.34
  return [clamp(next,-limit,limit),spin]
}
export function grip(offset,radius,swing){
  return clamp(1-Math.abs(offset)/radius*.96-Math.abs(swing)*.21,0,1)
}
export function settle(toys,held,left,right,floor,dt){
  for(const p of toys){
    if(p===held)continue
    p.vy+=1320*dt
    p.y+=p.vy*dt;p.x+=p.vx*dt
    p.angle+=p.vx*dt*.003
    p.angle=clamp(p.angle,-.52,.52)
  }
  for(let n=0;n<5;n++){
    for(let i=0;i<toys.length;i++){
      const a=toys[i]
      if(a===held)continue
      for(let j=i+1;j<toys.length;j++){
        const b=toys[j]
        if(b===held)continue
        const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01
        if(d>=a.r+b.r)continue
        const x=dx/d,y=dy/d,shift=(a.r+b.r-d)*.5
        a.x-=x*shift;a.y-=y*shift;b.x+=x*shift;b.y+=y*shift
        const impulse=Math.min(0,(b.vx-a.vx)*x+(b.vy-a.vy)*y)*.55
        a.vx+=x*impulse;a.vy+=y*impulse;b.vx-=x*impulse;b.vy-=y*impulse
      }
      if(a.y>floor-a.r){
        a.y=floor-a.r;a.vy=Math.abs(a.vy)>35?-Math.abs(a.vy)*.22:0;a.vx*=.93
      }
      if(a.x<left+a.r||a.x>right-a.r){
        a.x=clamp(a.x,left+a.r,right-a.r);a.vx*=-.24
      }
    }
  }
}
