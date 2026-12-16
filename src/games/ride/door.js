import {names} from './city.js'
// Doorway close-up. Coordinates are relative to the customer's chest, in the
// same space as the food parcel and payment. The room stays still as they move.
const people = [
  // Skin in shade, midtone, highlight, hair, shirt, style
  ['#984e3a','#e49c72','#ffd9a8','#422628','#307974',1],
  ['#703725','#ac6741','#edb578','#281d20','#476083',2],
  ['#a76049','#efa985','#ffe5c0','#623629','#9c5040',0],
  ['#6a3125','#aa6044','#de9465','#261b20','#bf7935',3],
  ['#a55538','#d98b62','#ffcea4','#342220','#346785',0],
  ['#9b4c39','#ec9b77','#ffd4a5','#a15c32','#774f73',2],
  ['#8e4430','#d88c60','#ffd49a','#20232a','#496555',0],
  ['#88412c','#ce7752','#f5bc80','#301e24','#9d4b38',1]
]
const {sin,cos,PI}=Math
function brushes(c){
 const stops=(g,a)=>{a.forEach((s,i)=>g.addColorStop(i/(a.length-1),s));return g}
 const grad=(x,y,u,v,...a)=>stops(c.createLinearGradient(x,y,u,v),a)
 const light=(x,y,r,...a)=>stops(c.createRadialGradient(x,y,0,x,y,r),a)
 function rect(x,y,w,h,col,r=0){
  c.fillStyle=col
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)
 }
 function oval(x,y,w,h,col,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fillStyle=col;c.fill()
 }
 // Each segment is a line, a quadratic or a cubic, identified by its length.
 function path(col,thickness,start,...segments){
  c.beginPath();c.moveTo(...start)
  for(const p of segments){
   if(p.length===2)c.lineTo(...p)
   else if(p.length===4)c.quadraticCurveTo(...p)
   else c.bezierCurveTo(...p)
  }
  if(thickness){c.strokeStyle=col;c.lineWidth=thickness;c.stroke()}
  else{c.closePath();c.fillStyle=col;c.fill()}
 }
 return {rect,oval,path,grad,light}
}
function room(c,b,w,h,n){
 const {rect,oval,path,grad,light}=b
 const side=w/2+1,top=-h*.49-1
 rect(-side,top,w+2,h+2,grad(0,-290,0,315,'#112431','#3c5658','#223b41','#101f27'))
 for(let i=-Math.ceil(side/62);i<=side/62;i++){
  rect(i*62,top,2,h+2,'#0d1b254d');rect(i*62+2,top,.8,h+2,'#fff9cf21')
 }
 for(let i of [-1,1]){
  c.save();c.scale(i,1)
  // Mouldings and frosted corridor sconces
  rect(166,68,side,8,'#11252b');rect(166,66,side,3,'#79908b')
  for(let x=181;x<side;x+=124){
   rect(x,88,110,240,'#10232c',3);rect(x+2,90,107,236,'#476162',2)
   rect(x+5,92,100,232,'#1f3439',2)
  }
  oval(268,-70,171,245,light(268,-70,168,'#ffda8fd4','#ffb74b59','#ff944600'))
  rect(248,-115,40,85,'#19262a',5)
  rect(253,-121,30,81,grad(253,0,283,0,'#ae7443','#ffde93','#774524'),4)
  rect(255,-115,26,69,grad(255,0,281,0,'#f2b971','#fffde8','#ffd893'),8)
  for(let y of [-111,-54])rect(252,y,32,3,'#b67939')
  c.restore()
 }
 // Carved surround with light catching the inset edges
 rect(-175,-235,350,810,'#0e1a23cc',3)
 rect(-170,-230,340,800,'#91684c')
 rect(-168,-227,336,794,'#43302a')
 rect(-162,-221,324,790,'#281d20')
 rect(-160,-220,320,788,'#c69769')
 rect(-158,-218,316,786,'#51342b')
 c.save();c.beginPath();c.rect(-147,-209,294,740);c.clip()
 rect(-147,-209,294,740,grad(-147,-209,165,244,'#663b30','#edb56f','#885646','#3e272a'))
 path('#63382987',0,[-147,-209],[147,-209],[85,-114],[-106,-114])
 path('#f9d3894d',0,[-147,-209],[-106,-114],[-106,150],[-147,385])
 rect(-106,-115,193,277,grad(0,-114,0,160,'#97533c','#efb677','#b5774c'))
 rect(-147,152,294,411,grad(0,152,0,526,'#543127','#c28356','#693c2d'))
 for(let i=-8;i<=8;i++)path('#3c211f77',1.2,[i*18,152],[i*65,526])
 for(let y=0;y<11;y++)rect(-147,152+y*y*3,300,1,'#4f2f2466')
 // Back wall print, a sideboard and its lamp
 rect(-98,-87,60,83,'#694634')
 rect(-96,-85,56,78,'#ffe5b6')
 rect(-91,-80,46,67,'#567c73')
 oval(-79,-62,9,9,'#f5b056')
 path('#976549',0,[-91,-35],[-75,-55,-45,-43],[-45,-13],[-91,-13])
 path('#223d48',0,[-91,-26],[-72,-21,-45,-38],[-45,-13],[-91,-13])
 rect(-146,50,116,112,'#4d2c25');rect(-146,44,118,7,'#905235')
 for(let i=0;i<3;i++){
  rect(-144,55+34*i,108,28,'#794633')
  rect(-100,61+34*i,18,3,'#c2945d')
 }
 oval(-114,-11,76,76,light(-114,-11,76,'#fff1b6','#ffe28491','#f9cd6100'))
 rect(-118,-17,6,57,'#694124')
 oval(-115,41,23,3,'#46352a')
 path(grad(-141,0,-86,0,'#efac56','#ffefb6','#f9d084'),0,[-134,-41],[-98,-41],[-88,-5],[-144,-5])
 oval(-116,-5,28,2,'#fff8cf')
 // Brass pendant
 rect(16,-209,2,43,'#573725')
 oval(17,-152,88,88,light(17,-152,88,'#ffda91bb','#fed88000'))
 oval(17,-145,10,10,'#fff1a2')
 path(grad(-18,0,54,0,'#692f1c','#cd8142','#885029'),0,[-17,-145],[-13,-177,47,-177,51,-145])
 rect(-18,-147,70,3,'#e5ae5b',2)
 // Partly open oak door, its brass latch and lock
 path(grad(89,0,147,0,'#704331','#a86338','#603725'),0,[88,-159],[150,-213],[150,524],[88,375])
 for(let i=0;i<20;i++){
  const x=90+i*3
  path(i%3?'#31160e2a':'#ffcc8324',1,[x,-158-i*2.7],[x+sin(i)*6,40,x-sin(i)*5,180,x,399])
 }
 for(let y of [-130,70]){
  const dy=y<0?-26:37
  path('#512a1e',0,[96,y],[139,y+dy],[139,y+dy+185],[96,y+137])
  path('#8f5332',0,[99,y+7],[137,y+dy+7],[137,y+dy+174],[99,y+133])
 }
 rect(84,-157,6,530,'#392622');rect(89,-157,2,530,'#f3b76e')
 rect(94,15,17,55,'#51291e',3)
 rect(95,15,15,51,grad(95,0,110,0,'#82512b','#ecbc69','#724323'),3)
 oval(103,36,10,13,light(100,32,15,'#fff1b1','#c59653','#633e2b'))
 rect(99,34,31,7,grad(0,34,0,41,'#ffe2a0','#c19952','#613c27'),3)
 c.restore()
 rect(-154,-211,7,750,grad(-154,0,-147,0,'#74432c','#dea566'))
 rect(147,-211,7,750,grad(147,0,154,0,'#f5c47c','#743624'))
 // Apartment plaque above the bell
 rect(-219,-61,63,43,'#0f1f2466',6)
 rect(-216,-65,60,42,grad(-207,-65,-188,-15,'#f7d694','#a57a44','#523d2a'),5)
 rect(-213,-62,54,36,'#162831',4)
 c.font='bold 20px N, sans-serif';c.fillStyle='#ffe1a5';c.textAlign='center';c.fillText(String(n),-186,-36)
 rect(-194,-10,18,32,'#152327',6);oval(-185,7,6,6,'#deb778');oval(-185,7,4,4,'#835735')
 // Silhouette of a hallway palm
 for(let i=0;i<14;i++){
  const x=351+sin(i*2.7)*99,y=196-i*17
  path('#152d2a',3,[345,305],[334,y+38,x,y])
  path(grad(x-11,y+52,x,y-36,'#112328','#2b5444','#617653'),0,[x,y+42],[x-39,y+14,x-9,y-40,x+28*sin(i),y-67],[x+25,y-13,x+24,y+3,x,y+42])
 }
 path(grad(278,0,399,0,'#321f25','#9b5437','#4c292b'),0,[276,239],[401,239],[388,383],[300,383])
 rect(270,225,138,19,'#935330',5)
}
function person(c,b,o,t,payment,age){
 const {rect,oval,path,grad,light}=b
 const index=Math.max(0,names.indexOf(o.client))
 const [dark,skin,lightSkin,hair,cloth,style]=people[index]
 const breath=1.6*sin(t*2.5),lean=sin(t*1.4)*1.7
 const long=style===1||style===3
 c.save();c.translate(0,breath*.35)
 path(grad(-70,0,70,0,'#121820','#324053','#13202d','#314150','#161f2a'),0,[-71,205],[71,205],[81,353],[74,539],[19,539],[0,293],[-17,539],[-79,539],[-83,372])
 for(const sign of [-1,1]){
  c.save();c.scale(sign,1)
  path('#76889155',2,[68,226],[60,258,40,255])
  path('#00020e35',0,[4,281],[64,267],[19,282],[48,291])
  path('#151c27',0,[11,536],[22,464],[77,460],[95,538])
  c.restore()
 }
 if(long)oval(0,-64,68,96,hair)
 c.translate(0,breath*.65)
 const torso=grad(-100,0,98,0,'#111925',cloth,cloth,'#1b2830')
 path(torso,0,[-88,16],[-75,-6,-42,-4,-22,-23],[22,-23],[42,-4,75,-6,88,16],[71,84],[79,208],[69,215],[74,236],[6,242,-60,240,-78,231],[-75,209],[-81,205],[-69,108])
 path(light(-27,19,164,'#fff7bc38','#faefb100'),0,[-87,17],[0,-31],[84,14],[78,174],[-69,161])
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  path('#0413274a',0,[79,21],[74,79],[63,97],[36,67],[69,83])
  path('#0b11213f',0,[67,87],[82,158],[16,172],[55,157],[40,161],[66,145])
  path('#10132647',0,[74,201],[19,212],[71,208],[35,225],[72,216])
  path('#fff1ae27',2,[42,0],[69,6],[81,12])
  c.restore()
 }
 path('#101524',0,[-39,-10],[-26,30,24,30,39,-10],[26,-22],[-28,-22])
 path('#f7dca542',2,[-40,-7],[-24,32,27,32,40,-7])
 path(grad(-28,-10,30,0,dark,skin,skin,dark),0,[-24,-48],[-23,-22,-31,-11],[-23,13,18,21,31,-11],[24,-26,23,-53])
 path('#59242588',0,[-25,-36],[-22,-6,0,4],[18,-3,25,-21],[24,-38])
 // Head turns slightly to meet the rider
 c.save();c.translate(lean,-79+.52*breath+(payment?Math.sin(Math.min(1,age/.6)*PI)*4:0));c.rotate(.028*sin(t*1.15))
 if(style===3)oval(25,-57,32,24,light(19,-79,44,'#5d392e',hair,'#1f1a21'))
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  oval(43,4,10,17,grad(36,0,54,0,dark,skin,lightSkin),.15)
  oval(46,4,4,10,dark,.25)
  oval(43,8,4,5,skin)
  if(long)oval(46,18,2.9,3.2,'#ffda87')
  c.restore()
 }
 const chin=long?31:35
 const shape=[[-44,-15],[-45,-54,44,-60,44,-17],[44,7,chin+6,33,chin-6,42],[8,62,-8,62,-chin+6,42],[-chin-5,33,-45,7,-44,-15]]
 path(light(-17,-15,80,lightSkin,skin,skin,dark),0,...shape)
 c.save();c.clip()
 oval(0,8,56,56,grad(-42,0,44,0,'#ffb8576b','#ffdfab00','#62251c30'))
 for(let s of [-1,1]){
  c.save();c.scale(s,1)
  oval(23,16,20,14,light(22,16,20,'#de59404a','#ba473300'))
  oval(17,-5,17,14,light(19,-9,16,'#5b201b53','#5b211e00'))
  path('#ffe8b244',1.3,[9,3],[16,9,27,4])
  // Almond-shaped lids and catchlights
  const eyeT=(t+index*.5)%4.1
  const blink=Math.max(.05,Math.min(1,Math.abs(eyeT-1.2)*17))
  c.save();c.translate(18,-1);c.scale(1,blink)
  path('#ffebd2',0,[-10,1],[-3,-6,6,-6,11,0],[3,6,-6,5,-10,1])
  oval(-.2,-.4,4.6,4.4,'#52382c');oval(-.2,-.5,3,3.8,'#181821')
  oval(-1.6*s,-2,1.25,1.25,'#fffbec')
  path('#321c21',1.9,[-10,1],[-3,-6,6,-6,11,0],[long?13:11,-1])
  c.restore()
  path('#72362780',.8,[9,-5],[15,-11,24,-9,27,-6])
  path(hair,0,[7,-13],[19,-19,26,-17,33,-11],[26,-14,21,-14,10,-9],[7,-10])
  c.restore()
 }
 path('#85372d55',0,[3,-5],[5,10,10,16],[6,21,-4,20,-9,16],[0,18,4,15])
 path('#ffebbf7a',1.9,[-2,3],[-4,15,-6,15])
 for(let x of [-5,5])oval(x,17,2.4,.9,'#6e2d24af')
 if(index===4||index===1){
  path(hair+'8a',0,[-44,2],[-28,30,-21,26],[-7,23,6,23,20,26],[32,30,45,0],[46,65],[-43,65])
 }
 oval(0,40,15,6,light(0,40,14,'#802d2538','#72322600'))
 const smile=payment?22:18
 path('#8a3c35',0,[-smile,26],[0,31,smile,26],[2,43,-12,36,-smile,26])
 path('#fff3d9',0,[-smile+2,27],[0,31,smile-2,27],[0,37,-smile+2,27])
 path('#ffc6a399',1.5,[-6,35],[0,37,7,34])
 c.restore()
 // Hair and fringe
 const strands=light(-21,-55,69,'#ffffff2d','#fff3bc00')
 const fringe=long?[[-45,8],[-62,-21,-43,-65,-11,-63],[22,-73,56,-53,49,2],[32,-8,18,-30,8,-40],[-3,-27,-34,-22,-45,8]]:
 [[-44,9],[-49,-7,-56,-43,-29,-53],[-12,-60,7,-69,26,-62],[63,-52,46,-12,43,7],[37,-15,33,-24,29,-31],[9,-21,-17,-18,-30,-26],[-39,-20,-35,-7,-44,9]]
 path(hair,0,...fringe)
 if(style===2)for(let i=0;i<16;i++){
  const a=i/15*PI
  oval(cos(a)*42,-26-sin(a)*28,10+sin(i*3)*2,13,hair)
 }
 path(strands,0,...fringe)
 for(let i=0;i<7;i++){
  const y=-53+i*3
  path('#f3b67720',1,[-38,y+17],[0,y+3,15,y-16,38,y+7])
 }
 if(index===0||index===5){
  for(let x of [-34,3]){
   rect(x,-10,31,21,'#78dafa20',8)
   c.strokeStyle='#342c2b';c.lineWidth=2.4;c.stroke()
   path('#ffffff52',1.5,[x+5,-4],[x+10,-7],[x+17,-7])
  }
  path('#342c2b',2,[-3,-2],[0,-4,3,-2])
 }
 c.restore()
 // Sleeves, cuffs and open hands with individual fingers
 for(let sign of [-1,1]){
  c.save();c.scale(sign,1)
  const reach=(payment&&sign>0?-22:0)+sin(t*2+sign)*1.8
  path(grad(63,40,129,17,'#17252c',cloth,cloth,'#f4c481'),0,[67,14],[83,-5,99,19,105,44],[118,77,144,134,112,142],[83,157,66,125,73,84])
  path('#10162357',0,[101,36],[83,70],[82,56])
  path('#10172566',0,[112,82],[128,123,110,141],[76,132],[96,91])
  c.translate(0,reach)
  path(grad(65,66,119,124,'#ffc58a',cloth,cloth,'#16252b'),0,[69,74],[110,92],[131,119,120,140,104,144],[79,152,60,128,57,99])
  path('#1323386b',0,[63,108],[99,115],[88,119],[104,130],[75,122])
  oval(81,90,31,23,grad(71,67,86,114,cloth,'#101920'),-.43)
  oval(77,85,26,19,'#17212a',-.4)
  path(grad(60,42,86,101,lightSkin,skin,dark),0,[42,56],[46,81,61,80,64,96],[72,105,94,96,98,86],[99,75,94,54,86,47],[64,41])
  for(let i=3;i>=0;i--){
   const y=44+i*7.5,x=31+Math.abs(i-1)*4+i*1.7
   path(grad(x,y-5,x,y+8,lightSkin,skin,skin,dark),0,[69,y],[x+14,y+1,x+9,y-5],[x-1,y-11,x-6,y+1,x+4,y+5],[x+12,y+11,62,y+10,71,y+9])
   oval(x+4,y+1,4.6,2.4,'#ffe4be75',.46)
  }
  path(grad(79,28,92,69,lightSkin,skin,dark),0,[95,66],[88,41,81,23,73,29],[64,34,76,48,73,53],[67,64,68,79])
  oval(75,35,3.8,5,'#ffddbb90',-.35)
  c.restore()
 }
 c.restore()
}

const cache=new WeakMap()
export function doorstep(c,g,t,{cx,cy,k,w,h,age=0}){
 if(!k)return
 c.save()
 c.lineJoin=c.lineCap='round'
 let bg=cache.get(c)
 if(!bg||bg.width!==w||bg.height!==h||bg.room!==g.room){
  const layer=typeof document!=='undefined'?document.createElement('canvas'):null
  if(layer){
   layer.width=w;layer.height=h
   const ctx=layer.getContext('2d')
   ctx.translate(cx,cy);ctx.scale(k,k)
   room(ctx,brushes(ctx),w/k,h/k,g.room)
   bg={layer,width:w,height:h,room:g.room}
   cache.set(c,bg)
  }
 }
 if(bg)c.drawImage(bg.layer,0,0)
 c.translate(cx,cy);c.scale(k,k)
 const b=brushes(c)
 if(!bg)room(c,b,w/k,h/k,g.room)
 person(c,b,g.o,t,g.stage==='payment',age)
 c.restore()
}
