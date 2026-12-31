// Clockwise seats around a central vent. Seats keep the same order on phones.
export const seats=[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2],[0,1]]
export const cast=['Pepper','Dot','Gus','Zoe','Miles','Kit','Basil','Penny']
export const floors=5
export const wrap=i=>(i+8)%8
export const onset=.68
export const watchTime=3.2

export function layout(w,h){
 const tall=w<h,dx=tall?145:216,dy=tall?193:165,k=tall?1.13:1
 const cx=w/2,cy=tall?362:316
 const places=seats.map(([a,b])=>({x:cx+(a-1)*dx,y:cy+(b-1)*dy}))
 return {w,h,k,cx,cy,dx,dy,places}
}
export function hit(board,x,y){
 const {places,dx,dy}=board
 return places.findIndex(p=>Math.abs(x-p.x)<dx*.49&&Math.abs(y-p.y-4)<dy*.5)
}
export function navigate(i,key){
 const [x,y]=seats[i]
 const vx=Number(key==='ArrowRight')-Number(key==='ArrowLeft')
 const vy=Number(key==='ArrowDown')-Number(key==='ArrowUp')
 for(let step=1;step<=3;step++){
  const j=seats.findIndex(([a,b])=>a===(x+vx*step+3)%3&&b===(y+vy*step+3)%3)
  if(j>=0)return j
 }
 return i
}
function shuffled(values,random){
 const result=values.slice()
 for(let i=result.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1))
  ;[result[i],result[j]]=[result[j],result[i]]
 }
 return result
}

// Air is still on the first ride. An operating fan carries the whiff in
// just one direction. The suspect's own fake reaction never leads a wave.
export function reactions(source,wind){
 return seats.map((_,i)=>{
  const distance=wind?wrap(wind*(i-source)):Math.min(wrap(i-source),wrap(source-i))
  const delay=distance===0?1.14:(distance-1)*(wind?.226:.43)
  return {at:onset+.35+delay,first:distance===1}
 })
}
// In the last two cases copycats cover their noses after the true witness.
// The player always gets the same clue order and fakes on a slow replay.
export function flagAlpha(floor,age,reveal){
 if(age<0)return 0
 if(floor<=1||reveal)return 1
 return Math.min(1,Math.max(0,(1.34-.13*(floor-2)-age)/.3))
}

export function ride(random=Math.random){
 const dir=random()<.5?1:-1
 const winds=[0,dir,0,-dir,random()<.5?1:-1]
 const seatsInOrder=shuffled(seats.map((_,i)=>i),random)
 const people=shuffled(seatsInOrder,random)
 return winds.map((wind,floor)=>{
  const source=seatsInOrder[floor]
  const riders=shuffled(people.filter(p=>p!==people[floor]),random)
  riders.splice(source,0,people[floor])
  const antics=shuffled(['call','blush','whistle','sweat','glance','blush','call','sweat'],random)
  const wave=reactions(source,wind)
  const copies=shuffled(seatsInOrder.filter(i=>!wave[i].first),random).slice(0,Math.max(0,floor-2))
  copies.forEach((i,j)=>{wave[i].copyAt=Math.max(wave[i].at,onset+1.28+.37*j)})
  return {source,wind,riders,antics,wave}
 })
}

export function solve(wind,first){
 const ids=[...new Set(first)].sort((a,b)=>a-b)
 if(!ids.every(i=>Number.isInteger(i)&&i>=0&&i<8))return -1
 if(wind)return ids.length===1?wrap(ids[0]-wind):-1
 if(ids.length===2){
  const [a,b]=ids
  if(b-a===2)return a+1
  if(b-a===6)return wrap(a-1)
 }
 return -1
}

export function result(round,guess){
 const {riders,wind,source}=round
 const names=round.wave.flatMap((v,i)=>v.first?[cast[riders[i]]]:[])
 const why=wind?'one spot before '+names[0]:'between '+names.join(' and ')
 return (guess===source?'Got it! ':'Oops! ')+cast[riders[source]]+' was '+why+'.'
}
