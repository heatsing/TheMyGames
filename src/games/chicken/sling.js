const ink='#392032'
const cache=new Map()
function paint(c,d,f,l=ink,n=4){
  if(!cache.has(d))cache.set(d,new Path2D(d))
  const p=cache.get(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(l){c.strokeStyle=l;c.lineWidth=n;c.stroke(p)}
}
function oval(c,x,y,rx,ry,f,l,n=3){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  c.fillStyle=f;c.fill()
  if(l){c.strokeStyle=l;c.lineWidth=n;c.stroke()}
}
function band(c,x,y,u,v){
  c.save();c.translate(x,y)
  const length=Math.hypot(u-x,v-y)
  c.rotate(Math.atan2(v-y,u-x))
  const r=7-Math.min(3,length/65)
  for(const [off,sz,f] of [[0,r*2+5,'#4b2428'],[0,r*2,'#ee6c11'],[-1,r*1.3,'#ffbb0c'],[-r*.56,2,'#fff080']]){
    c.beginPath();c.moveTo(0,off);c.lineTo(length,off)
    c.strokeStyle=f;c.lineWidth=sz;c.stroke()
  }
  c.restore()
}
function post(c,side){
  c.save();c.scale(side,1)
  paint(c,'M-13 155Q-26 125 32 95Q58 80 60 31L62 9Q76 -2 101 6L103 16Q101 107 48 131L20 151L4 172Z','#ad5326',ink,6)
  paint(c,'M5 134Q83 99 76 14L99 9Q94 100 44 123L19 140Z','#ea9037',null)
  paint(c,'M87 13Q83 94 41 116',null,'#ffd079',5)
  paint(c,'M60 89L44 106M72 80Q83 65 80 34M85 80L82 88',null,'#763322',3)
  oval(c,81,11,20,8,'#ffdd86',ink,4)
  oval(c,81,10,11,3,'#db8330')
  for(let i=0;i<3;i++){
    c.save();c.translate(80,21+i*11);c.rotate(.12+i*.01)
    paint(c,'M-22 -6Q-2 -2 22 -6Q27 0 22 7Q-3 12 -23 6Q-26 0 -22 -6','#c63b23',ink,3)
    paint(c,'M-15 -2Q-1 1 17 -2',null,'#ff8850',4)
    c.restore()
  }
  oval(c,80,35,9,9,'#d9c6a0',ink)
  oval(c,82,33,5,5,'#fffce2')
  c.restore()
}
// Painted in local coordinates, centered at the launch point.
export function fork(c,x,y,t){
  c.save();c.lineJoin=c.lineCap='round'
  oval(c,1,260,81,10,'#46372754')
  post(c,1);post(c,-1)
  paint(c,'M-23 134Q-28 167 -37 196L-27 190Q-33 233 -39 255Q-14 266 24 257Q14 215 23 136L12 124L10 134L-4 128L-1 141Z','#9c4827',ink,6)
  paint(c,'M-4 143Q16 146 22 132Q9 183 20 255L-9 258L-16 249L-8 176Z','#de7931',null)
  paint(c,'M10 176Q4 222 10 246M-22 231L-22 246',null,'#ffa853',4)
  for(let i=0;i<4;i++){
    c.save();c.translate(-3,149+9*i);c.rotate(i===2?.11:-.14)
    paint(c,'M-28 -6Q0 -2 29 -6Q32 1 27 6Q-6 11 -30 4Z','#d39753',ink,2.5)
    paint(c,'M-21 -2Q-5 2 16 -2',null,'#ffe5a2',3)
    c.restore()
  }
  c.save();c.translate(-23,213);c.rotate(.18)
  oval(c,0,0,6,10,'#7f3a27','#ffac50',2);oval(c,1,1,2,6,ink)
  c.restore()
  paint(c,'M-50 262L-64 244Q-52 245 -42 253L-46 231L-29 253L-20 241L-18 254L-7 247L-17 264Z M5 264L1 249L12 255L17 238L24 251L37 228L36 251L56 245L48 262Z','#92cc36','#48702b',2.5)
  c.save()
  c.translate(36,231);c.rotate(.15*Math.sin(t*2))
  for(let i=0;i<5;i++){c.rotate(1.2566);oval(c,0,-6,3.4,6,'#fffde1')}
  oval(c,0,0,5,5,'#ffb025')
  c.restore()
  band(c,80,35,x+31,y+44)
  band(c,-80,35,x-31,y+44)
  c.restore()
}
export function pocket(c,x,y){
  c.save();c.translate(x,y)
  paint(c,'M-47 32Q-4 52 48 33L41 54Q-3 74 -43 53Z','#8d3726',ink,4)
  paint(c,'M-42 36Q-2 55 44 36L42 43Q-3 61 -42 42Z','#ee9540',null)
  c.setLineDash([4,5])
  paint(c,'M-36 48Q0 62 35 48',null,'#ffdb8e',2)
  c.restore()
}
