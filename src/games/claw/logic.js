const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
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
