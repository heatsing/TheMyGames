// The scenery is painted once onto seamless strips. Daylight, cloud banks,
// grass and the occasional turning sail move at different depths.
const tau=Math.PI*2
const mod=(n,m)=>n-Math.floor(n/m)*m
const rand=i=>mod(Math.sin(i*1.971+4.25)*14367.12,1)
const paint=(c,fill,stroke,line=2)=>{
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
}
function shape(c,d,f,s,b=2){
  const p=new Path2D(d)
  if(f){c.fillStyle=f;c.fill(p)}
  if(s){c.lineWidth=b;c.strokeStyle=s;c.stroke(p)}
}
function oval(c,x,y,w,h,f,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(c,f)
}
function rect(c,x,y,w,h,f){
  c.fillStyle=f;c.fillRect(x,y,w,h)
}
function grad(c,top,bottom,...colors){
  const g=c.createLinearGradient(0,top,0,bottom)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function place(c,x,y,s,fn){
  c.save();c.translate(x,y);c.scale(s,s);fn(c);c.restore()
}

const pics=new Map()
function picture(id,width,height,fn,density=1.25){
  if(!pics.has(id)){
    const img=document.createElement('canvas')
    img.width=Math.round(width*density);img.height=Math.round(height*density)
    const b=img.getContext('2d')
    b.scale(img.width/width,img.height/height)
    b.lineJoin=b.lineCap='round'
    fn(b,width,height)
    pics.set(id,img)
  }
  return pics.get(id)
}
function strip(c,w,viewH,id,period,top,h,x,y,s,fn){
  if(y+top*s>viewH||y+(h+top)*s<0)return
  const img=picture(id,period,h,(b,w)=>{
    b.translate(0,-top)
    fn(b,w)
  })
  // Overlap tile edges by a fraction of a CSS pixel to avoid hairlines.
  const step=period*s
  for(let l=mod(x,step)-step;l<w;l+=step)c.drawImage(img,l,y+top*s,step+.8,h*s)
}
function puff(c,w,h){
  c.translate(0,1)
  const f=grad(c,0,h,'#fffef1','#fffef3','#def5f8','#a6e4f7')
  shape(c,'M4 87Q-1 72 23 71Q28 45 50 52C53 14 88 6 110 21C126 -17 191 -1 193 40C211 27 239 40 243 63Q261 55 277 77Q301 76 307 89Q275 94 230 93Q193 104 144 95Q43 102 4 87Z',f)
  shape(c,'M5 87Q43 82 65 87Q67 61 99 68C109 30 162 26 170 72Q188 60 204 77Q238 61 255 83L301 89Q224 99 144 95Q48 101 5 87Z','#8dd7ee33')
  oval(c,65,93,65,3,'#f7ffff99')
  oval(c,247,95,60,1.8,'#f7ffffba')
  oval(c,145,103,76,1.8,'#f9ffff80')
}
function sky(c,w,h,s,t,ox,up,base){
  const high=Math.min(1,up/(h*1.5))
  rect(c,0,0,w,h,grad(c,-h*.08,h,'#1889df','#46cdf6','#b6eef9','#fff4c8'))
  if(high){
    c.save();c.globalAlpha=high
    rect(c,0,0,w,h,grad(c,0,h,'#235ace','#2fa5ef','#82e4ff'));c.restore()
  }
  const sx=.766*w,sy=.204*base+Math.min(h*.19,.05*up)
  const sun=picture('sun',520,520,b=>{
    const glow=b.createRadialGradient(260,260,21,260,260,254)
    glow.addColorStop(0,'#fff7b8db');glow.addColorStop(.42,'#fffbd645');glow.addColorStop(1,'#fffdb900')
    rect(b,0,0,520,520,glow)
    oval(b,260,260,53,53,'#ffffd635')
    oval(b,260,260,43,43,grad(b,217,303,'#fffef2','#fff4b0'))
  })
  c.drawImage(sun,sx-260*s,sy-260*s,520*s,520*s)
  const cloud=picture('cirrus',312,108,puff,1.75)
  const bank=(y,drift,f,off,space,alpha)=>{
    const rowHeight=540*s
    c.save();c.globalAlpha=alpha
    for(let j=Math.floor((y-h-50*s)/rowHeight);j<=Math.floor((y+120*s)/rowHeight);j++){
      const top=y-j*rowHeight
      if(j<0&&top>base*.83+up*.25)continue
      const v=off*s-ox*drift+t*(3+drift*18)*s+j*121*s
      const delta=space*s
      for(let i=Math.floor((-v-350*f*s)/delta);i<=(w-v)/delta;i++){
        const z=(.76+.42*rand(i+j*31))*s*f
        c.drawImage(cloud,v+i*delta,top-z*86+20*s*Math.sin(i*14+j*22),312*z,108*z)
      }
    }
    c.restore()
  }
  bank(.265*base+up*.26,.045,.68,18,556,.88)
  bank(.55*base+up*.36,.084,1.04,-170,675,.81)
  bank(.72*base+up*.29,.042,1.42,-221,344,.77)
  // A few kestrels in the distance.
  const flock=mod(.53*w+t*s*9-ox*.08,w+380*s)-51*s
  c.save()
  c.strokeStyle='#3476a8aa';c.lineCap='round';c.lineWidth=1.7*s
  for(let j=0;j<3;j++){
    const x=flock+j*21*s,y=base*.411+up*.22+(j===1?-8:3)*s+Math.sin(t*1.5+j)*s*3
    const b=3.5*s*Math.sin(t*4-j)
    c.beginPath();c.moveTo(x-6*s,y-b);c.quadraticCurveTo(x-2*s,y-b-1.5*s,x,y)
    c.quadraticCurveTo(x+2*s,y-b-1.5*s,x+6*s,y-b);c.stroke()
  }
  c.restore()
}

function mountain(c,w){
  shape(c,'M0 -165 Q40 -165 113 -225T227 -235L269 -202Q291 -214 321 -198L385 -156L527 -216Q549 -226 566 -219L618 -235Q662 -246 684 -213L751 -156L835 -179Q900 -203 928 -192Q977 -227 1031 -260Q1061 -281 1087 -252L1153 -199L1200 -206Q1235 -212 1286 -174Q1332 -136 1405 -188L1498 -213Q1539 -176 1600 -165V8H0Z',grad(c,-270,-96,'#74b9e4','#90d7ea','#daefdc'))
  shape(c,'M113 -225Q186 -285 227 -235L269 -202L205 -222L171 -205L156 -222L125 -210ZM968 -224L1031 -260Q1061 -281 1087 -252L1153 -199L1071 -232L1058 -219L1044 -234L1005 -221L1015 -237Z','#d6f4f5')
  shape(c,'M1056 -265L1017 -167L980 -180L941 -146L876 -155L923 -187L968 -224L1015 -237L1005 -221L1044 -234Z M654 -238L600 -170L555 -158H399L527 -216L557 -218Z','#488dd123')
  for(let j=0;j<2;j++){
    const y=x=>-142+26*j+Math.cos(x*tau*3/w+j)*31+Math.sin(tau*x*7/w+j)*17
    const f=j?grad(c,-152,-45,'#409fb9','#78c7c3'):grad(c,-203,-75,'#58a8cc','#96dbde')
    c.beginPath();c.moveTo(0,8)
    for(let x=0;x<=w;x+=2)c.lineTo(x,y(x)-(x===w?rand(j):rand(x+j))*6)
    c.lineTo(w,8);paint(c,f)
    for(let i=0;i<335;i++){
      const x=i*w/335,b=y(x)+5
      c.beginPath();c.moveTo(x-4,b);c.lineTo(x,b-7-rand(i)*16);c.lineTo(x+4,b);paint(c,f)
    }
  }
  for(let n=0;n<5;n++)oval(c,161+n*296,-172-24*Math.sin(n*3),72+n*8,2,'#f3ffef63')
}
function tree(c,variant=0){
  rect(c,-3,-36,6,36,'#537455')
  if(variant===2){
    oval(c,0,-38,10,31,'#1b8970');oval(c,3,-43,7,25,'#56b553')
    oval(c,4,-56,5,13,'#98d24e');return
  }
  const shades=variant?['#2e946a','#59b648','#a1d940','#d3e954']:['#197e6a','#349f4a','#7cc936','#bee046']
  oval(c,0,-29,25,19,shades[0])
  oval(c,-13,-40,13,14,shades[1]);oval(c,4,-39,23,22,shades[1])
  oval(c,9,-46,19,14,shades[2]);oval(c,4,-52,14,11,shades[3])
  oval(c,17,-49,8,8,shades[3]);oval(c,-15,-47,8,6,shades[2])
  shape(c,'M-1 -5L-3 -35L1 -28L8 -32L2 -23L2 -8Z','#4e6f48')
}
function field(c,w){
  const y=(x,j)=>-114+j*38+Math.cos(tau*x*2/w+j*2.1)*21+Math.sin(tau*x*5/w+j)*11
  for(let j=0;j<3;j++){
    const greens=[['#b5dc5a','#64b36a'],['#cde960','#7abe55'],['#a5d84c','#64b14c']][j]
    c.save();c.beginPath();c.moveTo(0,15)
    for(let x=0;x<=w;x+=4)c.lineTo(x,y(x,j))
    c.lineTo(w,15);c.closePath();paint(c,grad(c,-144+j*38,-52+j*38,...greens));c.clip()
    for(let i=-1;i<12;i++){
      c.save();c.translate((i+.5)*160,-114+j*38)
      c.transform(1,0,Math.sin(j*2+i)*.89,1,0,0)
      const seed=(i+j+10)%5
      rect(c,-78,-48,154,149,['#f4d75b','#78c551','#aad54c','#f9e474','#90cb50'][seed])
      for(let m=0;m<10;m++)rect(c,-77+m*16,-52,7,155,'#fcffbe52')
      c.restore()
    }
    c.restore()
    for(let i=0;i<26;i++){
      const x=50+rand(i*5+j)*1500
      if(i%4===0)continue
      place(c,x,y(x,j),.21+.24*rand(i*3+1),b=>tree(b,i%3))
    }
  }
  shape(c,'M102 -4C94 -43 384 -44 338 -65C307 -81 320 -98 377 -103Q333 -93 356 -75C450 -19 188 -41 185 0Z M1064 0Q1022 -44 1137 -62Q1300 -76 1261 -91Q1225 -101 1260 -120Q1231 -103 1277 -94Q1333 -73 1163 -53Q1069 -39 1116 0Z','#ffee9c')
  rect(c,0,-162,w,174,grad(c,-162,0,'#a2edc200','#dbffe354'))
  c.beginPath();c.moveTo(0,19)
  for(let x=0;x<=w;x+=4)c.lineTo(x,Math.sin(x*tau*6/w)*6-4)
  c.lineTo(w,19);paint(c,'#95d447')
}
function barn(c){
  // Corrugated grain silo and a gambrel roof.
  rect(c,-93,-97,39,98,'#5d8595')
  rect(c,-90,-97,22,92,'#8eb5c3');rect(c,-73,-97,16,95,'#f9f3d5')
  for(let n=0;n<5;n++)rect(c,-94,-98+n*16,41,3,'#668597')
  shape(c,'M-96 -96Q-93 -119 -74 -119Q-54 -119 -51 -96Z','#697d91','#396275',3)
  shape(c,'M-69 -117Q-55 -111 -53 -98H-62Z','#d9ead9')
  rect(c,-68,-62,72,62,'#b4413e')
  for(let i=0;i<6;i++)rect(c,-67+i*10,-60,2,58,'#8b3b3f')
  rect(c,0,-61,71,61,'#ee633f')
  shape(c,'M-4 -60L13 -86L34 -97L57 -86L75 -60Z','#f87a46')
  for(let i=0;i<3;i++){
    rect(c,-58+i*20,-45,14,16,'#ffe8b6');rect(c,-56+i*20,-42,10,11,'#4b4654')
  }
  shape(c,'M-78 -59L-62 -91L-36 -105H34L6 -89L-6 -59Z','#315672','#334958',3)
  shape(c,'M-76 -63L-62 -92H8L-3 -63Z','#49738b')
  for(let i=0;i<5;i++)shape(c,'M'+(-74+i*15)+' -62l13 -27',null,'#385c71',2)
  shape(c,'M-71 -63V0M-3 -60V0M71 -63V0M-8 -59L6 -91L34 -106L62 -91L78 -59M-1 -58H73',null,'#fff1c9',5)
  rect(c,23,-84,22,20,'#ffeac5');rect(c,26,-81,16,15,'#484756')
  rect(c,33,-82,2,17,'#ffeac5')
  rect(c,6,-50,55,50,'#ffecc5');rect(c,10,-46,47,46,'#963e3e')
  shape(c,'M34 -46V0M10 -45L57 -1M57 -45L10 -1',null,'#fff3d2',3)
  shape(c,'M-6 -59L7 -91L34 -106L61 -91L75 -59',null,'#fff5cf',4)
}
function mill(c){
  shape(c,'M-26 0L-14 -83H14L25 0Z','#fdf0c7','#6d9167')
  shape(c,'M-26 0L-14 -83H0L-6 0Z','#bfcdab')
  shape(c,'M-24 -80L0 -106L25 -80Z','#d24a34','#71463f')
  rect(c,1,-36,8,10,'#5b5345');rect(c,-9,-17,16,17,'#664635')
}
function fence(c){
  for(const h of [-13,-25]){
    rect(c,0,h,282,6,'#9a7043');rect(c,0,h,282,4,'#ffe0a3')
  }
  for(let x=0;x<=282;x+=47){
    place(c,x,0,1,b=>{
      shape(b,'M-4 0L-4 -30L-1 -36L5 -33V0Z','#bf8752','#866346',1.7)
      rect(b,-4,-31,6,28,'#efbd74')
      oval(b,0,-24,1.4,1.4,'#995731')
    })
  }
}
function farm(c,w){
  const top=x=>-27+Math.sin(x*tau*4/w)*9
  c.beginPath();c.moveTo(0,0)
  for(let i=0;i<=w;i+=2)c.lineTo(i,top(i))
  c.lineTo(w,0);paint(c,grad(c,-30,0,'#bade4e','#72c23b'))
  place(c,288,-26,.91,barn)
  place(c,1143,-24,1,mill)
  for(let k=0;k<3;k++)place(c,48+k*520,-8,.95,fence)
  for(let i=0;i<160;i++){
    const x=10+rand(i*42)*1570
    if(Math.abs(x-288)<110||Math.abs(x-1143)<42)continue
    const y=top(x)
    if(i%6===5){
      place(c,x,y,.65+.48*rand(i+7),b=>tree(b,i%4===1?2:i%2))
    }else{
      const a=6+rand(i*22+1)*13
      oval(c,x,y+3,a,a,'#368e4f');oval(c,x+2,y-2,a*.88,a*.76,'#78be33')
      oval(c,x+5,y-a*.48,a*.49,a*.38,'#a8db3c')
    }
  }
  for(let i=0;i<18;i++){
    const x=630+i*13
    place(c,x,-7+Math.cos(i)*3,.78,b=>{
      oval(b,0,-10,8,9,'#649f3f');oval(b,0,-14,6,6,'#fda127')
      oval(b,0,-14,3,3,'#97642f')
    })
  }
  for(let i=0;i<145;i++){
    const x=rand(i)*w
    oval(c,x,-rand(i+9)*14,2,1.7,i%3?'#ffe873':'#fffdd8')
  }
}
function sod(c,w){
  const top=(x,j)=>j*18+Math.cos(x*tau*14/w+j)*3+Math.sin(x*tau*7/w+j)*5
  rect(c,0,0,w,244,grad(c,0,220,'#804330','#b56638','#884735','#63374a'))
  for(let j=4;j<12;j++){
    c.beginPath();c.moveTo(0,250)
    for(let x=0;x<=w;x+=2)c.lineTo(x,top(x,j))
    c.lineTo(w,250);paint(c,j%2?'#541b4119':'#fc972317')
  }
  for(let i=0;i<140;i++){
    const x=15+rand(i)*(w-30),y=54+rand(i+26)*183,a=2+rand(i+137)*10
    oval(c,x,y+1,a,a*.59,'#602f3688',Math.sin(i)*.41)
    oval(c,x,y-1,a*.84,a*.5,'#e08743aa',Math.sin(i)*.41)
  }
  for(let j=0;j<4;j++){
    const y=[46,36,23,12][j]
    c.beginPath();c.moveTo(0,-1);c.lineTo(w,-1)
    for(let x=w;x>=0;x-=2)c.lineTo(x,y+top(x,0))
    paint(c,['#613532','#357639','#78bc2e','#bcdf36'][j])
  }
  rect(c,0,0,w,6,'#e8ec50')
  for(let i=0;i<270;i++){
    const x=5+rand(i)*(w-10),y=rand(i+8)*23
    oval(c,x,y+1,1+rand(i*4),3.5,i%2?'#649c2f':'#d1eb4f',.4+i*.11)
    if(i%2===0)place(c,x,0,.32+rand(i+124)*.7,b=>{
      shape(b,'M-8 2Q-8 -2 -11 -7L-3 -3L-6 -13L1 -5L7 -11L5 -2L11 -5L6 2Z',i%4?'#94cd32':'#b5e048')
    })
  }
}

export function drawLand(c,{w,h,ground,offset=0,travel,t=0,scale=1,altitude=0}){
  if(!(w*h>0&&scale>0))return
  const s=Math.min(h/570,w/500,2.4),up=altitude*scale,base=ground-up
  const move=travel??offset*scale
  c.save()
  sky(c,w,h,s,t,move,up,base)
  // Each strip moves a little less than the one in front of it.
  const far=base+.16*up,mid=base+.35*up,near=base+.73*up
  if(far-280*s<h){
    strip(c,w,h,'peaks',1600,-280,292,-mod(move*.117,1600*s),far,s,mountain)
    if(far<h)rect(c,0,far,w,h-far,'#78c7c3')
  }
  if(mid-190*s<h){
    strip(c,w,h,'fields',1600,-190,210,-mod(move*.298,1600*s),mid,s,field)
    if(mid<h)rect(c,0,mid+10*s,w,h-mid,grad(c,mid+10*s,ground+10*s,'#95d447','#6cae38'))
  }
  if(near-192*s<h){
    if(near<h)rect(c,0,near,w,h-near,'#72c23b')
    const x=.77*w-288*s-mod(move*.57,1600*s)
    strip(c,w,h,'farm',1600,-188,204,x,near,s,farm)
    for(let v=mod(x+1223*s,1600*s)-80*s;v<w+80*s;v+=1600*s){
      if(v< -80*s)continue
      place(c,v,near-105*s,s,b=>{
        b.rotate(t*.55)
        for(let i=0;i<4;i++){
          b.rotate(Math.PI/2)
          shape(b,'M0 0V-70H-11L-5 -17H0', '#fff2ce','#846e49',2)
        }
        oval(b,0,0,5,5,'#ac532a')
      })
    }
  }
  if(ground-16*scale<h){
    rect(c,0,ground+228*scale,w,Math.max(0,h-ground-228*scale),'#63374a')
    strip(c,w,h,'sod',1024,-17,255,-mod(offset*scale,1024*scale),ground,scale,sod)
  }
  c.restore()
}
