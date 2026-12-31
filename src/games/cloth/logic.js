export const length=672
const template=[
  ['goblet',63,18,92,.52],
  ['soup',168,40,38,.94],
  ['bird',320,58,58,1.06],
  ['cake',470,36,79,.76],
  ['vase',592,20,132,.62]
]
// x, height and contact widths are in tabletop pixels.
export function service(){
  return template.map(([kind,x,r,h,grip])=>({kind,x,home:x,r,h,grip,v:0,y:0,vy:0,a:0,spin:0,fell:false,tipped:false}))
}
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))
export function state(){return {cloth:0,speed:0,wind:0,items:service(),age:0}}
// Friction accelerates each base only while the fabric is under it. A short,
// flat flick minimizes the impulse. A downward yank catches the hem, an
// upward yank acts like a ramp and launches the dishes.
export function tug(m,distance,dy,seconds){
  const speed=clamp(distance/Math.max(.055,seconds),0,8400)
  m.speed=speed
  m.wind=clamp(dy/Math.max(130,distance),-.9,.9)
  m.age=0
}
export function advance(m,dt){
  m.age+=dt
  const slack=m.cloth>=length
  const speed=m.speed
  m.cloth=Math.min(length+190,m.cloth+dt*speed)
  m.speed=Math.max(0,speed-dt*1950)
  for(let i=0;i<m.items.length;i++){
    const o=m.items[i]
    const prev=m.items[i-1]
    const onCloth=!slack&&o.x+o.r>m.cloth
    if(!o.fell&&o.y>=-.1){
      const prevV=o.v
      const slip=onCloth?speed:0
      const friction=onCloth?1260*o.grip:1780/o.grip
      o.v+=clamp(slip-o.v,-friction*dt,friction*dt)
      const leverage=o.h/o.r
      o.spin-=(o.v-prevV)*.0043*leverage
      if(!o.caught&&!onCloth){
        o.caught=true
        o.spin+=m.wind*leverage*2.3
        o.v+=Math.abs(m.wind)*195
        if(m.wind<-.06)o.vy=m.wind*860
      }
      if(!o.tipped){
        const spring=58+120/leverage
        o.spin+=(-spring*o.a-o.spin*6.5)*dt
        if(Math.abs(o.a)>Math.atan(o.r/o.h)*1.8+.13)o.tipped=true
      }else{
        o.spin+=(Math.sign(o.a)*1.45-o.a)*55*dt
        o.spin*=Math.exp(-dt*6)
      }
      if(prev&&!prev.fell&&prev.x+prev.r>o.x-o.r){
        const diff=prev.v-o.v
        if(diff>0){o.v+=diff*.67;prev.v-=diff*.67;o.spin+=diff*.017}
        o.x=prev.x+prev.r+o.r
      }
    }
    o.x+=o.v*dt
    if(o.x>length||o.x<0)o.fell=true
    o.a+=o.spin*dt
    o.vy+=dt*1740;o.y+=o.vy*dt
    if(!o.fell&&o.y>0){o.y=0;o.vy=0}
    if(o.fell)o.spin+=dt*6
  }
}
export const kept=m=>m.items.filter(o=>!o.tipped&&!o.fell)
export function dishPoints(m,o){
  if(m.cloth<length||o.tipped||o.fell)return 0
  return Math.max(5,20-Math.floor(Math.abs(o.x-o.home)/3))
}
export function grade(m){
  const saved=kept(m)
  const score=saved.reduce((n,o)=>n+dishPoints(m,o),0)
  return {saved:saved.length,score}
}
// Hold the result until moving dishes land. A stalled tug can be retried
// sooner than a spill, without waiting through a fixed animation.
export function settled(m){
  if(m.cloth<length&&m.speed>0)return false
  return m.age>.48&&m.items.every(o=>o.fell?o.y>230:o.y===0&&Math.abs(o.v)<1&&Math.abs(o.spin)<1)
}
// Save only rendered poses. Playback never advances physics or rolls new debris.
export function capture(frames,m,parts,elapsed,grabbing){
  frames.push({m:{...m,items:m.items.map(o=>({...o}))},parts:parts.map(p=>({...p})),elapsed,grabbing})
  if(frames.length>180)frames.shift()
}
