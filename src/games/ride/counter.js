// Pick-up shelf and first-person delivery carrier, in canvas pixel coordinates.
const colors={'Ember Pizza':'#ab3021','June Café':'#784121','Bao House':'#b53b27',Saffron:'#bb591f',Nori:'#176158',Bluebird:'#295380'}
const cache=new WeakMap()
const {min,max,PI}=Math
function gradient(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v)
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
 return g
}
function rect(c,x,y,w,h,r,col){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
}
function oval(c,x,y,w,h,col){
 c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);c.fillStyle=col;c.fill()
}
function path(c,col,...a){
 c.beginPath();c.moveTo(a[0],a[1])
 for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1])
 c.closePath();c.fillStyle=col;c.fill()
}
function line(c,x,y,u,v,s,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=s;c.strokeStyle=col;c.stroke()
}
function label(c,str,x,y,size,col,maxW,face='N, Arial, sans-serif'){
 c.fillStyle=col;c.font='900 '+size+'px '+face;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y,maxW)
}
function grain(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 oval(c,x,y,r,r,g)
}

export function drawBag(c,o,x,y,k){
 const brand=colors[o.shop.name]||'#903824'
 c.save();c.translate(x,y);c.scale(k,k)
 // Two rolled-paper handles, a folded gusset and a warm front panel.
 for(const j of [1,0]){
  c.save();c.translate(j*11-8,-j*4)
  for(const [off,size,col] of [[1,4,'#6b391b'],[0,3,'#d19b5c'],[-.5,1,'#ffda91']]){
   c.beginPath();c.moveTo(-17+off,-29);c.bezierCurveTo(-17+off,-68,17+off,-68,17+off,-29)
   c.strokeStyle=col;c.lineWidth=size;c.stroke()
  }
  c.restore()
 }
 path(c,'#5a3119',-49,-27,-31,-35,48,-35,32,-27)
 path(c,gradient(c,31,20,51,20,'#a3652f','#6d3c1c','#c28447'),30,-27,48,-35,51,53,32,62)
 path(c,'#59301987',41,-3,32,62,51,53)
 path(c,'#fff2bd5e',41,-4,49,52,47,52)
 path(c,gradient(c,-40,-30,5,62,'#c49050','#ffe2a4','#efbd79','#e0a661','#bc7d3e'),-48,-27,32,-27,33,62,-50,62)
 path(c,'#fff6b329',-50,62,30,62,12,49,-39,52)
 line(c,-48,49,30,49,.8,'#ffe1a36b')
 line(c,31,61,31,-25,1.6,'#ffdb95')
 const r=grain(+o.code)
 for(let j=0;j<110;j++){
  const u=-47+r()*77,v=r()*84-24
  line(c,u,v,u+r()*1.4,v+.6,.8,j%2?'#7340152c':'#fffade4a')
 }
 rect(c,-49,-27,82,12,.9,gradient(c,0,-27,0,-15,'#ffe3a1','#d09752','#9a5725'))
 rect(c,-49,-16,82,1,0,'#69331467')
 rect(c,-19,-30,19,20,2,brand)
 rect(c,-19,-28,19,1,0,'#fff4d467')
 label(c,o.shop.name.toUpperCase(),-8,-1,8,brand,69)
 // Thermal receipt with perforated edge and barcode.
 rect(c,-40,8,67,38,1,'#63320b6d')
 rect(c,-41,6,66,38,1,gradient(c,-41,19,25,25,'#f2eee3','#fffcf4','#f5f3e8'))
 for(let j=0;j<16;j++)path(c,'#faf8ef',-41+j*4,43,-39+j*4,46,-37+j*4,43)
 label(c,'#'+o.code,-8,21,21,'#201e1a',61)
 for(let u=-32;u<17;u+=2.4)rect(c,u,34,.62+r()*1.4,5,0,'#524937')
 oval(c,26,49,9.2,9.2,brand);oval(c,26,49,7.6,7.6,'#ffeed0');oval(c,26,49,7,7,brand)
 label(c,o.shop.name[0],26,49,9,'#fff1ce',10)
 c.restore()
}
function shop(c,w,h,o,k,y){
 const r=grain(58),brand=colors[o.shop.name]||'#932923',edge=y+5*k
 c.fillStyle=gradient(c,0,0,0,edge,'#1b2125','#57433a','#a87653','#5c3723')
 c.fillRect(0,0,w,h)
 // Glazed tile backsplash, two racks of crockery, condiments, stock jars.
 for(let j=0;j*19*k<edge;j++)for(let i=-1;i<w/(44*k);i++){
  const x=(i*44+j%2*22)*k,b=j*19*k
  rect(c,x,b,43*k,18*k,1.3*k,'rgba(255,217,179,'+(.04+r()*.09)+')')
  line(c,x,b,x+42*k,b,.8*k,'#ffe5ab29')
 }
 for(const yy of [y-7*k,y-77*k]){
  c.save();c.translate(w/2,yy);c.scale(k,k)
  for(let x=-w/(2*k);x<w/(2*k);x+=31){
   const n=r()
   if(n<.32)for(let j=0;j<6;j++){
    rect(c,x,-4*j-4,26,5,2,gradient(c,x,0,x+26,0,'#81756b','#f7e9c9','#d5c6ab','#554137'))
    rect(c,x,-4*j-5,26,1,0,'#fffeeb')
   }
   else if(n<.68)for(const a of [x,x+14]){
    const col=r()<.4?'#b43720':'#cb8321'
    rect(c,a,-25,10,25,3,gradient(c,a,0,a+10,0,'#34170f',col,'#753a1a'))
    rect(c,a,-13,10,9,0,'#f3d099');rect(c,a,-29,10,5,1,'#292425')
    path(c,'#302321',a+3,-28,a+5,-36,a+7,-28)
   }
   else{
    rect(c,x,-34,23,34,4,gradient(c,x,0,x+23,0,'#483128','#b68257','#7e4c30','#462717'))
    rect(c,x+2,-39,19,6,1,'#271c13');rect(c,x+2,-23,19,11,1,'#d3b68a')
    rect(c,x+3,-31,2,26,1,'#fffad673')
   }
  }
  rect(c,-w/k,-1,2*w/k,12,0,gradient(c,0,-1,0,11,'#edc698','#965532','#42291f','#261909'))
  rect(c,-w/k,11,2*w/k,1.6,0,'#ffc56d')
  c.restore()
 }
 c.fillStyle=gradient(c,0,0,0,edge,'#0c0b0cf2','#18100db8','#1710105c','#3b221675')
 c.fillRect(0,0,w,edge)
 // Illuminated shop sign.
 const signK=min(k,h/530)
 c.save();c.translate(w/2,h*.234);c.scale(signK,signK)
 rect(c,-92,-28,184,56,6,'#261514');rect(c,-90,-26,180,52,5,'#f2b166')
 rect(c,-88,-24,176,48,4,brand)
 label(c,o.shop.name,0,-3,21,'#ffefcc',158,'Georgia, serif')
 label(c,'P I C K U P',0,13,8,'#ffe6c1',102)
 c.restore()
 for(const side of [-1,1]){
  const x=w/2+side*min(w*.34,159*k),b=h*.208
  line(c,x,0,x,b,2.5*k,'#151617')
  glow(c,x,b+24*k,124*k,'#ffb453ad')
  rect(c,x-7*k,b-23*k,14*k,17*k,2*k,'#9b7543')
  path(c,gradient(c,x-31*k,0,x+31*k,0,'#1b1b1c','#5b5e56','#1b2120','#0f1516'),x-32*k,b+11*k,x-9*k,b-15*k,x+9*k,b-15*k,x+32*k,b+11*k)
  oval(c,x,b+11*k,32*k,5*k,'#ae6931');oval(c,x,b+11*k,29*k,3.5*k,'#fff1bf')
  glow(c,x,b+15*k,48*k,'#ffd371a0')
 }
 // Wooden worktop with vanishing board seams and reflected light.
 c.fillStyle=gradient(c,0,edge,0,h,'#985b38','#efbc84','#b07046','#6f402d')
 c.fillRect(0,edge,w,h-edge)
 for(let j=-8;j<=8;j++){
  line(c,w/2+j*74*k,edge,w/2+j*244*k,h,1.3*k,'#48231756')
 }
 for(let i=0;i<330;i++){
  const x=r()*w,b=edge+r()*(h-edge)
  line(c,x,b,x+30*k*(x/w-.5),b+r()*17*k,r()*k,i%3?'#75351127':'#fff6cd30')
 }
 rect(c,0,edge,w,3*k,0,'#ffce91')
 const v=c.createRadialGradient(w*.5,h*.48,w*.17,w*.5,h*.48,max(w*.62,h*.72))
 v.addColorStop(0,'#110e0800');v.addColorStop(1,'#150f0be0')
 c.fillStyle=v;c.fillRect(0,0,w,h)
}
function carrier(c,x,y,k,drag,t){
 c.save();c.translate(x,y);c.scale(k,k)
 const trim=drag?'#94ffda':'#ffe5a8'
 oval(c,0,49,180,76,'#32160660')
 // Red ballistic nylon, piping, straps, reflective silver foil.
 path(c,gradient(c,0,5,0,99,'#590f11','#dd3e22','#9b251c','#601715'),-145,20,145,20,130,154,-130,154)
 for(const side of [-1,1]){
   const a=side*86
   rect(c,a-9,22,18,130,1,gradient(c,a-9,0,a+9,0,'#131c21','#424b4b','#1c272a'))
   rect(c,a-13,36,26,16,3,'#11191c');rect(c,a-10,39,20,9,2,'#4a5353')
 }
 path(c,'#281a19',-147,31,-111,-44,111,-44,147,31,143,36,-143,36)
 path(c,drag?'#73e8bd':'#de5830',-144,28,-108,-42,108,-42,144,28)
 path(c,gradient(c,0,-37,0,26,'#46585c','#dce3df','#748288','#ecede7'),-136,23,-104,-37,104,-37,136,23)
 path(c,gradient(c,0,-31,0,21,'#1d3032','#627a79','#303f42'),-128,20,-101,-31,101,-31,128,20)
 path(c,'#141e20',-126,20,-88,-11,88,-11,126,20)
 for(const side of [-1,1]){
  path(c,'#effffc40',side*89,-11,side*101,-31,side*128,20)
  line(c,side*104,-31,side*86,-10,1,'#fff6')
 }
 for(let i=-130;i<132;i+=4)line(c,i,31,i+1,34,.8,'#e7c7a4a6')
 rect(c,-60,48,120,20,10,'#541b163d')
 label(c,'D E L I V E R Y',0,58,12,'#ffecd1',112)
 if(drag)glow(c,0,0,74,'#43f6b05c')
 c.translate(0,-5+Math.sin(t*4)*2.3)
 for(const v of [-8,2]){
   line(c,-12,v,0,v+8,3.6,trim);line(c,0,v+8,12,v,3.6,trim)
 }
 c.restore()
}
// The order is on the kitchen rail until it has actually been packed.
function ticket(c,o,x,y,k,seconds,t){
 c.save();c.translate(x,y);c.scale(k,k)
 oval(c,0,54,52,9,'#2d160c66')
 path(c,'#573324',-40,54,-25,-23,27,-23,40,54)
 rect(c,-39,-23,78,74,3,'#ffefc9')
 rect(c,-39,-23,78,18,3,colors[o.shop.name]||'#903824')
 label(c,'COOKING',0,-14,10,'#fffaf0',64)
 label(c,'#'+o.code,0,12,19,'#352416',64)
 label(c,Math.ceil(seconds)+'s',0,33,13,'#9a4221',56)
 for(let j=-1;j<=1;j++){
  const u=j*13,v=Math.sin(t*4+j*1.9)*4
  c.strokeStyle='#fff1ccae';c.lineWidth=2;c.beginPath();c.moveTo(u,-31)
  c.bezierCurveTo(u-9+v,-40,u+8+v,-45,u,-54+v)
  c.stroke()
 }
 c.restore()
}
export function counter(c,g,t,scene,drag){
 const {width:w,height:h}=c.canvas,o=g.o
 const k=min(w/392,h/388),y=h*.45,spacing=min(w*.315,148*k)
 let back=cache.get(c.canvas)
 if(!back||back.width!==w||back.height!==h||back.shop!==o.shop.name){
  if(typeof document!=='undefined'){
   back=document.createElement('canvas');back.width=w;back.height=h;back.shop=o.shop.name
   shop(back.getContext('2d'),w,h,o,k,y);cache.set(c.canvas,back)
  }else shop(c,w,h,o,k,y)
 }
 if(back)c.drawImage(back,0,0)
 scene.length=0
 const b=min(w/327,h/388),by=h*.805
 carrier(c,w/2,by,b,drag,t)
 for(let j=0;j<3;j++){
  const x=w/2+(j-1)*spacing,id=String(+o.code+(j-o.unit+1)*7)
  scene.push({x,y,w:114*k,h:142*k,id})
  if(id===o.code&&g.time<g.readyAt){
   ticket(c,o,x,y,k,g.readyAt-g.time,t)
   continue
  }
  if(drag?.id===id)continue
  for(let m=0;m<6;m++)oval(c,x+4*k,y+58*k,(53+m*3)*k,(5+m*2)*k,'#30110324')
  drawBag(c,{...o,code:id},x,y,k)
 }
 scene.push({x:w/2,y:by,w:290*b,h:119*b,id:'box'})
 if(drag){
  oval(c,drag.x+6*k,drag.y+75*k,59*k,11*k,'#29170950')
  drawBag(c,{...o,code:drag.id},drag.x,drag.y,1.07*k)
 }
}
