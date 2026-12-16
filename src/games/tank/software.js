// Rasterize the same mesh as the hardware renderer on devices without WebGL2.
import {blueprint} from './fish.js'
const {sin,cos,abs,min,max,hypot,PI,floor,sqrt}=Math
const M=448,scale=2,plate=document.createElement('canvas')
plate.width=plate.height=M
const pc=plate.getContext('2d'),pixels=pc.createImageData(M,M),depth=new Float32Array(M*M),rgb=pixels.data
const models=new WeakMap(),geometry=new Map()
const clamp=x=>min(1,max(0,x))
function texture(i,seed){
 const raw=new Uint8ClampedArray(448*240*3)
 for(let row=0;row<240;row++)for(let col=0;col<448;col++){
  const x=col/4-52,y=row/4-30
  let a=sin(x*.23+y*.14+seed)+.7*sin(x*.12-y*.28)+.29*sin(y*.83+x*.47)
  let r=254,g=122+34*a,b=7
  if(i===1){
    r=253;g=244;b=220
    if(a+y*.055+.34*sin(x*.32)>.43||hypot(x-40,y-11)<9){g=53;b=12}
    else if(a+y*.055<-.94&&y>-6){r=19;g=25;b=33}
  }else if(i===2){
    let k=.5+.25*sin(x*.55+sin(y*.24)+a*.35)
    r=32+92*k;g=122+107*k;b=168+86*k
    if(hypot(x+13,(y-1)*1.2)<4.2||hypot(x+43,y)<3){r=10;g=30;b=41}
  }else if(i===3){g=58+clamp((x+y*.5+38)/72)*152;b=18
    if(x<-32&&abs(y)<5.5+a){r=23;g=18;b=20}
  }else if(i===4){
    let k=clamp((y-.27*x+17)/23)
    r=246-157*k;g=102+42*k;b=41+98*k
    if(abs(y-.08*x)<1.55){r*=.22;g*=.22;b*=.22}
  }else if(i===5){r=211+12*a;g=235+6*a;b=244}
  if(x<23+y*y*.012){
    const rowY=y/3.65,tx=(x-y*y*.008)/4.15+(floor(rowY)&1)*.5
    const u=tx-floor(tx)-.5,v=rowY-floor(rowY)-.5
    const arc=abs(u+.35-1.5*v*v),shade=.97+.065*sin(floor(tx)*703+floor(rowY)*75)-.21*clamp(1-arc*7)
    const spec=36*clamp(v*2)*clamp(2-abs(u)*4)
    r=r*shade+spec;g=g*shade+spec;b=b*shade+spec*.72
    if(i===4&&u*u+v*v<.066){r=251;g=245;b=205}
  }
  let glow=abs(y)<14?1-.48*clamp(1-abs(x-24-.022*y*y+.12*y)):1
  if(x>45&&abs(y-.6+.18*(54-x))<.55)glow*=.45
  let j=3*(col+448*row)
  raw[j]=r*glow;raw[j+1]=g*glow;raw[j+2]=b*glow
 }
 return raw
}
function tri(a,b,d,skin){
 const ax=a.x,ay=a.y,ux=b.x-ax,uy=b.y-ay,vx=d.x-ax,vy=d.y-ay,det=ux*vy-uy*vx
 if(abs(det)<.005)return
 let x0=max(0,Math.ceil(min(ax,b.x,d.x))),x1=min(M-1,floor(max(ax,b.x,d.x))),y0=max(0,Math.ceil(min(ay,b.y,d.y))),y1=min(M-1,floor(max(ay,b.y,d.y)))
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
  let u=((x-ax)*vy-(y-ay)*vx)/det,v=(ux*(y-ay)-uy*(x-ax))/det,w=1-u-v
  if(u<-.0001||v<-.0001||w<-.0001)continue
  let j=y*M+x,z=w*a.z+u*b.z+v*d.z
  if(z<depth[j])continue
  depth[j]=z;j*=4
  if(skin){
   let k=3*(floor(208+4*(w*a.X+u*b.X+v*d.X))+448*floor(120+4*(w*a.Y+u*b.Y+v*d.Y)))
   let light=w*a.r+u*b.r+v*d.r,shine=w*a.g+u*b.g+v*d.g,belly=w*a.b+u*b.b+v*d.b
   rgb[j]=skin[k]*light+shine+belly;rgb[j+1]=skin[k+1]*light+shine+belly*.91;rgb[j+2]=skin[k+2]*light+shine+belly*.8;rgb[j+3]=255
  }else{
   const alpha=(w*a.alpha+u*b.alpha+v*d.alpha)/255
   const under=(1-alpha)*rgb[j+3]/255,out=alpha+under
   rgb[j]=(alpha*(w*a.r+u*b.r+v*d.r)+under*rgb[j])/out
   rgb[j+1]=(alpha*(w*a.g+u*b.g+v*d.g)+under*rgb[j+1])/out
   rgb[j+2]=(alpha*(w*a.b+u*b.b+v*d.b)+under*rgb[j+2])/out
   rgb[j+3]=out*255
  }
 }
}
function prepare(i){
 if(geometry.has(i))return geometry.get(i)
 let verts=[],faces=[]
 const pieces=blueprint(i,true).sort((a,b)=>(a.kind===1)-(b.kind===1))
 for(const {geo,kind,color,side} of pieces){
  const {position:p,normal:n,uv}=geo.attributes,offset=verts.length
  for(let j=0;j<p.count;j++){
   let X=p.getX(j),Y=p.getY(j),Z=p.getZ(j),t=uv.getX(j),v=uv.getY(j)
   let ray=kind===1?((.5+.5*cos(v*2*PI*13+t*.56))**6):0
   const value=q=>kind===1?q*.91+ray*50+max(0,t-.68)*(247-q)*1.75:q
   verts.push({X,Y,Z,t,v,kind,side,ny:n.getY(j),nx:n.getX(j),nz:n.getZ(j),r:0,g:0,b:0,x:0,y:0,z:0,
    R:value(color>>16),G:value(color>>8&255),B:value(color&255),alpha:kind===1?158+82*ray-50*t:255})
  }
  for(let j of geo.index.array)faces.push(verts[offset+j])
  geo.dispose()
 }
 let model={verts,faces};geometry.set(i,model);return model
}
export function renderFish(c,f,i,t){
 const {verts,faces}=prepare(i)
 if(!models.has(f))models.set(f,texture(i,f.mark))
 const tex=models.get(f),ca=cos(f.yaw),sa=sin(f.yaw),cp=cos(f.pitch),sp=sin(f.pitch),cb=cos(f.bank),sb=sin(f.bank)
 const breath=sin(5*t+f.mark),beat=f.phase,effort=f.effort
 depth.fill(-999);rgb.fill(0)
 for(const v of verts){
  let u=clamp((26-v.X)/126),wave=beat-5*u,curve=f.curve*18+sin(wave)*(9+effort*18)
  let z=v.Z,y=v.Y
  if(v.kind===1){
   z+=v.t*v.t*(1.8+effort*2.5)*sin(wave-v.t*1.4+y*.08)
   z+=v.side*v.t*(4+6*sin(beat*1.35+v.v*.6))
   if(v.side)y+=v.t*4*cos(beat*1.35)
  }else if(v.kind===2)y+=Math.sign(y-1)*(f.bite*1.65+breath*.22)
  else if(!v.kind)z*=1+.036*breath*clamp((v.X-12)/18)
  const slope=-(2*u*curve-5*u*u*cos(wave)*(9+18*effort))/126,k=1/sqrt(1+slope*slope)
  let x=v.X+u*u*u*min(12,abs(curve)*.26+abs(f.curve)*2)-z*k*slope
  z=z*k+u*u*curve;y+=u*u*1.65*sin(beat*.59+u)
  const Y=y*cb-z*sb,Z=z*cb+y*sb,along=x*cp-Y*sp
  v.x=M/2+(along*ca-Z*sa)*scale;v.y=M/2-(Y*cp+x*sp)*scale;v.z=along*sa+Z*ca
  if(!v.kind){
    let ny=v.ny*cp+v.nx*sp,nz=v.nz*ca+v.nx*sa
    if(nz<0){nz=-nz;ny=-ny}
    let belly=clamp((-.16-v.v)*1.08)*.84
    let light=(.68+.33*nz+.26*ny)*(1-clamp((v.v-.38)*1.62)*.27)
    v.r=(1-belly)*light;v.g=80*clamp(-.25*(v.nx*ca-v.nz*sa)+.62*ny+.76*nz)**19+max(0,ny*sin(v.X*.19+t*1.5+v.Y*.14))*19;v.b=255*belly*light
  }else{v.r=v.R;v.g=v.G;v.b=v.B}
 }
 for(let j=0;j<faces.length;j+=3)tri(faces[j],faces[j+1],faces[j+2],faces[j].kind===0?tex:null)
 pc.putImageData(pixels,0,0)
 let size=M/scale*f.size
 c.globalAlpha=.78+.22*f.depth;c.drawImage(plate,f.x-size/2,f.y-size/2,size,size);c.globalAlpha=1
}
