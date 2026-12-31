import {focusWindow,catchRadius,centerRadius,landing} from './toss.js'
// The kitchen is baked once per size. Moving objects share one world-space layout.
const {sin,cos,PI,min,max,abs}=Math,tau=2*PI
const range=x=>min(1,max(0,x))
function rng(n){return ()=>((n=n*16807%2147483647)/2147483647)}
function layer(w,h){
 const b=document.createElement('canvas');b.width=Math.ceil(w);b.height=Math.ceil(h)
 return b.getContext('2d')
}
function gradient(c,x,y,u,v,...stops){
 const g=c.createLinearGradient(x,y,u,v)
 stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color))
 return g
}
const vertical=(c,y,h,...colors)=>gradient(c,0,y,0,y+h,...colors)
const horizontal=(c,x,w,...colors)=>gradient(c,x,0,x+w,0,...colors)
function box(c,x,y,w,h,r,col){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function ellipse(c,x,y,rx,ry,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fill()
}
function line(c,x,y,X,Y,r,col){
 c.lineWidth=r;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function shade(c,x,y,w,h,opacity=.42){
 c.save();c.translate(x,y);c.scale(w,h)
 const g=c.createRadialGradient(0,0,.12,0,0,1)
 g.addColorStop(0,'rgba(45,20,5,'+opacity+')');g.addColorStop(1,'rgba(45,20,5,0)')
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function local(c,x,y,k,fn){
 c.save();c.translate(x,y);c.scale(k,k);fn(c);c.restore()
}
const metal=(c,x,w)=>horizontal(c,x,w,'#23272a','#ebe8d8','#817f75','#fcfefb','#b9b9ac','#757672','#f8f5e9','#50524a','#222526')
function kitchen(c,w,h,s,cy){
 const r=rng(803),edge=cy+75*s,tile=150*s
 c.fillStyle='#b2a594';c.fillRect(0,0,w,edge)
 for(let j=0;j<edge/tile*2+1;j++){
  const y=edge-(j+1)*tile/2
  for(let i=-1;i<w/tile+1;i++){
   const x=tile*(i-(j%2)*.5)
   box(c,x+1,y+1,tile-2,tile/2-2,5,vertical(c,y,tile/2,'#fffef1','#ece2cc','#cbbfa7'))
   box(c,x+4,y+4,tile-8,tile/2-8,4,vertical(c,y,tile/2,'#efe6d5','#e4dac4','#ddd4c2'))
   c.fillStyle='rgba(255,255,230,'+r()*.22+')';c.fillRect(x+4,y+4,tile-8,tile/2-8)
  }
 }
 c.fillStyle=vertical(c,0,edge,'#4a392c4a','#fdf6da0e','#97715049','#683e2a6c');c.fillRect(0,0,w,edge)
 c.save()
 c.transform(1,0,.62,1,-edge*.43,0)
 for(let i=0;i<3;i++){
  c.fillStyle='#fff5ce55';c.fillRect((w*.255)*i-50*s,0,w*.225,edge)
 }
 c.restore()
 // Recessed window and soft leaves outside.
 const ww=min(w*.275,275*s),wh=edge*.79
 box(c,-8,0,ww+10,wh+6,3,'#bb9c76')
 box(c,-8,0,ww+6,wh,3,'#fffbed')
 c.fillStyle=vertical(c,0,wh,'#95d5e7','#f2f6d5','#a8c978');c.fillRect(0,0,ww-13*s,wh-14*s)
 c.save();c.beginPath();c.rect(0,0,ww-13*s,wh-14*s);c.clip()
 for(let i=0;i<125;i++){
  const x=r()*ww,y=wh*(1-r()**2*.96),k=(4+r()*35)*s
  ellipse(c,x,y,k,k,['#5a994b27','#6f933727','#fffbcc66','#f6feeb65'][i%4])
 }
 box(c,0,wh*.48,ww,10*s,2,'#fffbee');box(c,ww*.36,0,11*s,wh,2,'#fffbee')
 c.restore()
 box(c,-2,wh,ww+24*s,19*s,2,vertical(c,wh,19*s,'#fffbea','#f8e8d1','#bd9d77','#937055'))
 c.fillStyle=gradient(c,0,0,w*.7,edge,'#fffeee65','#fff7e400');c.fillRect(0,0,w,edge)
 // Countertop, perspective seams, wood fibres and a soft strip of morning sun.
 c.fillStyle=vertical(c,edge,h-edge,'#96603d','#c79561','#efbf85','#dca66c','#bb7b4b');c.fillRect(0,edge,w,h-edge)
 for(let i=0;i<2400;i++){
  const x=r()*w,y=edge+r()*(h-edge)
  line(c,x,y,x+(r()-.5)*w*.4,y+r()*.9,.2+r()*1.4,i%2?'#5e301219':'#fff1cd25')
 }
 for(const t of [.14,.44,.88]){
  const y=edge+t*(h-edge)
  line(c,0,y,w,y,1.6*s,'#77442177');line(c,0,y+s,w,y+s,.9*s,'#ffe4b2b0')
 }
 c.fillStyle=gradient(c,0,h,w*.78,edge,'#fff7cf99','#fff5cb49','#feefab15','#7f411516')
 c.fillRect(0,edge,w,h-edge)
 line(c,0,edge,w,edge,3*s,'#43201655')
 // Plant at the far end of the bench.
 local(c,w*.87,edge+40*s,min(s,w/840),c=>{
  shade(c,13,0,134,22)
  box(c,-54,-123,108,124,24,horizontal(c,-54,108,'#986544','#f2c494','#ca8862','#8a5238','#633927'))
  for(let j=0;j<26;j++)line(c,-50+j*4,-105,-45+j*3.6,-12,1.25,'#813d313b')
  box(c,-60,-125,120,22,6,horizontal(c,-60,120,'#d0805a','#efbe8e','#874b35'))
  ellipse(c,0,-123,58,10,'#653d28')
  for(let i=0;i<22;i++){
   c.save();c.translate(r()*66-33,-124);c.rotate(r()*2.3-1.15);const len=65+r()*155
   const dark=['#194533','#304d20','#355d35','#3f592e'][i%4]
   line(c,0,3,0,-len,2,dark)
   for(let j=0;j<3;j++){
    c.save();c.translate(0,-len*(.45+j*.24));c.rotate((i+j)%2?.67:-.67)
    c.beginPath();c.moveTo(0,5);c.quadraticCurveTo(-33,-20,0,-64);c.quadraticCurveTo(35,-35,0,5)
    c.fillStyle=horizontal(c,-16,32,dark,dark,['#6a9942','#8fa94b','#95bd62'][j]);c.fill()
    line(c,0,5,0,-55,.8,'#d8e6a65a');c.restore()
   }
   c.restore()
  }
 })
 // Woven towel.
 local(c,w*.14,edge+88*s,min(s,w/840),c=>{
  c.transform(1,.105,-.27,.5,0,0)
  box(c,-240,-85,375,233,9,'#60382075');box(c,-244,-91,375,233,9,'#ffefd4')
  for(let i=0;i<23;i++)box(c,-240+i*16,-90,8,229,0,'#9c36344f')
  for(let i=0;i<14;i++)box(c,-244,-90+i*16,374,8,0,'#a4312d4b')
  line(c,118,-89,118,140,4,'#98463c')
 })
 // Glazed cup and saucer.
 local(c,w*.144,edge+68*s,min(s,w/805),c=>{
  shade(c,13,8,125,30)
  ellipse(c,0,0,90,20,'#9c6437');ellipse(c,0,-5,90,20,'#fff6df');ellipse(c,0,-6,68,14,'#d2b88a')
  c.beginPath();c.ellipse(-58,-57,26,30,-.4,0,tau);c.strokeStyle='#ad562e';c.lineWidth=12;c.stroke()
  box(c,-56,-111,112,108,[5,5,32,32],horizontal(c,-56,112,'#cd6437','#fa9f61','#d0653f','#a34123','#85351c'))
  box(c,-44,-101,9,66,4,'#fff6df41')
  ellipse(c,0,-109,56,13,'#fff4e4');ellipse(c,0,-109,51,10,'#9f6a46')
  ellipse(c,0,-106,48,8,'#592916');ellipse(c,-10,-108,22,1.9,'#fcd9ae99')
 })
 shade(c,w*.54,cy+s*152,s*307,s*54,.53)
 shade(c,w*.5,cy+s*150,s*228,s*20,.76)
}
function appliance(c){
 // Art deco enamel body with chrome rails and bevelled warming slot.
 for(const x of [-134,134])box(c,x-20,120,40,31,7,'#232522')
 box(c,-179,92,358,52,19,'#111e1c')
 box(c,-181,86,362,52,15,metal(c,-181,362))
 box(c,-183,-39,366,168,41,vertical(c,-39,168,'#cbfff0','#6dd2c2','#45b39f','#237e73','#19524b'))
 box(c,-183,-39,366,168,41,horizontal(c,-183,366,'#0b493ece','#aafef04a','#fff9c915','#002c2833','#00322bcf'))
 box(c,-177,70,354,55,19,vertical(c,70,55,'#fff0','#102e2b44','#05271956'))
 box(c,-172,-31,344,68,30,vertical(c,-31,69,'#d3fff995','#f5fffe00'))
 box(c,-154,-12,16,98,8,'#fcfff837');box(c,-132,-8,5,70,3,'#fcfff826')
 box(c,-163,-44,326,59,42,vertical(c,-44,59,'#80c2b3','#eff2d8','#75847e','#385551'))
 box(c,-161,-44,322,52,32,metal(c,-160,320))
 box(c,-144,-34,288,30,14,'#e2e1c8');box(c,-142,-33,284,27,13,'#1a1b1a')
 box(c,-131,-29,262,15,8,'#0e1114')
 for(let i=-120;i<=120;i+=10)line(c,i,-29,i+2,-10,2,'#6d5140')
 for(const x of [-110,110]){
  box(c,x-1,-32,4,26,1,metal(c,x-1,4))
 }
 box(c,-160,117,319,2,1,'#9ef2d87c')
 box(c,-61,36,122,44,19,'#0e544c8a')
 box(c,-61,33,122,44,19,metal(c,-61,122))
 box(c,-58,36,116,38,18,'#1b554d')
 c.font='italic bold 25px Georgia,serif';c.fillStyle='#fff3ce';c.textAlign='center';c.fillText('Brunch',0,63)
 for(let i=-5;i<=5;i++){
  const a=i*.36;line(c,112+32*sin(a),75-32*cos(a),112+36*sin(a),75-36*cos(a),1.8,'#e3ebc7')
 }
 ellipse(c,112,78,27,27,'#123b38');ellipse(c,112,75,26,26,metal(c,86,52));ellipse(c,112,75,21,21,'#263536')
 ellipse(c,111,74,18,18,vertical(c,56,36,'#526161','#101d22'));line(c,112,75,122,62,2.6,'#f6db93')
 for(let j=0;j<5;j++)box(c,-135,43+j*10,39,5,2,'#144e42')
 box(c,174,8,12,85,5,'#12382e')
}
function breadShape(c){
 c.beginPath();c.moveTo(-.41,-.2)
 c.bezierCurveTo(-.62,-.47,-.27,-.59,0,-.57)
 c.bezierCurveTo(.27,-.59,.62,-.47,.41,-.2)
 c.lineTo(.395,.38);c.quadraticCurveTo(.4,.48,.31,.49)
 c.quadraticCurveTo(0,.47,-.31,.49);c.quadraticCurveTo(-.4,.48,-.395,.38);c.closePath()
}
function toastSkin(kind){
 const c=layer(320,360),r=rng(718)
 c.translate(160,188);c.scale(310,310)
 const burnt=kind===1
 breadShape(c);c.fillStyle=vertical(c,-.56,1, burnt?'#281910':'#e49836',burnt?'#120f0e':'#b35111','#8c3b0e');c.fill()
 c.scale(.913,.906);breadShape(c);c.clip()
 const g=c.createRadialGradient(-.08,.03,.12,0,0,.57)
 const palette=burnt?['#181312','#211915','#3a241f','#694124']:['#ffe596','#f9cf68','#df8a25','#ffc964']
 palette.forEach((col,j)=>g.addColorStop(j/3,col));c.fillStyle=g;c.fillRect(-1,-1,2,2)
 for(let i=0;i<3400;i++){
  const x=r()-.5,y=r()*1.1-.59,k=r()**4*.012+.001
  ellipse(c,x,y,k,k*.7,i%2?'#66381447':'#fff4c545')
 }
 if(kind===2){
  c.rotate(.29)
  box(c,-.176,-.17,.37,.36,.06,'#c26c15');box(c,-.18,-.195,.36,.34,.056,vertical(c,-.2,.34,'#fffed1','#ffe957'))
  line(c,-.13,-.16,.12,-.16,.019,'#fff')
 }
 return c.canvas
}
function slice(c,img,x,y,k,pitch,roll,twist){
 // Rotate two tangent vectors and the thickness normal in camera space.
 const a=cos(roll),b=sin(roll),p=cos(pitch),q=sin(pitch),t=cos(twist),v=sin(twist)
 const ux=t*a-v*q*b,uy=t*b+v*q*a,vx=-p*b,vy=p*a,nx=v*a+t*q*b,ny=v*b-t*q*a
 c.save();c.translate(x,y);c.scale(k,k)
 const sign=p*t>=0?1:-1

 for(let i=-7;i<=7;i++){
  c.save();c.transform(ux,uy,vx,vy,nx*i*.012*sign,ny*i*.012*sign)
  if(i===7)c.drawImage(img,-160/310,-188/310,320/310,360/310)
  else{breadShape(c);c.fillStyle=i<0?'#7d3515':i<5?'#ae5015':'#d07a20';c.fill()}
  c.restore()
 }
 c.restore()
}
function plate(c,x,y,k){
 local(c,x,y,k,c=>{
  shade(c,0,16,135,27,.57)
  ellipse(c,0,11,77,22,'#a9a08e')
  ellipse(c,0,3,106,25,'#f7edda')
  ellipse(c,0,2,111,26,vertical(c,-22,54,'#ab9f81','#fff7e5','#cfc6ae','#a29576'))
  ellipse(c,0,-5,112,26,vertical(c,-31,52,'#eee6d5','#fffdf1','#fff9ed'))
  ellipse(c,0,-5,106,23.5,'#217d75');ellipse(c,0,-5,102,22.3,'#fffef4')
  ellipse(c,0,-5,92,20,'#b5ddd0');ellipse(c,0,-5,90,19,vertical(c,-23,39,'#b8b097','#f2ecd9','#fffef5'))
  ellipse(c,0,-4,70,15,'#fff9e7')
 })
}
function bubbles(c,x,y,size,text,bg='#163736',fg='#fff9ea'){
 const ff='900 '+size+'px N,sans-serif'
 c.font=ff;c.textAlign='center'
 const w=c.measureText(text).width+size*1.6
 x=max(w*.5+5,min(x,c.canvas.width-w*.5-5))
 box(c,x-w/2,y-size,w,size*2,size,bg);c.fillStyle=fg;c.fillText(text,x,y+size*.35)
}
// The stack hides the landing shadow. Keep a second mark on the near
// edge for the *first* slice due, especially on double pops.
function catchGuide(c,g,w,h,x,y,size){
 const next=g.slices.find(s=>!s.result&&s.launch<=g.t)
 if(!next)return
 const {success,center}=landing(g.plate,next)
 const r=size*.30,half=w*catchRadius,sweet=w*centerRadius
 const color=success?center?'#ffcb40':'#7cf7bc':'#ff8a69'
 const ink='#332a2c'
 c.save()
 y=Math.min(h-r*1.9,y+size*1.26)
 c.globalAlpha=range((g.t-next.launch)*7)
 box(c,x-half,y-r*.7,half*2,1.4*r,r,ink)
 box(c,x-half+r*.35,y-r*.35,half*2-r*.7,.7*r,r,next.burnt?'#df402d':'#247f70')
 if(!next.burnt)box(c,x-sweet,y-r*.35,sweet*2,.7*r,r,'#ffcb40')
 const u=w*next.x
 ellipse(c,u,y,r*1.45,r*1.45,ink)
 ellipse(c,u,y,r*1.12,r*1.12,color)
 if(next.burnt){
  for(const dir of [-1,1])line(c,u-r*.57,y+dir*r*.57,u+r*.57,y-dir*r*.57,r*.4,ink)
 }else if(center)ellipse(c,u,y,r*.48,r*.48,ink)
 c.restore()
}
// Keep landing positions consistent across screen aspect and orientation changes.
export function renderer(canvas){
 const c=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height
 const s=min(h/674,w/610),cy=h*.51,py=h*.851
 const plateSize=w*catchRadius/112,bread=min(w*.138,h*.2),pk=min(plateSize,h/292)
 const skins=[toastSkin(0),toastSkin(1),toastSkin(2)]
 const back=layer(w,h)
 kitchen(back,w,h,s,cy)
 local(back,w/2,cy,s,appliance)
 const size=min(h*.042,w*.045)
 return function draw(g,ready=false,wall=g.t,cover=false){
  const t=g.t,plateX=g.plate*w,plateY=py+8*pk*g.impulse
  const topY=plateY-(10+g.stack.length*13)*pk
  c.drawImage(back.canvas,0,0)
  const next=g.slices.find(a=>a.launch>=t)
  let heat=ready?.58:next?range(1-(next.launch-t)/.48):0
  local(c,w*.5,cy,s,c=>{
   box(c,176,20+58*heat,34,7,2,metal(c,176,34))
   box(c,188,15+58*heat,28,17,7,vertical(c,15+58*heat,17,'#7e8078','#242b2a','#0b1111'))
   ellipse(c,-2,97,6,6,'#243533')
   ellipse(c,-2,97,4,4,heat>.2?'#ffb65b':'#853122')
   c.globalAlpha=heat
   box(c,-136,-26,272,13,6,vertical(c,-26,13,'#9c2409','#ff9912','#ff3f14'))
   box(c,-138,-77,276,65,9,vertical(c,-77,65,'#ff682200','#ff7b2e80'))
  })
  // Coffee steam.
  c.save()
  for(let j=0;j<3;j++){
   c.beginPath()
   for(let i=0;i<35;i++){
    const u=i/35
    c.lineTo(w*.144+(16*(j-1)+11*sin(4*u+j+wall*1.3))*min(s,w/805),cy+75*s-(43+110*u)*min(s,w/805))
   }
   c.lineWidth=max(1.4,s*3);c.strokeStyle='#fff7d84d';c.stroke()
  }
  c.restore()
  if(ready){
   const x=w*.585,y=h*.288+sin(wall*2)*3*s
   slice(c,skins[0],x,y,bread*1.13,.08+.2*sin(wall*1.7),.22,.48)
  }
  for(const a of g.slices){
   const f=(t-a.launch)/g.level.flight
   if(ready||f<0||f>=1)continue
   const x=w*(.5+(a.x-.5)*f)
   const y=(cy-22*s)*(1-f)+topY*f-h*1.75*f*(1-f)
   const angle=f*(tau+1.345)
   const sz=bread*(.74+.28*f)
   const alpha=range((f-.04)*6)
   c.save();c.globalAlpha=alpha*.8
   ellipse(c,a.x*w,py-4,pk*50,pk*12,a.burnt?'#c4271c':'#207566')
   ellipse(c,a.x*w,py-4,pk*43,pk*9.5,'#fff2c0')
   ellipse(c,a.x*w,py-4,pk*12,pk*4,a.burnt?'#ed332d':'#14826e')
   c.restore()
   if(a===g.focus && a.land-t<=focusWindow){
    const left=(a.land-t)/focusWindow
    c.save()
    c.lineCap='round'
    c.beginPath();c.arc(x,y,sz*.81,0,tau)
    c.fillStyle='#acf7f243';c.fill()
    c.lineWidth=sz*.074;c.strokeStyle='#16504d';c.stroke()
    c.beginPath();c.arc(x,y,sz*.81,-PI/2,tau*left-PI/2)
    c.lineWidth=sz*.046;c.strokeStyle='#abfff3';c.stroke()
    c.restore()
   }
   if(a.burnt){
    for(let i=0;i<6;i++){
     const t=(f*6+i/6)%1
     ellipse(c,x+sz*(i%3-1)*.18,y-sz*(.4+t*.49),sz*(.065+t*.04),sz*(.07+t*.04),'#31272b5a')
    }
   }
   if(a.gold)for(let i=0;i<4;i++){
    const u=x+cos(i*PI*.5+f*2)*sz*.71,v=y+sin(i*PI*.5+f*2)*sz*.58
    line(c,u-5*s,v,u+5*s,v,3*s,'#fffce0');line(c,u,v-7*s,u,v+7*s,3*s,'#fffce0')
   }
   slice(c,skins[a.burnt?1:a.gold?2:0],x,y,sz,angle,sin(f*PI)*a.spin,.23*sin(f*PI))
  }
  plate(c,plateX,plateY,pk)
  for(let i=0;i<g.stack.length;i++){
   const a=g.stack[i],u=t-a.land
   const bounce=abs(sin(u*21))*Math.exp(-u*6)*.38*bread
   const x=plateX+clampedOffset(a.result.offset*w,pk)-g.v*pk*4*(i+1)
   const y=plateY-pk*(11+i*13)-bounce
   shade(c,x,y+pk*11,.56*bread,pk*10,.38)
   slice(c,skins[a.gold?2:0],x,y,bread*.9,1.38+.03*sin(i),a.spin*.16,.04)
  }
  for(const a of g.slices){
   if(!a.result)continue
   const u=t-a.land
   if(u>.9)continue
   const {success,caught,earned,center,burnt}=a.result
   if(!caught||burnt){
    c.save();c.globalAlpha=range((.65-u)*5)
    slice(c,skins[burnt?1:a.gold?2:0],a.x*w+u*bread*.33,py+h*u*.65,bread*.95,1.3+u*4,a.spin+u,.09)
    c.restore()
   }
   if(caught){
    for(let i=0;i<10;i++){
     const x=a.x*w+cos(i*2.27)*bread*(.14+u*1.1),y=topY+(-.21-u*(1.1+i*.24)+u*u*5)*bread
     c.save();c.globalAlpha=range(1-u*1.65)
     ellipse(c,x,y,pk*2.2,pk*2,burnt?'#58291b':'#bb6119');c.restore()
    }
   }
   c.save();c.globalAlpha=range((.9-u)*4)
   const msg=success?(burnt?'Dodged':center?'Perfect':a.gold?'Butter':'Nice')+'  +'+earned:burnt?'Burnt!':'Miss!'
   bubbles(c,a.x*w,py-h*(.175+.08*u),size*.85,msg,success?'#134c3f':'#8c3628')
   c.restore()
  }
  if(!ready)catchGuide(c,g,w,h,plateX,plateY,size)
  if(ready){
   const arrow=22*pk
   for(const dir of [-1,1]){
    const x=plateX+dir*(139+sin(wall*3)*5)*pk
    line(c,x,plateY,x+dir*arrow,plateY,4*pk,'#1a5145')
    for(const j of [-1,1])line(c,x+dir*arrow,plateY,x+dir*arrow*.6,plateY+j*arrow*.41,4*pk,'#1a5145')
   }
   if(!cover)bubbles(c,w*.5,h*.749,size*.88,'Slide the plate to start')
  }
 }
}
const clampedOffset=(dx,k)=>max(-22*k,min(22*k,dx*.46))
