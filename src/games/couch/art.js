import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {L,D} from './logic.js'
const ink='#392545'
const woods=['#f4b276','#f5b978','#fabf83','#e8a265','#edab6a']
const themes=[
  ['#147f86','#48c4b2','#99f1ce','#0a5d71'],
  ['#d44451','#ff7079','#ffafa3','#9b3149'],
  ['#4266ac','#639af0','#a3dfff','#37437f'],
  ['#894397','#ce7de2','#f9bcfc','#542a78'],
  ['#df701a','#ffae2a','#ffe474','#b24820']
]
function plant(c,x,y){
  c.save();c.translate(x,y)
  oval(c,2,8,33,30,'#663a352d')
  circle(c,0,0,26,'#fa8b56','#6e4036',2)
  circle(c,0,0,21,'#703734','#ffc295',2)
  for(let i=0;i<9;i++){
    c.rotate(2.37)
    const l=i%2?12:17
    oval(c,0,l,l*.52,l,i<5?'#348963':'#8acd49','#326039',1.5)
    line(c,0,5,0,l*1.65,'#d5ec75',1.6)
  }
  c.restore()
}
function rug(c,x,y){
  c.save();c.translate(x,y)
  for(let i=0;i<26;i++){
    c.rotate(Math.PI/13)
    line(c,0,74,0,85,'#fff5d1',4)
  }
  circle(c,0,0,74,'#ee655b','#a74a44',2)
  for(const d of [31,60,66])circle(c,0,0,d,null,'#fff2bc',3)
  for(let i=0;i<12;i++){
    c.rotate(Math.PI/6)
    poly(c,[0,36,6,45,0,55,-6,45],'#ffe191')
  }
  c.restore()
}
export function roomArt(c,room,id){
  const hue=['#5a6389','#41737c','#895885','#4e6784','#735b88'][id]
  rect(c,0,0,900,600,'#b86a4d')
  c.save();c.beginPath();c.rect(20,20,860,560);c.clip()
  for(let j=0;j<12;j++)for(let i=-1;i<6;i++){
    const x=i*177-((j*77)%133),y=49*j+19
    rect(c,x,y,176,48,woods[(i+j*4+1)%5])
    line(c,x,y+2,x+176,y+2,'#ffd99e',2)
    line(c,x+3,y+2,x+3,y+47,'#f3d29a',1)
    const yy=y+16+((i+4)*6+j*23)%20
    oval(c,x+48,yy,17,3,null,'#98532e32',1.5)
    oval(c,x+44,yy,6,2,'#a14d2d44')
    line(c,x+87,yy+4,x+161,yy+4,'#a7512f32',1.55)
    line(c,x+57,yy-9,x+113,yy-9,'#fff1c74f',1.3)
  }
  rug(c,id===1?308:143,167)
  if(!id)rug(c,695,449)
  for(const [x,y] of [[52,55],[846,548],[45,547],[847,56]])plant(c,x,y)
  c.restore()
  for(const [x,y,w,h] of room.blocks){
    rect(c,x-2,y+9,w+4,h+2,'#67304747',null,0,5)
    rect(c,x,y+5,w,h,hue,ink,3,4)
  }
  for(const [x,y,w,h] of room.blocks){
    rect(c,x,y,w,h,'#ebdcca',ink,2.7,3)
    rect(c,x+3,y+3,w-6,h-7,'#fff6e5',null,0,2)
    if(w>20&&h>20){
      if(h>w){
        for(let j=y+32;j<y+h;j+=54)line(c,x+1,j,x+w-1,j,'#dbccbd',2)
        const yy=y===20?y+h-8:y+8
        rect(c,x-3,yy-5,w+6,10,'#eca756',ink,2,2)
      }else{
        for(let i=x+32;i<x+w;i+=54)line(c,i,y+2,i,y+h-2,'#dbccbd',2)
        rect(c,x+2,y-2,8,h+4,'#eca756',ink,2,2)
        rect(c,x+w-10,y-2,8,h+4,'#eca756',ink,2,2)
      }
    }
  }
}
export function target(c,room,time,tall,success){
  const [x,y,a]=room.goal
  c.save();c.translate(x,y);c.rotate(a)
  rect(c,-108,-57,216,114,success?'#ffe577':'#29a46cd9','#184d42',3,19)
  c.setLineDash([8,7])
  rect(c,-96,-47,192,94,success?'#f6c129':'#4fc68a',null,0,11)
  rect(c,-96,-47,192,94,null,'#fcffe3',3,11)
  c.setLineDash([])
  c.rotate(-a-(tall?Math.PI/2:0))
  const y0=3*Math.sin(time*4)
  label(c,'HERE',0,y0,21,'#fffed8','center','#166b53',4)
  for(const d of [-1,1])poly(c,[0,22*d+y0,-9,32*d+y0,9,32*d+y0],'#efffaa')
  c.restore()
}
// Green arrows preview a clockwise turn. Crosses use the clearance check
// across the whole arc, including corners that only snag mid-rotation.
export function turnGuide(c,x,y,a,clear){
  c.save();c.translate(x,y);c.rotate(a)
  const accent=clear?'#08705d':'#b4233b'
  c.setLineDash([8,6])
  rect(c,-D/2,-L/2,D,L,clear?'#4ff7be4d':'#fb293944',accent,3.5,16)
  c.setLineDash([])
  for(let i=0;i<2;i++){
    c.rotate(Math.PI)
    circle(c,0,-68,16,accent,'#fffbdf',2.4)
    if(clear)poly(c,[-9,-71,1,-71,1,-77,10,-68,1,-59,1,-65,-9,-65],'#fffbdf')
    else for(const d of [-1,1])line(c,6*d,-74,-6*d,-62,'#fffbdf',4)
  }
  c.restore()
}
export function couch(c,id,x,y,a,bump,raised){
  c.save();c.translate(x,y);c.rotate(a)
  const [dark,base,light,shade]=themes[id]
  const wobble=Math.sin(bump*37)*bump*.12
  c.rotate(wobble)
  rect(c,-L/2-2,-D/2+7,L+5,D+4,'#4023394f',null,0,17)
  if(raised)c.translate(0,-3)
  rect(c,-L/2,-D/2,L,D,shade,ink,3.2,16)
  for(let j=0;j<3;j++){
    const u=-74+j*49
    rect(c,u,-24,50,60,gradient(c,0,-20,0,37,light,base,dark),ink,2.35,10)
    rect(c,u+3,-20,44,51,null,base,2,8)
    circle(c,u+25,6,2.7,dark)
    circle(c,u+25,7,1.7,light)
    line(c,u+10,31,u+41,31,light,2.1)
    rect(c,u,-39,50,22,base,ink,2.2,7)
    line(c,u+7,-34,u+43,-34,light,3)
  }
  for(const d of [-1,1]){
    rect(c,d*81-10,-36,20,74,base,ink,2.5,8)
    line(c,d*81-4,-28,d*81-4,27,light,2.6)
    c.save();c.translate(d*50,-6);c.rotate(d*.3)
    rect(c,-17,-17,34,34,d===1?'#ffd450':'#f9f1cd',ink,2,6)
    poly(c,[-9,0,0,-9,9,0,0,9],d===1?'#ee712f':dark)
    c.restore()
  }
  c.restore()
}
export function bumpEffect(c,x,y,time){
  if(!time)return
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,d=13+(1-time)*26
    line(c,x+Math.cos(a)*d,y+Math.sin(a)*d,x+Math.cos(a)*(d+time*13),y+Math.sin(a)*(d+time*13),'#fffbaf',4)
  }
}
