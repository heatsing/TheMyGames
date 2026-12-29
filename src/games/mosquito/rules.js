export const goal=8
export function bug(w,h,random=Math.random){
  const direction=random()*Math.PI*2
  return {x:w*(.27+.46*random()),y:h*(.24+.36*random()),dir:direction,phase:random()*6.28}
}
export const windowTime=n=>2.7-.16*n
export function swarm(w,h,hits,random=Math.random){
  const count=Math.min(goal-hits,hits>=5?3:hits===2||hits===3?2:1)
  return Array.from({length:count},(_,i)=>{
    const p=bug(w,h,random)
    if(count>1){
      p.x=w*(i+.5)/count
      p.y=h*(i%2?.61:.3)
    }
    return {...p,voice:i,bluff:i===0&&(hits===1||hits===5),stunned:0,out:false}
  })
}
export function hitBug(group,x,y,remaining){
  let target=null,best=Infinity
  for(const p of group){
    if(p.out)continue
    const d=Math.hypot(p.x-x,p.y-y)
    if(d<best){best=d;target=p}
  }
  if(!target)return null
  const score=swat(target,x,y,remaining)
  if(!score)return null
  if(target.bluff){
    target.bluff=false
    target.stunned=.65
    return {target,score:0}
  }
  target.out=true
  return {target,score}
}
export function flyby(p,w,h,t){
  const x=p.x/w,y=p.y/h
  const toward=(.5-x)*Math.cos(p.dir)+(.5-y)*Math.sin(p.dir)
  const proximity=Math.max(0,1-2*Math.hypot(x-.5,y-.5))
  return {
    pan:Math.max(-1,Math.min(1,(x-.5)*2.7)),
    frequency:421+85*p.voice+80*y+57*toward+26*Math.sin(41*t+p.phase),
    volume:.009+.016*proximity+.004*Math.sin(t*8+p.phase)
  }
}
export function buzz(p,dt,w,h,hits,lit){
  const pace=(lit?110:80)+hits*14
  p.phase+=dt*(lit?4.1:3.1)
  p.dir+=dt*(Math.sin(p.phase*1.6)*3.1+Math.sin(p.phase)*2)
  p.x+=Math.cos(p.dir)*pace*dt
  p.y+=Math.sin(p.dir)*pace*dt
  if(p.x<56||p.x>w-56){
    p.x=Math.max(56,Math.min(w-56,p.x))
    p.dir=Math.PI-p.dir
  }
  if(p.y<113||p.y>h-74){
    p.y=Math.max(113,Math.min(h-74,p.y))
    p.dir=-p.dir
  }
}
// The wings and feet count. Reward hitting the body early in the light window.
export function swat(p,x,y,remaining){
  const distance=Math.hypot(x-p.x,y-p.y)
  if(distance>51||remaining<=0)return 0
  return 50+Math.round((51-distance)*1.4)+Math.ceil(remaining*17)
}
