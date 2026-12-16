import {Mesh,tex} from '../ride/render.js'
import {snap} from '../ride/city.js'

// The chase camera stays in the street even on a corner next to a building.
export function chasePose(p,w,h){
 const dx=-Math.sin(p.yaw),dz=Math.cos(p.yaw)
 let d=8.3
 for(let u=3.8;u<d;u+=.25){
  const x=p.x+dx*u,z=p.z+dz*u
  if(Math.min(Math.abs(x-snap(x)),Math.abs(z-snap(z)))>8.6||Math.min(x,z)<-7.4||Math.max(x,z)>307.4){d=u;break}
 }
 const f=Math.min(Math.max(w*.54,h*.52),.36*h*(d-2.29))
 const eye=Math.min(.86+.425*h*d/f,.68*h*(d-2.29)/f)
 return {...p,x:p.x+dx*d,z:p.z+dz*d,eye,f,hz:.277*h}
}

export function sedan(color=0x167667,plate=null){
 const m=new Mesh(),trim=0x131d26,steel=0x8195a4
 const paint=plate||tex(256,112,(c,w,h)=>{
  c.fillStyle='#f8efd3';c.fillRect(0,0,w,h)
  c.fillStyle='#283849';c.textAlign='center';c.font='bold 25px sans-serif';c.fillText('METRO',128,27)
  c.font='bold 57px sans-serif';c.fillText('TMG 06',128,88)
 })
 m.ground(0,.056,0,2.17,4.83,0x2d3438)
 // Continuous shell, from the lower valance to the curved roof line.
 const rings=[[.17,.92,2.16],[.31,1.01,2.28],[.76,1.04,2.29],[.96,.97,2.21],[1.02,.93,1.6],[1.45,.79,1.02],[1.51,.73,.87]]
 function points([y,x,z]){
  return [[-x+.18,y,z],[x-.18,y,z],[x,y,z-.18],[x,y,-z+.18],[x-.18,y,-z],[-x+.18,y,-z],[-x,y,-z+.18],[-x,y,z-.18]]
 }
 for(let n=1;n<rings.length;n++){
  const a=points(rings[n-1]),b=points(rings[n])
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   const col=n===1?trim:n===5?(i%2===1?trim:[0x30465b,0,0x22394a,0,0x3c5b73,0,0x253b4c][i]):color
   m.quad(a[i],a[j],b[j],b[i],col)
  }
 }
 m.ground(0,1.51,0,1.45,1.74,color)
 m.ground(0,1.514,-.15,1.21,1.1,0x243b4c)
 for(const side of [-1,1]){
  for(const z of [1.42,-1.42]){
   for(let j=0;j<16;j++){
    const a=j*Math.PI/8,b=a+Math.PI/8
    const wheel=(t,r,x)=>[side*x,.345+r*Math.sin(t),z+r*Math.cos(t)]
    m.quad(wheel(a,.34,1.067),wheel(b,.34,1.067),wheel(b,.34,.84),wheel(a,.34,.84),0x15191d)
    for(const [r,k,col] of [[.34,.22,trim],[.22,.07,j%2?steel:trim],[.07,0,steel]]){
     m.quad(wheel(a,r,1.067),wheel(b,r,1.067),wheel(b,k,1.067),wheel(a,k,1.067),col)
    }
   }
  }
  m.box(side*1.01,1.02,-.91,.26,.13,.2,color)
  m.box(side*.69,.697,2.31,.42,.09,.04,0xff3831)
  m.box(side*.83,.58,2.307,.15,.12,.03,0xa8181d)
  m.box(side*.71,.27,2.284,.21,.042,.06,steel)
  m.box(side*.69,.716,-2.304,.5,.12,.04,0xfff6ca)
  m.box(side*.945,.94,.76,.15,.034,.28,steel)
 }
 m.box(0,.68,2.304,.93,.13,.019,trim)
 m.box(0,.735,2.323,1.05,.016,.017,0xe72e25)
 m.face(0,.38,2.324,.48,.211,0,paint)
 m.box(0,.57,2.30,.61,.028,.025,trim)
 m.box(0,.35,-2.279,1.3,.21,.04,trim)
 m.box(0,.65,-2.29,.71,.172,.02,0x1a2931)
 m.box(0,.69,-2.305,.69,.012,.02,steel)
 m.box(0,.78,2.29,.08,.05,.03,steel)
 m.box(0,.97,2.17,1.58,.023,.06,trim)
 for(let j=1;j<=6;j++){
  const y=1.02+j*.055,z=1.61-(y-1.02)*.58/.43
  m.face(0,y,z,1.45-j*.025,.007,0,0x172c3c)
 }
 m.box(0,1.434,1.06,.46,.03,.02,0x941e20)
 m.plate=paint
 m.fixed=true
 return m
}

export function rearLights(){
 const m=new Mesh()
 for(const side of [-1,1]){
  m.box(side*.69,.7,2.338,.42,.08,.025,0xff7044)
  m.box(side*.83,.58,2.335,.15,.12,.025,0xff3d24)
 }
 m.box(0,1.437,1.084,.46,.035,.02,0xff4225)
 m.fixed=true
 return m
}
