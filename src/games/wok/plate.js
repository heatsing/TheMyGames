// Plate coordinates in the overhead recipe atlas. Keep the blue porcelain
// rim separate from the food so it never picks up a scorch or sauce tint.
export const plates=[[251,253,234],[762,253,234],[1273,253,234],
                     [251,756,232],[756,756,232],[1260,756,232]]
export function thumbnail(i){
 const [x,y,r]=plates[i],d=r*2
 return 'background-size:'+153600/d+'% auto;background-position:'+
  (x-r)/(1536-d)*100+'% '+(y-r)/(1024-d)*100+'%'
}
const unit=x=>Math.max(0,Math.min(1,x))
const mix=(a,b,x)=>a+x*(b-a)
const colors=[[100,42,14],[196,41,7],[84,31,10],[193,41,8],[87,37,9],[124,36,5]]

// A single pass only when the order is finished. Heat darkens drier edges
// first. Excess liquid accumulates on the porcelain underneath the food.
export function plateResult(canvas,atlas,g){
 const [cx,cy,r]=plates[g.level], size=480
 const {browning,char,glaze,oil,portion}=g.finishProfile
 const scale=Math.sqrt(Math.max(0,portion))
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.drawImage(atlas,cx-r,cy-r,r*2,r*2,0,0,size,size)
 const plate=c.getImageData(0,0,size,size),out=plate.data
 const food=new Uint8ClampedArray(out)
 const sauce=colors[g.level]
 const excess=unit((glaze-.53)*2.5),grease=unit((oil-.54)*2.6)
 const roast=browning-.50, season=glaze-.50, gloss=oil-.5
 let seed=g.level*197+g.tryCount*19+Math.round(g.sauce*71)+g.spills*11+17
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const cuts=g.cuts.reduce((n,cut)=>n+cut.x*.08,0)
 const bumps=Float32Array.from({length:128*128},()=>random()-.5)
 const fleck=(x,y)=>{
   const a=Math.floor(x),b=Math.floor(y),i=b*128+a
   return mix(mix(bumps[i],bumps[i+1],x-a),mix(bumps[i+128],bumps[i+129],x-a),y-b)
 }
 for(let y=15;y<465;y++){
  for(let x=15;x<465;x++){
   const X=x-240,Y=y-240,d=Math.hypot(X,Y)
   if(d>221)continue
   const i=(y*size+x)*4
   const u=scale?Math.round(240+X/scale):-1,v=scale?Math.round(240+Y/scale):-1
   const j=(v*size+u)*4
   const [R,G,B]=u>=0&&u<size&&v>=0&&v<size?[food[j],food[j+1],food[j+2]]:[230,225,225]
   const lum=.29*R+.59*G+.12*B
   const depth=Math.max(R,G,B)-Math.min(R,G,B)
   const edible=scale?unit(Math.max((depth-13)/30,(180-lum)/66))*unit((218-d/scale)/7):0
   const noise=random()
   const grain=fleck(x*.044+20+cuts,y*.044)*.62+fleck(x*.186,y*.186)*.36+noise*.14
   const pool=unit((scale*164+42*Math.max(excess,grease)+grain*18-d)*.55)*Math.max(excess,grease)*unit((220-d)/6)
   const edge=(255-lum)/255
   const black=char?unit((char*.86+grain+edge*.52-.82)*2.85)*unit(char*2.6):0
   const toasted=roast*(.68+edge*.65+grain*.29)
   const shine=gloss*(lum>155?44:11)+Math.max(gloss,0)*100*unit((noise-.951)*20)
   const white=233-8*Y/220+noise*3
   for(let n=0;n<3;n++){
    const channel=food[j+n]||0
    // The original porcelain is visible along the outer rim, even after a spill.
    let base=portion>.997?food[i+n]:mix(white-(n===1?5:0),food[i+n],unit((d-212)/8))
    const liquid=excess>=grease?sauce[n]:[237,157,39][n]
    base=mix(base,liquid+grain*14,pool*.81)
    let shade=channel*(1-toasted*(.72+n*.38))-season*(n===0?43:76)+shine
    if(season<0)shade=mix(shade,lum+31,-season*.33)
    shade=mix(shade,13+channel*.114+noise*10,black)
    out[i+n]=mix(base,shade,edible)
   }
  }
 }
 c.putImageData(plate,0,0)
}
