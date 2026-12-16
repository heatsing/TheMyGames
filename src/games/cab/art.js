import {chasePose,sedan,rearLights} from './camera.js'
import {View,Mesh} from '../ride/render.js'
import {box,txt} from '../ride/art.js'
import {dist,angle,clamp} from '../ride/city.js'
import {buildCity} from '../ride/scene.js'
import {stops} from './trip.js'
const {PI,min,max,sin,cos,abs}=Math
const coats=[0xd84825,0x2260ae,0x863683,0x118779,0xb88a1b,0x37465f]
function person(m,x,z,id,s,yaw){
 const col=coats[id%6],skin=[0xf4ba8e,0x995c47,0xd4926d,0x754939][id%4],hair=id%3?0x30232a:0x75422b
 const sn=sin(yaw),cs=cos(yaw)
 const pt=(u,h,v)=>[x+u*cs+v*sn,h,z-u*sn+v*cs]
 const shade=(color,k)=>[16,8,0].reduce((out,n)=>out|(min(255,(color>>n&255)*k)<<n),0)
 function form(u,v,rings,color){
  for(let i=0;i<10;i++){
   const a=PI*i/5,b=a+PI/5
   const vertex=([y,w,d=w,off=0,dx=0],t)=>pt(u+dx+w*cos(t),y,v+off+d*sin(t))
   for(let n=1;n<rings.length;n++){
    const lo=rings[n-1],hi=rings[n]
    m.quad(vertex(lo,a),vertex(lo,b),vertex(hi,b),vertex(hi,a),shade(color,.86+.16*cos(a+1)+.08*n/rings.length))
   }
  }
 }
 for(const d of [-1,1]){
  form(.104*d,0,[[.21,.061,.071,s*d],[.54,.074,.076,s*d*.7+.018],[.92,.099,.109]],0x293343)
  form(.104*d,s*d,[[.15,.085,.15,.04],[.19,.086,.15,.04],[.26,.068,.082],[.26,0]],0xe4dfcf)
  const handOffset=d===1?.079:0,forward=d===1?.039:-s*d
  form(d*.237,0,[[.912,.045,.043,forward,handOffset],[.96,.052,.05,forward,handOffset],[1.19,.063,.073,-.027,handOffset*.48],[1.411,.073,.081,0,-.014*d],[1.49,.044,.065,0,-.044*d],[1.505,0,0,0,-.049*d]],col)
  form(d*.237,0,[[.903,.047,.048,forward,handOffset],[.952,.05,.052,forward,handOffset]],shade(col,.68))
  form(d*.237+handOffset,forward,[[.81,0],[.84,.042],[.92,.037]],skin)
 }
 form(0,0,[[.87,.219,.16],[.94,.223,.16],[1.13,.182,.13],[1.37,.202,.158],[1.48,.202,.125],[1.54,.082,.08]],col)
 form(0,0,[[1.5,.077],[1.64,.077]],skin)
 form(0,0,[[1.485,.171,.135],[1.554,.1,.102],[1.565,.093,.095]],shade(col,.58))
 // Zipper piping and an inset tee.
 m.quad(pt(-.058,1.53,.146),pt(.058,1.53,.146),pt(.019,1.34,.166),pt(-.019,1.34,.166),0xf9eddb)
 for(const d of [-1,1]){
  m.quad(pt(.059*d,1.535,.147),pt(.124*d,1.502,.137),pt(.031*d,1.29,.166),pt(.009*d,1.29,.166),shade(col,.74))
  m.quad(pt(.151*d,1.036,.115),pt(.154*d,1.022,.12),pt(.094*d,.946,.169),pt(.089*d,.96,.169),shade(col,.63))
 }
 m.quad(pt(-.009,1.325,.168),pt(.009,1.325,.168),pt(.009,.88,.17),pt(-.009,.88,.17),shade(col,.52))
 form(0,0,[[1.57,.042,.07,.04],[1.65,.116,.122],[1.79,.124,.136],[1.86,.086],[1.89,0]],skin)
 form(0,-.028,[[1.745,.133,.124],[1.821,.14,.169],[1.89,.11,.123],[1.92,0]],hair)
 for(const d of [-1,1])form(.049*d,.119,[[1.713,.009,.01],[1.732,.013,.012],[1.736,0]],0x32252a)
 form(0,.128,[[1.647,.019,.005],[1.654,.034,.005],[1.659,.03,.006]],0x8c433d)
 form(0,.127,[[1.68,.022,.017],[1.699,.018,.032],[1.738,.009,.009]],shade(skin,.96))
 for(const d of [-1,1]){
  form(d*.111,0,[[1.66,.012],[1.702,.023],[1.736,.013]],skin)
  form(d*.049,.124,[[1.746,.031,.009],[1.758,.027,.008]],hair)
  if(id%2===0)form(d*.115,-.046,[[1.52,.034,.046],[1.73,.053,.099],[1.825,.029,.083]],hair)
 }
 if(id%3===0)form(.013,-.127,[[1.8,.06],[1.876,.085],[1.958,.066],[1.99,0]],hair)
 form(.4,0,[[.15,.135,.09],[.21,.16,.099],[.65,.16,.099],[.69,.132,.08],[.7,0]],0x314355)
 for(const d of [-1,1]){
  form(.397+d*.065,0,[[.68,.008],[.879,.008]],0xb2bdbb)
  form(.395+d*.084,.026,[[.149,.022],[.19,.027]],0x1e1d27)
 }
 m.quad(pt(.318,.859,.01),pt(.477,.859,.01),pt(.477,.884,.01),pt(.318,.884,.01),0x1b2234)
 for(let j=-2;j<=2;j++)form(.4+j*.043,.098,[[.237,.006],[.596,.006]],0x465f7b)
 m.quad(pt(.447,.483,.108),pt(.51,.483,.097),pt(.51,.57,.097),pt(.447,.57,.108),0xe4ba58)
}
function circle(c,x,y,r,style,width=0){
 c.beginPath();c.arc(x,y,r,0,PI*2)
 if(width){c.strokeStyle=style;c.lineWidth=width;c.stroke()}else{c.fillStyle=style;c.fill()}
}
function line(c,x,y,X,Y,col,n){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=n;c.stroke()
}
function grad(c,y,Y,...colors){
 const g=c.createLinearGradient(0,y,0,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
// Compact vector paths for the curved leather and knuckles. Grip coordinates
// stay on the rim while the forearms pivot down towards the driver's lap.
function fillPath(c,color,points){
 c.beginPath()
 for(const p of points){
  if(p.length===2)c.lineTo(...p)
  else if(p.length===4)c.quadraticCurveTo(...p)
  else c.bezierCurveTo(...p)
 }
 c.closePath()
 c.fillStyle=color
 c.fill()
}
function hand(c,side,steer){
 c.save()
 c.scale(side,1)
 const grip=-.647+steer*side
 c.translate(165*cos(grip),165*sin(grip))
 const sleeve=c.createLinearGradient(-5,55,55,35)
 ;['#05090e','#202d3f','#455570','#223147','#121c2b'].forEach((v,i)=>sleeve.addColorStop(i/4,v))
 const flesh=grad(c,-35,42,'#ffdab4','#e9ab80','#c27e57','#8b4935')
 fillPath(c,flesh,[[-9,0],[14,-13],[58,59],[15,77],[-4,29]])
 fillPath(c,sleeve,[[-1,45],[9,34,41,27],[132,116],[61,174],[4,69]])
 line(c,3,51,48,34,'#6a7c91',1.4)
 line(c,4,55,51,38,'#0c1724',2)
 c.rotate(grip+.65)
 fillPath(c,'#5e2e22aa',[[-28,-3],[-21,-11],[17,-28],[31,14],[12,29],[-11,18]])
 fillPath(c,flesh,[[-17,-1],[-12,-27,2,-31,10,-30],[25,-24,34,-10,32,1],[31,12,29,20,40,35],[9,45],[-16,23,-17,-1]])
 for(let j=0;j<4;j++){
  c.save()
  c.translate(-3+j*9,-23+j*7)
  c.rotate(-.52+j*.08)
  fillPath(c,grad(c,-9,11,'#ffd8b2','#eab18d','#d68c65','#d68a6200'),[[-8,7],[-8,-6,-2,-12,5,-7],[10,-3,9,4,7,10],[-6,13]])
  line(c,-6,-3,-7,4,'#954b3459',1.2)
  c.restore()
 }
 fillPath(c,'#83432970',[[-13,-7],[-2,-10,9,-6,12,5],[0,-2,-5,3,-8,18],[-14,9]])
 fillPath(c,grad(c,-6,26,'#ffd2aa','#e6a27a','#b76846'),[[-11,18],[-19,11,-35,-1,-27,-8],[-21,-13,-15,-4,-8,-4],[2,-4,13,3,14,10],[5,19,-1,24,-11,18]])
 fillPath(c,'#f7c7a8',[[-26,-6],[-21,-10,-19,-6,-15,-3],[-20,2],[-24,1,-26,-3,-26,-6]])
 line(c,-14,3,-10,0,'#9d543956',1)
 line(c,-12,5,-8,2,'#9d543954',1)
 c.restore()
}
function interior(c,w,h,p,g,mirror){
 // Windshield pillars, hood and stitched fascia.
 c.save()
 const dash=h*.793,k=min(w/(w/h>1.22?560:421),h/378)
 for(const side of [1,-1]){
  c.save()
  if(side<0){c.translate(w,0);c.scale(-1,1)}
  c.beginPath();c.moveTo(0,0);c.lineTo(.085*w,0);c.lineTo(0,.65*h);c.fillStyle=grad(c,0,h*.6,'#0b1016','#293541');c.fill()
  line(c,w*.085,0,0,h*.65,'#56636a',3);c.restore()
 }
 c.fillStyle=grad(c,h*.74,dash,'#8aaabe','#314961','#182533')
 c.beginPath();c.moveTo(0,dash);c.quadraticCurveTo(w*.45,h*.695,w,dash);c.fill()
 c.fillStyle=grad(c,dash,h,'#404951','#0d1620','#1e2932','#0b1119')
 c.fillRect(0,dash,w,h)
 line(c,0,dash+3,w,dash+3,'#0d131b',5)
 line(c,0,h*.9,w,h*.9,'#9eaaad',3)
 line(c,0,h*.91,w,h*.91,'#36bdae',1)
 const cx=w*(w/h>1.22?.397:.5)
 if(w/h>1.22){
  for(const x of [w*.052,w*.938]){
   box(c,x-w*.042,h*.833,w*.084,h*.09,9,'#607079')
   box(c,x-w*.042+2,h*.833+2,w*.084-4,h*.09-4,8,'#0b1018')
   for(let i=0;i<4;i++)line(c,x-w*.036,h*(.85+i*.017),x+w*.036,h*(.85+i*.017),'#37414b',2)
   box(c,x-6,h*.872,12,h*.012,2,'#90989f')
  }
 }
 c.translate(cx,h*.986-max(0,h*.175-102*k));c.scale(k,k)
 box(c,-128,-89,256,160,39,grad(c,-89,-65,'#53606b','#131a21','#060b0e'))
 box(c,-117,-78,234,114,33,'#070e14')
 for(let side of [-1,1]){
  const x=side*73
  circle(c,x,-39,33,'#44515b',2)
  for(let j=0;j<=30;j++){
   const a=PI*(.8+j*.047),r=j%5?26:21
   line(c,x+cos(a)*r,-39+sin(a)*r,x+cos(a)*29,-39+sin(a)*29,j>25?'#fa7357':'#aac1cd',1.4)
  }
  let a=PI*(.8+abs(p.speed)/16*(side===1?1.07:1.32))
  line(c,x,-39,x+cos(a)*25,-39+sin(a)*25,'#4cffe3',2);circle(c,x,-39,3,'#9ea7ab')
 }
 txt(c,Math.round(abs(p.speed)*3.6),0,-36,32,'#ecfbff')
 txt(c,'km/h',0,-22,11,'#9aafb8')
 txt(c,p.speed<-.1?'R':g.road?'D':'P',0,-65,11,'#6ffada')
 const turn=p.steer*.48
 c.translate(0,59);c.save();c.rotate(turn)
 const wheel=grad(c,-174,130,'#4f5964','#181c23','#080c12')
 circle(c,0,0,165,'#050709',29);circle(c,0,0,165,wheel,25)
 circle(c,0,0,155,'#6a7178',1.5)
 c.setLineDash([3,5])
 circle(c,0,0,158,'#05090ec7',1.7)
 c.setLineDash([])
 box(c,-4,-177,8,23,2,'#adc6c9')
 box(c,-3,-171,6,16,1,'#738d92')
 for(const d of [-1,1]){
  line(c,0,0,d*156,-40,'#151c23',38)
  line(c,0,10,d*149,-21,'#a5aab0',4)
  for(let j=0;j<3;j++)box(c,d*100-12,-39+9*j,24,6,2,'#455965')
 }
 circle(c,0,0,70,'#151d27')
 circle(c,0,0,68,'#647281',2)
 c.restore()
 hand(c,-1,turn)
 hand(c,1,turn)
 c.restore()
 if(w/h>1.22){
  c.save();c.translate(w*.788,h*.955);const panel=min(k,w/700);c.scale(panel,panel)
  box(c,-79,-47,158,100,11,'#0a1015')
  box(c,-74,-42,148,85,8,'#192934')
  txt(c,g.aboard?'ON TRIP':g.phase==='pickup'?'PICKUP':'CITY DRIVER',0,-21,11,'#72f9dd')
  txt(c,g.target?.name||'Online',0,-2,14)
  c.restore()
 }
 if(mirror&&w/h>1.05){
  const mw=w*.21,mh=mw*.28,x=w*.535-mw/2,y=h*.027
  box(c,x+mw/2-8,0,16,y+4,3,'#1d252a')
  box(c,x-5,y-5,mw+10,mh+10,12,'#161b22')
  c.save();c.beginPath();c.roundRect(x,y,mw,mh,8);c.clip()
  c.translate(x+mw,y);c.scale(-1,1);c.drawImage(mirror,0,0,mw,mh)
  c.fillStyle='#11304759';c.fillRect(0,0,mw,mh);c.restore()
 }
}
export function createScene(image){
 const vehicle=sedan(),lights=rearLights()
 const nearby=[0xefbd4f,0xe4e9e6,0xb54337,0x688595,0x243b4a,0xddd6c9,0x428574].map(c=>sedan(c,vehicle.plate))
 const draw=buildCity(image,stops,nearby)
 const mirror=document.createElement('canvas')
 mirror.getBoundingClientRect=()=>({width:136,height:38})
 const rear=new View(mirror);rear.range=65
 let last=-1
 return function render(v,g,path,hold){
  const {p,t,cars,target,phase}=g,{w,h,ctx:c}=v
  const anim=phase==='boarding'||phase==='exit',progress=clamp(g.anim/2.2,0,1)
  const external=g.chase&&!anim&&phase!=='verify'
  const camera=external?chasePose(p,w,h):{...p}
  v.hz=external?camera.hz:h*.421
  v.f=external?camera.f:max(w*.635,h*.59)
  let focus
  if(target){
   focus={x:target.x+(target.vert?target.side*7.5:0),z:target.z+(target.vert?0:target.side*7.5)}
   if(anim||phase==='verify'){
    const a=Math.atan2(focus.x-p.x,p.z-focus.z)
    camera.yaw+=angle(a-p.yaw)*(anim?min(1,(1-progress)*5,phase==='exit'?progress*6:1):1)
   }
  }
  v.begin(camera,g.rain);v.eye=external?camera.eye:1.39
  draw(v,camera,t,cars,path,null)
  if(target){
   const m=new Mesh(),q=target
   const x=q.x+(q.vert?q.side*3.5:0),z=q.z+(q.vert?0:q.side*3.5)
   const col=g.aboard?0xffb92e:0x3dffbe
   for(const d of [-1,1]){
    m.ground(x+(q.vert?2:9)*d,.045,z,q.vert?.2:4,q.vert?18:.22,col)
    m.ground(x,.045,z+(q.vert?9:2)*d,q.vert?4:18,q.vert?.22:.2,col)
   }
   for(let n=1;n<path.length;n++){
    const a=path[n-1],b=path[n],len=dist(a,b)
    if(n<path.length-1&&len>1&&dist(b,p)<40){
     // A road-level arrow shows which street to take before the junction.
     const next=path[n+1],size=dist(next,b)
     const dx=(next.x-b.x)/size,dz=(next.z-b.z)/size
     const pt=(along,side)=>[b.x+dx*along-dz*side,.061,b.z+dz*along+dx*side]
     m.quad(pt(-1,-.36),pt(1,-.36),pt(1,.36),pt(-1,.36),0x40ffe1)
     m.quad(pt(1,-1.23),pt(3,0),pt(3,0),pt(1,1.23),0x40ffe1)
    }
    for(let u=2;u<len;u+=5){
     const X=a.x+(b.x-a.x)*u/len,Z=a.z+(b.z-a.z)*u/len
     if(v.visible(X,Z,2)&&Math.hypot(X-p.x,Z-p.z)<58)m.ground(X,.04,Z,a.x===b.x?.41:3,a.x===b.x?3:.41,0x44ebd0)
    }
   }
   if(['pickup','verify','boarding','exit'].includes(phase)){
    const f=phase==='boarding'?progress:phase==='exit'?1-progress:0
    if(f<.87&&v.visible(focus.x,focus.z,10)&&dist(focus,p)<70)person(m,focus.x+(p.x-focus.x)*f,focus.z+(p.z-focus.z)*f,g.ride.id,anim?sin(f*23)*.1:0,Math.atan2(p.x-focus.x,p.z-focus.z))
   }
   v.draw(m)
  }
  if(external){
   v.draw(vehicle,p.x,p.z,p.yaw)
   if(p.braking||Math.abs(p.speed)<.1)v.draw(lights,p.x,p.z,p.yaw)
  }
  v.finish()
  if(g.rain){
   c.fillStyle='#19395842';c.fillRect(0,0,w,h)
   const sweep=1.5+1.1*sin(t*3.6)
   for(let i=0;i<200;i++){
    const x=(w*2+i*271-t*60%w)%w,y=(i*163+t*(340+i%5*75))%h
    line(c,x,y,x-3,y+13,'#def6ff80',1)
   }
   if(!external&&!anim&&phase!=='verify')for(const x of [.33*w,.79*w])line(c,x,.82*h,x+cos(sweep)*.44*h,.82*h-sin(sweep)*.44*h,'#142127',max(3,h*.008))
  }
  if(target&&!anim&&phase!=='verify'){
   const a=v.project(focus.x,2.5,focus.z)
   if(a.d>1&&a.x>0&&a.x<w){
    const y=max(h*.21,a.y-13),r=max(13,min(w,h)*.033)
    a.x=clamp(a.x,r+w*.06,w*.94-r)
    circle(c,a.x,y,r+3,'#0b202a');circle(c,a.x,y,r,g.aboard?'#ffc652':'#70ffbb')
    txt(c,g.aboard?'↓':g.ride.name[0],a.x,y+r*.39,r*1.18,'#102322')
   }
  }
  if(!external&&w/h>1.05&&(abs(t-last)>.2||last<0)){
   const back={...p,yaw:p.yaw+PI}
   rear.begin(back,g.rain);draw(rear,back,t,cars,[],null);rear.finish();last=t
  }
  if(!external&&!anim&&phase!=='verify')interior(c,w,h,p,g,mirror)
  if(hold){
   const x=w*hold.x,y=h*hold.y
   circle(c,x,y,32,'#14212877');circle(c,x+hold.turn*29,y+(hold.brake?20:-9),13,hold.brake?'#ff886a':'#8bffd8')
  }
 }
}
