// Positions are fractions of screen height. The egg and lift use one clock.
export const floors=8
const ledges=[[.243],[.325],[.28,.37],[.35],[.255],[.33,.26],[.302],[.245,.33]]
export function ledge(floor,slot=0){return ledges[floor-1][slot]}
export function following({floor,slot}){
  if(ledge(floor,slot+1))return fall(floor,slot+1)
  return floor<floors?fall(floor+1):null
}
// The egg's lower edge is the contact point. Faster falls need more room
// for the lift to accelerate, so the end of the safe band comes sooner.
export function holdBand(floor){
  return {start:.516,end:.647-.005*(floor-1),ideal:.616-.0027*(floor-1)}
}
// Estimate the gap from the gold line in milliseconds. Each red/blue egg
// has its own ledge and acceleration, so a fixed pixel offset won't work.
export function timingOffset({floor,slot,g,pressY}){
  if(pressY===null)return null
  const start=ledge(floor,slot)
  const time=y=>Math.sqrt(2*Math.max(0,y-start)/g)
  return Math.round((time(pressY)-time(holdBand(floor).ideal))*100)*10
}
export function fall(floor=1,slot=0){
  const y=ledge(floor,slot),pair=ledges[floor-1].length===2
  // Keep velocity at the catch line consistent when a lower ledge starts
  // the drop closer to the basket. Each pair shares one floor's 100 points.
  const g=(.74+.094*(floor-1))*(.60-.243)/(.60-y)
  return {floor,slot,pair,phase:'ready',y,vy:0,g,basket:.67,speed:0,quality:0,pressY:null,holding:false}
}
export function release(s){
  if(s.phase==='ready')s.phase='fall'
}
export function advance(s,hold,dt){
  if(s.phase==='fall'){
    if(hold&&!s.holding)s.pressY=s.y
    s.holding=hold
    s.vy+=s.g*dt
    s.y+=s.vy*dt
    const target=hold?s.vy*.57:0
    s.speed+=Math.max(-3.5*dt,Math.min(6.9*dt,target-s.speed))
    s.basket+=s.speed*dt
    if(s.basket>=.913){s.speed=0;s.basket=.913}
    if(s.y>=s.basket){
      const shock=s.vy-s.speed
      s.y=s.basket
      if(shock>.68)s.phase=s.basket===.913?'early':'late'
      else{
        s.phase='brake'
        const target=.714
        s.quality=Math.max(1,Math.round(100-430*Math.abs(s.basket-target)-75*Math.max(0,shock-.5)))
      }
    }
  }else if(s.phase==='brake'){
    s.speed=Math.max(0,s.speed-4*dt)
    s.basket+=s.speed*dt
    if(s.basket>.913){s.basket=.913;s.phase='early'}
    else if(s.speed===0)s.phase='safe'
    s.y=s.basket
  }
}
