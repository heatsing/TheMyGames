export const levels=[
 {name:'Morning light',goal:4,total:6,flight:1.58,delay:.42,burnt:[],gold:[],hint:'Slide the plate under the toast.'},
 {name:'Too hot!',goal:6,total:8,flight:1.46,delay:.30,burnt:[1,5],gold:[],hint:'Catch the toast. Dodge the blackened slices.'},
 {name:'Double pop',goal:8,total:10,flight:1.36,delay:.16,burnt:[],gold:[1,4,7,9],pairs:true,hint:'Catch both slices. Butter is worth double.'},
 {name:'Brunch rush',goal:9,total:12,flight:1.24,delay:.10,burnt:[2,5,9],gold:[1,6,11],pairs:true,hint:'Catch the golden slices. Let the burnt ones fall.'}
]
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export function round(index=0,points=0,random=Math.random){
 const level=levels[index],slices=[]
 let next=.32,previous=.5
 for(let id=0;id<level.total;id++){
  const second=level.pairs&&id%2===1
  let x=id===0?.73:.115+.77*random()
  if(Math.abs(previous-x)<.19)x=previous>.5?previous-.27:previous+.27
  if(second)x=previous+clamp(x-previous,-.48,.48)
  const burnt=level.burnt.includes(id),gold=level.gold.includes(id)
  slices.push({id,x,burnt,gold,launch:next,land:next+level.flight,spin:(random()-.5)*.72})
  previous=x
  next+=level.pairs&&!second?.73:level.flight+level.delay
 }
 return {index,level,points,initial:points,t:0,done:false,slices,hits:0,misses:0,streak:0,longest:0,caught:0,
  perfect:0,plate:.5,target:.5,v:0,impulse:0,last:null,stack:[],focus:null}
}
export const focusWindow=.58
// Both the front edge of the plate and the actual catch use these bounds.
export const catchRadius=.112,centerRadius=.036
export function landing(plate,slice){
 const offset=slice.x-plate,caught=Math.abs(offset)<catchRadius
 const success=slice.burnt?!caught:caught
 return {offset,caught,success,center:caught&&success&&Math.abs(offset)<centerRadius}
}
export function advance(g,dt,dir=0){
 if(g.done)return
 while(dt>0){
  const step=Math.min(dt,1/120);dt-=step
  // Only slow the last part of the descent. Keep the plate on real time.
  const slow=g.focus && g.focus.land-g.t<=focusWindow
  g.t+=step*(slow ? .55 : 1)
  if(dir)g.target=clamp(g.target+dir*step*1.02,.09,.91)
  // Critically damped plate movement, capped so it cannot jump across the kitchen.
  g.v=clamp(g.v+((g.target-g.plate)*1600-80*g.v)*step,-2.25,2.25)
  g.plate=clamp(g.plate+g.v*step,.09,.91)
  g.impulse*=Math.exp(-step*10)
  for(const slice of g.slices){
   if(slice.result||slice.land>g.t)continue
   const {offset,caught,success,center}=landing(g.plate,slice)
   if(success)g.streak++
   else g.streak=0
   g.focus=success && g.streak%3===0 ? g.slices[slice.id+1]??null : null
   const earned=success?(slice.burnt?70:(100+(center?25:0))*(slice.gold?2:1))+Math.min(5,g.streak-1)*10:0
   g.points+=earned
   if(center)g.perfect++
   g.longest=Math.max(g.streak,g.longest)
   success?g.hits++:g.misses++
   slice.result=g.last={caught,offset,center,success,earned,at:slice.land,x:slice.x,burnt:slice.burnt,gold:slice.gold}
   if(caught){
    g.impulse=1
    if(!slice.burnt){
     g.caught++
     if(g.stack.length===4)g.stack.length=0
     g.stack.push(slice)
    }
   }
  }
  if(g.t>g.slices.at(-1).land+1.02){g.done=true;break}
 }
}
