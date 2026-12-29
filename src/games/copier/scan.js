export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const scanSeconds=4.2
export const albumSize=6
// Save the beam path, never a raster image. Live scans and reprints share
// the same subpixel grid so saving a print again won't shift any strips.
export function samplePoint(x,y){
  return [Math.round(32*x)/32,Math.round(32*y)/32]
}
export function packAlbum(cards){
  return cards.slice(0,albumSize).map(({serial,id,portrait,points})=>({
    serial,id,portrait,trace:points.flat().map(n=>n*32)
  }))
}
export function restoreAlbum(data){
  if(!Array.isArray(data))return []
  const cards=[]
  for(const entry of data.slice(0,albumSize)){
    if(!entry)continue
    const {serial,id,portrait,trace}=entry
    if(!Number.isSafeInteger(serial)||serial<1||serial>=Number.MAX_SAFE_INTEGER||
      !Number.isInteger(id)||id<0||id>2||typeof portrait!=='boolean'||
      !Array.isArray(trace)||trace.length!==layout(portrait).w*2||
      !trace.every(n=>Number.isInteger(n)&&Math.abs(n)<=32768))continue
    const points=[]
    for(let i=0;i<trace.length;i+=2)points.push([trace[i]/32,trace[i+1]/32])
    cards.push({serial,id,portrait,points,name:inspect(points).name})
  }
  return cards
}
export function layout(phone){
  return phone?{x:32,y:111,w:416,h:388,k:.87}:{x:72,y:100,w:756,h:357,k:1.13}
}
// A scan is a history of the subject at the instant the beam crossed each column.
// Interpolate between pointer samples so quick flicks don't leave missing strips.
export function expose(track,until,pos,draw){
  const start=track.i
  if(until<=start)return
  for(let i=start;i<until;i++){
    const r=(i+.5-start)/(until-start)
    const x=track.x+(pos.x-track.x)*r,y=track.y+(pos.y-track.y)*r
    draw(i,x,y)
  }
  Object.assign(track,{i:until,...pos})
}
export function inspect(track){
  let seen=0,wide=0,side=0,low=Infinity,high=-Infinity,first=Infinity,last=-1
  for(let i=0;i<track.length;i++){
    const [dx,dy]=track[i]
    if(dx>=-194&&dx<=177){
      first=Math.min(first,i);last=i
      low=Math.min(low,dy);high=Math.max(high,dy)
    }
    const d=dx+90
    if(Math.abs(d)<=70)wide++
    if(Math.abs(d)>36){
      if(side&&side!==Math.sign(d))seen++
      side=Math.sign(d)
    }
  }
  const span=last<0?0:last-first+1
  const name=seen>=3?'Cat parade':seen===2?'Double trouble':span<65?'Cat burglar':
    high-low>100?'Disco kitty':wide>205?'Noodle cat':wide<82?'Pocket kitty':
    span>455?'Extra long loaf':seen===0?'Where’s the cat?':'Certified loaf'
  return {name,span,seen}
}

// Demonstrations move the cat under the same beam the player uses.
// Reversing through the cheeks produces several joined faces on one body.
export function demo(b,f,preset){
  let source,y
  if(preset===1){
    const path=[[0,-219],[.28,-9],[.495,-175],[.74,9],[1,219]]
    const j=path.findIndex(([to],index)=>index>0&&f<=to)
    const [[a,l],[z,r]]=path.slice(j<0?3:j-1)
    const u=clamp((f-a)/(z-a),0,1)
    source=l+(r-l)*u
    y=.5+.05*Math.sin(f*Math.PI*4)
  }else if(preset===2){
    source=f<.42?-220+f*470:f<.79?-23+(f-.42)*280:80.6+(f-.79)*690
    y=.5+.033*Math.cos(2*Math.PI*f)
  }else{
    source=-221+f*445
    y=.5+.19*Math.sin(5*Math.PI*f)
  }
  return {x:clamp(b.w*f-source*b.k,15,b.w-15),y:b.h*y}
}
