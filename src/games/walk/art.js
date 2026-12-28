import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
const ink='#33223e',cream='#fff7dc',gold='#ffad31',rust='#c86225'
const tau=Math.PI*2
const mirrored=(c,fn)=>{c.save();fn(1);c.scale(-1,1);fn(-1);c.restore()}

function tree(c,x,y,z){
  c.save();c.translate(x,y);c.scale(z,z)
  oval(c,4,34,67,49,'#215d4d40')
  rect(c,-10,0,20,54,'#995142','#6a3a36',3,7)
  const leaves=[[-33,7,34],[0,16,42],[37,1,34],[-22,-22,36],[15,-29,44]]
  for(const [dx,dy,r] of leaves)circle(c,dx,dy,r,'#419258','#2b684f',4)
  for(const [dx,dy,r] of leaves){
    circle(c,dx,dy,r-2,'#459e54')
    circle(c,dx,dy-7,r-8,'#72bb43')
    oval(c,dx-8,dy-19,r*.35,6,'#b9e359',null,0,-.36)
    oval(c,dx+9,dy-12,5,3,'#cbec74')
  }
  c.restore()
}
function bench(c,x,y){
  c.save();c.translate(x,y)
  rect(c,-31,-54,77,138,'#24655644',null,0,13)
  for(const s of [-1,1])rect(c,-33,s*46-7,76,14,'#39474f','#2d3245',2,5)
  for(let i=0;i<4;i++){
    rect(c,i*17-34,-61,16,132,'#e68243','#914738',2,3)
    line(c,i*17-31,-57,i*17-31,66,'#ffbf63',2)
    for(const s of [-1,1])circle(c,i*17-26,s*46,2,'#75443b')
  }
  c.restore()
}
export function park(c,w,h,r,offset){
  const t=offset*h
  const left=w/2-r,right=w/2+r
  rect(c,0,0,w,h,'#a8d346')
  for(let i=0;i<9;i++){
    const y=(i*120-t%120)-60
    rect(c,0,y,w,60,'#95ca51')
    for(let j=0;j<6;j++){
      const x=j*31
      path(c,'M'+x+' '+(y+77)+'q-6 -5 -4 -10l5 5q3 -10 5 -4l-3 8','#70ab47')
    }
  }
  rect(c,left-12,0,2*r+24,h,'#6fa856')
  rect(c,left-5,0,2*r+10,h,'#c3865d')
  rect(c,left+2,0,2*r-4,h,gradient(c,left,0,right,0,'#e6ae70','#ffd697','#facc83','#e6ad6d'))
  for(let i=-1;i<12;i++){
    const y=i*83-t%83
    for(const edge of [left,right]){
      rect(c,edge-6,y,13,82,cream,'#c18557',1.5,3)
    }
  }
  for(let i=0;i<100;i++){
    const x=left+24+(i*113.1)%(2*r-48),y=((i*371-t)%h+h)%h
    oval(c,x,y,i%5+2,1+i%2,i%2?'#f9e0a9':'#d79b6166')
  }
  for(const s of [-1,1]){
    const x=w/2+s*(r+69)
    for(let i=0;i<5;i++){
      const y=((i*232+112*s-t)%1160+1160)%1160-210
      if(i===1||i===4)bench(c,x,y)
      else tree(c,x,y,.94+i*.07)
      for(let k=0;k<3;k++){
        const u=x-s*(30+12*k),v=y+108+Math.sin(k*5)*16
        circle(c,u,v,6,cream);circle(c,u,v,3,'#ecb329')
      }
    }
  }
}

export function cone(c,x,y,scale,kicked){
  c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(kicked?1.25:0)
  oval(c,0,8,37,12,'#67354b2f')
  rect(c,-30,-8,60,23,'#ef531e',ink,3,6)
  path(c,'M-21 1L-7 -52Q0 -56 7 -52L21 1Q0 10 -21 1Z','#ff6c22',ink,3)
  path(c,'M-15 -15L-12 -27Q0 -23 12 -27L15 -15Q0 -10 -15 -15Z',cream)
  path(c,'M-10 -37L-8 -44Q0 -42 8 -44L10 -37Q0 -33 -10 -37Z',cream)
  oval(c,0,-52,6,2,ink)
  c.restore()
}
export function bone(c,x,y,scale,t){
  c.save();c.translate(x,y);c.scale(scale,scale)
  oval(c,0,5,26,7,'#552e3724')
  c.translate(0,-15+Math.sin(t*5)*4);c.rotate(-.32)
  circle(c,0,0,28,'#ffdc38','#ec9129',3)
  circle(c,0,0,24,null,'#fff389',2)
  path(c,'M-10 -5C-13 -17 -29 -8 -20 0C-29 8 -13 17 -10 5L10 5C13 17 29 8 20 0C29 -8 13 -17 10 -5Z',cream,ink,2.3)
  c.restore()
}
export function squirrel(c,x,y,s,t){
  c.save();c.translate(x,y+Math.sin(t*14)*5);c.scale(s*.78,.78)
  oval(c,0,25,33,9,'#67354b44')
  path(c,'M0 19Q-52 10 -42 -26C-36 -52 -4 -45 -14 -25C-28 -14 -28 -2 0 3Z',rust,ink,3)
  path(c,'M-37 -29Q-26 -43 -16 -31Q-28 -35 -37 -18Z',gold)
  oval(c,0,7,16,19,rust,ink,3);oval(c,5,8,10,16,cream)
  poly(c,[-9,-26,-9,-44,3,-33],rust,ink,3)
  oval(c,6,-16,20,18,'#e68531',ink,3);oval(c,15,-10,12,7,cream)
  circle(c,12,-20,4,ink);circle(c,13,-21,1.4,'#fff');circle(c,25,-13,3,ink)
  c.restore()
}
function sneaker(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(a)
  path(c,'M-12 -9Q4 -4 16 -11L23 -3Q38 5 31 16L-12 16Z','#f0584e',ink,3)
  rect(c,-13,10,47,8,cream,ink,3,4)
  line(c,7,-3,13,4,cream,3);line(c,14,-4,20,1,cream,3)
  c.restore()
}
export function jogger(c,x,y,k,t,lean,panic,walking){
  const pace=walking?Math.sin(t*13):.2
  c.save();c.translate(x,y);c.scale(k,k)
  oval(c,0,80,62,12,'#86493835')
  c.translate(0,walking?-Math.abs(pace)*6:Math.sin(t*2)*2)
  c.rotate(lean*.23)
  for(const s of [-1,1]){
    c.save();c.scale(s,1)
    const px=29+pace*s*15,py=57-pace*s*19
    for(const [color,width] of [[ink,27],['#304879',20]]){
      line(c,11,6,px,34,color,width)
      line(c,px,34,px+3,py,color,width)
    }
    sneaker(c,px+3,py,pace*s*.21)
    c.restore()
  }
  // Free arm trails behind, leash arm reaches forward.
  for(const [color,width] of [[ink,22],['#ffb17e',15]])
    line(c,-28,-26,-56,-19-pace*28,color,width)
  circle(c,-60,-20-pace*28,11,'#ffba7e',ink,3)
  path(c,'M-49 -39Q-33 -67 4 -52Q40 -56 50 -23L34 -11L33 18Q0 34 -33 17L-31 -16L-45 -17Z','#368ac7',ink,3.5)
  path(c,'M-32 5Q2 20 33 6L32 17Q0 31 -32 17Z','#2451a1')
  line(c,-18,-19,-13,-3,cream,3)
  line(c,12,-19,11,-7,cream,3)
  path(c,'M-8 -15L-16 1L-6 -2L-8 9L8 -8L-1 -6L4 -16Z','#ffe347')
  for(const [color,width] of [[ink,23],['#ffbc82',16]])line(c,39,-16,39,17,color,width)
  c.save();c.translate(0,-76);c.rotate(-lean*.38)
  oval(c,0,-5,48,42,'#9a4528',ink,3)
  mirrored(c,()=>circle(c,41,11,10,'#ffae78',ink,3))
  rect(c,-41,-31,82,74,'#ffbf89',ink,3,31)
  path(c,'M-42 -5Q-54 -27 -39 -40Q-23 -68 15 -54Q34 -43 52 -53Q53 -41 41 -35Q58 -34 47 -24Q28 -5 -4 -24Q-29 -13 -34 -19L-34 -4Z','#b9532a',ink,3)
  path(c,'M-26 -38Q-4 -60 20 -42Q-6 -47 -11 -34Z','#f08b34')
  mirrored(c,()=>{
    oval(c,18,5,16,18,cream,ink,3)
    circle(c,18-lean*6,10,5,ink);circle(c,17-lean*6,8,1.7,'white')
    line(c,8,-16,25,-23,ink,3.7)
    oval(c,30,23,6,3,'#f57759')
  })
  line(c,-3,4,3,4,ink,3)
  oval(c,0,16,6,4,'#ea8050')
  if(panic){oval(c,0,30,12,9,'#711e3d',ink,2.5);oval(c,0,34,6,3,'#f2726c')}
  else path(c,'M-13 31Q-6 24 9 27L14 34L-12 33Z',cream,ink,2.3)
  path(c,'M-54 -22Q-69 -8 -58 -4Q-48 -4 -54 -22Z','#85f0f0',ink,2)
  c.restore()
  oval(c,39,24,12,15,null,'#3d2140',6)
  circle(c,39,17,11,'#ffb572',ink,2.5)
  c.restore()
}
export function puppy(c,x,y,k,t,steer,walking,ouch){
  const bounce=walking?Math.abs(Math.sin(t*13))*6:0
  c.save();c.translate(x,y);c.scale(k,k)
  oval(c,0,35,70,13,'#63374342')
  c.translate(0,-bounce);c.rotate(steer*.115)
  // Wagging tail
  c.save();c.translate(8,-61);c.rotate(Math.sin(t*11)*.74)
  path(c,'M-4 8C-22 -18 -35 -47 -11 -50Q8 -53 4 -30L7 9Z',gold,ink,3)
  path(c,'M-22 -32Q-28 -48 -11 -49Q6 -50 3 -32Q-11 -25 -22 -32Z',cream)
  c.restore()
  oval(c,0,-35,44,58,gold,ink,3.5)
  mirrored(c,s=>{
    const f=walking?s*Math.sin(t*13):0
    oval(c,37+f*4,22+f*11,17,14,cream,ink,3.2)
    line(c,40+f*4,25+f*11,41+f*4,35+f*11,rust,2)
    line(c,31+f*4,26+f*11,32+f*4,35+f*11,rust,2)
  })
  path(c,'M-41 -69Q1 -88 41 -69L44 -48Q0 -59 -44 -48Z','#f44b4b',ink,3)
  line(c,-13,-68,13,-68,'#ffbf53',4)
  rect(c,-46,-10,92,28,'#f54f4f',ink,3,14)
  circle(c,0,19,11,'#ffda43',ink,2.8)
  c.save();c.translate(0,-31);c.rotate(-steer*.28)
  mirrored(c,s=>{
    c.save();c.translate(40,-28);c.rotate(-.24+Math.sin(t*13)*.27)
    path(c,'M-10 10Q-4 -21 18 -18Q54 -14 60 16Q50 39 14 20Z','#a94a23',ink,3.4)
    path(c,'M15 1Q41 -1 48 18Q35 23 15 12Z','#e87934')
    c.restore()
  })
  path(c,'M-54 -1C-57 -40 -24 -54 0 -50Q47 -52 54 -9Q67 25 32 39Q1 55 -34 40Q-68 30 -54 -1Z',gold,ink,3.6)
  path(c,'M0 -48Q-10 -39 -8 -17Q-8 -1 -29 7C-72 18 -39 43 0 45C45 43 63 14 28 7Q8 2 9 -15Q11 -35 0 -48',cream)
  mirrored(c,()=>{
    if(ouch){line(c,15,-18,32,-2,ink,4);line(c,32,-18,15,-2,ink,4)}
    else{
      oval(c,24,-10,11,14,cream,ink,2.6)
      oval(c,24+steer*3,-8,7.8,10.2,ink)
      circle(c,21+steer*3,-13,3,cream)
    }
    oval(c,26,-31,8,4,cream)
    oval(c,41,8,7,4,'#fa8051')
  })
  path(c,'M-19 21Q0 27 19 21Q16 39 0 38Q-12 38 -19 21Z','#84243e',ink,2.5)
  path(c,'M-10 32Q-13 52 2 53Q17 53 11 31Q3 29 -10 32Z','#ff6f84',ink,2.5)
  line(c,1,34,1,44,'#b53259',2.5)
  path(c,'M-22 17Q-14 29 0 16Q13 29 22 17',cream,ink,3)
  oval(c,0,8,14,9,ink)
  oval(c,-4,4,5,2.2,'#9f8495')
  line(c,0,12,0,17,ink,3)
  c.restore();c.restore()
}
