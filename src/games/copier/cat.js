import {oval,circle,path,line,gradient} from '../mini/art.js'

// The complete animal fits on a 480 x 300 sheet with its face at (-90, 0).
const coats=[
  ['#ffb035','#e9632a','#fff0d0','#63304a'],
  ['#8182ad','#4b4c73','#fff8e8','#2a2544'],
  ['#ffeac8','#ac623d','#fffdf5','#563343']
]
export const names=['Mango','Mochi','Maple']
const ink='#372436',pink='#ff939c',white='#fffdf6'
export function pawMark(c,x,y,k,color){
  c.save();c.translate(x,y);c.scale(k,k)
  path(c,'M-10 4 Q-6-6 0-6 Q7-6 11 5 C16 18 5 14 0 13 C-5 13-16 18-10 4Z',color)
  for(const [x,y,t] of [[-15,-5,-.55],[-6,-13,-.2],[6,-13,.2],[15,-5,.55]])oval(c,x,y,4.2,6,color,null,0,t)
  c.restore()
}
function foot(c,x,y,r,coat){
  c.save();c.translate(x,y);c.rotate(r)
  oval(c,0,0,30,33,coat,ink,5)
  oval(c,0,2,28,29,white)
  pawMark(c,0,2,1.02,pink)
  oval(c,-4,8,4,2,'#ffc3bc')
  c.restore()
}
export function cat(c,id,t,look=0,printing=false){
  const [fur,stripe,light,edge]=coats[id]
  const blush='#ff9b88',dark=ink
  const bob=printing?0:Math.sin(t*2.8)
  // Curl the striped tail just behind the body.
  c.save();c.translate(110,16);c.rotate(.075*bob)
  const tail='M0 15C81 6 109-44 84-98Q74-116 57-100'
  path(c,tail,null,ink,44);path(c,tail,null,fur,34)
  c.setLineDash([16,22]);c.lineCap='butt'
  path(c,tail,null,stripe,33)
  c.setLineDash([]);circle(c,56,-99,17,light)
  c.restore()
  // Round tummy, back stripes and two outstretched hind legs.
  c.save();c.scale(1,1+.018*bob)
  oval(c,34,10,130,84,fur,ink,5)
  c.save();c.clip()
  for(let i=0;i<3;i++){
    c.save();c.translate(25+i*42,-73+i*5)
    path(c,'M-14-10 Q-14 24-8 41 Q-2 58 6 34 L21-12Z',stripe);c.restore()
  }
  oval(c,38,36,89,61,light)
  oval(c,56,36,8,5,'#e7b8a2',null,0,-.1)
  c.restore();c.restore()
  for(const s of [-1,1]){
    c.save();c.translate(120,11);c.scale(1,s)
    path(c,'M-33 57 Q-20 88 25 94 C63 100 76 54 48 29 Q37 19 27 18',fur,dark,5)
    path(c,'M-23 59 Q0 66 14 60 Q-7 86-23 59',stripe)
    foot(c,42,68,.32,light);c.restore()
  }
  // Front feet either side of the face.
  for(const s of [-1,1]){
    c.save();c.scale(1,s)
    path(c,'M2 38Q-2 68-39 98L-71 110Q-111 79-88 56',fur,ink,5)
    foot(c,-54,108,2.83,light)
    c.restore()
  }
  c.save();c.translate(-90,0);c.rotate(.025*bob)
  // Ears, inner ears and tufts.
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    path(c,'M30-64Q55-101 78-109Q93-114 94-92L97-24Z',fur,ink,5)
    path(c,'M48-64Q76-94 82-92Q87-82 84-45Z',pink)
    path(c,'M61-59L71-67L71-58L82-64L81-50Z',light);c.restore()
  }
  const head='M-99-8C-90-61-60-84 0-84C63-84 93-52 99-8Q112 50 69 68Q37 83 0 81Q-42 82-72 68Q-115 48-99-8Z'
  path(c,head,gradient(c,0,-72,0,74,fur,fur,light),ink,5)
  c.save();c.clip(new Path2D(head))
  if(id===2)path(c,'M-112 42C-7 32-8-36-14-96H-110Z','#664459')
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    path(c,'M112-14Q86-9 74 2Q93 5 115-3ZM107 11Q79 14 77 24L112 28Z',stripe)
    path(c,'M22-87L25-57Q29-34 36-54L49-89Z',stripe)
    c.restore()
  }
  path(c,'M-13-86Q-6-28 0-39Q8-38 13-85Z',stripe)
  path(c,'M-85 75C-76 33-28 49-17 8Q0-14 18 8C33 50 69 28 86 76Q18 104-85 75Z',white)
  c.restore()
  const blink=!printing&&t%4.1>3.94
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    oval(c,64,26,17,9,blush)
    if(blink)path(c,'M23 3 Q41-18 62 3',null,ink,6)
    else{
      oval(c,43,-5,23,28,white,ink,4)
      const x=40+look*s*6
      oval(c,x,-2,16,22,edge,ink,3)
      oval(c,x,-6,14,18,ink)
      circle(c,x-5,-13,6,white);circle(c,x+6,2,3,white)
    }
    for(let i=0;i<3;i++)line(c,77,27+i*7,122-i*3,17+i*20,ink,3)
    c.restore()
  }
  path(c,'M-9 14 Q-11 8 0 9 Q12 8 9 14 Q0 27-9 14Z',pink,ink,3.7)
  path(c,'M-15 36 Q-6 63 0 61 Q12 63 16 36Z','#e46176',ink,4)
  path(c,'M-26 30Q-15 45 0 27Q14 44 27 30',null,ink,4.5)
  line(c,0,20,0,27,ink,3.8)
  c.restore()
}
