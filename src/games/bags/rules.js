export const LIMIT=5
export function shopper(){
  return {left:[],right:[],phase:'load',time:0,angle:0,speed:0,lost:0,distance:0,risk:0}
}
export const kg=side=>side.reduce((sum,b)=>sum+b.weight,0)
export function pack(state,side,weight){
  const arm=side<0?state.left:state.right
  if(state.phase!=='load'||arm.length>=LIMIT)return false
  arm.push({weight,id:state.left.length+state.right.length})
  return true
}
export function leave(state){
  if(state.phase==='load'&&kg(state.left)+kg(state.right)>0)state.phase='walk'
}
// Keep the order of purchase so undo and a second trip still know the
// newest bag, even when the two arms are both completely full.
export function swapBags(s,left,right){
  if(s.phase!=='load'||!s.left[left]||!s.right[right])return false
  const bag=s.left[left]
  s.left[left]=s.right[right];s.right[right]=bag
  for(const arm of [s.left,s.right])arm.sort((a,b)=>a.id-b.id)
  return true
}
export function balance(s,lean,dt){
  if(s.phase!=='walk')return
  const L=kg(s.left),R=kg(s.right),total=L+R
  s.time+=dt
  s.distance=Math.min(100,s.distance+dt*(10-total*.095))
  const wobble=Math.sin(2.23*s.time)+Math.sin(4.1*s.time)*.53
  const torque=s.angle*(2.6+total*.045)+(R-L)*.117+(1+total*.032)*wobble+lean*4.8
  s.speed+=(torque-2.7*s.speed)*dt
  s.angle+=s.speed*dt
  s.risk=Math.abs(s.angle)>.59?s.risk+dt:0
  let dropped
  if(s.risk>=.16){
    const dir=Math.sign(s.angle)
    const arm=dir>0?s.right:s.left
    dropped=arm.pop()||(dir>0?s.left:s.right).pop()
    s.lost++
    s.risk=0
    s.angle=dir*.12
    s.speed=-dir*.4
  }
  if(!s.left.length&&!s.right.length||s.distance>=100)s.phase='done'
  return dropped
}
export function copyLoad({left,right}){
  return {...shopper(),left:left.map(b=>({...b})),right:right.map(b=>({...b}))}
}
export function catchBag(s,drop){
  if(!drop||!s.lost)return false
  const arm=drop.side<0?s.left:s.right
  if(arm.length>=LIMIT||[...s.left,...s.right].some(b=>b.id===drop.bag.id))return false
  arm.push(drop.bag)
  s.lost--
  s.phase=s.distance>=100?'done':'walk'
  s.angle=s.speed=s.risk=0
  return true
}
