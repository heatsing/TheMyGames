import {crossed} from './logic.js'
export const tau=Math.PI*2
export function rect(c,x,y,w,h,r,color){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()}
export function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()}
export function text(c,s,x,y,size,color='#fff',wt=800){c.font=wt+' '+size+'px N, sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,y)}
function grad(c,x,y,X,Y,...colors){let a=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
export function desk(c,width,n){
 let seed=76,r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let car=n===7
 c.fillStyle=car?'#21262a':grad(c,-500,0,490,650,'#bc825b','#8c583c','#633b28');c.fillRect(-width/2,0,width,720)
 if(!car)for(let j=0;j<3600;j++){
   let y=r()*720,x=(r()-.7)*width
   c.strokeStyle=r()>.5?'#35100022':'#ffce8517';c.lineWidth=r()*1.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+200,y+9,x+270,y-10,x+300+r()*800,y+3);c.stroke()
 }
 c.save();c.rotate(-.055)
 c.shadowColor='#170805aa';c.shadowBlur=26;c.shadowOffsetY=10
 rect(c,-490,-90,940,930,64,car?'#171d21':grad(c,-450,80,500,470,'#425553','#273937','#132423'))
 c.shadowBlur=0;c.shadowOffsetY=0
 c.strokeStyle='#b4b38966';c.setLineDash([4,4]);c.lineWidth=1.5;c.beginPath();c.roundRect(-480,-80,920,910,58);c.stroke()
 c.setLineDash([])
 const tile=document.createElement('canvas');tile.width=tile.height=220
 let b=tile.getContext('2d'),data=b.createImageData(220,220)
 for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=r()>.48?255:0;data.data[i+3]=r()*16}
 b.putImageData(data,0,0);c.fillStyle=c.createPattern(tile,'repeat');c.fillRect(-480,-80,920,910)
 c.restore()
 if(car){
  c.fillStyle=grad(c,-410,0,410,0,'#0b1013','#31383b','#141a1e','#32373a','#0b1013');c.fillRect(-width/2,0,width,720)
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
 rect(c,-185,-215,332,430,14,'#decdae');rect(c,-186,-220,332,430,14,'#c6652d')
 rect(c,84,-220,17,430,3,grad(c,84,0,101,0,'#251f1c','#3a3026','#1c1716'))
 c.translate(186,-24);c.rotate(.12);c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetX=7
 rect(c,-9,-154,18,287,7,grad(c,-9,0,9,0,'#111','#454547','#191919','#0c0c0d'));c.shadowBlur=c.shadowOffsetX=0
 rect(c,-9,-53,18,5,1,'#deb267');rect(c,-3,-155,6,79,3,'#cd9f53')
 c.fillStyle='#cba970';c.beginPath();c.moveTo(-9,130);c.lineTo(0,162);c.lineTo(9,130);c.fill();c.restore()
 c.save();c.translate(442,185);c.rotate(.43);c.shadowColor='#0008';c.shadowBlur=36;c.shadowOffsetY=24
 dot(c,0,0,121,'#a89379');c.shadowBlur=c.shadowOffsetY=0
 rect(c,87,-24,89,48,22,'#e8dccb');dot(c,0,0,117,grad(c,-97,-80,104,73,'#fff9e9','#b5a591'))
 dot(c,0,0,106,'#847061');dot(c,1,3,103,grad(c,-88,-70,62,76,'#251510','#61301c','#27130d'))
 for(let i=0;i<640;i++){let a=r()*tau,l=101-r()*r()*12;dot(c,l*Math.cos(a),l*Math.sin(a)+3,r()*2,'#edbf7966')}
 c.restore()
 c.save();c.translate(366,525);c.rotate(.25);c.shadowColor='#0009';c.shadowBlur=20;c.shadowOffsetY=16
 rect(c,-80,-58,160,121,39,'#95928d');c.shadowBlur=c.shadowOffsetY=0
 rect(c,-80,-65,160,120,39,grad(c,-50,-58,0,61,'#fffef9','#e8e6dc','#adada6'))
 rect(c,-79,-19,158,3,1,'#8b8983');dot(c,0,-1,3,'#73aa61');c.restore()
 const v=c.createRadialGradient(0,330,145,0,320,Math.max(width*.54,540));v.addColorStop(0,'#05090800');v.addColorStop(1,'#02060999');c.fillStyle=v;c.fillRect(-width/2,0,width,720)
}
export function display(c,g){
 const charged=g.lock&&g.n!==5||g.phase==='won',off=g.phase==='lost'
 c.save();c.scale(3,3);c.fillStyle=off?'#08090a':grad(c,8,0,162,380,'#121427','#361a30','#b93b39','#fa9153');c.fillRect(0,0,182,376)
 if(!off){
 for(let j=0;j<5;j++){
 c.beginPath();c.moveTo(-10,182+j*34);c.bezierCurveTo(75,315+j*21,120,128+j*43,192,213+j*34);c.lineTo(190,390);c.lineTo(-5,390);c.fillStyle=grad(c,0,175+j*33,100,340+j*20,'#ffbc7855','#46031c90');c.fill()
 }
 rect(c,64,7,54,14,8,'#050507');dot(c,109,14,3,'#161928')
 text(c,'9:41',29,18,9)
 for(let i=0;i<4;i++)rect(c,133+3*i,18-i*2,2,2+i*2,1,'white')
 rect(c,150,10,16,9,2,'white');rect(c,151,11,14,7,1,'#26132a');rect(c,152,12,3,5,1,'#ff5548')
 text(c,charged?'Charging':'Low Battery',91,98,15)
 text(c,charged?'2%':'1%',91,170,62)
 rect(c,44,195,90,44,10,'#fff9');rect(c,47,198,84,38,7,'#211321');rect(c,136,209,5,16,2,'#fff9')
 rect(c,50,201,charged?15:8,32,4,charged?'#5cec93':'#ff3939')
 text(c,charged?'Connected':'Power needed',91,266,12,'#ffebdc')
 rect(c,61,364,60,3,2,'white')
 c.fillStyle=grad(c,0,0,140,220,'#fff3','#fff0');c.fillRect(0,0,182,376)
 }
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
export function cable(c,g){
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
  for(let p of g.nodes){dot(c,p.x,p.y,19,'#221b14');dot(c,p.x,p.y,16,'#ffc65c');dot(c,p.x,p.y,8,'#624825')}
 }else{
 c.beginPath();c.moveTo(sx,sy)
 if(g.n===2)c.quadraticCurveTo(sx,sy+55,end.x,end.y)
 else if(g.n===4&&g.power)c.bezierCurveTo(sx,sy+145,-4,640,end.x,end.y)
 else c.bezierCurveTo(sx+Math.sin(a)*100,sy+129,end.x+36,595,end.x,762)
 cord()
 }
 c.restore()
}
