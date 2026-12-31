// A packing plate exerts pressure where the footprints actually overlap.
// Soft textiles compress before the rigid contents touch the lid.
export const gear=[
  {kind:'shirt',name:'Tee',w:98,h:86,bulk:26,soft:17,value:22},
  {kind:'shoe',name:'Sneaker',w:116,h:62,bulk:54,soft:4,value:55},
  {kind:'book',name:'Book',w:76,h:97,bulk:32,soft:0,value:30},
  {kind:'camera',name:'Camera',w:102,h:73,bulk:58,soft:0,value:65},
  {kind:'sock',name:'Socks',w:65,h:75,bulk:20,soft:13,value:16},
  {kind:'bear',name:'Teddy',w:90,h:104,bulk:39,soft:25,value:39},
  {kind:'bottle',name:'Bottle',w:51,h:109,bulk:47,soft:0,value:34},
  {kind:'jeans',name:'Jeans',w:91,h:105,bulk:42,soft:23,value:40}
]
export const bin={w:374,h:262}
export const width=o=>o.turned?o.h:o.w
export const height=o=>o.turned?o.w:o.h
export const fits=o=>Math.abs(o.x)+width(o)/2<=bin.w/2&&Math.abs(o.y)+height(o)/2<=bin.h/2
export const covers=(o,x,y)=>Math.abs(x-o.x)<width(o)/2&&Math.abs(y-o.y)<height(o)/2
export const worth=items=>items.reduce((v,o)=>v+o.value,0)
export function pressure(items,force){
  let peak=0,spot
  // Depth is piecewise constant between footprint edges. Testing all pairs
  // of left and top edges finds even a very thin overlap, with no pixel grid.
  const xs=items.map(o=>o.x-width(o)/2+.0001)
  const ys=items.map(o=>o.y-height(o)/2+.0001)
  for(const x of xs)for(const y of ys){
    let z=0
    for(const item of items)if(covers(item,x,y))z+=item.bulk-force*item.soft
    if(z>peak){peak=z;spot={x,y}}
  }
  return {peak,spot}
}
export const maxDepth=94

// The edges of every footprint divide the case into constant-depth rectangles.
// Mark the actual overlap, including stacks where no single pair would jam.
export function risks(items){
  const edges=(axis,size)=>[...new Set(items.flatMap(o=>[o[axis]-size(o)/2,o[axis]+size(o)/2]))].sort((a,b)=>a-b)
  const xs=edges('x',width),ys=edges('y',height),zones=[]
  let hard=false
  for(let i=1;i<xs.length;i++)for(let j=1;j<ys.length;j++){
    const x=xs[i-1],y=ys[j-1],w=xs[i]-x,h=ys[j]-y
    if(w<=.0001||h<=.0001)continue
    let bulk=0,soft=0
    for(const o of items)if(covers(o,x+w/2,y+h/2)){bulk+=o.bulk;soft+=o.soft}
    if(bulk<=maxDepth)continue
    const rigid=bulk-soft>maxDepth
    if(rigid)hard=true
    zones.push({x,y,w,h,rigid})
  }
  return {hard,zones}
}

export function zipperLimit(peak){
  return peak<=maxDepth?1:Math.max(.16,.7-(peak-maxDepth)/100)
}

// Give the objects near the jam a stronger kick. Keep the scatter in
// the room even on portrait screens so the player sees what escaped.
export function scatter(items,jam){
  return items.map((o,i)=>{
    const dx=o.x-jam.x,dy=o.y-jam.y
    const impulse=1-Math.min(.65,Math.hypot(dx,dy)/350)
    const side=covers(o,jam.x,jam.y)?(i%2?-1:1):Math.sign(dx)||1
    return {...o,vx:side*(140+215*impulse+(i*91)%134),
      vy:-260-300*impulse-(i*73)%133,a:0,s:side*(3+(i*13)%8)}
  })
}
export function bounce(p,dt,room){
  p.vy+=1450*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.s*dt
  const r=Math.max(p.w,p.h)/2
  if(p.x<room.left+r||p.x>room.right-r){
    p.x=Math.max(room.left+r,Math.min(room.right-r,p.x))
    p.vx*=-.62;p.s*=-.73
  }
  if(p.y<room.top+r){p.y=room.top+r;p.vy=Math.abs(p.vy)*.44}
  if(p.y>room.bottom-r){
    p.y=room.bottom-r;p.vy=-Math.abs(p.vy)*.37;p.vx*=.89;p.s*=.85
  }
}

// Let the suitcase walls catch a drop. Two hard objects can slide past
// each other at the very edge, but a deliberate stack must still burst.
export function settle(o,items){
  const a=(bin.w-width(o))/2,b=(bin.h-height(o))/2
  o.x=Math.max(-a,Math.min(a,o.x));o.y=Math.max(-b,Math.min(b,o.y))
  const hard=items.filter(p=>p.bulk-p.soft+o.bulk-o.soft>maxDepth)
  const edges=[]
  for(const p of hard){
    const dx=(width(o)+width(p))/2-Math.abs(o.x-p.x)
    const dy=(height(o)+height(p))/2-Math.abs(o.y-p.y)
    if(dx<=0||dy<=0)continue
    if(dx<=9)edges.push({d:dx,x:o.x+Math.sign(o.x-p.x)*dx,y:o.y})
    if(dy<=9)edges.push({d:dy,x:o.x,y:o.y+Math.sign(o.y-p.y)*dy})
  }
  for(const q of edges.sort((a,b)=>a.d-b.d)){
    const shift={...o,x:q.x,y:q.y}
    if(fits(shift)&&!hard.some(p=>Math.abs(p.x-q.x)<(width(o)+width(p))/2-.0001&&Math.abs(p.y-q.y)<(height(o)+height(p))/2-.0001)){
      o.x=q.x;o.y=q.y
      break
    }
  }
}
