import {rect,oval,circle,path,poly,line,gradient} from '../mini/art.js'

export const ink='#241d37',ivory='#fff8de'
const white='#fffdf4',red='#e84655',pink='#fb7489'
const {cos,sin}=Math
// face, hair, highlight, outfit, shade
const looks=[
 ['#f69c36','#cd5623','#ffca6d','#ffcd68','#d27c39'],
 ['#ffcca7','#aba0e1','#dfd4ff','#57d9c4','#308a9f'],
 ['#d88558','#602e30','#824639','#ff9a38','#ba483d'],
 ['#ffd3af','#322747','#664665','#fa566d','#b02b62'],
 ['#995740','#362234','#654048','#4174b5','#28426e'],
 ['#ffd09e','#2ec2ae','#98fbdc','#995de3','#6d3ab4'],
 ['#f6a877','#512b31','#8a5050','#fff9e5','#bbb6da'],
 ['#ffe1b2','#e96230','#ffab39','#6a64de','#393782']
]
function body(c,id,shirt,shade){
 oval(c,0,71,52,11,'#1a163858')
 path(c,'M-52 70Q-50 27 -21 20H21Q50 27 52 70Q0 88 -52 70Z',shirt,ink,3.6)
 path(c,'M-49 68Q-48 44 -37 36L-30 62Q7 73 49 58L50 69Q-1 84 -49 68Z',shade)
 for(const d of [-1,1])line(c,33*d,54,34*d,72,ink,3.2)
 if(id===0){
  path(c,'M-26 33Q-11 51 -29 74Q0 81 29 74Q11 51 26 33Z',ivory)
  rect(c,-31,28,62,15,red,ink,3.5,5)
  circle(c,0,47,9,'#ffdc57',ink,2.5);circle(c,-2,44,3,white)
 }else if(id===4){
  poly(c,[-27,24,0,70,27,24],white,ink)
  poly(c,[-8,38,8,38,5,48,9,59,0,71,-9,59,-5,48],'#ffd052',ink,2.5)
  for(const d of [-1,1])poly(c,[27*d,28,34*d,40,d*23,46,d*27,50,0,72],shirt,ink,2.5)
 }else if(id===3||id===5){
  for(const d of [-1,1]){
   oval(c,d*22,35,22,12,shade,ink,3,-d*.24)
   line(c,d*13,46,d*13,60,white,3)
   circle(c,d*13,60,3,white)
  }
 }else if(id===2){
  for(const d of [-1,1]){
   line(c,d*29,30,d*23,65,ink,11)
   line(c,d*29,30,d*23,65,'#3e89c7',6)
   circle(c,d*26,47,4,'#ffd352',ink,2)
  }
  rect(c,-28,54,56,20,'#3e89c7',ink,2.5,6)
 }else if(id===6){
  path(c,'M-25 24L0 49L25 24L27 39L8 48L17 60L-2 54L-8 64L-12 47L-27 39Z',red,ink,2.5)
  for(const d of [-1,1])circle(c,22*d,59,3,ink)
 }else{
  for(let j=0;j<9;j++)circle(c,(j-4)*7,50-((j-4)**2)*.7,4.6,id===1?white:'#ffdf68',ink,1.7)
 }
}

function back(c,id,hair,shine){
 if(id===0){
  for(const d of [-1,1]){
   c.save();c.scale(d,1)
   path(c,'M15 -29Q46 -72 54 -57Q61 -31 44 0Z','#fca834',ink,4)
   path(c,'M27 -29Q46 -58 48 -47Q53 -31 43 -13Z','#fe917f',ink,2.5)
   c.restore()
  }
 }else if(id===1||id===7){
  if(id===1){circle(c,0,-46,21,hair,ink,4);oval(c,-5,-57,9,4,shine,-.24)}
  else rect(c,-50,-36,100,81,hair,ink,3.5,31)
  for(const d of [-1,1])circle(c,d*36,-18,17,hair,ink,3.5)
 }else if(id===3){
  for(const d of [-1,1]){
   circle(c,d*37,-38,20,hair,ink,4)
   oval(c,d*39,-47,10,4,shine,-.44)
   circle(c,d*32,-24,8,'#ffce45',ink,3)
  }
 }else if(id===4){
  for(let j=-2;j<=2;j++)circle(c,j*16,-41+j*j*4,19,hair,ink,3)
  oval(c,0,-28,47,27,hair)
  for(let j=-2;j<=2;j++)oval(c,j*16,-50+j*j*4,9,5,shine,-.32)
 }else if(id===5){
  path(c,'M-47 0Q-57 -51 -7 -55Q46 -65 47 -4',null,ink,11)
  path(c,'M-47 0Q-57 -51 -7 -55Q46 -65 47 -4',null,'#ffd565',5)
 }
}

function top(c,id,hair,shine){
 if(id===0){
  path(c,'M-38 6Q-16 9 -9 -19Q0 -38 9 -19Q16 9 38 6Q44 21 21 32Q0 43 -21 32Q-44 21 -38 6Z',ivory)
  for(const d of [-1,1])oval(c,21*d,-22,8,4,ivory,.28*d)
 }else if(id===1){
  for(let j=-2;j<=2;j++){
   const x=j*16,y=-39+j*j*2
   circle(c,x,y,14,hair,ink,3)
   oval(c,x-3,y-4,7,5,shine,-.4)
  }
 }else if(id===2){
  path(c,'M-42 -26Q-45 -59 0 -60Q45 -59 42 -26Z','#ffac0d',ink,3.7)
  path(c,'M-34 -24Q-37 -57 0 -58Q36 -59 38 -27Z','#ffdb29')
  for(const d of [-1,1])line(c,21*d,-47,25*d,-34,'#f89911',4.5)
  rect(c,-9,-64,18,42,'#ffcf24',ink,3,6)
  rect(c,-49,-31,98,12,'#ffdd30',ink,3.5,6)
  line(c,-40,-27,-12,-27,white,3)
 }else if(id===3){
  path(c,'M-43 0Q-54 -48 -12 -49Q40 -60 45 -11L38 0L29 -28Q6 -16 -8 -23L-3 -31Q-18 -19 -32 -23Z',hair,ink)
  oval(c,-18,-37,13,4,shine,-.3);oval(c,14,-40,8,4,shine)
 }else if(id===4){
  path(c,'M-44 -3Q-50 -53 -8 -48Q44 -47 44 0L34 -5L31 -28Q14 -20 -24 -29L-34 -4Z',hair,ink)
 }else if(id===5){
  path(c,'M-40 -22Q-28 -56 -7 -51Q37 -42 45 -60Q54 -20 15 -18L22 -26Q-16 -10 -40 -22Z',hair,ink,4)
  path(c,'M-26 -30Q-16 -45 2 -42Q31 -37 35 -43Q22 -30 -4 -34Z',shine)
  for(const d of [-1,1]){
   rect(c,49*d-9,-14,18,34,'#fcbb49',ink,3.5,9)
   rect(c,51*d-5,-8,10,19,'#fff8ad',ink,2,5)
  }
 }else if(id===6){
  path(c,'M-35 -25L-35 -37C-64 -54 -29 -75 -16 -58C-10 -77 16 -77 19 -58C41 -76 61 -43 35 -37L35 -25Z',white,ink,3.7)
  for(const d of [-1,1])line(c,d*14,-41,d*18,-51,'#b6b6db',4)
  rect(c,-38,-36,76,13,'#dedcf2',ink,3,5)
  line(c,-32,-30,11,-30,white,4)
 }else{
  path(c,'M-44 3Q-59 -30 -26 -41Q18 -66 43 -31Q57 1 40 -3Q23 -8 23 -25Q4 -13 -22 -21Q-36 -26 -36 -2Z',hair,ink,3.5)
  path(c,'M-34 -33Q-10 -53 15 -41Q26 -39 27 -44Q9 -26 -20 -33Z',shine)
  for(let i=0;i<2;i++)line(c,32+i*5,-27,25+i*6,-16,'#ffef7c',3)
 }
}

function expression(c,id,time,face,look){
 const shocked=face==='gasp'||face==='pinch'
 const blush=face==='blush'
 const blink=!shocked&&(time+id*.4)%3.6<.12
 for(const d of [-1,1]){
  oval(c,27*d,10,blush?14:10,blush?9:5,blush?'#ee4267':'#ed5b6277')
  if(blush)for(let i=-1;i<=1;i++)line(c,28*d+i*5-2,13,28*d+i*5+2,7,'#ffb0a6',1.6)
  if(shocked){
   oval(c,d*19,-4,15,16,white,ink,2.7)
   circle(c,d*19+look*5,-4+(face==='pinch'?-2:0),5,ink)
   circle(c,d*19+look*5+1,-7,1.7,white)
  }else if(blink){
   path(c,'M'+(d*19-7)+' -3q7 -5 14 0',null,ink,3.7)
  }else{
   oval(c,d*19,-3,11,12,white,ink,2.4)
   oval(c,d*19+look*4,-2,6,8,ink)
   circle(c,d*19+look*4-2,-5,2.2,white)
  }
  if(id===1||id===7){
   circle(c,d*19,-3,17,null,ink,3.9)
   if(id===7)circle(c,d*19,-3,17,null,'#ff5791',2.2)
  }
  c.save();c.translate(d*20,shocked?-21:-17);c.rotate(d*(shocked?.26:blush?.42:-.04))
  path(c,'M-7 1Q0 -3 7 0',null,ink,id===4?5:3)
  c.restore()
 }
 if(id===1||id===7)line(c,-3,-5,3,-5,ink,3)
 if(id===0){
  path(c,'M-10 6Q0 1 10 6Q11 12 0 16Q-11 13 -10 6Z',ink)
  if(!shocked){
   path(c,'M-10 22Q-10 45 3 36Q9 32 9 21Z',pink,ink,2.5)
   line(c,0,20,0,28,'#ae385a',2.5)
   path(c,'M-16 17Q-11 26 0 17Q11 26 16 17',null,ink,3)
  }
 }else if(!shocked){
  oval(c,0,9,id===2?8:5,4.3,'#d5584577')
  path(c,'M-5 8Q-4 14 3 11',null,ink,2.2)
 }
 if(shocked){
  if(face==='gasp'){
   oval(c,0,23,11,10,ink)
   oval(c,0,27,7,4,pink)
  }else path(c,'M-15 26Q-9 19 1 24T17 22',null,ink,4)
 }else if(face==='whistle'){
  oval(c,0,21,7,5,ink)
  for(let k=0;k<3;k++){
   const z=(time*1.7+k/3)%1
   c.save();c.globalAlpha=1-z
   oval(c,13+40*z,21-12*z,z*8+3,z*5+2,null,white,2.4)
   c.restore()
  }
 }else if(blush)path(c,'M-11 24Q-2 16 12 24',null,ink,3.6)
 else if(id!==0){
  if(id%2===1)path(c,'M-10 19Q-2 28 11 18',null,ink,3)
  else line(c,-8,21,8,21,ink,3.5)
 }
 if((id===2||id===6)&&!shocked){
  path(c,'M0 15Q-6 9 -12 15Q-17 20 -24 13Q-23 30 0 21Q23 30 24 13Q17 20 12 15Q6 9 0 15Z',looks[id][1],ink,2)
 }
 if(face==='sweat'||face==='gasp'){
  c.save();c.translate(38,-8+5*sin(time*4))
  path(c,'M0 -14Q15 9 0 11Q-15 10 0 -14Z','#76eaff',ink,2)
  oval(c,-3,3,2,4,white)
  c.restore()
 }
}

function pinch(c,skin,shirt){
 line(c,32,56,11,23,ink,25)
 line(c,32,56,11,23,shirt,18)
 path(c,'M1 32Q-14 29 -11 16L-9 5Q-6 -1 -2 6L-3 11Q-1 13 2 11L4 5Q10 1 12 10L13 15Q21 16 18 24L12 30Z',skin,ink,3)
 path(c,'M12 14Q6 14 6 19M16 20Q10 18 9 24',null,ink,2)
}
function phone(c,skin,shirt){
 line(c,37,55,43,22,ink,22);line(c,37,55,43,22,shirt,16)
 c.save();c.translate(38,12);c.rotate(-.22)
 rect(c,-12,-22,24,44,'#56457c',ink,3.4,5)
 circle(c,-5,-14,4,'#64e5e2',ink,2)
 circle(c,0,16,11,skin,ink,3.5)
 c.restore()
}

export function rider(c,id,{time=1,face='glance',look=0}={}){
 const [skin,hair,shine,shirt,shade]=looks[id]
 c.save()
 body(c,id,shirt,shade)
 c.save();c.translate(0,2*sin(time*2.2+id*4)-2)
 back(c,id,hair,shine)
 if(id!==0)for(const d of [-1,1])circle(c,43*d,3,9,skin,ink,3)
 rect(c,-44,-42,88,80,skin,ink,4,id===0?39:31)
 path(c,'M-42 3Q-35 40 15 34Q36 32 42 8Q39 38 11 36H-12Q-42 37 -42 3Z','#721f4939')
 top(c,id,hair,shine)
 if(face==='pinch')oval(c,0,4,40,28,'#8aea5088')
 expression(c,id,time,face,look)
 c.restore()
 if(face==='pinch')pinch(c,skin,shirt)
 else if(face==='call')phone(c,skin,shirt)
 c.restore()
}

export function whiff(c,time){
 c.save()
 for(const [x,y,w,h] of [[-44,-34,7,7],[40,-44,10,10],[-24,-32,21,18],[9,-34,23,19],[33,-11,19,21],[27,14,24,21],[-1,29,23,18],[-28,15,25,20],[-36,-8,22,21],[0,0,31,34]]){
  const a=sin(time*4+x)*3
  oval(c,x+a,y+a,w,h,'#b4ef32','#5da43d',2.6)
 }
 oval(c,0,-4,35,36,'#b4ef32')
 for(let i=-2;i<=2;i++)oval(c,13*i,-16-i%2*11,8,6,'#e9fe73')
 c.restore()
}
