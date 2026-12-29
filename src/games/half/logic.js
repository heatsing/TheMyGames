export const foodNames=['Pepperoni','Watermelon','Swiss cheese','Strawberry cake','Fried egg','Avocado']
const tau=Math.PI*2
// These outlines drive both rendering and the shoelace calculation.
export function outline(id){
  if(id===2)return [[-.93,-.74],[.33,-.88],[1,-.35],[.7,.72],[-.93,.88]]
  if(id===3)return [[-.85,-.79],[.91,-.7],[.98,.18],[.63,.9],[-.79,.79]]
  return Array.from({length:192},(_,i)=>{
    const a=i*tau/192,x=Math.cos(a),y=Math.sin(a)
    if(id===1)return [x,.86*y]
    if(id===4)return [x*(.90+.095*Math.cos(a*3-.6)),y*(.84+.12*Math.cos(a*3-.6))]
    if(id===5)return [.76*x*(1+.33*y),y]
    return [x*.96,y*.96]
  })
}
export function area(poly){
  let twice=0
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    twice+=a[0]*b[1]-a[1]*b[0]
  }
  return Math.abs(twice)/2
}
export function split(poly,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
  if(d<.21)return null
  const normal=[-dy/d,dx/d]
  const side=p=>(p[0]-a[0])*normal[0]+(p[1]-a[1])*normal[1]
  const parts=[[],[]],cuts=[]
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q)
    parts[u>=0?0:1].push(p)
    if((u>=0)!==(v>=0)){
      const t=u/(u-v),r=[p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]
      cuts.push(((r[0]-a[0])*dx+(r[1]-a[1])*dy)/d)
      for(const half of parts)half.push(r)
    }
  }
  if(cuts.length<2||Math.min(...cuts)>d||Math.max(...cuts)<0)return null
  const chord=[Math.min(...cuts),Math.max(...cuts)].map(t=>[a[0]+t*dx/d,a[1]+t*dy/d])
  const ratio=area(parts[0])/area(poly)
  if(Math.min(ratio,1-ratio)<1e-5)return null
  const percent=Math.round(ratio*10000)
  const score=+(Math.min(percent,10000-percent)/50).toFixed(2)
  return {parts,normal,percent,score,chord}
}
