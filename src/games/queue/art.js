import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'

export const ink='#2a2346',paper='#fff8dc',gold='#ffce3c',red='#f65458',mint='#35d3ab'
const skin=['#ffd1a6','#b56747','#fba46e','#97553f','#ffba8d','#ffe1be']
const hair=['#4c3042','#2f2441','#ec7835','#faac33','#73443c','#423964','#74314c']
const tops=['#ff7661','#e079d2','#70bcf3','#fff08a','#4ae2b9','#9393eb','#f48935']
const canColors=['#ff6852','#4eacd7','#53c49b']
const shapes=new Map()
function shape(c,d,color,edge=ink,width=3){
  if(!shapes.has(d))shapes.set(d,new Path2D(d))
  path(c,shapes.get(d),color,edge,width)
}
function person(c,id,mood,shirt,deal,hero){
  const tone=hero?'#ffc18b':skin[id%6],cut=id%5
  const color=deal?'#f3f2ff':hero?'#573045':hair[id%7]
  const open=mood==='shock',angry=mood==='angry'
  if(!hero&&!deal){
    if(cut===2)rect(c,-40,-48,81,71,color,ink,3,30)
    if(cut===3){
      for(const d of [-1,1])circle(c,d*32,-44,17,color,ink,3.5)
    }
    if(cut===4)circle(c,10,-50,20,color,ink,3.5)
  }
  oval(c,0,38,36,23,shirt,ink,3.4)
  rect(c,-25,25,50,32,shirt,ink,3,12)
  for(const d of [-1,1])circle(c,d*33,-7,8,tone,ink,3)
  rect(c,-34,-45,68,69,tone,ink,3.4,29)
  for(const d of [-1,1])oval(c,23*d,3,6.8,4,'#ed5c606e')
  if(hero){
    shape(c,'M-34 -12 C-43 -39 -31 -57 -14 -56 C4 -65 35 -57 35 -30 L32 -14 L20 -32 Q-3 -23 -26 -29 L-30 -12 Z',color)
    shape(c,'M-36 -30 L-36 -41 C-34 -74 26 -75 34 -40 L35 -30Z',gold)
    shape(c,'M-37 -33 C-21 -36 12 -40 38 -35 Q57 -31 43 -23 Q14 -27 -31 -22 Z',red)
    poly(c,[1,-57,5,-50,12,-49,6,-44,7,-38,1,-41,-6,-38,-5,-45,-10,-49,-3,-50],paper,ink,2)
  }else if(deal){
    for(const d of [-1,1]){
      oval(c,34*d,-25,6,12,color,ink,2.5,d*.2)
      line(c,8*d,-22,18*d,-24,color,5)
    }
    shape(c,'M-8 -44 Q-2 -65 22 -54 Q8 -53 4 -44 Z',color)
  }else if(cut===1){
    for(let i=0;i<6;i++){
      const a=i*.55+.2
      circle(c,Math.cos(a)*30,-23-Math.sin(a)*25,11,color,ink,3)
    }
    oval(c,0,-38,29,9,color)
  }else if(cut===3){
    shape(c,'M-34 -17 Q-43 -58 0 -56 Q43 -57 34 -18 Q12 -22 0 -38 Q-12 -22 -34 -17Z',color)
  }else if(cut===4){
    shape(c,'M-34 -16 C-45 -55 -9 -57 9 -53 Q40 -51 34 -15 L20 -33 Q-2 -22 -22 -27 Z',color)
  }else{
    shape(c,'M-33 -13 Q-41 -25 -34 -41 Q-43 -50 -34 -56 Q-11 -51 2 -57 Q17 -62 28 -49 Q42 -41 33 -15 L25 -27 L12 -28 L9 -33 L6 -26 Q-10 -22 -27 -26 Z',color)
    line(c,-21,-43,-9,-43,'#ffffff3b',5)
  }
  if(deal||(!hero&&cut===2)){
    line(c,-28,-9,28,-9,ink,3)
    for(const d of [-1,1])circle(c,d*15,-7,12,'#f6ffffcc',ink,2.7)
  }
  for(const d of [-1,1]){
    const x=14*d
    if(angry||open)line(c,8*d,-17,19*d,angry?-21:-14,ink,3.4)
    if(mood==='blink')line(c,x-3,-7,x+3,-7,ink,3.5)
    else{
      if(open)circle(c,x,-6,8,'white',ink,1.8)
      oval(c,x,-6,open?2.8:3.5,open?3:5,ink)
      if(!open)circle(c,x+1,-8,1.25,'white')
    }
  }
  if(open){
    oval(c,0,9,7.4,8.5,ink)
    oval(c,0,13,4.1,2.4,'#fc8294')
  }else if(angry)shape(c,'M-7 12 Q0 5 7 12',null,ink,3)
  else if(id%2===1||hero)shape(c,'M-9 6 Q0 22 10 6 Z','white',ink,2.6)
  else shape(c,'M-7 7 Q0 13 7 7',null,ink,3)
  if(deal)shape(c,'M0 5 Q-9 0 -17 10 Q-4 15 0 9 Q4 15 17 10 Q9 0 0 5Z',color,ink,2)
}

function grocery(c,kind,face,t){
  const can=canColors[face%3]
  if(kind==='you'){
    shape(c,'M-20 40 L-5 35 L8 40 L26 32 L20 55 L-17 55 Z',red)
    label(c,'YOU',0,43,21,paper,'center',ink,4.5)
  }else if(kind==='deals'){
    c.save();c.translate(14,7);c.rotate(.13)
    rect(c,-6,-1,32,54,'#fff2a1',ink,2.6,4)
    for(const y of [17,38]){
      line(c,-5,y,26,y,'#b87a4d',2)
      label(c,'%',10,y-9,17,'#d43843')
    }
    shape(c,'M-6 39 H26 Q38 39 34 52 Q32 58 21 57 H-12 Q-2 55 -6 39Z',gold)
    oval(c,-11,48,7,9,paper,ink,2)
    circle(c,-11,48,3,ink)
    c.restore()
    rect(c,-35,28,14,25,'#8be0ed',ink,2,4)
    rect(c,-33,24,10,6,'#3f92dd',ink,2,2)
  }else if(kind==='card'){
    c.save();c.translate(14,34);c.rotate(-.22+Math.sin(t*3)*.08)
    rect(c,-27,-16,54,34,'#5187f7',ink,3,6)
    rect(c,-20,-9,12,10,gold,ink,1.8,2)
    for(let i=-19;i<=14;i+=11)line(c,i,10,i+6,10,paper,3)
    circle(c,12,-4,6,red);circle(c,17,-4,6,gold)
    c.restore()
  }else if(kind==='list'){
    c.save();c.translate(18,27);c.rotate(.17)
    rect(c,-14,-26,36,55,'#ed9266',ink,2.5,5)
    rect(c,-11,-22,30,46,paper,ink,1.2,2)
    rect(c,-5,-27,17,8,'#6da6b0',ink,2,3)
    for(let j=0;j<4;j++){
      const y=-13+j*10
      line(c,3,y,13,y,'#4f4264',2)
      line(c,-6,y,-5,y+2,j===3?red:'#21865f',3)
      if(j<3)line(c,-5,y+2,-2,y-3,'#21865f',2.4)
    }
    c.restore()
  }else if(kind==='melon'){
    oval(c,0,36,32,20,'#80c948',ink,3.2)
    for(let i=-2;i<=2;i++){
      c.beginPath();c.moveTo(i*9,21);c.quadraticCurveTo(i*16,35,i*9,51)
      c.strokeStyle='#118053';c.lineWidth=4;c.stroke()
    }
    oval(c,13,30,6,4,'#ffffdc77')
  }else if(kind==='milk'){
    for(const d of [-1,1]){
      c.save();c.translate(d*14,34);c.rotate(.09*d)
      poly(c,[-11,18,-11,-11,-5,-19,5,-19,11,-11,11,18],paper,ink,2.8)
      line(c,-7,-18,7,-18,'#3b95d3',4)
      rect(c,-10,-9,20,16,d<0?'#6dc8f2':'#ed8697')
      oval(c,0,-1,5,6,paper)
      c.restore()
    }
  }else if(kind==='bread'){
    for(const d of [-1,1]){
      c.save();c.translate(d*12,28);c.rotate(.32*d)
      oval(c,0,0,10,d<0?21:32,'#f9a842',ink,2.5)
      for(let i=0;i<3;i++)line(c,-4,-12+i*10,4,-16+i*10,'#ffdf93',3)
      c.restore()
    }
  }else if(kind==='cans'){
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
      const x=-19+i*18+j*10,y=28-j*17
      rect(c,x,y,17,19,can,ink,2.5,3)
      line(c,x+3,y+3,x+14,y+3,paper,2)
      circle(c,x+8,y+11,3.8,'#fff4ab')
    }
    for(const x of [-14,34])circle(c,x,58,6,'#92bdce',ink,3)
    shape(c,'M-42 25 H-32 L-23 51 H42 L53 27 H-29Z','#e4f7ff9e',ink,3)
    for(let i=-20;i<=45;i+=10)line(c,i,28,i*.8,50,ink,2.4)
    line(c,-27,39,46,39,ink,2)
  }
}

export function shopper(c,kind,face,mood='smile',t=0){
  c.save();c.lineJoin=c.lineCap='round'
  const hero=kind==='you',coupon=kind==='deals'
  const shirt=hero?gold:tops[face%tops.length],tone=hero?'#ffc18b':skin[face%6]
  person(c,face,mood,shirt,coupon,hero)
  grocery(c,kind,face,t)
  for(const d of [-1,1])if(kind!=='cans'||d===-1)circle(c,d*(hero?30:27),hero?38:34,7.5,tone,ink,2.6)
  c.restore()
}
