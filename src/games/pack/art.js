import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {height,width} from './logic.js'
export const ink='#302039',cream='#fff7dc',gold='#ffc343'
const coral='#ef5e49',aqua='#35aba5',sky='#86ede1'

function button(c,x,y,r=2){circle(c,x,y,r,cream,ink,1.1)}
function star(c,x,y,r,fill=gold){
  const pts=[]
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5-Math.PI/2
    pts.push(x+Math.cos(a)*r*(i%2?.48:1),y+Math.sin(a)*r*(i%2?.48:1))
  }
  poly(c,pts,fill,ink,1.4)
}
function teddy(c){
  const fur='#de904e',light='#ffdab0'
  oval(c,0,20,25,25,fur,ink)
  oval(c,0,19,18,18,light)
  for(const i of [-1,1]){
    circle(c,26*i,-35,12,fur,ink)
    circle(c,26*i,-35,7,light)
    oval(c,30*i,16,10,18,fur,ink,3,-i*.4)
    oval(c,20*i,38,15,13,fur,ink)
    oval(c,20*i,38,10,8,light)
  }
  oval(c,0,-19,34,28,fur,ink)
  circle(c,0,-10,13,light)
  for(const i of [-1,1]){
    circle(c,14*i,-21,4,ink);circle(c,14*i-1,-22.5,1.3,cream)
    oval(c,22*i,-12,6,3,'#fc8469')
  }
  oval(c,0,-14,6,4,ink)
  path(c,'M0-10V-9M-7-8Q0 0 7-8',null,ink,2)
  path(c,'M0 14L17 6Q23 13 17 23L0 16L-17 23Q-23 13-17 6Z',coral,ink,2)
  circle(c,0,15,5,'#ff9771',ink,2)
}
export function item(c,o){
  c.save()
  if(o.turned)c.rotate(Math.PI/2)
  switch(o.kind){
    case 'shirt':
      path(c,'M-47-16L-32-33L-13-42Q0-32 13-42L32-33L47-16L34-5L29-10V39Q0 43-29 39V-10L-34-5Z',coral,ink)
      path(c,'M-16-38Q0-17 16-38Q0-33-16-38Z',cream,ink,2)
      line(c,-27,33,27,33,'#c43e45',3)
      line(c,-42,-18,-32,-10,cream,3)
      line(c,42,-18,32,-10,cream,3)
      circle(c,0,1,18,cream,ink,2);star(c,0,1,14)
      break
    case 'shoe':
      path(c,'M-54 15L-49-23Q-24-11-11-27L0-28Q6-2 42-1Q54 0 55 17Z',aqua,ink)
      path(c,'M-44-18L-34 16H-52Z',gold,ink,2)
      path(c,'M-55 13Q11 21 55 11V22Q16 32-55 25Z',cream,ink)
      path(c,'M-26-9L-9-4L6-7L-8 7Z',gold)
      for(let i=0;i<3;i++)line(c,-1+i*7,-17+i*6,-9+i*9,-10+i*5,cream,4)
      line(c,-42,20,36,21,'#c9b5aa',2)
      break
    case 'book':
      rect(c,-34,-45,68,92,'#ffa521',ink,3,6)
      rect(c,-32,-40,64,82,cream,ink,2,4)
      rect(c,-35,-46,64,81,'#295671',ink,3,6)
      line(c,-27,-43,-27,31,'#7496a1')
      circle(c,0,-11,17,gold)
      circle(c,0,-11,14,'#295671')
      oval(c,0,-11,7,15,null,gold,2)
      line(c,-16,-11,16,-11,gold,2)
      label(c,'TRAVEL',1,20,12,gold)
      break
    case 'camera':
      rect(c,-39,-34,16,10,coral,ink,2,3)
      rect(c,-47,-26,94,59,'#596377',ink,3,8)
      rect(c,-47,-26,94,15,'#d2e2e2',ink,2,5)
      path(c,'M-15-19L-8-34H16L25-19Z',cream,ink,2)
      circle(c,5,6,24,'#26384f',ink)
      circle(c,5,6,19,'#97acba',ink,2)
      circle(c,5,6,15,'#305a81',ink,2)
      circle(c,2,9,8,'#09284b');circle(c,12,-1,4,cream)
      rect(c,-39,0,13,23,'#2b2c41',ink,2,3)
      circle(c,35,-19,4,coral,ink,1)
      break
    case 'sock':
      for(const x of [-12,9]){
        c.save();c.translate(x,x*.54);c.rotate(x/50)
        path(c,'M-10-28H13V9Q18 24-13 26Q-26 21-17 11L-10 6Z','#ffe399',ink,2.5)
        line(c,-8,-20,11,-20,coral,4)
        line(c,-8,-13,11,-13,coral,4)
        line(c,-11,10,-7,21,coral,5);c.restore()
      }
      break
    case 'bear':teddy(c);break
    case 'bottle':
      rect(c,-13,-51,26,21,cream,ink,3,5)
      path(c,'M-12-36H12V-28Q23-23 23-12V43Q23 51 10 51H-10Q-23 51-23 43V-12Q-23-23-12-28Z','#90e5eb',ink)
      rect(c,-22,-11,44,43,'#7870c7',ink,2,5)
      path(c,'M0-2Q-18 20 0 21Q18 20 0-2',sky,ink,2)
      line(c,-14,-18,-14,-7,cream,4)
      break
    case 'jeans':
      rect(c,-42,-49,84,98,'#417ac1',ink,3,8)
      rect(c,-42,-49,84,17,'#305697',ink,2,4)
      for(const x of [-30,20])rect(c,x,-51,7,20,'#5898cb',ink,2,3)
      button(c,3,-40,4)
      line(c,0,6,0,46,ink)
      for(const i of [-1,1]){
        rect(c,i*20-18,33,36,13,'#acd5e3',ink,2,3)
        c.save();c.scale(i,1)
        path(c,'M12-30Q6-5 39-10',null,'#ffc36a',2)
        c.restore()
      }
      break
  }
  c.restore()
}
export function ground(c,w,h){
  c.fillStyle=gradient(c,0,0,w,h,'#f6bc70','#c87d57')
  c.fillRect(0,0,w,h)
  for(let i=-1;i<h/66;i++){
    let y=i*66+6
    line(c,0,y,w,y,'#b76c46',3)
    line(c,0,y+4,w,y+4,'#ffd087',2)
    for(let j=0;j<4;j++){
      const x=j*297+((i*121)%230)-194
      line(c,x,y,x,y+66,'#b76c46',3)
      oval(c,x+66,y+36,25,4,'#ae5f3e36')
      line(c,x+18,y+26,x+91,y+26,'#96402c1f',3)
      line(c,x+144,y+47,x+238,y+47,'#ffd89760',4)
    }
  }
}
export function suitcase(c){
  // Rubber wheels, leather handle and rounded hard shell.
  rect(c,-209,-145,423,319,'#5b222358',null,0,37)
  for(const i of [-1,1]){
    rect(c,i*145-21,142,42,28,ink,null,0,8)
    rect(c,i*145-14,152,28,10,'#65607c',null,0,3)
    rect(c,i*133-25,-168,50,28,gold,ink,3,5)
    button(c,i*133,-162,3)
  }
  rect(c,-66,-190,132,70,'#773c3d',ink,4,19)
  rect(c,-49,-176,98,45,'#df9d65',ink,4,8)
  rect(c,-211,-155,422,310,'#bd4239',ink,5,30)
  rect(c,-207,-155,414,299,'#ff7855',ink,3,28)
  rect(c,-196,-143,392,284,'#ffe396',ink,3,20)
  rect(c,-187,-131,374,262,'#124a66',ink,3,16)
  rect(c,-179,-118,358,245,'#28798c',null,0,13)
  for(let i=-4;i<=4;i++)line(c,i*40,-113,i*40,118,'#30909b',17)
  for(const x of [-116,116]){
    rect(c,x-13,-130,26,260,'#103f58',ink,2,3)
    rect(c,x-17,-19,34,38,'#51b1ae',ink,3,6)
    rect(c,x-12,-12,24,24,'#174d62',ink,2,4)
  }
}
export function lid(c,progress,overload=0){
  const f=overload
  // Soft, bulging panels, stitched travel stickers and a real slider.
  c.save();c.scale(1+.016*f,1+.036*f)
  rect(c,-207,-153,414,302,'#e55246',ink,4,27)
  rect(c,-196,-145,392,274,'#ff805c','#ff9a68',5,25)
  for(const x of [-138,138]){
    rect(c,x-19,-144,38,270,'#aa5040',ink,3,6)
    line(c,x-10,-133,x-10,118,'#da8061',3)
    rect(c,x-26,-64,52,41,'#bd6c3d',ink,3,5)
    rect(c,x-17,-56,34,24,'#805144',gold,4,4)
  }
  c.save();c.rotate(-.1)
  rect(c,-100,-105,200,89,cream,ink,3,12)
  rect(c,-91,-97,182,72,null,'#ef6250',3,7)
  label(c,'GETAWAY',0,-60,30,ink)
  c.restore()
  star(c,79,38,30,gold)
  star(c,-65,20,20,sky)
  c.restore()
  rect(c,-177,82,354,27,ink,null,0,10)
  const px=-163+progress*326
  for(let x=-167;x<=167;x+=9){
    const d=x<px?0:4
    rect(c,x,86-d,6,10,gold,null,0,2)
    rect(c,x+3,95+d,6,10,gold,null,0,2)
  }
  rect(c,px-18,72,36,45,'#ffdb62',ink,3,6)
  rect(c,px-12,99,24,45,'#e8f8ff',ink,3,9)
  rect(c,px-6,113,12,21,'#4e5868',ink,2,4)
}
export function packed(c,o,show=false){
  c.save();c.translate(o.x,o.y)
  rect(c,-width(o)/2+2,-height(o)/2+6,width(o),height(o),'#1a102e35',null,0,10)
  item(c,o)
  if(show){c.setLineDash([7,5]);rect(c,-width(o)/2,-height(o)/2,width(o),height(o),null,'#fffdad',3,9)}
  c.restore()
}
