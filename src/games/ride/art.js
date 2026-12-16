import {sin,cos,PI,round,min,max,abs,dist,angle,atan2,vertical,snap,street,avenue,length} from './city.js'
const circle=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()}
export function box(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
export function txt(c,str,x,y,size,col='white',align='center'){
 c.fillStyle=col;c.textAlign=align;c.font='900 '+size+'px N, sans-serif';c.fillText(str,x,y)
}
function line(c,x,y,X,Y,w,color){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function fade(c,y,Y,...stops){
 let a=c.createLinearGradient(0,y,0,Y);stops.forEach((col,i)=>a.addColorStop(i/(stops.length-1),col));return a
}
export function gps(c,g,path,full=false){
 const p=g.p,w=c.canvas.width,h=c.canvas.height
 c.save()
 c.clearRect(0,0,w,h)
 c.scale(w/360,h/360)
 c.fillStyle='#152c34';c.fillRect(0,0,360,360)
 c.translate(180,180)
 if(!full)c.rotate(-p.yaw)
 const zoom=full?.98:2.3
 c.scale(zoom,zoom);c.translate(full?-150:-p.x,full?-150:-p.z)
 for(let i=0;i<6;i++){
   line(c,-7,i*60,307,i*60,13,'#587078');line(c,i*60,-7,i*60,307,13,'#587078')
   if(full){txt(c,street[i],-10,i*60+3,9,'#cadddf','right');txt(c,avenue[i],i*60,-12,9,'#cadddf')}
 }
 c.lineJoin='round';c.lineCap='round'
 if(g.target){
  c.strokeStyle='#5affe0';c.lineWidth=full?5:4;c.beginPath();c.moveTo(p.x,p.z)
  path.forEach(q=>c.lineTo(q.x,q.z));c.stroke()
  for(const [x,z] of [[g.target.x,g.target.z]]){
   circle(c,x,z,full?11:7,'#152b2d');circle(c,x,z,full?8:5,'#ffbe43')
  }
 }
 c.translate(p.x,p.z);c.rotate(p.yaw)
 c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.closePath()
 c.strokeStyle='#082123';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.fill()
 c.restore()
}
export function guide(p,path){
 let turn=path.findIndex(pt=>dist(p,pt)>10)
 if(turn<0)return 'Slow down'
 const q=path[turn],d=dist(p,q),a=angle(atan2(q.x-p.x,p.z-q.z)-p.yaw)
 if(abs(a)>2.35)return '↶  Turn around'
 if(abs(a)>.57)return a<0?'←  Turn left':'Turn right  →'
 let next=path[turn+1]
 if(next&&d<50){
   const delta=angle(atan2(next.x-q.x,q.z-next.z)-p.yaw)
   if(abs(delta)>.72)return (delta<0?'←  Left':'Right  →')+' in '+Math.ceil(d)+' m'
 }
 return '↑  Straight ahead'
}
export function rideArt(view,g,path,t,hold){
 const {ctx:c,w,h,hz}=view,p=g.p
 if(g.rain){
   c.fillStyle='#1b345337';c.fillRect(0,0,w,h)
   for(let i=0;i<139;i++){
    const x=(w*3+i*349-t*105%w)%w,y=(i*163+t*(503+i%4*85))%h
    line(c,x,y,x-4,y+16,1,'#def6ff65')
   }
 }
 if(g.target){
   let pt=view.project(g.target.x,2.45,g.target.z),d=dist(p,g.target)
   if(pt.d>3&&pt.x>18&&pt.x<w-18){
     let y=max(h*.28,pt.y-22+sin(t*3)*3)
     line(c,pt.x,y,pt.x,y+25,2,'#ffe7a6')
     circle(c,pt.x,y,16,'#152530');circle(c,pt.x,y,13,'#ffbc3d');txt(c,g.stage==='pickup'?'P':'D',pt.x,y+5,15,'#152530')
   }
 }
 c.save()
 const k=min(w/590,h/363,1.4)
 c.translate(w/2,h+2+sin(p.km*1300)*abs(p.speed)*.12);c.scale(k,k)
 c.rotate(p.lean*.5)
 for(let side of [-1,1]){
  c.save();c.scale(side,1)
  line(c,115,0,171,-65,8,'#101c22');line(c,115,0,171,-65,2,'#859294')
  box(c,137,-97,89,41,16,'#10171c');box(c,142,-93,79,32,13,fade(c,-93,-59,'#77adc3','#e6dcc1','#5a6972','#363f4a'))
  line(c,60,-9,211,-25,20,'#141a20')
  box(c,137,-38,91,28,11,fade(c,-38,-10,'#23282a','#555861','#14171a','#090f13'))
  for(let j=0;j<13;j++)line(c,151+j*5,-36,148+j*5,-14,1.5,'#0d1117b3')
  line(c,131,-21,140,-48,6,'#202a31');line(c,140,-48,217,-52,4,'#26353c')
  c.restore()
 }
 box(c,-137,-48,274,104,46,fade(c,-48,17,'#fff090','#ffb43d','#cc6119','#713019'))
 box(c,-91,-69,182,94,35,fade(c,-69,12,'#b4b8a8','#344451','#12191f'))
 box(c,-84,-63,168,81,29,'#061b23')
 txt(c,round(abs(p.speed)*3.6)+' km/h',0,-32,23,'#d5ffed')
 const road=vertical(p)?avenue[snap(p.x)/60]+' Ave':street[snap(p.z)/60]+' St'
 txt(c,p.speed<-.1?'REVERSE':road.toUpperCase(),0,-13,12,'#ffca58')
 c.restore()
 if(hold){
   let x=hold.x*w,y=hold.y*h
   circle(c,x,y,32,'#061c3055');circle(c,x+hold.turn*28,y+(hold.brake?22:-12),12,hold.brake?'#ff795c':'#f2fffacf')
 }
}
export function interior(c,g,t,scene){
 const w=c.canvas.width,h=c.canvas.height,stage=g.stage,o=g.o
 const wide=w/h>1.05
 c.save()
 c.scale(w/900,h/600)
 const warm=stage==='counter'
 c.fillStyle=fade(c,0,600,warm?'#462719':'#162729',warm?'#c98443':'#537276','#202729');c.fillRect(0,0,900,600)
 for(let i=0;i<16;i++){
  line(c,i*60,0,i*60,600,2,'#020f1744')
  line(c,i*60+2,0,i*60+2,600,1,'#ffeeaa33')
 }
 for(let x of [173,450,727]){
  line(c,x,0,x,90,4,'#152026')
  circle(c,x,92,27,'#293137');box(c,x-34,89,68,9,3,'#ffdc94')
  const grad=c.createRadialGradient(x,100,5,x,100,144);grad.addColorStop(0,'#ffcf7999');grad.addColorStop(1,'#ffbf4400')
  circle(c,x,100,144,grad)
 }
 if(warm){
  for(let y of [206,294]){
   box(c,0,y,900,14,2,'#452816')
   for(let j=0;j<26;j++){
    box(c,j*35,y-41,26,41,5,['#dec493','#8b3926','#334b38'][j%3])
    box(c,j*35+6,y-54,14,14,2,'#b98958')
   }
  }
  box(c,0,360,900,240,0,fade(c,365,600,'#68432e','#ba7748','#724126'))
  for(let y=380;y<600;y+=43)line(c,0,y,900,y,2,'#45241866')
  box(c,0,354,900,10,1,'#e8b980')
 }else{
  box(c,0,420,900,180,0,fade(c,420,600,'#303235','#8f816e'))
  for(let x=-900;x<1800;x+=160)line(c,450+(x-450)*.42,420,x,600,1,'#ddd4b555')
  if(stage==='hall'){
   for(let x of [172,450,728]){
    box(c,x-105,142,210,302,2,'#201b18')
    box(c,x-95,150,190,294,3,fade(c,150,444,'#99593c','#562e21'))
    for(let y of [171,318])box(c,x-73,y,146,105,4,'#36212077')
    circle(c,x+75,307,9,'#e7c383')
    box(c,x-30,448,60,5,2,'#b89964')
   }
  }else{
   box(c,218,110,464,338,0,'#101719')
   for(let x of [230,451])box(c,x,120,219,323,0,fade(c,120,443,'#9d9f9b','#c3c7b9','#525b61'))
   line(c,450,120,450,443,4,'#242b2e')
  }
 }
 c.restore()
 scene.length=0
 const size=min(w/400,h/350,1.4)
 if(stage==='counter'){
  for(let j=0;j<3;j++){
   const x=w*[.19,.5,.81][j],y=h*.61,k=min(size,w/420)
   c.save();c.translate(x,y);c.scale(k,k)
   const id=String(+o.code+(j-o.unit+1)*7)
   c.fillStyle='#21160677';c.beginPath();c.ellipse(0,53,61,12,0,0,PI*2);c.fill()
   c.strokeStyle='#c08a52';c.lineWidth=6;c.beginPath();c.arc(0,-48,22,PI,PI*2);c.stroke()
   box(c,-50,-48,100,99,3,fade(c,-48,54,'#ffda97','#d49b53'));box(c,35,-48,15,99,1,'#935529')
   box(c,-51,-49,102,11,2,'#ae7038');box(c,-32,-28,54,56,0,'#fffcf1')
   txt(c,'#'+id,-5,-3,19,'#172429');txt(c,'TAKEOUT',-5,14,9,'#805b43')
   c.restore();scene.push({x,y,w:122*k,h:143*k,id})
  }
 }
 if(stage==='hall')for(let j=0;j<3;j++){
   const x=w*[172/900,.5,728/900][j],y=h*.42,id=o.floor*100+j+1
   box(c,x-33*size,y-15*size,66*size,31*size,4,'#222c30')
   txt(c,String(id),x,y+7*size,19*size,'#f5cd83')
   scene.push({x,y:h*.50,w:w*.24,h:h*.52,id})
 }
}
