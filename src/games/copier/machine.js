import {rect,circle,oval,gradient,path,label,line,poly} from '../mini/art.js'
import {pawMark,names} from './cat.js'
const ink='#202844',dark='#18324d',tea='#20989e',white='#fffce9',yellow='#ffdc51'
function screw(c,x,y){
  circle(c,x,y,6,'#99c3bb',dark,2);line(c,x-2,y+2,x+2,y-2,dark,2)
}
function star(c,x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  path(c,'M0-20Q0 0 17 0Q0 0 0 20Q0 0-17 0Q0 0 0-20Z',white)
  c.restore()
}
export function base(c,b,w,h,phone){
  c.lineCap=c.lineJoin='round'
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#ffdb79','#ffac63'))
  for(let i=0;i<h+90;i+=77){
    line(c,0,i,w,i-12,'#e1894977',3)
    line(c,0,i+4,w,i-8,'#fff5aa55',4)
    line(c,4,i+32,36,i+31,'#f4a262',4)
    line(c,w-26,i-33,w-6,i-34,'#f4a262',4)
  }
  const m=phone?9:37,ww=w-2*m,a=phone?21:18,hh=h-2*a-8
  rect(c,m+2,a+15,ww,hh,'#8c513657',null,0,36)
  rect(c,m,a+10,ww,hh,'#527289',ink,5,35)
  rect(c,m,a,ww,hh,gradient(c,0,a,0,h-25,'#5cd1bc','#53bdb9','#268fa2'),ink,5,32)
  rect(c,m+5,a+4,ww-10,hh-22,null,'#dcfff2a8',5,29)
  const y=b.y-48
  pawMark(c,b.x+27,y,1.05,ink)
  label(c,'COPY CAT',b.x+56,y+2,phone?30:34,ink,'left')
  const rx=b.x+b.w
  if(!phone)for(let j=0;j<10;j++)line(c,rx-323+j*13,y-11,rx-330+j*13,y+11,tea,5)
  for(let dx of [b.x-8,rx+8])screw(c,dx,a+16)
  rect(c,b.x-12,b.y-13,b.w+24,b.h+27,'#216781',ink,4,20)
  rect(c,b.x-6,b.y-6,b.w+12,b.h+13,'#163656',null,0,12)
  c.save();c.translate(b.x,b.y)
  rect(c,0,0,b.w,b.h,gradient(c,0,0,0,b.h,'#47c9e0','#90f5df','#62e1d9'),null,0,6)
  for(let i=0;i<b.w;i+=35)line(c,i,0,i,b.h,'#ecfffd4d',1.2)
  for(let i=0;i<b.h;i+=35)line(c,0,i,b.w,i,'#ecfffd4d',1.2)
  for(let i=0;i<b.w-12;i+=12)line(c,i+8,1,i+8,i%60===0?12:6,'#187c9190',2)
  for(let i=0;i<b.h-8;i+=12)line(c,1,8+i,i%60===0?12:6,8+i,'#187c9190',2)
  poly(c,[33,b.h,b.w*.4,0,b.w*.6,0,b.w*.2,b.h],'#e4ffff40')
  poly(c,[b.w*.28,b.h,b.w*.68,0,b.w*.74,0,b.w*.34,b.h],'#e4ffff38')
  star(c,b.w-37,64,.98);star(c,b.w-62,46,.45)
  star(c,42,b.h-54,.72);star(c,62,b.h-64,.36)
  c.restore()
  // Printer panel and recessed paper tray.
  const bottom=h-(phone?88:51)
  rect(c,m+9,b.y+b.h+29,ww-18,bottom-b.y-b.h-22,'#d6eee7',ink,3,20)
  rect(c,m+11,b.y+b.h+31,ww-22,bottom-b.y-b.h-31,'#fff6d7',null,0,19)
  const slotW=phone?294:363
  rect(c,(w-slotW)/2,bottom-20,slotW,19,'#749196',ink,3,8)
  rect(c,(w-slotW)/2+4,bottom-16,slotW-8,12,ink,null,0,6)
  if(phone){
    for(let j=0;j<16;j++)line(c,w/2-100+j*13,h-53,w/2-100+j*13,h-37,dark,5)
    screw(c,m+26,h-50);screw(c,w-m-26,h-50)
  }
}
export function panel(c,b,w,h,phone,mode,id,age,progress){
  const y=b.y-48,rx=b.x+b.w
  const txt=mode==='ready'?'READY':mode==='scan'?Math.floor(progress*100)+' %':mode==='eject'?'PRINT':'DONE'
  const dx=rx-(phone?145:178),color=mode==='scan'?yellow:'#9bffb8'
  rect(c,dx,y-21,rx-dx-4,44,ink,ink,3,11)
  circle(c,dx+18,y,6,color)
  label(c,txt,dx+((rx-dx)/2)+8,y+2,21,color)
  const py=b.y+b.h+(phone?60:55)
  const cx=b.x+(phone?70:94)
  rect(c,b.x,py-17,phone?139:183,38,'#ffc353',ink,3,11)
  label(c,names[id],cx-10,py+3,21,ink)
  poly(c,[cx+37,py-5,cx+37,py+11,cx+47,py+3],ink)
  const buttonX=rx-(phone?32:48)
  circle(c,buttonX,py+2,phone?25:23,'#299480',ink,3)
  circle(c,buttonX,py-2,phone?24:22,mode==='ready'?'#6aeebd':'#85cec0',ink,3)
  poly(c,[buttonX-5,py-12,buttonX+10,py-2,buttonX-5,py+8],ink)
  const center=phone?w/2+29:w/2
  if(mode==='ready'){
    rect(c,center-49,py-17,98,38,'#deaafa',ink,3,11)
    label(c,'Auto',center-9,py+3,20,ink)
    star(c,center+28,py+1,.55)
  }else for(let j=0;j<3;j++){
    const x=center+(j-1)*26
    circle(c,x,py,8,j===Math.floor(age*5)%3?'#10c299':'#b4ccc9',ink,2)
  }
  if(!phone){
    for(let i=0;i<7;i++)line(c,rx-209+i*11,py-10,rx-209+i*11,py+12,'#92adaa',4)
  }
  if(mode==='ready'){
    const offset=14+6*Math.sin(age*3.2),y=b.y+b.h-(phone?31:26),ax=w/2+(phone?0:69)
    for(let side of [-1,1]){
      const x=ax+side*31
      line(c,x,y,x+side*offset,y,dark,4)
      path(c,'M'+(x+side*(offset-8))+' '+(y-8)+'l'+side*8+' 8l'+(-side*8)+' 8',null,dark,4)
    }
    for(let j=0;j<3;j++)circle(c,ax+(j-1)*10,y,3.2,dark)
  }
}
export function laser(c,x,h,t){
  const g=c.createLinearGradient(x-24,0,x+24,0)
  for(const [q,v] of [[0,'#d9ff4a00'],[.42,'#e4fa4cab'],[.5,'#faffd7'],[.58,'#eeff6ff5'],[1,'#d9ff4a00']])g.addColorStop(q,v)
  rect(c,x-24,0,48,h,g)
  line(c,x,0,x,h,'#ffffff',4)
  for(let s of [0,h]){
    const d=s===0?1:-1
    poly(c,[x-10,s,x+10,s,x,s+14*d],yellow,ink,2)
  }
  star(c,x,h*(.5+.37*Math.sin(t*3)),.88)
}
