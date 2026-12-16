// Perspective 3D with near-plane clipping, reciprocal depth testing and UV correction.
// Uses the same geometry on mobile and on browsers without WebGL.
import {sin,cos,abs,min,max} from './city.js'
export const color=hex=>0xff000000|(hex&255)<<16|hex&65280|hex>>16
export function tex(w,h,paint){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const c=el.getContext('2d',{willReadFrequently:true});paint(c,w,h)
 return {w,h,data:new Uint32Array(c.getImageData(0,0,w,h).data.buffer)}
}
export class Mesh{
 constructor(){this.faces=[]}
 quad(a,b,c,d,mat){this.faces.push([a,b,c,d,typeof mat==='number'?color(mat):mat])}
 ground(x,y,z,w,d,mat){this.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],mat)}
 face(x,y,z,w,h,side,mat){
  let dx=[1,0,-1,0][side]*w/2,dz=[0,-1,0,1][side]*w/2
  this.quad([x-dx,y+h,z-dz],[x+dx,y+h,z+dz],[x+dx,y,z+dz],[x-dx,y,z-dz],mat)
 }
 box(x,y,z,w,h,d,mat){
  let m=Array.isArray(mat)?mat:[mat,mat,mat,mat,mat]
  this.face(x,y,z+d/2,w,h,0,m[0]);this.face(x+w/2,y,z,d,h,1,m[1]);this.face(x,y,z-d/2,w,h,2,m[2]);this.face(x-w/2,y,z,d,h,3,m[3])
  this.ground(x,y+h,z,w,d,m[4])
 }
}
export class View{
 constructor(canvas,alpha=false){this.quality=1;this.ctx=canvas.getContext('2d',{alpha});this.resize()}
 resize(){
  const rect=this.ctx.canvas.getBoundingClientRect(),ratio=min(1.65,1060/rect.width,800/rect.height)*this.quality
  this.w=this.ctx.canvas.width=max(1,Math.round(rect.width*ratio));this.h=this.ctx.canvas.height=max(1,Math.round(rect.height*ratio))
  this.img=this.ctx.createImageData(this.w,this.h);this.buffer=new Uint32Array(this.img.data.buffer);this.depth=new Float32Array(this.w*this.h)
  this.f=max(this.w*.635,this.h*.79);this.hz=this.h*.421
 }
 begin(p,rain){
  this.s=sin(p.yaw);this.c=cos(p.yaw);this.x=p.x;this.z=p.z;this.eye=1.73+.017*sin(p.km*2100)*abs(p.speed)/12
  const {w,h,hz,buffer}=this
  this.depth.fill(0)
  const top=rain?[81,106,132]:[80,162,219],low=rain?[196,207,210]:[255,233,196]
  this.haze=color(low[0]*65536+low[1]*256+low[2])
  for(let y=0;y<h;y++){
   const t=min(1,y/hz)
   const col=y>hz?color(0x757479):0xff000000|(top[0]+(low[0]-top[0])*t)|((top[1]+(low[1]-top[1])*t)<<8)|((top[2]+(low[2]-top[2])*t)<<16)
   buffer.fill(col,y*w,y*w+w)
  }
 }
 visible(x,z,r){
  let dx=x-this.x,dz=z-this.z,d=dx*this.s-dz*this.c
  return d>-r&&d<(this.range||168)+r&&abs(dx*this.c+dz*this.s)<d*this.w/(2*this.f)+r*1.6
 }
 project(x,y,z){
  const dx=x-this.x,dz=z-this.z,d=dx*this.s-dz*this.c
  return {x:this.w/2+(dx*this.c+dz*this.s)*this.f/d,y:this.hz-(y-this.eye)*this.f/d,d}
 }
 draw(mesh,ox=0,oz=0,turn=0){
  const {w,h,f,hz}=this,cs=cos(turn),sn=sin(turn),a=cs*this.c+sn*this.s,b=cs*this.s-sn*this.c
  const right=(ox-this.x)*this.c+(oz-this.z)*this.s,forward=(ox-this.x)*this.s-(oz-this.z)*this.c
  const corners=this.corners??=Array.from({length:4},()=>({})),points=this.points??=Array.from({length:7},()=>({}))
  for(const face of mesh.faces){
   let front=0,out=15
   for(let i=0;i<4;i++){
    const p=face[i],v=corners[i]
    v.x=right+p[0]*a+p[2]*b;v.y=this.eye-p[1];v.d=forward+p[0]*b-p[2]*a;v.u=i===1||i===2?1:0;v.v=i>=2?1:0
    if(v.d>.14)front++
    out&=(v.x*f < -w*.5*v.d?1:0)|(v.x*f>w*.5*v.d?2:0)|(v.y*f< -hz*v.d?4:0)|(v.y*f>(h-hz)*v.d?8:0)
   }
   if(!front||out)continue
   let n=0
   for(let i=0;i<4;i++){
    let p=corners[i],q=corners[(i+3)%4]
    if((p.d>.14)!==(q.d>.14)){
      let t=(.14-q.d)/(p.d-q.d),v=points[n++]
      v.x=w*.5+(q.x+(p.x-q.x)*t)*f/.14;v.y=hz+(q.y+(p.y-q.y)*t)*f/.14;v.d=1/.14
      v.u=(q.u+(p.u-q.u)*t)/.14;v.v=(q.v+(p.v-q.v)*t)/.14
    }
    if(p.d>.14){
      let v=points[n++];v.d=1/p.d;v.x=w*.5+p.x*f*v.d;v.y=hz+p.y*f*v.d;v.u=p.u*v.d;v.v=p.v*v.d
    }
   }
   for(let k=2;k<n;k++)this.tri(points[0],points[k-1],points[k],face[4])
  }
 }
 tri(a,b,c,m){
  if(a.y>b.y){let q=a;a=b;b=q}if(b.y>c.y){let q=b;b=c;c=q}if(a.y>b.y){let q=a;a=b;b=q}
  const {w,h,depth,buffer,haze}=this
  const end=min(h,Math.ceil(c.y)),start=max(0,Math.ceil(a.y))
  if(end<=start)return
  let slope=1/(c.y-a.y),tex=typeof m!=='number',tw=tex?m.w:0,th=tex?m.h:0
  for(let y=start;y<end;y++){
   const l=y<b.y?a:b,r=y<b.y?b:c,t=(y-a.y)*slope,k=(y-l.y)/(r.y-l.y)
   let x1=a.x+(c.x-a.x)*t,x2=l.x+(r.x-l.x)*k
   const from=max(0,Math.ceil(min(x1,x2))),to=min(w,Math.ceil(max(x1,x2)))
   if(to<=from)continue
   let d=a.d+(c.d-a.d)*t,u=a.u+(c.u-a.u)*t,v=a.v+(c.v-a.v)*t
   let inv=1/(x2-x1),dd=(l.d+(r.d-l.d)*k-d)*inv,du=(l.u+(r.u-l.u)*k-u)*inv,dv=(l.v+(r.v-l.v)*k-v)*inv
   d+=dd*(from-x1);u+=du*(from-x1);v+=dv*(from-x1)
   for(let j=y*w+from,stop=y*w+to;j<stop;j++,d+=dd,u+=du,v+=dv){
    if(d<=depth[j])continue
    let col=m
    if(tex){
     let s=1/d
     col=m.data[min(th-1,max(0,v*th*s|0))*tw+min(tw-1,max(0,u*tw*s|0))]
     if(!(col>>>24))continue
    }
    depth[j]=d
    if(d<.038){
      const a=min(228,(1/d-26)*1.21|0),b=256-a
      col=0xff000000|((((col&16711935)*b+(haze&16711935)*a)>>>8)&16711935)|((((col&65280)*b+(haze&65280)*a)>>>8)&65280)
    }
    buffer[j]=col
   }
  }
 }
 finish(){this.ctx.putImageData(this.img,0,0)}
}
