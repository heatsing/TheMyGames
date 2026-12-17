import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function build(canvas,screen){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-360,360,0,-720,1,2000)
 camera.position.z=850
 const all=new T.Group();scene.add(all)
 const phone=new T.Group(),plug=new T.Group()
 all.add(phone,plug)
 const light=new T.DirectionalLight(0xfff7ec,2.2);light.position.set(-4,6,8)
 const rim=new T.DirectionalLight(0xd9e6ff,1.6);rim.position.set(4,-2,2)
 scene.add(new T.HemisphereLight(0xffffff,0xb8b9c3,1.45),light,rim)
 function box(group,x,y,z,w,h,d,rad,color,metal=0){
   const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,3,rad),new T.MeshStandardMaterial({color,metalness:metal,roughness:.32}))
   mesh.position.set(x,y,z);group.add(mesh);return mesh
 }
 const tint=new T.CanvasTexture(screen);tint.colorSpace=T.SRGBColorSpace;tint.minFilter=T.LinearFilter;tint.generateMipmaps=false
 function slab(w,h,rad,z,depth,col){
   const a=new T.Shape(),x=-w/2,y=0
   a.moveTo(x+rad,y);a.lineTo(-x-rad,y);a.quadraticCurveTo(-x,y,-x,rad)
   a.lineTo(-x,h-rad);a.quadraticCurveTo(-x,h,-x-rad,h);a.lineTo(x+rad,h)
   a.quadraticCurveTo(x,h,x,h-rad);a.lineTo(x,rad);a.quadraticCurveTo(x,y,x+rad,y)
   const geo=depth?new T.ExtrudeGeometry(a,{depth,bevelSegments:4,bevelThickness:1.3,bevelSize:1.3}):new T.ShapeGeometry(a)
   const uv=geo.attributes.uv,pos=geo.attributes.position
   for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/w+.5,pos.getY(i)/h)
   const obj=new T.Mesh(geo,depth?new T.MeshStandardMaterial({color:col,roughness:.4,metalness:.42}):new T.MeshBasicMaterial({map:tint}))
   obj.position.set(0,(386-h)/2,z);phone.add(obj)
 }
 slab(192,386,32,-12,23,0xbcc3c6);slab(191,385,32,10,2,0x101013);slab(182,376,29,13.5,0,0)
 box(phone,-97,240,0,4,49,7,1,0x999aa2,.5);box(phone,97,216,0,4,60,7,1,0xc9c8c7,.55)
 box(phone,0,-1,0,32,2.5,10,1,0x07080c)
 box(phone,0,-2.5,0,21,.5,2,.2,0x9b9290)
 for(let i of [-1,1])for(let j=0;j<5;j++)box(phone,i*(35+j*7),-1,0,3.7,2,4,1,0x272832)
 box(plug,0,-11,0,24,22,8,2,0xbac0c9,.26)
 box(plug,-7,-10,4.1,2,20,.3,.1,0xffffff)
 for(const x of [-5.5,5.5])box(plug,x,-9,4.2,4,3,.35,.15,0x363638)
 box(plug,0,-46,0,38,56,22,5,0xf2f1ed)
 box(plug,0,-82,0,18,25,15,3,0xd5d3cf)
 for(let i=0;i<3;i++)box(plug,0,-80-i*4,0,18.2,1,15.3,.4,0xa5a5a4)
 for(let i of [-1,1]){const z=box(plug,i*1.4,-45+i*4,11,3,11,.6,.3,0x8e938f);z.rotation.z=-.49}
 let prev="",last=""
 return {
 resize(w,h,width,world){last="";camera.top=(world-720)/2;camera.bottom=camera.top-world;r.setSize(w,h,false);camera.left=-width/2;camera.right=width/2;camera.updateProjectionMatrix()},
 draw(g,key,hide){
   const pose=[key,g.phone.x,g.phone.y,g.plug.x,g.plug.y,g.angle,hide].join('/')
   if(last===pose)return
   last=pose
   phone.rotation.x=-.43;phone.position.set(g.phone.x,-g.phone.y,0)
   plug.position.set(g.plug.x,-g.plug.y+(g.lock?17:0),32)
   plug.rotation.set(-.32,0,g.angle,'ZXY');plug.visible=!hide
   if(key!==prev){tint.needsUpdate=true;prev=key}
   r.render(scene,camera)
 }}
}
