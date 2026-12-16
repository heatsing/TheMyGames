import {Mesh,tex} from './render.js'
import {shops,homes,signal,dist,cos,sin,PI,abs,round,min,max} from './city.js'
let seed=1999
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function asphalt(){
 return tex(1024,1024,(c,w)=>{
  c.fillStyle='#51545a';c.fillRect(0,0,w,w)
  for(let i=0;i<79000;i++){
   c.fillStyle=i%2?'#282d331f':'#dbdbce18'
   c.fillRect(rand()*w,rand()*w,rand()*3,rand()*3)
  }
  c.translate(512,512);c.scale(-1,1)
  for(let i=0;i<4;i++){
    c.rotate(PI/2);c.fillStyle='#f9be57'
    for(let x of [-4,2])c.fillRect(x,169,2.5,343)
    c.fillStyle='#f9f6db'
    for(let j=-6;j<=6;j++)c.fillRect(j*16-5,112,10,32)
    c.fillRect(-108,149,102,5);c.fillRect(-105,160,2,352)
    for(let y=189;y<513;y+=89)c.fillRect(-80,y,2,40)
    c.fillStyle='#282e3840';c.fillRect(-109,160,11,352)
    c.fillStyle='#f8f3dc';c.beginPath();c.moveTo(-44,205);c.lineTo(-55,239);c.lineTo(-47,231);c.lineTo(-47,265);c.lineTo(-41,265);c.lineTo(-41,231);c.lineTo(-33,239);c.fill()
    c.fillStyle='#161d2844';c.fillRect(71,169,34,343)
  }
 })
}
function windows(color,dark){
 return tex(256,256,c=>{
 c.fillStyle=color;c.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=8){c.fillStyle='#472e2417';c.fillRect(0,y,256,1)}
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  const x=14+i*85,y=9+j*85
  c.fillStyle='#3a282165';c.fillRect(x+5,y+4,57,68)
  c.fillStyle='#dfd8c5';c.fillRect(x,y,54,64)
  c.fillStyle=rand()>.8?'#f2bc76':'#365568';c.fillRect(x+3,y+3,48,57)
  c.fillStyle='#1a28387a';c.fillRect(x+3,y+3,48,19);c.fillStyle='#d8d5c9';c.fillRect(x+26,y,2,62);c.fillRect(x,y+23,53,2)
  c.fillStyle='#eee1c9';c.fillRect(x-4,y+62,62,5)
 }
 if(dark){c.fillStyle='#12213c42';c.fillRect(0,0,256,256)}
 })
}
function sign(str,bg,fg='#fff4ce'){
 return tex(512,100,c=>{
 c.fillStyle=bg;c.fillRect(0,0,512,100);c.lineWidth=4;c.strokeStyle='#fff6';c.strokeRect(5,5,502,90)
 c.fillStyle=fg;c.font='900 51px sans-serif';c.textAlign='center';c.fillText(str.toUpperCase(),256,69,482)
 })
}
function trees(){
 return Array.from({length:4},()=>tex(220,300,c=>{
  function branch(x,y,r,n){
   const a=n?rand()*1.45-.725:0
   let X=x+sin(a)*r,Y=y-cos(a)*r
   c.beginPath();c.strokeStyle='#574338';c.lineWidth=n?r*.19:13;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
   if(n<3){for(let i=0;i<4;i++)branch(X,Y,r*.63,n+1)}
   else for(let i=0;i<80;i++){
    const u=(rand()-.5)*58,v=(rand()-.5)*58
    c.fillStyle=['#274831','#3c6939','#5d863e','#8eaa48','#b3c966'][max(0,min(4,round((147-Y-v-u*.4)/30+rand()*2)))]
    c.beginPath();c.arc(X+u,Y+v,2+rand()*6,0,PI*2);c.fill()
   }
  }
  branch(110,302,102,0)
 }))
}
function car(col){
 const m=new Mesh()
 m.box(0,.15,0,2.14,.06,4.7,0x323639)
 m.box(0,.32,0,1.94,.72,4.24,[col,col,col,col,col])
 m.box(0,1,.14,1.72,.63,2.46,[0x1b3442,0x2f4959,0x28424e,0x304954,col])
 m.box(0,1.59,.14,1.77,.09,2.5,col)
 for(let d of [-1,1]){
  for(let j of [-1,1])m.box(.94*d,.16,1.28*j,.17,.59,.66,0x202328)
  m.box(.87*d,1,.22,.07,.62,.11,col)
  m.box(.68*d,.72,2.13,.49,.2,.04,0xfe4226);m.box(.68*d,.71,-2.13,.51,.22,.04,0xfff0ba)
  m.box(.98*d,1.08,-.93,.26,.14,.21,col)
 }
 m.box(0,.47,2.14,.53,.18,.04,0xffefd0)
 m.box(0,.5,-2.14,.86,.28,.03,0x181e1e)
 return m
}
export function buildCity(image,landmarks=[],nearCars=[]){
 seed=309
 const staticMeshes=[],treesM=trees(),lights=[],cars=[0xecc058,0xeeeae2,0xb54234,0x699ba9,0x314353,0xeeeae2,0x258777].map(car)
 const road=asphalt(),facades=[],tops=['#c1795c','#cebd9e','#a35b42','#829089','#c79875','#decbb4'].map((col,i)=>windows(col,i%2))
 for(let i=0;i<4;i++)facades.push(tex(480,450,(c,w,h)=>{
   if(image)c.drawImage(image,i%2*627+4,Math.floor(i/2)*627+7,618,610,0,0,w,h)
   else{c.fillStyle='#b6856e';c.fillRect(0,0,w,h);c.fillStyle='#3a5055';for(let y=44;y<420;y+=144)for(let x=25;x<471;x+=110)c.fillRect(x,y,78,106)}
 }))
 const sidewalks=tex(256,256,c=>{
  c.fillStyle='#c2baab';c.fillRect(0,0,256,256)
  c.strokeStyle='#9e978d';c.lineWidth=.6
  for(let i=0;i<256;i+=12){c.strokeRect(i,0,12,256);c.strokeRect(0,i,256,12)}
 })
 const names=['Florist','Books','Coffee','Atelier','Grocery','Market','Bakery','Hotel','Station','Pharmacy','Bistro','Studio']
 const signs=names.map((v,i)=>sign(v,['#2c5650','#3a414f','#9c4939','#27435e','#be7135'][i%5]))
 const locs=[...landmarks,...shops,...homes]
 for(let x=0;x<=300;x+=60)for(let z=0;z<=300;z+=60){
  const m=new Mesh()
  staticMeshes.push({m,x,z,r:43})
  m.ground(x,0,z,60,60,road)
  for(let k of [-1,1]){
    const X=x+7.45*k,Z=z+7.45*k
    m.box(X,0,Z,.18,5,.18,0x243d42)
    for(let v of [true,false]){
     m.box(X,3.3,Z,v?.56:.42,1.55,v?.42:.56,0x1a3138)
     lights.push({x:X,z:Z,v,k,ix:x,iz:z})
    }
  }
  if(x===0||x===300||z===0||z===300){
   for(let i=0;i<4;i++)if([z===300,x===300,z===0,x===0][i]){
    const dx=[0,1,0,-1][i],dz=[1,0,-1,0][i]
    m.box(x+dx*8,.1,z+dz*8,dx?.5:60,1.2,dz?.5:60,0xe6d1aa)
    for(let j=-1;j<=1;j++){
     let X=x+dx*42+dz*j*19,Z=z+dz*42+dx*j*19
     for(let h=0;h<2+((x+z+j+4)%4);h++)m.box(X,h*13,Z,18,13,18,tops[(i+j+5)%6])
    }
   }
  }
 }
 for(let x=30;x<300;x+=60)for(let z=30;z<300;z+=60){
  const m=new Mesh();staticMeshes.push({m,x,z,r:36})
  m.box(x,0,z,46.6,.18,46.6,[0xaaa194,0xaaa194,0xaaa194,0xaaa194,sidewalks])
  for(let i=0;i<4;i++){
   const dx=[0,1,0,-1][i],dz=[1,0,-1,0][i]
   for(let j=-1;j<=1;j++){
    let X=x+dx*20+dz*13.34*j,Z=z+dz*20-dx*13.34*j
    const place=locs.find(p=>dist(p.face,{x:X,z:Z})<1)
    const idx=place?(place.meal?0:3):1+Math.floor(rand()*3)
    m.face(X,.18,Z,13.36,12.9,i,facades[idx])
    const top=tops[Math.floor(rand()*tops.length)],stories=1+Math.floor(rand()*2)
    for(let n=0;n<stories;n++)m.face(X,13+n*11.6,Z,13.36,11.65,i,top)
    const mat=place?sign(place.name,place.meal?'#c44825':'#11695f'):signs[Math.floor(rand()*signs.length)]
    m.face(X+.12*dx,4.14,Z+.12*dz,8.1,1.54,i,mat)
    m.box(X+dx*.49,3.9,Z+dz*.49,dx?1:8.55,.24,dz?1:8.55,place?(place.meal?0xff7847:0x31ada0):0x2c3d3e)
    m.box(X,12.92,Z,dx?.62:13.4,.29,dz?.62:13.4,0xe2d6bd)
    if(stories===2){
     m.box(X-dx*6.65,24.6,Z-dz*6.65,13.29,11.6,13.29,top)
    }
   }
   for(let j of [-1,1]){
    const X=x+dx*21.45+dz*10*j,Z=z+dz*21.45-dx*10*j
    m.face(X,.19,Z,5.4,7.8,i,treesM[(i+j+3)%4])
    m.face(X,.19,Z,5.4,7.8,(i+1)%4,treesM[(i+j+3)%4])
    m.box(X,.19,Z,1.24,.5,1.24,0x615b50)
   }
   const X=x+dx*22.6+dz*16,Z=z+dz*22.6-dx*16
   m.box(X,0,Z,.16,5.5,.16,0x253137)
   m.box(X,5.5,Z,.58,.34,.58,0xffe4a0)
   m.box(X,5.82,Z,.72,.11,.72,0x2a3237)
  }
 }
 const red=tex(60,150,c=>light(c,false)),green=tex(60,150,c=>light(c,true))
 function light(c,on){c.fillStyle='#162335';c.fillRect(0,0,60,150);for(let i=0;i<3;i++){
 c.fillStyle=i===0&&!on?'#ff3922':i===2&&on?'#46ffb3':'#384344';c.beginPath();c.arc(30,25+i*50,21,0,PI*2);c.fill()}}
 const walk=Array.from({length:6},(_,i)=>tex(72,200,c=>{
  const skin=['#ae7252','#edb58a','#8f5939'][i%3],shirt=['#db6842','#067773','#f8c753','#3a5388','#ce7e92','#f8eee0'][i]
  c.fillStyle='#27394b';c.fillRect(16,104,16,89);c.fillRect(40,104,16,89)
  c.fillStyle=skin;c.fillRect(6,54,60,55);c.beginPath();c.arc(36,27,19,0,PI*2);c.fill()
  c.fillStyle=shirt;c.fillRect(4,48,64,32);c.fillRect(14,48,44,70)
  c.fillStyle='#47342d';c.beginPath();c.arc(36,23,20,PI,2*PI);c.fill()
 }))
 for(const {m} of staticMeshes)m.fixed=true
 for(const m of cars)m.fixed=true
 return function render(view,p,t,traffic,path,target){
  const visible=staticMeshes.filter(a=>view.visible(a.x,a.z,a.r))
  for(const obj of visible)obj.distance=(obj.x-p.x)**2+(obj.z-p.z)**2
  visible.sort((a,b)=>a.distance-b.distance)
  for(const obj of visible)view.draw(obj.m)
  const temp=new Mesh()
  for(const l of lights)if(view.visible(l.x,l.z,1)&&dist(l,p)<65){
    const on=signal(l.ix,l.iz,t)===l.v,side=l.v?(p.z>l.z?0:2):(p.x>l.x?1:3)
    temp.face(l.x+(l.v?0:p.x>l.x?.32:-.32),3.35,l.z+(!l.v?0:p.z>l.z?.32:-.32),.59,1.42,side,on?green:red)
  }
  for(let j=0;j<32;j++){
   const x=(j*17%5)*60+30+sin(t*.075+j*47)*18,z=(j*13%5)*60+8.5+(j%2)*43
   if(view.visible(x,z,1))temp.face(x,.19+abs(sin(t*5+j))*.05,z,.69,1.79,abs(x-p.x)>abs(z-p.z)?1:0,walk[j%6])
  }
  if(target){
    for(let n=1;n<path.length;n++){
     const a=path[n-1],b=path[n],len=dist(a,b)
     for(let u=1;u<len;u+=5){
      const x=a.x+(b.x-a.x)*u/len,z=a.z+(b.z-a.z)*u/len
      if(view.visible(x,z,2)&&hypot2(x-p.x,z-p.z)<65)temp.ground(x,.035,z,a.x===b.x?.35:2.9,a.x===b.x?2.9:.35,0x6ffed4)
     }
    }
    for(let j of [-1,1]){
      const x=target.x+(target.vert?4*j:0),z=target.z+(target.vert?0:4*j)
      temp.ground(x,.04,z,target.vert?.36:9,target.vert?9:.36,0xffca53)
      temp.ground(target.x+(!target.vert?4.5*j:0),.04,target.z+(target.vert?4.5*j:0),target.vert?8:.37,target.vert?.37:8,0xffca53)
    }
  }
  view.draw(temp)
  for(const a of traffic)if(view.visible(a.x,a.z,3)){
   const models=nearCars.length&&view.w>300&&dist(a,p)<38?nearCars:cars
   view.draw(models[a.id%models.length],a.x,a.z,a.v?(a.dir>0?PI:0):a.dir*PI/2)
  }
 }
}
const hypot2=Math.hypot
