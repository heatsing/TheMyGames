// The dial and impact both follow the same seal material and angle of attack.
const sealForce=(offset,resistance)=>resistance*(1+.37*Math.abs(offset))
export function windowFor(offset,resistance){
  const force=sealForce(offset,resistance)
  const pull=depth=>(force+.37*depth)**(1/1.55)
  return {start:pull(0),sweet:pull(.56),end:pull(1)}
}
export function response(resistance){
  const tension=(resistance-.16)/.22
  return {name:resistance<.21?'Soft seal':resistance<.3?'Firm seal':'Tough seal',
    delay:.075+.115*tension,flex:1-.52*tension}
}
// Pearls bounce and roll along the counter. Droplets stick on impact.
export function spillStep(p,dt,edge){
  p.vy+=dt*1200;p.y+=dt*p.vy;p.x+=dt*p.vx
  if(p.boba&&Math.abs(p.x)>edge&&p.x*p.vx>0){
    p.x=Math.sign(p.x)*edge;p.vx*=-.45
  }
  if(p.y>=p.floor){
    p.y=p.floor
    if(p.boba&&p.vy>100){
      p.vy*=-.4;p.vx*=.63
      return true
    }
    p.vy=0;p.vx=p.boba?p.vx*Math.exp(-dt*5):0
  }
  return false
}
// Tip energy builds with the pull, then part of it goes into stretching the seal.
export function pierce(pull,offset,resistance){
  const aim=Math.abs(offset)
  const energy=Math.min(1,Math.max(0,pull))**1.55
  const threshold=sealForce(offset,resistance)
  if(aim>.91)return {kind:'miss',points:0,depth:0}
  if(energy<threshold)return {kind:'bounce',points:0,depth:energy/threshold}
  const depth=(energy-threshold)/.37
  if(depth>1)return {kind:'splash',points:0,depth}
  const points=Math.round(100-36*aim-45*Math.abs(depth-.56))
  return {kind:'sip',points,depth}
}
export const flavors=[
  ['Peach milk','#ff9864','#ffce8b','#f26f76',.19],
  ['Matcha','#7db853','#dff8a5','#4c966c',.24],
  ['Taro cloud','#ab77ee','#edd2ff','#7857cd',.32],
  ['Brown sugar','#ce7847','#ffe0a6','#904434',.16],
  ['Berry blast','#fb68a2','#ffb6c8','#d1376e',.38]
]
