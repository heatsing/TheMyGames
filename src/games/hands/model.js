// A relief rasterizer for the visible side of two articulated hands.
// Every joint has a real position in x/y/z. Sweeping the phalanges through
// spheres makes a continuous skin surface, including at bent knuckles.
const {ceil,floor,max,min,cos,sin,sqrt,PI}=Math
const skin=[[235,158,109],[177,95,63],[245,178,132],[123,72,55]]
const mix=(a,b,t)=>a+(b-a)*t
export function handModel(id,shape,unfold=1,scale=1.4){
 const canvas=document.createElement('canvas'),w=canvas.width=ceil(360*scale),h=canvas.height=ceil(374*scale),ctx=canvas.getContext('2d')
 const img=ctx.createImageData(w,h),rgba=img.data,depth=new Float32Array(w*h).fill(-1000),layers=new Uint8Array(w*h)
 const {sqrt:sq}=Math
 function ball(x,y,z,a,b=a,r=a,smooth=4,layer=1){
  x=(x+191)*scale;y=(y+306)*scale;z*=scale;r*=scale;a*=scale;b*=scale;smooth*=scale
  let y1=max(0,ceil(y-b)),y2=min(h-1,floor(y+b))
  for(let iy=y1;iy<=y2;iy++){
   const dy=1-((iy-y)/b)**2,dx=a*sqrt(max(0,dy)),end=min(w-1,floor(x+dx))
   for(let ix=max(0,ceil(x-dx));ix<=end;ix++){
    const offset=iy*w+ix,d=z+r*sq(max(0,dy-((ix-x)/a)**2)),last=depth[offset]
    const gap=max(0,smooth-Math.abs(last-d))
    depth[offset]=max(last,d)+gap*gap/(4*smooth)
    if(d>last)layers[offset]=layer
   }
  }
 }
 function bone(a,b,ra,rb,k=2){
  const n=ceil(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/4)
  for(let i=0;i<=n;i++){
   const u=i/n,r=mix(ra,rb,u)
   ball(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u),r,r,r,k)
  }
 }
 // Wrist, thenar and hypothenar pads, and palm arch.
 bone([0,70,-3],[0,-40,0],55,51,6)
 ball(2,-84,0,71,77,24,13)
 ball(6,-116,0,71,39,26,9)
 ball(42,-66,7,26,56,23,14)
 ball(-31,-58,10,41,52,25,14)
 const creases=[]
 const spread=[-.17,-.034,.10,.265],radii=[18.5,19,17.4,15]
 for(let j=0;j<4;j++){
  const open=shape===1||shape===2&&j<2?unfold:0,fold=1-open
  const lengths=[[45,27,23],[51,32,25],[48,30,24],[37,21,19]][j]
  let p=[[-49,-13,23,55][j],[-135,-144,-137,-122][j],1]
  const radius=radii[j]
  ball(p[0],p[1]+16,9,radius+3,33,radius,9)
  const axis=shape===2?[-.38,.23,0,0][j]:spread[j]
  let a=0
  for(let i=0;i<3;i++){
   a+=[1.26,1.49,.94][i]*fold+.036*open
   const d=lengths[i],dx=axis*open+(j-1.5)*.016*fold
   const next=[p[0]+sin(dx)*d*cos(a),p[1]-cos(dx)*d*cos(a),p[2]+sin(a)*d]
   const taper=[1,.86,.78,.765]
   bone(p,next,radius*taper[i],radius*taper[i+1],i?1.9:2.7)
   if(open>.95&&i<2)creases.push([next[0],next[1],dx,radius*.63])
   p=next
   if(i===2&&fold>.86){
    ball(p[0],p[1]-7,p[2]+radius*.71,radius*.56,9,2,1.4,2)
   }
  }
 }
 const open=shape===1?unfold:0,peace=shape===2?unfold:0
 const base=[-53,-68,15]
 const joint=[mix(-68,-104,open),mix(-66,-93,open),mix(58,22,open)]
 const bend=[mix(-29,-127,open),mix(-97+peace*25,-126,open),mix(81,16,open)]
 const tip=[mix(11+peace*19,-144,open),mix(-101+peace*4,-153,open),mix(87,13,open)]
 bone(base,joint,22,23,4)
 bone(joint,bend,23,20,3)
 bone(bend,tip,20,17,2.8)
 if(open<.2)ball(tip[0]-4,tip[1],tip[2]+16,14,10,2.8,1.8,2)
 const [red,green,blue]=skin[id]
 const poreRadius=scale*.3
 for(let y=1;y<h-1;y++){
  for(let x=1;x<w-1;x++){
   const i=y*w+x,z=depth[i]
   if(z< -900)continue
   const dx=(depth[i-1]-depth[i+1])*.5,dy=(depth[i-w]-depth[i+w])*.5
   const norm=1/sqrt(dx*dx+dy*dy+1)
   const diffuse=(-.48*dx-.60*dy+.64)*norm
   const spec=max(0,(-.28*dx-.32*dy+.905)*norm)**22
   const rim=(1-norm)**3
   let ao=0,shadow=0
   for(const d of [5,15,29]){
    const l=min(x,y,d)
    shadow+=.10*min(1,max(0,(depth[i-l-w*l]-z-l*.7)/(20+l)))
    for(const off of [l,-l,l*w,-l*w])ao+=max(0,min(1,(depth[i+off]-z-d*.34)/d))||0
   }
   const nail=layers[i]===2
   const v=.73+.37*diffuse-shadow-ao*.019+.11*rim+poreRadius*.016*sin(i*1043.07)
   const glint=spec*(nail?37:13)+rim*15
   const u=i*4
   rgba[u]=red*v+glint+17+(nail?9:0)
   rgba[u+1]=green*v+glint+6+(nail?18:0)
   rgba[u+2]=blue*v+glint+3+(nail?27:0)
   rgba[u+3]=255
  }
 }
 ctx.putImageData(img,0,0)
 ctx.scale(scale,scale)
 ctx.translate(191,306)
 ctx.lineCap='round'
 function crease(x0,y0,cx,cy,x1,y1,w,strength=1){
  for(let n=0;n<2;n++){
   const dy=n*w*.8
   ctx.globalAlpha=strength
   ctx.strokeStyle=n?'#fffdef38':'#60181147';ctx.lineWidth=w
   ctx.beginPath();ctx.moveTo(x0,y0+dy)
   ctx.quadraticCurveTo(cx,cy+dy,x1,y1+dy)
   ctx.stroke()
  }
 }
 for(const [x,y,a,r] of creases){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(a)
  crease(-r,0,0,-3,r,.5,1.4,.7)
  crease(-r*.66,3,0,1,r*.5,3,1,.55)
  ctx.restore()
 }
 if(open>.95){
  crease(-45,-99,-20,-97,37,-63,1.7,.55)
  crease(-18,-117,23,-89,58,-96,1.6,.55)
  crease(-46,-95,-2,-76,-14,-26,1.45,.63)
  crease(-110,-112,-113,-104,-127,-102,1.2,.53)
 }else if(open<.1){
  crease(-30,peace? -90:-108,-22,peace?-80:-98,-29,peace?-65:-87,1.2,.55)
 }
 return canvas
}
