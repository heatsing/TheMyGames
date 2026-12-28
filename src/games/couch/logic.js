export const L=184,D=84
const walls=[[0,0,900,20],[0,580,900,20],[0,20,20,560],[880,20,20,560]]
const vertical=(x,y,d=115)=>[[x,20,34,y-20],[x,y+d,34,580-y-d]]
const horizontal=(x,x2,y,u,d=115)=>[[x,y,u-x,34],[u+d,y,x2-u-d,34]]
const v=Math.PI/2
const map=(name,start,goal,...blocks)=>({name,start,goal,blocks:[...walls,...blocks.flat()]})
export const rooms=[
  map('First delivery',[182,417,0],[704,185,0],vertical(433,235,130)),
  map('The corner',[177,390,0],[656,468,v],vertical(399,143,118),horizontal(433,880,327,597,118)),
  map('Switchback',[143,424,v],[750,166,v],vertical(272,126),vertical(580,354)),
  map('The zigzag',[161,459,0],[738,163,v],vertical(293,93,110),horizontal(327,570,274,393,110),vertical(570,387,110)),
  map('Moving day',[171,459,0],[736,163,0],horizontal(20,293,265,86,105),vertical(293,93,105),horizontal(327,570,274,411,105),vertical(570,403,105),horizontal(604,880,267,720,105))
]
// Project both boxes onto all four edge normals. Corners graze walls without
// entering them, including while a player rotates or flicks the couch.
export function blocked(room,x,y,a){
  const ca=Math.cos(a),sa=Math.sin(a),u=Math.abs(ca),v=Math.abs(sa)
  for(const [left,top,width,height] of room.blocks){
    const dx=x-left-width/2,dy=y-top-height/2
    if(Math.abs(dx)>=(width+L*u+D*v)/2||Math.abs(dy)>=(height+D*u+L*v)/2)continue
    if(Math.abs(dx*ca+dy*sa)>=(L+width*u+height*v)/2)continue
    if(Math.abs(-dx*sa+dy*ca)>=(D+width*v+height*u)/2)continue
    return true
  }
  return false
}
export function canTurn(room,x,y,a,sign){
  for(let i=1;i<=45;i++)if(blocked(room,x,y,a+sign*i*Math.PI/90))return false
  return true
}
export function delivered(room,x,y,a){
  const [gx,gy,ga]=room.goal
  return Math.hypot(x-gx,y-gy)<24&&Math.abs(Math.sin(a-ga))<.015
}
export function slide(room,x,y,a,dx,dy){
  const steps=Math.ceil(Math.hypot(dx,dy)/4)
  let hitX=false,hitY=false
  for(let i=0;i<steps;i++){
    const xx=x+dx/steps,yy=y+dy/steps
    if(!blocked(room,xx,y,a))x=xx
    else hitX=true
    if(!blocked(room,x,yy,a))y=yy
    else hitY=true
  }
  return {x,y,hitX,hitY}
}
