// Rays run from the right sideburn, over the crown, to the left ear.
// Distances are measured from the moving center of the customer's face.
export const locks=101
export const angle=i=>-.29+i*(Math.PI+.58)/(locks-1)
export const root=a=>99+14*Math.sin(a)**2
export const styles=['High & tight','The crest','Side sweep','Round cut','Flat top']
export function wanted(a,style){
  const t=Math.sin(a),x=Math.cos(a),b=root(a)
  switch(style){
    case 0:return b+6+33*Math.max(t,0)**4
    case 1:return b+7+64*Math.exp(-17*x*x)
    case 2:return b+9+54*Math.exp(-3.4*(x-.48)**2)*Math.max(t,0)
    case 3:return b+29+11*Math.max(t,0)
    default:return t>.78?Math.min(159/t,176):b+10
  }
}
export function grow(){
  return Array.from({length:locks},(_,i)=>192+7*Math.sin(i*.24)+5*Math.cos(i*.47))
}
// Intersect every hair ray with the circular cutting edge, trimming the
// ray at the first intersection. Cut hairs stay short on the return pass.
export function trim(lengths,x,y,r=17){
  const pieces=[]
  for(let i=0;i<locks;i++){
    const a=angle(i),dx=Math.cos(a),dy=-Math.sin(a)
    const along=x*dx+y*dy, across=x*dy-y*dx
    if(along<0||Math.abs(across)>r)continue
    const dr=Math.sqrt(r*r-across*across)
    if(along+dr<root(a))continue
    const d=Math.max(root(a),along-dr)
    if(lengths[i]>d){
      pieces.push({x:d*dx,y:d*dy,n:lengths[i]-d})
      lengths[i]=d
    }
  }
  return pieces
}
export function match(lengths,style){
  // A small tolerance ensures a hand cut can earn a perfect score.
  const loss=lengths.reduce((sum,d,i)=>{
    const a=angle(i),delta=d-wanted(a,style)
    return sum+Math.min(1,Math.max(0,Math.abs(delta)-4)/(delta>0?43:23))
  },0)
  return Math.round(100*(1-loss/locks))
}
// A nick here or there is forgivable. React to a patch of missing hair,
// not the untouched lengths that are still waiting to be cut.
export function reaction(hair,target){
  let short=0,neat=0
  for(let i=0;i<hair.length;i++){
    const delta=target[i]-hair[i]
    if(delta>8)short++
    if(Math.abs(delta)<=7)neat++
  }
  if(short>=15)return 'panic'
  if(short>=4)return 'worry'
  if(neat>=32)return 'delight'
  return 'smile'
}
