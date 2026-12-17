import {crossed} from './logic.js'
export const tau=Math.PI*2
export function rect(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
export function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
export function text(c,s,x,y,size,color='#fff',wt=800){c.font=wt+' '+size+'px N, sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y)}
function grad(c,x,y,X,Y,...colors){let a=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
export function desk(c,width,n,height=720){
 let seed=76,r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const top=(720-height)/2
 let car=n===7
 c.fillStyle=car?'#21262a':grad(c,-500,0,490,650,'#bc825b','#8c583c','#633b28');c.fillRect(-width/2,top,width,height)
 if(!car)for(let j=0;j<3600;j++){
   let y=top+r()*height,x=(r()-.7)*width
   c.strokeStyle=r()>.5?'#35100022':'#ffce8517';c.lineWidth=r()*1.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+200,y+9,x+270,y-10,x+300+r()*800,y+3);c.stroke()
 }
 c.save();c.rotate(-.055)
 c.shadowColor='#170805aa';c.shadowBlur=26;c.shadowOffsetY=10
 rect(c,-490,top-120,940,height+240,64,car?'#171d21':grad(c,-450,80,500,470,'#416761','#22443f','#102624'))
 c.shadowBlur=0;c.shadowOffsetY=0
 c.strokeStyle='#b4b38966';c.setLineDash([4,4]);c.lineWidth=1.5;c.beginPath();c.roundRect(-480,top-110,920,height+220,58);c.stroke()
 c.setLineDash([])
 const tile=document.createElement('canvas');tile.width=tile.height=220
 let b=tile.getContext('2d'),data=b.createImageData(220,220)
 for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=r()>.48?255:0;data.data[i+3]=r()*16}
 b.putImageData(data,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-480,top-110,920,height+220)
 c.restore()
 if(car){
  c.fillStyle=grad(c,-410,0,410,0,'#0b1013','#31383b','#141a1e','#32373a','#0b1013');c.fillRect(-width/2,top,width,height)
  for(let side of [-1,1]){
    c.save();c.scale(side,1)
    rect(c,224,-40,195,820,65,grad(c,224,0,419,0,'#1b2022','#151a1c','#393d40','#131618'))
    rect(c,207,-40,12,800,5,grad(c,207,0,219,0,'#676d70','#d7d8d5','#41464a'))
    for(let i=0;i<2;i++){
      dot(c,325,174+i*352,86,'#686f74');dot(c,325,174+i*352,82,'#080a0c');dot(c,325,174+i*352,63,'#171b1e')
    }
    for(let i=0;i<38;i++)rect(c,444,i*20,3,11,1,'#ae5839')
    c.restore()
  }
  rect(c,275,400,100,195,40,grad(c,275,0,375,0,'#676e72','#e6e6e6','#4c555b'))
  rect(c,283,403,84,185,37,'#101419')
  for(let i=0;i<4;i++)text(c,'PRND'[i],325,442+39*i,20,i===3?'#77efc1':'#949a9a')
  text(c,'D    •    48 km/h',0,32,16,'#b3d6d2')
  return
 }
 c.save();c.translate(-480,255);c.rotate(-.24)
 c.shadowColor='#0009';c.shadowBlur=26;c.shadowOffsetY=16
 rect(c,-186,-213,336,438,17,'#171716');c.shadowBlur=0;c.shadowOffsetY=0
 rect(c,-185,-215,332,430,14,'#decdae');rect(c,-186,-220,332,430,14,grad(c,-171,-215,120,200,'#d17b47','#ae4a25','#87341e'))
 c.save()
 c.beginPath();c.roundRect(-185,-218,330,425,14);c.clip()
 c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-186,-220,332,430)
 c.strokeStyle='#ffd7a875';c.lineWidth=1.4;c.setLineDash([4,4]);c.beginPath();c.roundRect(-177,-211,314,411,10);c.stroke();c.setLineDash([])
 c.translate(-44,-48);c.strokeStyle='#f9cd84';c.lineWidth=2
 c.beginPath();c.arc(0,0,47,0,tau);c.stroke();c.clip()
 dot(c,7,-18,11,'#f9cd84')
 c.beginPath();c.moveTo(-52,26);c.lineTo(-17,-12);c.lineTo(20,29);c.moveTo(-7,0);c.lineTo(24,-15);c.lineTo(53,13);c.stroke()
 for(let i=0;i<3;i++)rect(c,-39,24+i*6,78,1.6,1,'#f9cd84')
 c.restore()
 rect(c,84,-220,17,430,3,grad(c,84,0,101,0,'#251f1c','#3a3026','#1c1716'))
 c.translate(186,-24);c.rotate(.12);c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetX=7
 rect(c,-9,-154,18,287,7,grad(c,-9,0,9,0,'#111','#454547','#191919','#0c0c0d'));c.shadowBlur=c.shadowOffsetX=0
 rect(c,-9,-53,18,5,1,'#deb267');rect(c,-3,-155,6,79,3,'#cd9f53')
 c.fillStyle='#cba970';c.beginPath();c.moveTo(-9,130);c.lineTo(0,162);c.lineTo(9,130);c.fill();c.restore()
 c.save();c.translate(442,185);c.rotate(.43);c.shadowColor='#0008';c.shadowBlur=36;c.shadowOffsetY=24
 dot(c,0,0,121,'#a89379');c.shadowBlur=c.shadowOffsetY=0
 rect(c,87,-24,89,48,22,'#e8dccb');dot(c,0,0,117,grad(c,-97,-80,104,73,'#fff9e9','#b5a591'))
 dot(c,0,0,106,'#847061');const coffee=c.createRadialGradient(34,44,21,0,3,104)
 coffee.addColorStop(0,'#713a1f');coffee.addColorStop(.8,'#2c160d');coffee.addColorStop(.94,'#5a2c13');coffee.addColorStop(1,'#c78146')
 dot(c,1,3,103,coffee)
 c.beginPath();c.arc(1,3,95,3.38,4.36);c.strokeStyle='#ffdfbe66';c.lineWidth=3;c.stroke()
 c.beginPath();c.arc(1,3,90,3.65,4.15);c.strokeStyle='#fff0d624';c.lineWidth=7;c.stroke()
 for(let i=0;i<640;i++){let a=r()*tau,l=101-r()*r()*12;dot(c,l*Math.cos(a),l*Math.sin(a)+3,r()*2,'#edbf7966')}
 c.restore()
 c.save();c.translate(366,525);c.rotate(.25);c.shadowColor='#0009';c.shadowBlur=20;c.shadowOffsetY=16
 rect(c,-80,-58,160,121,39,'#95928d');c.shadowBlur=c.shadowOffsetY=0
 rect(c,-80,-65,160,120,39,grad(c,-50,-58,0,61,'#fffef9','#e8e6dc','#adada6'))
 rect(c,-79,-19,158,3,1,'#8b8983');dot(c,0,-1,4,'#8b8e84');dot(c,0,-1,2.2,'#72d784')
 c.beginPath();c.roundRect(-78,-63,156,115,37);c.strokeStyle='#fffff688';c.lineWidth=2;c.stroke();c.restore()
 const light=c.createLinearGradient(-370,-200,490,690)
 for(const [stop,color] of [[0,'#ffc58642'],[.25,'#ffcf8017'],[.26,'#120d200d'],[.31,'#120d2015'],[.325,'#ffd59510'],[.60,'#ffbe6312'],[.615,'#00081519'],[1,'#00091546']])light.addColorStop(stop,color)
 c.fillStyle=light;c.fillRect(-width/2,top,width,height)
 const v=c.createRadialGradient(0,330,145,0,320,Math.max(width*.54,540));v.addColorStop(0,'#05090800');v.addColorStop(1,'#02060999');c.fillStyle=v;c.fillRect(-width/2,top,width,height)
}
// The lock screen is drawn only on state changes and is shared by both renderers.
export function display(c,g){
 const charged=g.phase==='won'||(g.lock&&g.n!==5)
 const off=g.phase==='lost'
 c.save();c.scale(3,3)
 c.fillStyle=off?'#06080b':charged?
  grad(c,0,0,0,317,'#061831','#075357','#29b78d','#e2ffad'):
  grad(c,0,0,0,301,'#100e2a','#412041','#bd3850','#fc7241','#ffcf74')
 c.fillRect(0,0,182,376)
 if(off){c.restore();return}
 let seed=597
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 for(let i=0;i<58;i++)dot(c,random()*182,24+random()*150,.22+random()*.61,'#ffffffe0')
 const aura=c.createRadialGradient(90,264,18,90,264,99)
 aura.addColorStop(0,'#fff9bacc');aura.addColorStop(1,'#fff3a800')
 c.fillStyle=aura;c.fillRect(0,163,182,200);dot(c,91,263,25,'#fffac4')
 // Reflected light between the ridgelines.
 c.fillStyle=charged?'#72d4b0':'#ff9962';c.fillRect(0,286,182,90)
 for(let j=0;j<60;j++)rect(c,91+(random()-.5)*(j+12),286+j*1.6,random()*23-11,1.4,.6,'#fff9c2c0')
 const hills=charged?['#248478','#125d5d','#123e48','#0b2130']:['#cb543d','#93304a','#501c3b','#210f2b']
 for(let layer=0;layer<4;layer++){
  for(const side of [-1,1]){
   c.save();c.translate(91,0);c.scale(side,1)
   const start=[4,18,32,47][layer]+(side>0?6:-6), base=287+layer*16
   c.beginPath();c.moveTo(start,base)
   let dz=0
   for(let x=start;x<=96;x+=2){
    dz=dz*.86+(random()-.5)*6
    const y=base-(x-start)*(.53+layer*.09)+dz+Math.sin(x*.105+side*layer)*5
    c.lineTo(x,y)
    if(layer>=2&&x>start+9){
      const h=3+random()*(layer===3?32:14)
      c.lineTo(x+1,y-h);c.lineTo(x+3,y)
    }
   }
   c.lineTo(96,382);c.lineTo(76,382);c.lineTo(start+24,base+9);c.closePath();c.fillStyle=hills[layer];c.fill();c.restore()
  }
 }
 c.fillStyle=grad(c,0,312,0,376,'#100f1b00','#0c1024ee');c.fillRect(0,312,182,64)
 rect(c,64,7,54,14,8,'#050507');dot(c,109,14,3,'#161928')
 text(c,'9:41',29,18,9)
 for(let i=0;i<4;i++)rect(c,133+3*i,18-i*2,2,2+i*2,1,'white')
 rect(c,150,10,16,9,2,'#fffd');rect(c,151,11,14,7,1,'#241b32')
 rect(c,152,12,3,5,1,charged?'#56ffc4':'#ff5656')
 text(c,charged?'Charging':g.n===5&&g.lock?'Loose contact':'Low Battery',91,81,16)
 c.save();c.translate(91,157)
 c.font='900 76px N, sans-serif'
 const digit=charged?'2':'1',w=c.measureText(digit).width
 c.fillStyle='#fff';c.textAlign='left';c.fillText(digit,-(w+37)/2,0)
 c.font='900 40px N, sans-serif';c.fillText('%',(w-37)/2,-3)
 c.restore()
 rect(c,61,176,58,29,7,'#fff');rect(c,63,178,54,25,5,'#271529');rect(c,120,185,3,11,1.5,'#fffd')
 rect(c,66,181,charged?48:6,19,3,charged?'#5af4ae':'#ff453e')
 if(charged){
   c.fillStyle='#0d503d';c.beginPath();c.moveTo(93,180);c.lineTo(83,192);c.lineTo(90,192);c.lineTo(88,201);c.lineTo(98,188);c.lineTo(91,188);c.fill()
 }
 rect(c,61,364,60,3,2,'#fff')
 c.fillStyle=grad(c,10,0,150,160,'#ffffff15','#fff0');c.fillRect(0,0,182,376)
 c.restore()
}
export function fallback(c,g,img,hide){
 const {x,y}=g.phone
 rect(c,x-98,y-354,196,363,32,grad(c,x-98,0,x+98,0,'#797a80','#eeedee','#999b9a','#fff','#6c6e76'))
 rect(c,x-97,y-358,194,354,32,'#080a0f')
 c.save();c.beginPath();c.roundRect(x-91,y-352,182,342,27);c.clip();c.drawImage(img,x-91,y-352,182,342);c.restore()
 rect(c,x-16,y-3,32,9,4,'#070708')
 for(let i=0;i<5;i++)for(let j of [-1,1])dot(c,x+j*(33+i*7),y+1,2,'#18191b')
 if(hide)return
 c.save();c.translate(g.plug.x,g.plug.y-(g.lock?16:0));c.rotate(-g.angle)
 rect(c,-12,0,24,26,3,grad(c,-12,0,12,0,'#71757b','#e9ebec','#9ba0a7'))
 rect(c,-9,61,18,29,4,'#cdcdca')
 rect(c,-19,19,38,53,6,grad(c,-19,0,19,0,'#cecfc9','#fff','#fafafa','#bbbcb6'));text(c,'ϟ',0,51,20,'#a4a5a3');c.restore()
}
export function cable(c,g,sway=0,bottom=762){
 const {x,y}=g.plug,a=g.angle,sx=x+Math.sin(a)*70,sy=y+Math.cos(a)*70-(g.lock?16:0)
 const end=g.anchor
 const stroke=(color,w)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 c.save();c.lineCap='round';c.lineJoin='round'
 function cord(){
  c.shadowColor='#0009';c.shadowBlur=9;c.shadowOffsetY=6;stroke('#838581',13);c.shadowBlur=c.shadowOffsetY=0;stroke('#e2e1db',11);stroke('#fffefa',6)
 }
 if(g.n===3&&!g.solved){
  const pts=g.path,bad=crossed(pts)
  for(let i=0;i<pts.length-1;i++){
    c.beginPath();c.moveTo(pts[i].x,pts[i].y);c.lineTo(pts[i+1].x,pts[i+1].y);cord()
    if(bad.has(i))stroke('#ff7153',5)
  }
  for(let p of g.nodes){dot(c,p.x,p.y+3,22,'#130e07aa');dot(c,p.x,p.y,20,grad(c,p.x,p.y-20,p.x,p.y+20,'#fff1b9','#ffbd40','#945a0b'));dot(c,p.x,p.y,10,'#63400f');dot(c,p.x,p.y+2,8,'#172921')}
 }else{
 c.beginPath();c.moveTo(sx,sy)
 if(g.n===2)c.quadraticCurveTo(sx,sy+55,end.x,end.y)
 else if(g.n===4&&g.power)c.bezierCurveTo(sx,sy+145,-4,640,end.x,end.y)
 else c.bezierCurveTo(sx+Math.sin(a)*100,sy+129,end.x+36+sway,595,end.x,762)
 if(g.n!==2&&g.n!==4&&bottom>762)c.lineTo(end.x,bottom)
 cord()
 }
 c.restore()
}
