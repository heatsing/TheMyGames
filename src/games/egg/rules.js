// Positions are fractions of screen height. The egg and lift use one clock.
export const floors=8
// The egg's lower edge is the contact point. Faster falls need more room
// for the lift to accelerate, so the end of the safe band comes sooner.
export function holdBand(floor){
  return {start:.516,end:.647-.005*(floor-1),ideal:.616-.0027*(floor-1)}
}
export function fall(floor=1){
  return {floor,phase:'ready',y:.243,vy:0,g:.74+.094*(floor-1),basket:.67,speed:0,quality:0,pressY:null,holding:false}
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
