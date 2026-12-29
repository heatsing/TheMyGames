export const tau=Math.PI*2
export function rect(c,x,y,w,h,r,fill){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
}
export function oval(c,x,y,w,h,fill,angle=0){
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fillStyle=fill;c.fill()
}
export function line(c,color,width){
  c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.stroke()
}
export function grad(c,x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
export function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  oval(c,x,y,r,r,g)
}
export function words(c,word,x,y,size,color){
  c.font='900 '+size+'px N,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(word,x,y)
}
function path(c,coords,fill){
  c.beginPath();c.moveTo(coords[0],coords[1]);for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath();c.fillStyle=fill;c.fill()
}
const navy='#221e35',steel=['#574354','#f7e3ba','#c8a684','#967066','#533747']
const dark=['#201828','#504050','#38303f','#1e1826']

// Furniture is static, so grain, city lights and accessories render only on resize.
export function room(c,L){
  const {w,h,shelf,unit}=L
  let seed=24
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const ceiling=shelf-.039*h
  rect(c,0,0,w,shelf,0,grad(c,0,0,w,ceiling,'#4d324b','#8e4d51','#bc6950','#8c494b','#503249'))
  const ww=Math.min(w*.74,ceiling*3.1),left=(w-ww)/2
  c.save();c.translate(left,0)
  rect(c,-15,-24,ww+30,ceiling+29,7,'#582e39')
  rect(c,-10,-24,ww+20,ceiling+25,7,'#9e5748')
  rect(c,0,0,ww,ceiling,0,grad(c,0,-25,0,ceiling,'#463363','#975182','#eb786b','#ffbd72','#ffd489'))
  c.beginPath();c.rect(0,0,ww,ceiling);c.clip()
  glow(c,ww*.34,ceiling*.58,ceiling*.65,'#fff198aa')
  oval(c,ww*.34,ceiling*.6,ceiling*.16,ceiling*.16,'#fff5b7')
  for(let i=0;i<48;i++){
    const x=rnd()*ww,y=rnd()*ceiling*.55
    rect(c,x,y,rnd()*ww*.17,rnd()*3+.6,3,'#fff4c939')
  }
  for(let j=0;j<2;j++)for(let x=0;x<ww;){
    const bw=ceiling*(.06+rnd()*.22),y=ceiling*(.53+rnd()*.28+.09*j)
    rect(c,x,y,bw,ceiling,0,j?'#624360':'#95546b98')
    rect(c,x+bw*.2,y-8,bw*.48,10,0,j?'#624360':'#93556b99')
    if(rnd()<.28)rect(c,x+bw*.42,y-26,2,28,1,'#603753')
    for(let i=x+4;i<x+bw-3;i+=7)for(let v=y+8;v<ceiling;v+=10)if(rnd()<.24)rect(c,i,v,3,5,.5,'#ffd279a0')
    x+=bw-1
  }
  for(let i=0;i<3;i++){
    const x=ww*(.1+.37*i)
    path(c,[x,0,x+ww*.05,0,x-ww*.18,ceiling,x-ww*.23,ceiling],'#ffedca12')
  }
  const rail=Math.max(4,unit*.053)
  for(let i=0;i<=4;i++)rect(c,ww*i/4-rail/2,0,rail,ceiling,0,grad(c,0,0,0,ceiling,'#4c2c42','#633742'))
  c.restore()
  rect(c,0,ceiling-6,w,10,0,'#492638')
  for(const side of [-1,1]){
    c.save();c.translate(side<0?0:w,0);c.scale(-side,1)
    const span=Math.max(1,left*.8)
    for(let i=0;i<6;i++){
      const x=i*span/6
      rect(c,x,0,span/6+1,ceiling,0,grad(c,x,0,x+span/6,0,'#562f43','#824147','#6e3947'))
    }
    c.beginPath();c.moveTo(0,ceiling*.095);c.quadraticCurveTo(w*.14,ceiling*.44,w*.34,-5);line(c,'#261834',2.5)
    for(let i=0;i<7;i++){
      const f=(i+.35)/7,x=w*(.28*f*(1-f)+.34*f*f),y=(.095*(1-f)**2+.88*f*(1-f))*ceiling-5*f*f
      const r=Math.max(2,Math.min(w*.007,unit*.032))
      rect(c,x-r*.5,y-1,r,r,1,'#40303b');glow(c,x,y+r,r*4,'#ffab5088')
      oval(c,x,y+r*1.55,r,r*1.04,'#fff0b2')
    }
    c.restore()
  }
  rect(c,0,ceiling+4,w,h,0,grad(c,0,ceiling,0,h,'#f9b063','#d7884c','#e29651','#cd7b48','#a45439'))
  const board=(h-ceiling)/6
  for(let i=0;i<6;i++){
    const y=ceiling+board*(i+.95)
    rect(c,0,y,w,2,0,'#6a303043');rect(c,0,y+2,w,1.2,0,'#ffe5a24d')
    for(let j=0;j<120;j++){
      const x=rnd()*w,b=y-rnd()*board,l=rnd()*w*.24
      c.beginPath();c.moveTo(x-l,b);c.bezierCurveTo(x-l*.5,b+2,x,b-3,x+l*.28,b)
      line(c,rnd()<.5?'#ffcf792f':'#83372018',.2+rnd()*1.5)
    }
  }
  rect(c,0,h*.964,w,h*.036,0,grad(c,0,h*.964,0,h,'#feb868','#9e4b34','#6d3331'))
  const vignette=c.createRadialGradient(w*.5,h*.3,unit*.3,w*.5,h*.48,Math.max(w,h)*.7)
  vignette.addColorStop(0,'#51264000');vignette.addColorStop(1,'#3d19366f')
  rect(c,0,0,w,h,0,vignette)
  // A plant and pencil cup at the edges of wider desks.
  if(L.deviceX(0)>unit*.96){
    c.save();c.translate(L.deviceX(0)-unit*1.03,shelf);c.scale(unit/160,unit/160)
    for(let i=0;i<9;i++){
      const angle=(i-4)*.3
      c.save();c.translate(0,-26);c.rotate(angle)
      oval(c,0,-28-i%3*7,12,39,i%2?'#328275':'#255a55')
      rect(c,-1,-53,2,54,2,'#83ab73');c.restore()
    }
    rect(c,-31,-45,62,50,15,grad(c,-31,0,31,0,'#ad6053','#e8875c','#8d433c'))
    rect(c,-35,-49,70,13,5,'#f9986e');c.restore()
    c.save();c.translate(w-L.deviceX(0)+unit*1.04,shelf);c.scale(unit/160,unit/160)
    for(let i=0;i<3;i++){
      rect(c,-52+i*6,-12-i*15,93,15,4,['#4c3037','#366c71','#e16b40'][i])
      rect(c,-46+i*6,-9-i*15,86,9,2,'#ffe2a5')
    }
    rect(c,-25,-86,53,43,11,'#ffdec2');oval(c,1,-83,25,5,'#763922')
    c.beginPath();c.arc(29,-65,12,-1.87,1.85);line(c,'#f3caa4',7);c.restore()
  }
}

function lamp(c,t,on){
  if(on){
    c.save();c.scale(1,.4);glow(c,0,-22,142,'#ffeb8ba8');c.restore()
    glow(c,0,-77,126,'#ffbf5075')
  }
  oval(c,0,-7,47,12,'#6d3035');oval(c,0,-11,47,12,grad(c,-47,0,47,0,'#ab3e36','#fe7953','#a13835'))
  rect(c,-6,-95,12,84,5,grad(c,-6,0,6,0,...steel))
  oval(c,0,-89,20,24,on?'#fff6be':'#ada1a0')
  rect(c,-8,-158,16,14,5,'#7b3138')
  c.beginPath();c.moveTo(-68,-80);c.bezierCurveTo(-63,-175,63,-175,68,-80)
  c.fillStyle=grad(c,-67,-145,67,-95,'#b73232','#ff7147','#ff5630','#c32b34','#811e32');c.fill()
  c.beginPath();c.moveTo(-67,-81);c.bezierCurveTo(-41,-72,41,-72,67,-81);line(c,'#872032',10)
  oval(c,0,-80,68,8,on?'#ffdc80':'#442936')
  oval(c,0,-81,53,5,on?'#fffdd5':'#5d3743')
  oval(c,-32,-125,17,5,'#ffb38a',-.66)
  if(on){
    const cone=grad(c,0,-78,0,0,'#fff09cab','#ffef940a')
    path(c,[-63,-78,63,-78,89,-4,-89,-4],cone)
    glow(c,0,-72,48,'#fff496aa')
  }
  c.beginPath();c.moveTo(43,-76);c.lineTo(43,-44);line(c,'#4d3040',2)
  oval(c,43,-43,4,6,'#fff5b1')
}
function monitor(c,t,on){
  rect(c,-23,-28,46,24,3,grad(c,0,-28,0,-4,'#857274','#eed3ab'))
  rect(c,-50,-12,100,12,5,'#725760')
  rect(c,-50,-15,100,11,6,'#efdab3')
  rect(c,-86,-135,172,117,17,'#6c4950')
  rect(c,-86,-141,172,116,17,grad(c,-86,-141,72,-27,'#ffefc8','#edcba4','#c09b89'))
  rect(c,-77,-131,154,91,12,'#614457')
  rect(c,-74,-128,148,87,11,'#1e1d37')
  if(on){
    c.save();rect(c,-70,-125,140,80,8,grad(c,0,-125,0,-45,'#40317e','#aa6298','#ff9e87'));c.clip()
    oval(c,21,-86,19,19,'#ffdf8d')
    path(c,[-74,-97,-21,-74,8,-89,53,-61,77,-72,79,-36,-79,-40],'#81538e')
    path(c,[-74,-67,-21,-83,17,-63,49,-84,78,-73,78,-36,-74,-40],'#462e6a')
    rect(c,-71,-55,143,13,0,'#2e2450')
    // A tiny running cat on a pixel-art screensaver.
    for(let j=0;j<3;j++){
      const x=75-(j*58+t*46)%174
      rect(c,x,-65,6,12,1,'#57ba93')
      rect(c,x-5,-63,15,4,1,'#57ba93')
    }
    c.translate(-36,-56-24*Math.max(0,Math.sin(t*5)))
    rect(c,-12,-10,24,10,0,'#fff2d9');rect(c,4,-18,14,14,0,'#fff2d9')
    for(const x of [4,14])rect(c,x,-21,4,6,0,'#fff2d9')
    rect(c,13,-14,3,3,0,navy);rect(c,-16,-15,4,10,0,'#fff2d9')
    for(let i=0;i<2;i++)rect(c,-10+15*i+Math.sin(t*19+i*3)*3,-2,5,4,0,'#fff2d9')
    c.restore()
    for(let i=0;i<19;i++)rect(c,-67,-121+i*4,134,1,0,'#ffffff15')
  }
  path(c,[-65,-124,-3,-124,-43,-46,-65,-46],'#ffffff0c')
  for(let i=0;i<6;i++)rect(c,-68+i*6,-36,3,7,1,'#784d50')
  oval(c,62,-33,5,4,on?'#5affa5':'#6a4143')
}
function fan(c,t,on){
  rect(c,-45,-16,90,15,7,'#154457')
  rect(c,-45,-20,90,15,7,grad(c,-45,0,45,0,'#228087','#85d6bd','#137480'))
  rect(c,-12,-79,24,62,7,grad(c,-12,0,12,0,'#134d60','#62c5b5','#196675'))
  c.save();c.translate(0,-90)
  oval(c,0,0,70,70,'#17445a');oval(c,0,0,65,65,'#1c6871')
  c.save();c.rotate(t)
  for(let i=0;i<4;i++){
    c.rotate(tau/4)
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-6,-28,-46,-45,-10,-59)
    c.bezierCurveTo(38,-65,29,-3,0,0)
    c.fillStyle=grad(c,0,-61,0,0,'#b6f6d9','#56c5b4','#2a8e98');c.fill()
  }
  c.restore()
  for(let i=0;i<14;i++){
    c.rotate(tau/14)
    c.beginPath();c.moveTo(0,-65);c.lineTo(0,-15);line(c,'#d9fdea9a',1.5)
  }
  for(const r of [24,43,63,67]){
    c.beginPath();c.arc(0,0,r,0,tau);line(c,r>63?'#3fb8b2':'#a1e6d7c2',r>63?6:1.7)
  }
  oval(c,0,0,17,17,'#164554');oval(c,0,0,15,15,'#f0dbaf');oval(c,0,0,8,8,'#2d9c9c')
  c.restore()
  oval(c,31,-13,3,3,on?'#baffac':'#296572')
}
function radio(c,t,on){
  c.beginPath();c.moveTo(54,-78);c.lineTo(-13,-157);line(c,'#e2ccaa',4)
  oval(c,-13,-157,4,4,'#4b4053')
  c.beginPath();c.roundRect(-53,-126,106,48,9);line(c,navy,10)
  rect(c,-79,-102,158,100,14,'#632b33')
  rect(c,-79,-110,158,101,14,grad(c,-30,-110,50,-8,'#ffc255','#fc7541','#cc4939'))
  for(const x of [-47,47]){
    oval(c,x,-47,27,27,navy);oval(c,x,-47,23,23,'#49424e')
    oval(c,x,-47,13+(on?Math.sin(t*14)*2:0),13,'#231729')
    oval(c,x,-47,7,7,'#edd6aa')
  }
  rect(c,-68,-97,102,20,5,navy);for(let i=0;i<15;i++)rect(c,-63+i*6,-93,1,7,0,'#ecc586')
  rect(c,-6,-94,3,14,0,'#ff8867')
  for(let i=0;i<2;i++)oval(c,46+i*18,-87,8,8,'#ffe5bc')
  rect(c,-18,-62,36,31,3,navy)
  for(let i=0;i<5;i++){
    const bars=on?1+Math.floor(2.4*(1+Math.sin(t*9+i*7))):0
    for(let j=0;j<bars;j++)rect(c,-14+i*6,-38-j*4,4,3,.5,j===4?'#ff7955':'#55eca4')
  }
}
function toaster(c,t,on,ejected){
  for(const x of [-47,47])rect(c,x-10,-15,20,15,3,navy)
  rect(c,-65,-87,130,79,14,'#62374a')
  rect(c,-66,-95,132,78,19,grad(c,-66,-95,66,-18,'#e8a9ad','#ed7691','#bd4e71'))
  rect(c,-49,-91,98,11,5,'#4a2032')
  if(!ejected){
    const y=on?-115:-149
    rect(c,-38,y,76,-82-y,9,'#944224');rect(c,-45,y-5,90,28,13,'#b45c2d')
    rect(c,-39,y,78,21,9,'#fbd69a');rect(c,-32,y+8,64,-91-y,3,'#fbd69a')
    for(const x of [-15,15])oval(c,x,y+10,3,4,navy)
    c.beginPath();c.arc(0,y+11,5,0,Math.PI);line(c,navy,2)
  }
  rect(c,-50,-85,100,5,2,on?'#ffac5f':'#8e4e51')
  rect(c,41,-72,7,47,3,navy);rect(c,37,on?-38:-69,31,10,4,navy)
  oval(c,-35,-46,16,16,navy);oval(c,-35,-46,12,12,'#ffebcb')
  oval(c,15,-43,6,6,on?'#ffee72':'#7b344d')
}
const draw={Lamp:lamp,Fan:fan,Monitor:monitor,Radio:radio,Toaster:toaster}
export function device(c,name,x,y,unit,t,on,target,react,ejected=false){
  c.save();c.translate(x,y);c.scale(unit/180,unit/180)
  oval(c,0,-2,84,13,'#40162d50')
  rect(c,-8,-10,16,24,5,'#37253b')
  if(target){
    glow(c,0,-78,141,'#ffe79785')
    const top={Monitor:144,Lamp:158,Fan:160,Toaster:120,Radio:147}[name]
    c.save();c.translate(0,-top-12+3*Math.sin(t*3))
    path(c,[-21,-21,21,-21,0,4],navy)
    path(c,[-16,-19,16,-19,0,0],'#ffdf61')
    c.restore()
  }
  c.rotate(react)
  draw[name](c,t,on,ejected)
  c.restore()
}
