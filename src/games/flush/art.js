import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
export const ink='#26344f',white='#fffdf6'
const pale='#cee7f2'
const shade='#719fca'
export function item(c,i,x,y,size,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/50,size/50)
  const p=(d,f,s=ink,l=4)=>path(c,d,f,s,l)
  if(i===0){
    p('M-40 -2Q-29 6 -17 3C-46 -43 14 -65 23 -26Q32 -7 14 0C58 -2 47 41 10 41H-8C-43 41 -53 7 -40 -2Z','#ffbd22')
    p('M-40 -1Q-29 7 -17 3C-44 -43 14 -65 23 -26Q32 -7 14 0Q40 3 37 20C8 41 -37 32 -40 -1Z','#ffe73d',null)
    p('M-27 11Q-2 -3 11 14Q-2 34 -27 11Z','#ffc532','#eb8c21',3)
    p('M18 -17Q44 -23 42 -13Q36 -3 19 -6Z','#ff783a')
    circle(c,7,-23,5,ink);circle(c,8,-25,1.8,white)
    oval(c,-4,-13,7,3,'#ff9365')
    oval(c,-8,-34,9,4,'#fff9ac',null,0,-.43)
  }else if(i===1){
    p('M-44 19Q12 30 30 -29L29 -43L40 -42L38 -25C57 27 -9 65 -44 26Z','#ffcf2f')
    p('M-34 25Q18 23 34 -22Q28 31 -34 25Z','#fff796',null)
    p('M-39 23Q6 50 36 -3',null,'#d89617',3)
    rect(c,28,-45,14,9,'#76503e',ink,3,3);circle(c,-41,23,5,'#79503e')
    for(let j=0;j<4;j++)circle(c,12+j*5,26-j*4+(j%2)*4,1.5,'#aa5a28')
  }else if(i===2){
    rect(c,-29,-47,58,95,'#63788d',ink,4,11)
    rect(c,-29,-47,55,91,ink,ink,4,10)
    rect(c,-25,-42,47,80,gradient(c,0,-41,0,39,'#64eeff','#8781ff','#ff93ce'),null,0,7)
    rect(c,-13,-44,23,7,ink,null,0,4)
    p('M-24 -16L2 -36H17L-24 2Z','#ffffff66',null)
    label(c,'!',-1,-2,40,white)
    rect(c,-10,30,18,3,white,null,0,2)
  }else if(i===3){
    circle(c,0,0,45,'#ec5a45',ink,4)
    circle(c,-3,-6,38,'#ff9250')
    for(const d of ['M-32 -31L32 31','M-30 32L30 -32','M-44 -3Q-3 4 -4 44','M5 -44Q5 -7 44 3'])p(d,null)
    oval(c,-21,-24,13,5,'#ffce8c',null,0,-.7)
  }else if(i===4){
    rect(c,-46,-22,92,55,'#d46199',ink,4,18)
    rect(c,-46,-31,92,52,'#ffa6d7',ink,4,18)
    rect(c,-35,-23,70,36,'#ffe7ff','#df68a0',2,14)
    label(c,'SOAP',0,-5,19,'#ce4e87')
    circle(c,31,-30,11,'#9ef3ff',ink,3);circle(c,29,-34,4,white)
  }else if(i===5){
    circle(c,0,0,46,'#349475',ink,3)
    circle(c,-4,-5,41,'#8cd84b')
    for(let k=-2;k<=2;k++){
      p('M-6 -42Q'+(k*35-12)+' -3 5 43Q'+(k*35+12)+' -3 -6 -42Z','#227553',null)
    }
    oval(c,-17,-25,14,6,'#e8ff9e',null,0,-.5)
    p('M-6 -41Q-13 -56 -1 -52',null,ink,3)
  }else if(i===6){
    for(const k of [-36,36])rect(c,k-3,16,6,11,'#a76a46',ink,1.7,2)
    rect(c,-43,-27,86,43,'#a62956',ink,2,9)
    for(const k of [-36,0]){
      rect(c,k,-26,36,32,'#f95978',ink,1.6,6)
      circle(c,k+17,-13,2,'#a63057')
      rect(c,k,1,36,13,'#ff99a4',ink,1.6,5)
    }
    rect(c,-42,13,84,9,'#c43661',ink,2,3)
    for(const k of [-49,35]){
      rect(c,k,-6,14,28,'#f45170',ink,2,5)
      rect(c,k,-6,14,9,'#ffa3b3',ink,1.6,5)
    }
  }else{
    p('M0 -22Q-9 -49 23 -42',null,ink,6)
    circle(c,0,5,39,ink,ink,4)
    circle(c,-6,0,32,'#465574')
    rect(c,-15,-35,30,11,'#7b95aa',ink,4,3)
    poly(c,[26,-52,30,-45,39,-45,32,-39,34,-31,26,-36,18,-31,20,-41,13,-48,23,-45],'#ffe445','#f45d2b',3)
    rect(c,-29,-6,58,25,'#ff644a',null,0,4)
    label(c,'TNT',0,7,22,white)
    oval(c,-19,-17,8,4,'#a6cae4',null,0,-.5)
  }
  c.restore()
}

export function bathroom(c,w,h,y){
  rect(c,0,0,w,h,gradient(c,0,0,0,y,'#c0f2e3','#50b4ca'))
  for(let i=0;i<y;i+=84)for(let x=-37;x<w;x+=84){
    rect(c,x,i,84,84,null,'#faffea9e',4,4)
    line(c,x+4,i+5,x+78,i+5,'#3996af66',3)
    line(c,x+10,i+72,x+34,i+48,'#ffffff35',6)
    if((x+37+i)%252===0)poly(c,[x+29,i+43,x+42,i+29,x+55,i+43,x+42,i+56],'#ffffff40')
  }
  rect(c,0,y,w,h-y,gradient(c,0,y,0,h,'#feae95','#ffe3bb'))
  for(let i=-8;i<=8;i++)line(c,w/2+i*98,y,w/2+i*210,h,white,4)
  for(let i=1;i<5;i++)line(c,0,y+i*i*16+30,w,y+i*i*16+30,white,4)
  rect(c,-5,y-19,w+10,27,'#ebfcfa','#5286ab',3,5)
  rect(c,0,y-7,w,13,'#a1cccc')
  const x=w<700?w-40:w-136
  c.save();c.translate(x,121)
  if(w<700)c.scale(.69,.69)
  rect(c,-62,-46,125,102,'#558ba248',null,0,16)
  rect(c,-66,-51,130,101,'#e6f7ff',ink,4,15)
  rect(c,-53,-41,104,78,'#94b9ce',ink,3,7)
  rect(c,-44,-29,98,70,white,ink,3,17)
  oval(c,36,6,20,35,pale,ink,3)
  oval(c,36,6,8,17,'#937057',ink,3)
  path(c,'M-44 4H17V72L9 65L0 72L-8 66L-17 73L-24 66L-32 72L-44 66Z',white,ink,3)
  for(let i=-40;i<13;i+=10)line(c,i,33,i+4,33,'#90b1be',2)
  c.restore()
  c.save();c.translate(w<700?34:123,y-55)
  if(w<700)c.scale(.55,.55)
  for(let i=-2;i<=2;i++){
    c.save();c.rotate(i*.52)
    path(c,'M0 0Q-60 -85 -3 -116Q48 -154 0 0Z',i%2?'#42b776':'#82da6e',ink,4)
    line(c,0,-4,-8,-86,'#2e895e',3)
    c.restore()
  }
  path(c,'M-50 -7L-37 66Q-33 79 34 72L51 -6Z','#ef7752',ink,4)
  rect(c,-56,-11,112,24,'#ffb362',ink,4,7)
  line(c,-32,26,-26,57,'#ffd184',8)
  c.restore()
}

export function ceramic(c,lever){
  const p=(s,f,l=4)=>path(c,s,f,ink,l)
  const ceramic=gradient(c,-155,0,151,0,'#82b2ce',pale,white,white,'#b5d9e7')
  oval(c,-4,159,198,33,'#64427634')
  oval(c,-20,155,146,23,'#40356352')
  p('M-150 -29L-115 34L-133 132Q-144 163 -52 167Q42 173 80 152L76 58Z',ceramic)
  p('M-148 -20Q-151 102 5 120Q166 128 175 0Z',ceramic)
  path(c,'M-139 22Q-109 97 82 82Q166 58 164 27Q41 82 -139 22Z','#729bc4')
  p('M-189 -186L-130 -162L98 -181L90 -50L-118 -21L-177 -43Z','#90bfd4')
  p('M-136 -166L100 -179L92 -50L-124 -30Z',ceramic)
  p('M-195 -192Q-200 -202 -178 -204L36 -220L99 -201Q112 -198 109 -181L-131 -157L-194 -176Z',pale)
  p('M-195 -196L-133 -173L107 -194L39 -218L-183 -206Q-195 -205 -195 -196Z',white,3)
  c.save();c.translate(52,-140)
  circle(c,0,0,19,'#76a7bc',ink,4);circle(c,0,0,13,white)
  c.rotate(lever*.63-.13)
  rect(c,-8,-10,68,25,'#bd3340',ink,4,12)
  rect(c,-8,-14,68,23,'#ff654c',ink,4,12)
  line(c,10,-7,46,-7,'#ffb991',5)
  c.restore()
  // Seat open, tank in back.
  oval(c,-65,-86,92,98,'#86b4cb',ink,4,-.46)
  oval(c,-56,-85,91,95,white,ink,4,-.46)
  oval(c,-55,-85,73,77,gradient(c,-95,-160,-44,-50,'#92b7cf','#e5f9ff'),shade,3,-.46)
  path(c,'M-117 -90Q-110 -154 -46 -146',null,'#efffff',8)
  oval(c,2,5,176,72,'#95bad2',ink,4)
  oval(c,2,-4,176,71,ceramic,ink,4)
  oval(c,2,-13,174,66,white,ink,4)
  oval(c,2,-13,139,48,gradient(c,0,-46,0,35,'#48749e','#92c9de',white),ink,3)
  path(c,'M-135 19Q-66 55 60 42',null,'#c4e4ed',6)
}
