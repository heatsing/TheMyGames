import {rect,oval,circle,line,poly,path} from '../mini/art.js'

export const ink='#201c3b'
const milk='#fff8dc',gold='#ffcc48'
const cast=[
 // skin, shade, hair, lights, shirt, shirt shade
 ['#ffcca4','#e98370','#b33b33','#ff9054','#24cad0','#187ea5'],
 ['#f6ac77','#c46153','#f5a137','#ffdf6a','#f05b8f','#af3373'],
 ['#a45c4d','#803942','#352441','#714261','#8d7df9','#5451a6'],
 ['#f6b394','#cd6353','#52334a','#944954','#72cd8c','#258481'],
 ['#ffcd9c','#de8368','#563246','#905263','#45567d','#263551'],
 ['#f8c8b5','#e3808b','#c74078','#ff84a1','#8a70de','#483f98'],
 ['#cb805c','#994c48','#b9bbc9','#f8f3f9','#269ca6','#1a5a7f'],
 ['#844a46','#652d37','#2b2038','#684160','#f5a231','#d56245'],
 ['#ffbd82','#dc7954','#265175','#48769a','#ef6544','#b73750']
]
function body(c,id,palette){
  const [skin,shadow,,,shirt,shade]=palette
  path(c,'M-55 75Q-55 36-31 30Q-1 21 31 30Q54 36 55 75Z',shade,ink,4)
  path(c,'M-48 66Q-46 33-28 32H28Q49 35 47 66Z',shirt)
  path(c,'M-17 36Q0 63 17 36V18H-17Z',shadow,ink,3)
  if(id===4||id===6||id===0){
    poly(c,[-22,33,22,33,6,74,-6,74],milk,ink,2)
    poly(c,[-10,42,10,42,5,51,10,72,-10,72,-5,51],id===6?gold:'#e83450',ink,2)
    for(const d of [-1,1]){
      poly(c,[d*5,42,d*19,55,d*22,32],milk,ink,2)
      if(id===4)poly(c,[d*11,74,d*31,55,d*24,51,d*34,43,d*25,33],'#62779b',ink,2)
    }
  }else{
    if(id%2===1)for(const x of [-11,11])line(c,x,48,x,63,milk,3)
    else for(const y of [52,63])circle(c,0,y,2.4,milk,ink,1)
    if(id===2||id===5)path(c,'M-21 36Q-18 56 0 44Q17 56 22 36L0 28Z',milk,ink,2)
  }
  for(const d of [-1,1]){
    c.save();c.scale(d,1)
    oval(c,42,66,17,10,shade,ink,3,-.13)
    rect(c,30,58,10,17,milk,ink,2,4)
    oval(c,26,69,13,9,skin,ink,3,-.12)
    for(let x=21;x<=27;x+=6)line(c,x,71,x+1,76,shadow,2)
    c.restore()
  }
}
function haircut(c,id,palette){
  const [, ,hair,glint]=palette
  if(id===0||id===8||id===7){
    const shape=id===0
      ?'M-49 -6C-63 -36 -47 -61 -27 -56Q-22 -75 -2 -63Q14 -77 30 -57Q56 -59 49 -38Q63 -29 46 -5L35 -25Q11 -17 0 -31Q-9 -15 -37 -22Z'
      :id===7
      ?'M-45 -7Q-63 -31 -39 -44Q-52 -60 -26 -59Q-14 -75 -2 -59Q24 -73 33 -54Q60 -49 44 -8L34 -26Q-2 -17 -36 -27Z'
      :'M-45 -3L-60 -39L-43 -37L-53 -61L-24 -52L-25 -71L-2 -60L15 -74L20 -61L43 -69L41 -52L57 -51L48 -8L34 -21L27 -35L-5 -23L-4 -34L-31 -21L-33 -32Z'
    path(c,shape,hair,ink,4)
    path(c,'M-38 -40Q-30 -55 -12 -51M-4 -52Q8 -55 15 -48',null,glint,5)
  }
  if(id===1||id===5){
    path(c,id===1?'M-46 0Q-64 -39 -32 -55Q-4 -65 23 -55Q63 -42 46 -4L39 -14Q11 -21 -2 -46Q-6 -24 -40 -20Z':
      'M-47 -5Q-56 -63 -1 -62Q55 -61 46 -7L39 -22H11L7 -37L2 -22H-40Z',hair,ink,4)
    path(c,'M-35 -37Q-29 -47 -17 -47M16 -45L21 -41',null,glint,5)
    if(id===5)for(const x of [29,35])line(c,x,-36,x+4,-28,gold,3)
  }
  if(id===2){
    const locks=[[-44,-19,11],[-44,-33,13],[-31,-47,16],[-15,-56,15],[0,-56,17],[13,-49,14],[24,-49,15],[39,-41,15],[45,-26,13],[43,-16,9],[9,-36,13],[-17,-38,10]]
    for(const [x,y,r] of locks)circle(c,x,y,r+3.5,ink)
    for(const [x,y,r] of locks)circle(c,x,y,r,hair)
    path(c,'M-35 -48Q-30 -56 -24 -51M-17 -58Q-11 -64 -7 -58M2 -59Q9 -63 16 -57M29 -51Q35 -52 39 -44',null,glint,4)
  }
  if(id===3){
    path(c,'M-50 -26Q-49 -67 -9 -66Q37 -69 46 -29Z','#2f85a7',ink,4)
    circle(c,-5,-66,6,gold,ink,3)
    path(c,'M-14 -26Q-12 -63 -1 -64Q33 -64 43 -32Z','#73dbdb',ink,2)
    path(c,'M-49 -28Q-12 -38 43 -33Q73 -27 49 -18Q44 -15 -1 -22Q-19 -25 -49 -20Z',gold,ink,4)
    poly(c,[9,-51,16,-44,9,-37,2,-44],milk,ink,2)
  }
  if(id===4){
    path(c,'M-47 1C-54 -35 -51 -49 -33 -48Q-28 -62 -6 -56Q28 -51 44 -70Q62 -57 48 -37Q57 -24 47 -5L36 -20L32 -34Q15 -22 -25 -34Q-35 -30 -37 -11Z',hair,ink,4)
    path(c,'M-24 -43Q-4 -36 11 -41M23 -45Q39 -48 44 -54',null,glint,5)
    for(const d of [-1,1])line(c,d*43,-25,d*43,-15,'#c5a2ac',4)
  }
  if(id===6){
    path(c,'M-47 -3Q-61 -26 -47 -40Q-43 -52 -31 -43Q-43 -32 -39 -16ZM46 -3Q60 -26 47 -40Q43 -52 31 -43Q43 -32 39 -16Z',hair,ink,3)
    path(c,'M-20 -42Q0 -59 14 -42M-20 -42Q-5 -66 19 -52',null,ink,3)
    oval(c,-17,-32,7,3,'#fff4d999',null,0,-.45)
  }
  if(id===7){
    path(c,'M-55 -4C-64 -88 63 -88 55 -4',null,ink,10)
    path(c,'M-55 -4C-64 -88 63 -88 55 -4',null,'#7a78cb',5)
    for(const d of [-1,1]){
      rect(c,d*51-10,-17,20,38,'#655bd8',ink,4,8)
      line(c,d*55,-8,d*55,10,'#b6ddff',4)
    }
  }
}
function face(c,id,palette,open,asleep,lookX,lookY,blink,holding){
  const [skin,shade,hair]=palette,shut=blink||open>.19||asleep>.5||holding
  const glasses=id===0||id===4||id===6
  for(const d of [-1,1]){
    if(holding){
      oval(c,d*38,15,16,14,skin,ink,3)
      oval(c,d*36,15,13,10,'#ff4d6bb3')
    }else oval(c,d*35,10,9+open*2,6,'#ff5f6280')
    if(id===0||id===8)for(const [x,y] of [[29,8],[33,12],[36,8]])circle(c,d*x,y,1.6,shade)
    c.save();c.scale(d,1);c.translate(19,-5-open*6)
    if(shut){
      path(c,asleep>.5?'M-10 -2Q0 5 9 -2':open>.19?'M-10 1Q-2 -8 10 0M-7 2L7 3':'M-11 0Q0 5 11 0',null,ink,3.4)
      if(open>.7)oval(c,12,4,3.6,2.7,'#9ef3ff',ink,1.6)
    }else{
      oval(c,0,0,11.8,10.8,'#fffdf5',ink,2.7)
      oval(c,lookX*5*d,lookY*4,5.5,7,ink)
      circle(c,lookX*5*d+1,lookY*4-2.6,2,milk)
      if(id===1||id===5||id===2)line(c,9,-7,13,-10,ink,3)
    }
    if(glasses){
      if(id===4)rect(c,-16,-13,32,25,'#dcffff22',ink,3.6,8)
      else circle(c,0,0,15,'#bef9ff16',ink,3.4)
    }
    if(!asleep){
      c.translate(0,-open*3)
      path(c,open>.15?'M-10 -19Q-8 -23 4 -20':id===4?'M-8 -15L8 -20':'M-7 -16Q0 -20 6 -16',null,ink,id===4?4:3)
    }
    c.restore()
  }
  if(glasses)line(c,-3,-7-open*6,3,-7-open*6,ink,3)
  if(open>.06){
    const wide=7+open*17,high=2+open*26
    c.save();c.translate(0,19)
    oval(c,0,0,wide,high,'#561937',ink,4)
    c.save();c.clip()
    oval(c,3,high*.83,wide*.81,high*.48,'#ff667e')
    oval(c,-5,high*.64,5,2.4,'#ffabb2')
    rect(c,-wide,-high-1,2*wide,1+high*.32,milk,ink,2,7)
    c.restore();c.restore()
  }else{
    oval(c,-2,3,4,3,shade)
    if(holding){
      rect(c,-13,14,26,12,milk,ink,3,5)
      line(c,-12,20,12,20,ink,1.5)
      path(c,'M-41 -15Q-54 4 -41 4Q-31 3 -41 -15','#83e3ff',ink,2)
    }else if(asleep>.5){
      oval(c,1,20,6,4,'#853045',ink,2)
      path(c,'M5 20Q5 38 12 41Q20 40 14 26L9 21Z','#b8f4ff',ink,2)
      circle(c,12,35,2,'#fff')
    }else path(c,id%3===0?'M-9 18Q-2 22 8 16':id%3===1?'M-8 18Q3 14 8 18':'M-6 19L6 19',null,ink,3)
  }
  if(id===6||id===4){
    c.save();c.translate(0,10-15*open)
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      path(c,'M0 -2Q8 -9 18 0Q21 4 27 1Q18 15 0 6Z',hair,ink,2.5)
      c.restore()
    }
    c.restore()
  }
}

export function portrait(c,character,{open=0,asleep=0,lookX=0,lookY=0,blink=false,boss=false,holding=false}={}){
  const id=boss?4:character,palette=cast[id],[skin,shade,hair,glint]=palette
  c.save()
  c.lineCap=c.lineJoin='round'
  body(c,id,palette)
  c.translate(0,asleep*13-3*open);c.rotate(asleep*(id%2?-.22:.18)-open*.035)
  if(id===1||id===5){
    rect(c,-54,-43,108,91,hair,ink,4,30)
    if(id===1){
      circle(c,-29,-55,21,hair,ink,4)
      oval(c,-35,-63,8,4,glint)
      line(c,-39,-42,-17,-53,'#ea5180',7)
    }
  }
  for(const d of [-1,1]){
    oval(c,d*48,3,10,13,skin,ink,3.7)
    oval(c,d*50,2,3,6,shade)
    if(id===1||id===2||id===5)circle(c,d*50,14,5,gold,ink,2)
  }
  rect(c,-47,-49,94,89+open*13,shade,ink,4,37)
  rect(c,-45,-47,90,80+open*14,skin,null,0,34)
  haircut(c,id,palette)
  face(c,id,palette,open,asleep,lookX,lookY,blink,holding)
  c.restore()
}
