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
 // Sharpen street labels only while the expanded map is on screen.
 const size=full?720:360
 if(c.canvas.width!==size)c.canvas.width=c.canvas.height=size
 const p=g.p,w=c.canvas.width,h=c.canvas.height
 c.save()
 c.clearRect(0,0,w,h)
 c.scale(w/360,h/360)
 c.fillStyle='#152c34';c.fillRect(0,0,360,360)
 c.translate(180,180)
 if(!full)c.rotate(-p.yaw)
 const zoom=full?.92:2.3
 c.scale(zoom,zoom);c.translate(full?-140:-p.x,full?-150:-p.z)
 for(let i=0;i<6;i++){
   line(c,-7,i*60,307,i*60,13,'#587078');line(c,i*60,-7,i*60,307,13,'#587078')
   if(full){txt(c,street[i],-10,i*60+3,10,'#cadddf','right');txt(c,avenue[i],i*60,-12,10,'#cadddf')}
 }
 c.lineJoin='round';c.lineCap='round'
 if(g.target){
  c.strokeStyle='#5affe0';c.lineWidth=full?5:4;c.beginPath();c.moveTo(p.x,p.z)
  path.forEach(q=>c.lineTo(q.x,q.z));c.stroke()
  if(full)for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   if(dist(a,b)<34)continue
   c.save()
   c.translate((a.x+b.x)/2,(a.z+b.z)/2)
   c.rotate(atan2(b.z-a.z,b.x-a.x))
   c.beginPath();c.moveTo(-4,-5);c.lineTo(2,0);c.lineTo(-4,5)
   c.strokeStyle='#052930';c.lineWidth=3;c.stroke()
   c.restore()
  }
  for(const [x,z] of [[g.target.x,g.target.z]]){
   circle(c,x,z,full?11:7,'#152b2d');circle(c,x,z,full?8:5,'#ffbe43')
  }
 }
 c.translate(p.x,p.z);c.rotate(p.yaw)
 c.beginPath();c.moveTo(0,-11);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.closePath()
 c.strokeStyle='#082123';c.lineWidth=3;c.stroke();c.fillStyle='#fff';c.fill()
 c.restore()
 if(full&&g.target){
  c.save()
  c.scale(w/360,h/360)
  const cue=guide(p,path)+'  ·  '+round(length(path))+' m to '+g.target.road
  txt(c,cue,180,348,13,'#a4ffe6')
  c.canvas.setAttribute('aria-label','Close map. '+cue)
  c.restore()
 }else if(c.canvas.getAttribute('aria-label')!=='Route map')c.canvas.setAttribute('aria-label','Route map')
}
// Keep the recovery action outside the moving HUD so a tap survives a GPS update.
export function routeControl(root){
 const button=document.createElement('button')
 button.id='reroute'
 button.className='mint'
 button.dataset.act='reset'
 button.title='Recenter (R)'
 button.hidden=true
 root.append(button)
 return (active,big,p,path)=>{
  const q=path.find(pt=>dist(p,pt)>10)
  const backwards=q&&abs(angle(atan2(q.x-p.x,p.z-q.z)-p.yaw))>2.35
  button.hidden=!active||!(big||p.blocked||backwards)
  const label=path.length?'↶ Face route':'↶ Recenter'
  if(!button.hidden&&button.textContent!==label)button.textContent=label
 }
}
export function guide(p,path){
 let turn=path.findIndex(pt=>dist(p,pt)>10)
 if(turn<0)return 'Slow down'
 const q=path[turn],d=dist(p,q),a=angle(atan2(q.x-p.x,p.z-q.z)-p.yaw)
 if(abs(a)>2.35)return '↶  Turn around'
 if(abs(a)>.57)return a<0?'←  Turn left':'Turn right  →'
 // A route can contain several intersections on the same street. Report the
 // first real turn, including all straight legs between here and the corner.
 let meters=d
 const heading=atan2(q.x-p.x,p.z-q.z)
 for(let i=turn+1;i<path.length;i++){
   const from=path[i-1],next=path[i]
   const delta=angle(atan2(next.x-from.x,from.z-next.z)-heading)
   if(abs(delta)>.72)return (delta<0?'←  Left':'Right  →')+' in '+Math.ceil(meters)+' m'
   meters+=dist(from,next)
 }
 return '↑  Straight ahead'
}

// Canceling consumes a shift slot. Keep one-tap Resume and require a second,
// explicit decision before changing either game's saved shift.
export function cancelPrompt(sheet,kind){
 const panel=sheet.querySelector('.paper')
 panel.innerHTML='<h2>Cancel this '+kind+'?</h2><p>This counts toward your shift. You’ll lose the fare and tip.</p>'+
  '<button class="mint" data-act="resume">Keep '+kind+'</button><button data-act="confirm-cancel">Yes, cancel '+kind+'</button>'
 panel.querySelector('[data-act=resume]').focus({preventScroll:true})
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
function corridor(c,w,h,k,base){
 box(c,0,0,w,base,0,fade(c,base-460*k,base,'#10202b','#374f52','#263e42','#142830'))
 const pitch=k*54
 for(let x=w/2;x<w+pitch;x+=pitch){
  for(const left of [x,w-x]){
   line(c,left,0,left,base,k,'#0d1b2555')
   line(c,left+k,0,left+k,base,k,'#ffeeca14')
  }
 }
 const y=base-127*k
 box(c,0,y,w,6*k,0,'#11252b')
 box(c,0,y,w,2*k,0,'#79908b')
 for(let x=w/2;x<w+pitch*2;x+=pitch*2){
  for(const u of [x,w-x-pitch*2]){
   for(let i=0;i<3;i++)box(c,u+(4+2*i)*k,y+(12+2*i)*k,(100-4*i)*k,(96-4*i)*k,3*k,['#12232b','#536763','#20343a'][i])
  }
 }
 box(c,0,base-12*k,w,12*k,0,'#0d1b21')
 box(c,0,base-12*k,w,2*k,0,'#755744')
 const below=h-base
 box(c,0,base,w,below,0,fade(c,base,h,'#422b23','#916045','#694434','#342220'))
 for(let i=0;i<w/(2*pitch)+2;i++){
  const dx=(i+.5)*pitch
  for(const d of [dx,-dx]){
   const r=w/2+d,R=w/2+d*(1+below/(k*116))
   line(c,r,base,R,h,k,'#291813aa')
   line(c,r+k,base,R+2*k,h,k,'#f6cc9566')
  }
 }
 for(let yy=base+8*k;yy<h;yy+=(yy-base)*.44+9*k){
  line(c,0,yy,w,yy,k,'#24151155')
  line(c,0,yy+k,w,yy+k,k,'#f6cb8940')
 }
 box(c,0,base,w,min(35*k,below),0,fade(c,base,base+35*k,'#120d0bb5','#24121200'))
}
function sconce(c,x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 const glow=c.createRadialGradient(0,0,0,0,0,128)
 glow.addColorStop(0,'#fff2abdf');glow.addColorStop(.42,'#ffb65b55');glow.addColorStop(1,'#ffa64b00')
 circle(c,0,0,128,glow)
 box(c,-12,-28,24,57,4,'#102026')
 box(c,-9,-32,18,56,3,fade(c,-32,24,'#ffe9ac','#a86139','#fdb65e'))
 box(c,-7,-25,14,44,4,'#fff7d9')
 box(c,-4,-25,8,44,4,'#fffefa')
 c.restore()
}
function apartment(c,x,base,k,id){
 c.save();c.translate(x,base);c.scale(k,k)
 box(c,-91,-330,182,332,3,'#0b141be5')
 box(c,-88,-327,176,328,2,fade(c,-327,0,'#a78554','#6e4d37','#36251f'))
 box(c,-86,-325,172,326,1,'#473029')
 box(c,-81,-319,162,319,0,'#b88758')
 box(c,-79,-317,158,317,0,'#281a18')
 box(c,-74,-312,148,309,0,fade(c,-312,0,'#513026','#8a5136','#623427','#43281f'))
 for(const [y,dh] of [[-296,133],[-138,113]]){
  box(c,-58,y,116,dh,3,fade(c,y,dh+y,'#34201d','#7f4e32','#b17a50'))
  box(c,-55,y+3,110,dh-6,2,'#49271d')
  box(c,-50,y+9,100,dh-17,2,fade(c,y,y+dh,'#a66741','#75402a','#563024'))
  for(let j=0;j<15;j++)line(c,-46+j*6.5,y+10,-46+j*6.5,y+dh-9,1.5,'#f3ae7510')
 }
 box(c,-37,-266,74,39,5,'#301912')
 box(c,-37,-268,74,38,4,fade(c,-268,-230,'#fae6a9','#8b623b','#dab275'))
 box(c,-34,-265,68,32,4,'#10252d')
 txt(c,String(id),0,-241,24,'#ffdf98')
 circle(c,0,-201,5,'#d5a15c');circle(c,0,-201,3,'#191d21')
 box(c,54,-162,14,39,4,'#2b1714')
 box(c,56,-161,10,35,3,fade(c,-161,-126,'#ffc675','#765333','#c28854'))
 circle(c,61,-135,2,'#392721')
 box(c,36,-155,29,6,3,fade(c,-155,-149,'#ffdf99','#99622d'))
 box(c,-73,-3,146,3,1,'#ffd88b')
 c.beginPath();c.moveTo(-59,4);c.lineTo(59,4);c.lineTo(71,26);c.lineTo(-71,26);c.closePath()
 c.fillStyle='#311d16';c.fill()
 for(let j=0;j<9;j++)line(c,-57-j,6+2*j,57+j,6+2*j,1.7,j%2?'#9f6646':'#c58658')
 c.restore()
}
function elevator(c,g,w,h,k,base){
 c.save();c.translate(w/2,base);c.scale(k,k)
 const step=g.liftTime||0,floor=min(g.o.floor,1+Math.floor(step*3))
 box(c,-165,-354,330,356,3,'#10171a')
 box(c,-159,-348,318,349,2,fade(c,-345,0,'#ffdaa1','#977251','#65412e','#ba9451'))
 box(c,-151,-340,302,341,0,'#111719')
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const shine=c.createLinearGradient(0,0,147,0)
  const steel=['#64625a','#c9c3ad','#959385','#c6c3af','#6b685e']
  steel.forEach((s,i)=>shine.addColorStop(i/4,s))
  box(c,1,-335,146,330,0,shine)
  box(c,1,-335,146,330,0,fade(c,-335,-5,'#ffdc9a55','#fffefa25','#493f3323','#2825258a'))
  line(c,6,-335,6,-6,1,'#fff9d499')
  c.restore()
 }
 box(c,-48,-398,96,36,5,'#977456')
 box(c,-46,-396,92,32,5,'#101d23')
 txt(c,'▲  '+floor,0,-372,23,'#93ffd8')
 box(c,175,-199,29,65,5,'#172028')
 for(let a=0;a<2;a++){
  circle(c,189,-180+a*27,10,'#aa885c')
  circle(c,189,-180+a*27,8,a?'#617174':'#8bfede')
  txt(c,a?'▼':'▲',189,-177+a*27,10,'#142a31')
 }
 c.restore()
}
export function interior(c,g,t,scene){
 const {width:w,height:h}=c.canvas,hall=g.stage==='hall'
 const k=min(w/(hall?715:465),h/(hall?480:550))
 const base=h*.523+(hall?135:167)*k
 const gap=min(w*.33,281*k)
 scene.length=0
 corridor(c,w,h,k,base)
 if(hall){
  for(const n of [-1.5,-.5,.5,1.5])sconce(c,w/2+n*gap,base-235*k,k)
  for(let i=0;i<3;i++){
   const x=w/2+(i-1)*gap,id=g.o.floor*100+i+1
   apartment(c,x,base,k,id)
   scene.push({x,y:base-165*k,w:191*k,h:342*k,id})
  }
 }else{
  for(const side of [-1,1])sconce(c,w/2+side*230*k,base-240*k,k)
  elevator(c,g,w,h,k,base)
 }
}
