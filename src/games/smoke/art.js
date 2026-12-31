import {clamp,layout,random} from './physics.js'
const {PI,cos,sin,abs,min,max}=Math
function oval(c,x,y,w,h,color,angle=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,angle,0,PI*2);c.fill()
}
function line(c,x,y,X,Y,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function stops(g,colors){
 for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i])
 return g
}
function wash(c,x,y,r,...cols){return stops(c.createRadialGradient(x,y,0,x,y,r),cols)}
function shade(c,y,Y,...cols){return stops(c.createLinearGradient(0,y,0,Y),cols)}
function band(c,x,X,...cols){return stops(c.createLinearGradient(x,0,X,0),cols)}
function layer(w,h){
 const l=document.createElement('canvas')
 l.width=w;l.height=h
 return l
}
function background(c,w,h,oy,k){
 const r=random(955),edge=oy-155*k
 c.fillStyle=shade(c,0,edge,'#121b29','#192b41','#213349','#162438')
 c.fillRect(0,0,w,edge)
 // Soft focus street light against cool glass.
 for(let j=0;j<18;j++){
  const x=j*w/15-w*.05,H=edge*(.09+r()*.56)
  c.fillStyle='#080f213e'
  c.fillRect(x,edge-H,w*.07,H)
  for(let i=0;i<13;i++){
   const u=x+w*.064*r(),v=edge-r()*H,a=(.009+.019*r())*w
   const col=r()>.56?'#ffc78d':'#96daff'
   c.globalAlpha=.12+r()*.26
   oval(c,u,v,a,a,wash(c,u,v,a,col+'9f',col+'8a',col+'65',col+'00'))
  }
 }
 c.globalAlpha=1
 for(let j=0;j<16;j++){
  const x=w*(j%2?.01+r()*.26:.74+r()*.25),y=edge*(.32+.62*r()),a=(.015+.049*r())*min(w,h*1.35)
  const col=j%3?'#ffae59':'#7ad7ff'
  oval(c,x,y,a*3,a*3,wash(c,x,y,a*3,col+'5f',col+'1d',col+'00'))
  oval(c,x,y,a,a,wash(c,x,y,a,'#fff8e975',col+'88',col+'a0',col+'00'))
 }
 for(const x of [w*.13,w*.86]){
  const size=w*.021
  c.fillStyle=band(c,x-size,x+size,'#0a131c00','#0c171eee','#090f17ed','#0c171eee','#0a131c00')
  c.fillRect(x-size,0,size*2,edge)
 }
 c.fillStyle=shade(c,0,edge,'#030a142e','#040c1912','#090c17a5')
 c.fillRect(0,0,w,edge)
 for(let j=0;j<420;j++){
  const x=r()*w,y=r()*edge,a=k*(.38+r()*2.6)
  oval(c,x,y,a,a*1.25,'#03060c3a')
  oval(c,x,y+a*.88,a*.65,a*.33,'#d8f5ff41',-.32)
 }
 c.fillStyle=shade(c,edge-15*k,edge+8*k,'#17212aba','#304251','#0b131d','#101721','#2b1c17')
 c.fillRect(0,edge-15*k,w,23*k)
 c.fillStyle=shade(c,edge+7*k,h,'#201d20','#4f352c','#39231f','#140e11')
 c.fillRect(0,edge+7*k,w,h-edge)
 for(let i=0;i<4400;i++){
  const x=r()*w*1.4-w*.2,y=edge+7*k+r()*(h-edge),len=(r()**2)*w*.35
  const color=i%3?'#190c0b1e':'#edab5515'
  line(c,x,y,x+len,y+len*.026,k*(.24+r()*.83),color)
 }
 for(let j=0;j<4;j++){
  const y=edge+k*(20+j*j*32)
  line(c,0,y,w,y+w*.026,k*2,'#110d1382');line(c,0,y-k*2,w,y+w*.026-k*2,k,'#eab98736')
 }
 c.globalCompositeOperation='screen'
 for(let i=0;i<3;i++){
  const x=w*[.22,.45,.87][i],y=oy+90*k,d=w*.37
  oval(c,x,y,d,d,wash(c,x,y,d,i===0?'#dc854553':'#68bddd2a','#02000000'))
 }
 c.globalCompositeOperation='source-over'
 c.fillStyle=wash(c,w*.5,oy*.78,max(w,h)*.74,'#05091000','#03081211','#03061282')
 c.fillRect(0,0,w,h)
}
function tray(c){
 const r=random(8882)
 c.save();c.translate(84,0);c.scale(1,.392)
 for(let i=18;i>0;i--){
  oval(c,34,290,247+i*7,215+i*8,'#04071312')
 }
 const glass=band(c,-280,280,'#577988','#172731','#345768','#203442','#112432','#1b3543','#294955','#273b49','#182534','#2d4b5a','#101f29','#426576','#4c6e81')
 oval(c,0,172,252,250,'#09202b')
 oval(c,0,148,264,264,glass)
 for(let i=0;i<126;i++){
  const a=(i/126)*PI,u=cos(a),v=sin(a)
  line(c,u*281,v*281,u*259,v*259+148,i%2?5:2,i%3?'#030c18a5':'#bbf7ff52')
 }
 oval(c,0,124,263,264,'#5a8391af')
 oval(c,0,96,269,276,'#08182374')
 oval(c,0,59,276,279,glass)
 oval(c,0,34,278,277,'#1a2c39')
 oval(c,0,0,282,282,'#91aeba')
 oval(c,0,1,280,280,band(c,-280,280,'#c7edff','#3a657a','#192e40','#627e8d','#b1d2d7','#34586a','#7db4c6','#537782','#293c4b','#9cb5bd','#c5e2e5'))
 oval(c,0,-1,273,272,'#365564')
 oval(c,0,-2,268,268,glass)
 oval(c,0,-3,255,255,'#789099')
 oval(c,0,-3,249,249,'#1f3949')
 oval(c,0,-1,240,240,band(c,-235,235,'#375061','#1a2b38','#182835','#4d5f65','#1f3744','#223a48','#507585'))
 oval(c,0,22,231,224,'#0e1b24')
 for(let i=0;i<680;i++){
  const a=r()*PI*2,len=248+r()*31
  line(c,cos(a)*len,sin(a)*len-3,cos(a+.016)*len,sin(a+.016)*len-3,.7+r()*2.8,i%4?'#d4f9ff42':'#112c37b8')
 }
 oval(c,0,59,211,188,'#526470')
 oval(c,0,60,208,184,wash(c,12,50,220,'#30424d','#243743','#122431','#253843'))
 oval(c,0,67,195,168,'#101622ad')
 oval(c,0,68,191,164,'#526c7c')
 oval(c,0,69,188,161,wash(c,-32,35,228,'#303942','#2b3742','#182830'))
 for(let i=0;i<320;i++){
  const a=r()*PI*2,l=(r()**.5)*135
  oval(c,cos(a)*l,sin(a)*l+80,.17+r()*2,r()*3,i%2?'#b1b1aa66':'#0e131e95')
 }
 for(const [x,y,rx,ry,col] of [[-126,-237,45,3,'#ffc994d0'],[-126,-237,23,6,'#ffefcbcb'],[88,254,53,5,'#c7e7ebe3'],[108,261,27,3,'#ffffffbd'],[-220,183,26,4,'#91d4eead']]){
  oval(c,x,y,rx,ry,col,Math.atan2(-x,y))
 }
 c.restore()
}
function ember(c,g,s,texture){
 c.save();c.translate(s.x,s.y);c.rotate(s.a)
 const len=131+s.paper
 c.drawImage(texture,0,0,Math.floor(len*2),88,0,-22,len,44)
 const heat=g.heat,r=random(872+g.drops)
 const bright=clamp(heat*1.12,0,1)
 c.fillStyle=band(c,len-25,len+5,'#4d302200','#795139b0','#312728','#121016')
 c.fillRect(len-25,-21,28,42)
 if(heat>.005){
  c.save();c.globalAlpha=.25+bright*.75;c.globalCompositeOperation='screen'
  c.fillStyle=wash(c,len,0,54+bright*29,'#ff8d28','#fa510f82','#ff330000')
  c.fillRect(len-84,-84,168,168);c.restore()
 }
 for(let j=0;j<55;j++){
  const y=j*.77-21,x=len-3-heat*4+sin(j*.31)*2+sin(j*.8)+r()
  line(c,x,y,x+10,y,1.6,heat<.01?'#17181c':'#872607')
  if(heat>.01){
   c.globalAlpha=clamp(.12+heat*(r()+.7),0,1)
   line(c,x,y,x+2+r()*5+heat*5,y,1.65,r()>.33?'#ff6b12':'#ffde73')
   c.globalAlpha=1
  }
  const end=len+g.ash+cos(j*.13)*3+2*sin(j*.7)
  const shade=Math.floor(74+(1-abs(y)/24)*55+r()*30-y)
  if(end>x+6)line(c,x+6,y,end,y,2,'rgb('+shade+','+shade+','+(shade+4)+')')
 }
 // The crumbling surface has alternating bands and thin dark cracks.
 for(let i=8;i<g.ash-2;i+=3.7){
  const offset=len+i+sin(i*2)*1.3
  c.strokeStyle=i%2>1?'#37313198':'#ede9da7a';c.lineWidth=.7+r()
  c.beginPath();c.moveTo(offset,-19);c.quadraticCurveTo(offset-4,1,offset+r()*3,18);c.stroke()
 }
 for(let i=0;i<g.ash*3.8;i++){
  const x=len+5+r()*(g.ash-5),y=(r()-.5)*40
  oval(c,x,y,.4+r()*1.9,.3+r()*2.5,i%2?'#3b3739a9':'#eae4d786')
 }
 if(g.ash>5){
  oval(c,len+g.ash,0,4,19,'#514c49b9')
  for(let i=0;i<17;i++)oval(c,len+g.ash+r()*5-3,-17+i*2,1+r()*2,1+r(),i%3?'#b8ada165':'#342d2df6')
 }
 if(heat>.36){
  c.globalCompositeOperation='screen'
  c.globalAlpha=clamp((heat-.36)*1.8,0,1)
  for(let i=0;i<24;i++){
   const y=sin(i*9.19)*18,x=len-3+sin(i*1.134)*5
   oval(c,x,y,1.3+.8*sin(i+g.time*13),1.3,'#ffbd51')
  }
 }
 c.restore()
}
function paper(){
 const el=layer(934,88),c=el.getContext('2d'),r=random(874)
 c.scale(2,2);c.translate(0,22)
 c.fillStyle=shade(c,-21,21,'#89888a','#ece1c7','#fff4d9','#dcd5c5','#afa99d','#75716e','#413e40')
 c.fillRect(1,-21,466,42)
 c.fillStyle=shade(c,-21,21,'#6a3d23','#df9b4e','#e8ae61','#c5803d','#915222','#663312','#312019')
 c.fillRect(0,-21,118,42)
 for(let i=0;i<5400;i++){
  const x=r()*467,y=r()*42-21
  if(x<118)oval(c,x,y,r()*1.9,r()*1.1,i%3?'#ffe8b372':'#6931156e')
  else line(c,x,y,x+.24+r(),y+r()*.7,.38,i%2?'#4c433727':'#fff7dc51')
 }
 for(let x=136;x<465;x+=4.2)line(c,x,-19,x,18,.74,'#57545316')
 for(const x of [110,114,123,126])line(c,x,-21,x,20,1.8,x<118?'#ffde8689':'#8262389b')
 oval(c,3,0,4,21,'#5b3526');oval(c,2,0,3,18.6,'#b2947b')
 return el
}
// Narrow fresh strands grow into a diffuse turbulent plume.
function vapor(c,g){
 const ps=g.puffs
 c.save();c.globalCompositeOperation='screen';c.lineCap='round';c.lineJoin='round'
 for(let j=0;j<ps.length;j+=2){
  const p=ps[j],k=p.age,r=5+12*k**1.23
  const density=(1-k/5.4)**2
  c.globalAlpha=clamp(density*(.21+p.tone*.055),0,1)
  oval(c,p.x,p.y,r,r,wash(c,p.x,p.y,r,'#bfebffde','#b2dcf573','#91b3d200'))
 }
 for(let n=0;n<8;n++){
  const q=n-3.5
  for(let j=0;j<ps.length-2;j+=6){
   c.beginPath()
   let k=ps[j].age
   for(let i=j;i<=min(ps.length-1,j+6);i++){
    const p=ps[i],a=p.age
    const x=p.x+q*(1+a*2)+sin(.042*p.y+g.time*1.7+q*.54)*a*8
    const y=p.y+cos(.047*p.y+g.time*1.4+q*.88)*a*5
    if(i===j||abs(ps[i-1].x-p.x)+abs(ps[i-1].y-p.y)>28)c.moveTo(x,y)
    else c.lineTo(x,y)
   }
   c.globalAlpha=clamp(.074*(1-k/5.4)**1.5,0,.15)||0
   c.strokeStyle='#d9e5ff';c.lineWidth=1.3+k*1.55;c.stroke()
  }
 }
 c.restore()
}
// A cached transparency field gives each parcel a soft core and rolling rim.
function cloudTextures(){
 const r=random(764)
 return Array.from({length:4},()=>{
  const tex=layer(148,148),c=tex.getContext('2d')
  c.translate(74,74)
  oval(c,0,0,62,62,wash(c,0,0,62,'#deeffce3','#bfdff766','#bddfff00'))
  for(let i=0;i<34;i++){
   const a=r()*PI*2,l=24+21*r(),x=sin(a)*l,y=cos(a)*l,size=12+17*r()
   oval(c,x,y,size,size,wash(c,x,y,size,'#d9e6f960','#cee4fe29','#c5dffe00'))
  }
  return tex
 })
}
function breath(c,g,textures){
 if(!g.cloud.length)return
 c.save();c.globalCompositeOperation='screen'
 for(let i=0;i<g.cloud.length;i++){
  const p=g.cloud[i],k=p.age,fade=(1-k/3.75)**1.8
  const alpha=clamp(k*6,0,1)*fade*p.strength
  if(alpha<.009)continue
  const size=(33+76*k**.83)*(.82+p.tone*.36)
  c.save();c.translate(p.x,p.y)
  c.rotate(p.jitter*3+k*(p.tone-.5)*2.8)
  c.globalAlpha=alpha*(.047+.04*p.tone)
  c.drawImage(textures[i%4],-size,-size*.8,size*2,size*1.6)
  c.restore()
 }
 c.restore()
}
function ashes(c,g){
 for(const f of g.flecks){
  c.save();c.translate(f.x,f.y);c.rotate(f.spin)
  const size=f.radius
  oval(c,.8,1.2,size*1.04,size*.69,'#080b11bb')
  oval(c,0,0,size,size*.67,f.tone<.5?'#a79f96':'#645e59')
  if(size>3){
   oval(c,-size*.43,-size*.22,size*.51,size*.34,'#dfd9cc80')
   oval(c,size*.4,size*.12,size*.39,size*.42,'#2724258e')
   if(size>6)for(let i=-2;i<=2;i++)line(c,-size*.72,i*size*.23,size*.66,i*size*.23+sin(i)*2,.9,'#241e22a3')
  }
  c.restore()
 }
}
// A small translucent layer fogs up again independently of display density.
// Coordinates use the same window sill and world units as pointer input.
export function windowPane(w,h,full=false){
 const {ox,oy,scale}=layout(w,h)
 const edge=full?h:oy-170*scale,ratio=min(1,800/w,(full?800:480)/edge)
 return {edge,width:Math.ceil(w*ratio),height:Math.ceil(edge*ratio),
  point:(x,y)=>[(ox+x*scale)*ratio,(oy+y*scale)*ratio],
  radius:clamp(scale*ratio*14,7,15)}
}
function glass(w,h,full=false,previous=null){
 const {edge,width,height,point,radius}=windowPane(w,h,full)
 const mist=layer(width,height),m=mist.getContext('2d'),r=random(70)
 const drops=Array.from({length:Math.ceil(width/10)},()=>({x:r()*width,y:r()*height,k:1+r()*2,speed:r()**4*28}))
 let last=-1
 function restore(amount){
  m.fillStyle='#c3e3ee';m.globalAlpha=amount;m.fillRect(0,0,width,height);m.globalAlpha=1
 }
 function clear(){last=-1;restore(1)}
 if(previous)m.drawImage(previous,0,0,width,height)
 else clear()
 function wipe(x0,y0,x,y){
  const [a,b]=point(x0,y0),[u,v]=point(x,y)
  if(min(b,v)>height+radius)return false
  m.save();m.globalCompositeOperation='destination-out';m.lineCap='round'
  line(m,a,b,u,v,radius*2.4,'#0004')
  line(m,a,b,u,v,radius*1.85,'#000')
  oval(m,u,v,radius*.92,radius*.92,'#000')
  m.restore()
  return true
 }
 function draw(c,t){
  if(last<0||t<last)last=t
  if(!full&&t-last>.07){restore(1-Math.exp(-(t-last)/5));last=t}
  c.save()
  c.globalAlpha=.34;c.drawImage(mist,0,0,w,edge);c.globalAlpha=1
  c.scale(w/width,edge/height)
  for(const d of drops){
   const {x,k}=d,y=(d.y+t*d.speed)%height
   const trail=min(y,d.speed*.89)
   if(trail>2)line(c,x,y,x,y-trail,k,'#e4faff31')
   oval(c,x,y,k,k*1.32,'#0b283e55')
   oval(c,x+k*.2,y+k*.4,k*.46,k*.58,'#e5faffbc')
  }
  c.restore()
 }
 return {clear,wipe,draw,mist}
}
export function scene(canvas,previous=null){
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d')
 const {scale:k,ox,oy}=layout(w,h)
 const room=layer(w,h),b=room.getContext('2d')
 background(b,w,h,oy,k)
 b.save();b.translate(ox,oy);b.scale(k,k);tray(b);b.restore()
 const texture=paper(),textures=cloudTextures()
 let pane,sketch,sky
 function paint(g,rain,full=false){
  if(full&&!sky){
   sky=layer(w,h)
   background(sky.getContext('2d'),w,h,h+170*k,k)
   sketch=glass(w,h,true,previous)
   previous=null
  }
  c.drawImage(full?sky:room,0,0)
  const t=g.time
  if(rain)for(let i=0;i<68;i++){
   const x=(i*2971)%w
   const y=(i*171+t*(10+i%9*8)*k)%(full?h:oy-172*k)
   line(c,x,y,x+1,y-(6+i%17)*k,k*.64,'#bbe2ff2c')
  }
  if(full){sketch.draw(c,t);return}
  if(rain){
   pane??=glass(w,h)
   pane.draw(c,t)
  }
  c.save();c.translate(ox,oy);c.scale(k,k)
  const s=g.stick
  c.globalAlpha=1-.86*g.lift
  for(let i=0;i<8;i++)oval(c,(s.x+s.ex)*.5,28+i*3,(s.ex-s.x)*.54,14+i*2,'#020a1113',s.a*.6)
  c.globalAlpha=1
  ashes(c,g)
  vapor(c,g)
  const halo=wash(c,s.ex,48,99,'#f26022ac','#ff5d0830','#f4420000')
  c.globalAlpha=g.heat*(1-.85*g.lift);c.fillStyle=halo;c.fillRect(s.ex-105,-49,210,142);c.globalAlpha=1
  // In first person the filter moves closer than the burning end.
  c.save()
  c.translate(s.ex,s.ey);c.scale(1+g.lift*.16,1+g.lift*.16);c.translate(-s.ex,-s.ey)
  ember(c,g,s,texture)
  c.restore()
  breath(c,g,textures)
  for(const v of g.swirls){
   c.beginPath();c.arc(v.x,v.y,9+118*v.age,0,PI*2);c.lineWidth=1.3;c.strokeStyle='rgba(220,244,255,'+Math.max(0,.18-v.age*.4)+')';c.stroke()
  }
  c.restore()
 }
 paint.wipe=(x0,y0,x,y,full=false)=>{
  if(full)return sketch.wipe(x0,y0,x,y)
  pane??=glass(w,h)
  return pane.wipe(x0,y0,x,y)
 }
 paint.clear=(full=false)=>(full?sketch:pane)?.clear()
 paint.sketch=()=>sketch?.mist??previous
 return paint
}
