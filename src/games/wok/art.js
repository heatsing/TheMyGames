import {clamp} from './game.js'
const {sin, cos, PI, min, max} = Math
let c
function grad(x,y,X,Y,...args){const cols=args.flat();let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function ellipse(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,PI*2);c.fillStyle=col;c.fill()}
function edge(path,col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke(new Path2D(path))}
function fill(path,col){c.fillStyle=col;c.fill(new Path2D(path))}
function tool(){
 let metal=grad(-280,0,280,0,['#171211','#e99244','#4a3225','#0c1013','#353943','#100e0f','#73685b','#c6c1ac','#141413'])
 edge('M-238 -2 Q-356 -58 -354 -6 Q-334 36 -239 35','#121113',23)
 edge('M-238 -7 Q-356 -63 -354 -11 Q-334 31 -239 30','#c08652',4)
 c.save();c.translate(252,22);c.rotate(.25)
 c.fillStyle=grad(0,-26,0,24,['#322317','#97846d','#f4d390','#443024','#171110']);c.fillRect(-22,-23,134,44)
 c.fillStyle=grad(0,-29,0,30,['#28180f','#925127','#af713c','#633117','#250f06','#100909'])
 c.beginPath();c.roundRect(95,-26,224,54,16);c.fill()
 for(let i=0;i<43;i++)edge('M110 '+(i-21)+' q84 '+(sin(i)*8)+' 193 1',i%2?'#32180e55':'#ffd79625',.8)
 c.fillStyle=metal;c.fillRect(94,-27,11,55);c.restore()
 ellipse(0,0,286,117,metal)
 ellipse(0,0,281,112,grad(0,-110,0,110,['#121316','#38312a','#111212','#141517','#070809']))
 for(let j=0;j<57;j++){c.strokeStyle=j%3?'#eee5cc0c':'#04030022';c.lineWidth=.9;c.beginPath();c.ellipse(0,0,277-j*2.7,111-j*.92,0,0,PI*2);c.stroke()}
 let oil=c.createRadialGradient(0,30,8,0,30,176)
 oil.addColorStop(0,'#c589342c');oil.addColorStop(1,'#00000000')
 ellipse(0,31,178,69,oil)
}
function front(){
 fill('M-285 0 C-250 196 -98 208 0 208 C118 208 246 185 285 0 C273 151 -275 156 -285 0',grad(-282,0,282,0,['#3c281a','#b55726','#321e15','#131318','#080b0e','#1e1d20','#42352d','#111']))
 edge('M-285 0 C-275 156 273 151 285 0',grad(-285,0,285,0,['#ffd68c','#a48970','#453c34','#cab6a4','#fff0cb']),5)
 edge('M-272 36 Q-235 150 -105 187','#ff8c361f',8)
}
// Stable grain, spice flecks and surface detail are painted once per ingredient,
// never rerolled during a toss. Grade runs from raw through caramelized to char.
function seeded(seed){
 let n=seed|0
 return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}
function bulb(x,y,w,h,a,b,d,angle=0){
 const g=c.createRadialGradient(x-w*.28,y-h*.42,.3,x,y,max(w,h)*1.05)
 g.addColorStop(0,a);g.addColorStop(.64,b);g.addColorStop(1,d)
 ellipse(x,y,w,h,g,angle)
}
function florets(phase,done){
 const r=seeded(56+phase*799)
 const a=done?'#bdd459':'#b8dc8b',b=done?'#429036':'#3c8651',d=done?'#1b3e1c':'#164e33'
 fill('M-6 24L-5 10Q-6 5 -19 0L-16 -6L-5 1L-6 -15L4 -16L3 3L17 -5L19 -1Q6 8 5 12L5 24Z',
   grad(-9,0,7,0,b,a,'#d5e998',b))
 ellipse(-.4,24,5.5,1.7,'#d5ed95')
 for(const [x,y,w] of [[-14,-7,9],[13,-9,10],[1,-16,12],[-7,-12,10],[5,-6,10]]){
  bulb(x,y,w,w,a,b,d)
  for(let i=0;i<46;i++){
   const q=i*2.4,t=w*Math.sqrt(r()),dx=cos(q)*t,dy=sin(q)*t
   ellipse(x+dx,y+dy,1.1+r()*.9,1.2+r()*.8,dy+dx<0?r()>.42?a:b:r()>.32?d:b)
  }
 }
}
function morsel(kind,variant,grade){
 const phase=variant*1.8+.33, r=seeded(4973+variant*75+kind*823)
 const done=grade>0,hot=grade>=2
 if(kind<5){
  for(let j=0;j<10;j++){
   const x=r()*26-13,y=r()*22-11,a=r()*PI
   ellipse(x,y+1.6,7,2.9,hot?'#7f3a12':'#c28f55',a)
   ellipse(x,y,6.9,2.5,!done?'#fff4d8':hot?(j%3?'#e99d33':'#ffcc66'):(j%3?'#ffd983':'#ffefb2'),a)
   ellipse(x-1,y-.5,4.5,.9,'#fffde4a8',a)
  }
 }else if(kind===5){
  bulb(0,0,8.7,8.3,'#eaf093',done?'#74aa19':'#5b9940','#2d4714')
  ellipse(-2,-3,2.6,1.1,'#fffee7a1',-.63)
 }else if(kind===6){
  fill('M-10 -9L9 -8L12 8L-11 9Z','#a23209')
  fill('M-10 -9L9 -8L8 4L-11 5Z',grad(-2,-10,5,4,'#ffb156',hot?'#e1550c':'#ff731a','#e1450a'))
  edge('M-8 -7L1 -6','#fff5a4ab',1.5)
 }else if(kind===7){
  ellipse(0,1,12,7,'#244311')
  ellipse(0,-2,12,6,grad(-10,-8,11,2,'#b8e854','#6aa331','#224811'))
  ellipse(-1,-2,8,3,'#34531a')
  edge('M-10 -3Q-6 -9 6 -6','#e4fc7d',1.6)
 }else if(kind===8){
  const yolk=hot?'#dd8415':'#fbbb20'
  for(let j=0;j<7;j++){
   const x=cos(j*phase)*12,y=sin(j*phase)*8
   ellipse(x,y,11,7,'#b55a14',phase+j)
   bulb(x-1,y-1.9,10,6,j%2?'#fff3bb':'#fff589',yolk,hot?'#b2590c':'#eba01e',phase+j)
  }
  edge('M-12 -8Q-2 -7 -3 0T13 4','#fff5c48e',1.4)
 }else if(kind===9){
  // Tapered segmented prawn with soft ivory flesh and a translucent tail.
  const ridge=done?'#d75b23':'#846c65', flesh=done?'#ffe0b5':'#d7d3c4',shade=done?'#f49760':'#9b9e96'
  fill('M-1 10Q12 9 26 21L15 20L14 28Q6 27 -1 10',grad(0,11,18,23,shade,ridge,done?'#d84418':'#636460'))
  edge('M2 13L13 23M7 14L20 18','#fffbce84',1.4)
  for(let i=7;i>=0;i--){
   const a=i*.625+.22, w=13.2-i*.93
   c.save();c.translate(16*cos(a),-16*sin(a));c.rotate(-a)
   ellipse(0,1,w,w*.97,done?'#a73a11':'#655653')
   ellipse(.3,0,w,w*.94,grad(-w,0,w,0,shade,flesh,flesh,shade,ridge))
   c.beginPath();c.arc(0,0,w*.89,-1.61,.56);c.strokeStyle=ridge;c.lineWidth=1.6;c.stroke()
   ellipse(-1,-3,w*.27,w*.13,'#fffdeaac',-.72)
   c.restore()
  }
  edge('M22 1Q18 -22 -7 -22','#fffae16c',1.7)
 }else if(kind===10){
  fill('M-19 -6Q-3 -20 19 -6L16 6Q1 -3 -19 8Z',grad(-4,-11,0,5,'#a81b0e','#ff8728','#ed1e07','#8b1609'))
  edge('M-14 -6Q-3 -14 12 -7','#ffdf91aa',2)
 }else if(kind===11){
  c.lineCap='round'
  for(let j=0;j<3;j++){
   c.save();c.translate(0,j*6-6)
   const path='M-33 3Q-14 '+(-11-r()*15)+' 3 0T34 -4'
   edge(path,hot?'#6e280b':'#a6602a',7.8)
   edge(path,grad(-33,0,30,0,hot?'#bc5b16':'#ecae58',hot?'#f7b64e':'#ffe8ab',hot?'#ac4610':'#d39947',hot?'#df8b2b':'#ffde8a'),6)
   c.translate(0,-1.5);edge(path,'#fffad4a0',1.3);c.restore()
  }
 }else if(kind===12){
  fill('M-30 6Q-18 -30 15 -17Q27 -9 30 9Q8 17 -30 6',grad(4,-18,4,12,'#ff8a49','#e2180b','#890b07'))
  fill('M-28 5Q2 -26 29 7Q8 14 -28 5',grad(7,-12,6,11,'#ffc776','#ff7b32','#ff4a13'))
  for(const side of [-1,1]){
   ellipse(12*side,2,10,4.6,done?'#d33408':'#e52610',side*.16)
   for(let i=0;i<5;i++)ellipse((5+r()*13)*side,r()*6-1,1.9,1.05,done?'#ffad32':'#ffe192',i)
  }
  edge('M-15 -9Q-6 -17 5 -16','#fff7cc97',2.2)
  edge('M-24 7Q4 12 24 8','#fffac779',1.5)
 }else if(kind===13||kind===15){
  const beef=kind===13
  const palette=beef
    ?(!done?['#8f2f24','#d66658','#aa362d','#672017']:hot?['#54200b','#bf642b','#843716','#3c160a']:['#77391f','#d88651','#994922','#52230f'])
    :(!done?['#ad6455','#ffd7b8','#eba489','#965c45']:hot?['#7f3210','#f3aa54','#c8611c','#60260a']:['#b16d36','#ffe599','#f2b55a','#91400f'])
  c.save();c.scale(1,1+r()*.18)
  const path=beef?'M-29 -4Q-20 -16 -3 -11Q20 -16 30 -1L25 9Q16 15 0 10Q-19 17 -28 8Z':'M-19 -7L-10 -17Q6 -20 16 -12L21 4Q19 15 6 16L-10 14Q-22 9 -19 -7'
  fill(path,grad(-15,-13,9,15,palette))
  c.clip(new Path2D(path))
  for(let i=0;i<17;i++){
   const x=r()*54-27,y=r()*29-14
   ellipse(x,y,r()*7+2,1+r()*1.7,i%3?'#47120335':'#fff8bf3d',-.63)
  }
  for(let j=0;j<5;j++)edge('M'+(-28+j*11)+' 14q-3 -16 15 -26',!done?'#ffd9be8f':hot?'#45160369':'#fff0b843',r()*2.4+.8)
  edge('M-20 -4Q-9 -12 2 -9T16 -9','#fff1b980',1.5)
  ellipse(4,-8,4,1,'#fffccee0',-.34)
  c.restore()
 }else if(kind===14){
  florets(phase,done)
 }else if(kind===16){
  bulb(0,0,12,7,'#ffe192',hot?'#c56723':'#ecaa4b','#883915')
  edge('M-10 0Q0 1 10 -2','#9f480e99',1.3)
  ellipse(-4,-3,3,.7,'#fff3aec7',-.2)
 }else if(kind===17){
  fill('M-26 -9Q-19 -2 -1 -7Q14 -8 24 -5L24 6Q10 5 3 9Q-15 13 -26 -9',grad(0,-7,3,9,'#821909','#f24611','#aa130a','#540807'))
  for(let i=0;i<8;i++)edge('M'+(-16+i*4)+' -3l2 8',i%2?'#ff904766':'#37070166',1)
  edge('M-14 -3Q-5 0 13 -5','#ffe4bca8',1.4)
  ellipse(23,.2,3,5.3,'#580a04')
  ellipse(23,1,1.3,2.1,'#f3b14b')
 }else if(kind===18){
  bulb(0,0,9,6.5,'#fffbe1',hot?'#edb13a':'#ffe3a6',hot?'#9c5317':'#dbc398')
  ellipse(1,0,4,1.3,'#bf762b88')
 }
 if(grade>=2){
  // Restrict glaze, specular highlights and scorch marks to the sprite's alpha.
  c.globalCompositeOperation='source-atop'
  c.fillStyle=grade===3?'#310c01a6':'#a9400b20'
  c.fillRect(-39,-39,78,78)
  for(let j=0;j<24;j++){
   const x=r()*50-25,y=r()*36-18
   ellipse(x,y,r()*(grade===3?5:2)+.6,r()*1.6+.5,grade===3?'#190901a6':'#4e13086f',r()*2)
  }
  if(grade===2)for(let j=0;j<15;j++)ellipse(r()*46-23,r()*27-18,2+r(),.9,'#ffffd680',r())
 }
}
function rect(x,y,w,h,r,color) {
  c.fillStyle=color
  c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function boardSurface(){
  c.save()
  c.shadowColor='#140900bb'; c.shadowBlur=29; c.shadowOffsetY=24
  rect(-355,-180,710,386,38,grad(-350,0,355,0,'#40200c','#8d4d25','#502912','#8b5024','#42220e'))
  c.shadowColor='transparent'
  rect(-355,-190,710,372,38,grad(-334,-156,203,162,'#e7aa62','#b16a36','#daa061','#a05326'))
  c.save();c.clip()
  for(let j=0;j<190;j++){
    const y=-190+j*2
    edge('M-370 '+y+'q220 '+(sin(j*.085)*18)+' 372 0t376 0',j%3?'#3b170c24':'#fff3b92e',1+sin(j*.72))
    edge('M'+(sin(j*23)*265)+' '+(cos(j*13)*119)+'l'+sin(j*91)*58+' '+sin(j*121)*58,'#361c123c',.8)
  }
  for(let j=0;j<8;j++) c.fillStyle=j%2?'#552b0c14':'#fafa8010', c.fillRect(-355,-190+j*49,710,49)
  c.restore()
  for(let i=0;i<2;i++){
    c.beginPath();c.roundRect(-334,-168+i*3,668,327,24);c.lineWidth=5
    c.strokeStyle=i?'#65340eba':'#ffffaa66';c.stroke()
  }
  c.restore()
}
// A separate worktop keeps the prep board and the serving plate off the burner.
function counter(){
  c.fillStyle=grad(0,0,0,660,'#31241c','#62432d','#644731','#432c1e','#24170e')
  c.fillRect(0,0,800,660)
  for(let j=0;j<560;j++){
    const y=j*1.2
    const k=Math.sin(j*171)*4
    edge('M0 '+y+' q150 '+k+' 450 0 t370 0',j%3?'#210f0926':'#ffc78a1b',1.1)
    const x=(sin(j*111)+1)*360
    edge('M'+x+' '+y+'q32 '+k+' 94 0','#0c07051f',.8)
  }
  for(let j=0;j<7;j++){
    const y=19+j*99
    c.fillStyle='#251b14a0';c.fillRect(0,y,800,1.2)
    c.fillStyle='#ffd4a129';c.fillRect(0,y+1.2,800,.9)
  }
  c.fillStyle=grad(0,0,785,85,'#28120077','#ffc17721','#29110044')
  c.fillRect(0,0,800,660)
  c.fillStyle=grad(0,0,0,13,'#0e0703','#9b7751','#2b180c')
  c.fillRect(0,0,800,9)
}
function tomato(split){
 if(!split){
  bulb(0,0,58,55,'#ff8259','#f32110','#850d05')
  for(let j=0;j<6;j++){
   c.rotate(PI/3)
   edge('M0 -7Q-4 -29 -1 -49','#bb0d1233',2.7)
   fill('M0 5L-6 -1Q-4 -9 1 -23Q0 -11 6 -1Z',grad(0,-19,4,3,'#7b9b26','#284a0c'))
  }
  bulb(0,1,5,6,'#c5ca69','#699533','#244315')
  ellipse(-33,-29,13,5,'#fff9d694',-.77)
  ellipse(-20,-37,3,2,'#fff9d666')
  return
 }
 // Show the wet seed chambers only on the newly exposed face.
 ellipse(0,2,56,55,'#a11008')
 ellipse(0,-2,56,54,'#f3290c')
 ellipse(0,-2,50,48,'#ff8a49')
 for(let side of [-1,1]){
  c.save();c.scale(side,1)
  for(let j of [-1,1]){
   c.save();c.scale(1,j)
   fill('M6 7Q5 39 21 36Q38 30 39 9Q25 0 6 7',grad(14,0,22,28,'#f42e09','#cb120a','#ff5e1a'))
   for(let i=0;i<9;i++)ellipse(10+sin(i*.19)*19,10+cos(i*.19)*17,3.6,1.8,'#ffd06c',i*.19)
   ellipse(28,25,6,2,'#fff6df8c',-.7)
   c.restore()
  }
  c.restore()
 }
 ellipse(0,0,8,14,'#ffcf82')
}
function largePrep(g){
 const broccoli=g.level===4
 for(const [i,x] of g.guides.entries()){
  const cut=g.cuts.find(q=>q.guide===x)
  const y=i%2?49:-49
  const k=broccoli?.92:1.1
  c.save();c.translate(x,y);c.scale(k,k)
  for(const side of cut?[-1,1]:[0]){
   c.save()
   if(cut){
    const dx=(cut.x-x)/k
    c.translate(side*9,side*(3+i%3))
    c.rotate(side*.13)
    c.beginPath();c.rect(side<0?dx-110:dx,-90,110,180);c.clip()
   }
   if(broccoli){ellipse(2,-9,56,38,'#4c1d0866');ellipse(4,26,17,44,'#4c1d0866')}
   else ellipse(1,9,59,56,'#4c1d0877')
   if(broccoli){
    c.save();c.scale(2.6,2.6);florets(i+2,false);c.restore()
    if(cut)edge('M'+((cut.x-x)/k)+' 10v48','#d8ef9888',3)
   }else tomato(!!cut)
   c.restore()
  }
  c.restore()
 }
}
const colors=[['#204811','#71ad23','#cdef5b'],['#800f07','#ed200b','#ff9570'],['#b93d0c','#ff7513','#ffcc59'],['#861308','#f34210','#ffddb0'],['#104218','#54a732','#d2e78a']]
function boardVegetables(g){
  const level=g.level===5?0:g.level
  c.save()
  const edges=[-300,...g.cuts.map(c=>c.x).sort((a,b)=>a-b),300]
  const [dark,mid,light]=colors[level]
  if(level>=3)largePrep(g)
  else for(let j=0;j<4;j++)for(let k=0;k<edges.length-1;k++){
    let x=edges[k]+(k?6:0), w=edges[k+1]-x-5
    let y=-81+j*54+sin(k*3+j)*5
    const pale=!level&&!k
    c.save();c.translate(x,y);c.rotate(sin(j*15+k)*.019)
    c.shadowColor='#30160abe';c.shadowBlur=8;c.shadowOffsetY=9
    let base=pale?grad(0,-24,4,22,'#96a760','#fdffe2','#d5ec9e','#446426'):
      grad(0,-22,2,23,dark,light,mid,mid,dark)
    if(level){
      // Give each pepper a curved shoulder and taper the carrot toward its tip.
      const radius=u=>level===1?6+18*Math.sqrt(Math.max(0,1-u**2)):22-13*u
      const shape=(u,k)=>level===1?sin(u*5+j+k)*5:sin(j+u)*2
      c.beginPath()
      for(const sign of [-1,1])for(let i=0;i<=30;i++){
        const q=(sign===1?30-i:i)*w/30
        const u=clamp((x+q+300)/600,0,1)
        c.lineTo(q,sign*radius(u)+shape(u,0))
      }
      c.closePath()
      c.fillStyle=base;c.fill()
      if(!k){
        fill('M1 -14Q23 -28 24 -9L10 0L23 12L-1 14Q-4 6 -22 12L-24 3L-3 1Z',grad(0,-17,0,14,'#bfdd43','#416017','#2a4312'))
      }
      const end=clamp((x+w+300)/600,0,1)
      if(k+1<edges.length-1){
        ellipse(w,shape(end,0),7,radius(end),light)
        ellipse(w,shape(end,0),4,radius(end)*.74,level===1?dark:mid)
      }
      c.shadowColor='transparent'
      edge('M9 -5q'+w*.28+' -4 '+w*.77+' 1','#ffeeb89c',2.3)
      if(level===2)for(let n=0;n<Math.floor(w/10);n++){
        const q=w*(n+.5)/Math.floor(w/10)
        edge('M'+q+' 2l-1 '+(3+sin(n*21)*2),'#86361866',1.3)
      }
      c.restore()
      continue
    }
    rect(-4,-22,w+5,44,6,base)
    c.shadowColor='transparent'
    for(let i=0;i<13;i++)edge('M0 '+(i*3-17)+'q'+w*.38+' '+sin(i*11+k)*4+' '+w+' 0',i%2?'#371e011f':'#fffbdd44',.9)
    ellipse(w,0,8,21,pale?'#f9ffc7':light)
    ellipse(w,0,6,17,pale?'#99b35f':dark)
    ellipse(w+1,1,4,13,'#180d0455')
    c.restore()
  }
  c.restore()
}
function board(g,pointer,w){
  c.save()
  const t=g.time,[,mid,light]=colors[g.level===5?0:g.level]
  for(let v of g.guides)if(!g.cuts.some(c=>c.guide===v)){
    c.setLineDash([8,7])
    edge('M'+v+' -128v252','#29110588',6)
    edge('M'+v+' -128v252','#fffbca',3)
    c.setLineDash([])
    c.save();c.translate(v,-136+sin(t*5)*4)
    fill('M-11 -10H11L0 4Z','#fff7b9')
    c.restore()
  }
  const last=g.cuts.at(-1)
  const d=last?t-last.time:1
  if(d<.35){
    for(let i=0;i<12;i++)ellipse(last.x+sin(i*42)*d*180,sin(i*22)*100-d*(.35-d)*1400,5,3,i%2?mid:light,i+d*26)
  }
  const active=pointer||d<.3
  const x=active?(pointer?.x??last.x):min(360,w/2-52)
  const y=pointer?pointer.y*.22:d<.3?-12*d:0
  c.save();c.translate(x,y);c.rotate(active?.04:w<835?.02:.18)
  const s=active?1:w<835?1.15:1.4;c.scale(s,1)
  c.shadowColor='#2b110e9c';c.shadowBlur=16;c.shadowOffsetX=11
  fill('M-21 99V-116Q-21 -163 8 -184L17 108Z',grad(-21,0,18,0,'#63656a','#e6edf0','#747678','#dbdbd7','#fafffa'))
  rect(-14,88,32,143,11,grad(-14,0,18,0,'#24140a','#9c6335','#492416','#24140a'))
  c.shadowColor='transparent'
  rect(-16,86,36,16,3,grad(-16,0,20,0,'#67676b','#eee','#494444'))
  for(const y of [122,203])ellipse(1,y,4,4,'#ecdcad')
  c.restore();c.restore()
}
function pour(g) {
  const oil=g.stage==='oil', a=g.pouring?-.2:-.53
  const tone=oil?'#ffc038':['#733519','#e5370e','#4a220d','#ff3f14','#542309','#a3270b'][g.level]
  c.save();c.translate(57,-130+sin(g.time*3)*4)
  if(g.pouring){
    edge('M0 0Q-65 5 -66 151',tone,10)
    edge('M0 -2Q-65 3 -67 151','#fff0b988',2)
    for(let j=0;j<9;j++){
      const d=(g.time*5+j/8)%1
      ellipse(-66+sin(j*23)*52*d,152-124*d*(1-d),3,5,tone,j)
    }
  }
  c.rotate(a)
  c.shadowBlur=9;c.shadowColor='#120b09a6'
  rect(47,-59,218,118,30,grad(0,-60,0,60,'#291105','#fffcd8',tone,tone,'#4c2104','#211206'))
  rect(0,-19,66,38,4,grad(0,-19,0,19,'#33281d','#f4e1ad',tone,'#301804'))
  rect(7,-24,18,48,2,grad(0,-24,0,24,'#150d08','#76776e','#1b130e','#25201b'))
  rect(100,-57,98,114,2,grad(0,-57,0,57,'#94845b','#faf2cb','#ecd695','#8a7346'))
  c.translate(149,0);c.rotate(-PI/2)
  rect(-53,-22,106,44,7,'#86280d')
  c.font='bold 18px sans-serif';c.textAlign='center';c.fillStyle='#ffedab'
  c.fillText(oil?'OIL':g.dish.sauceLabel,0,6,95)
  c.restore()
}
function dish(y) {
  c.save();c.translate(0,y)
  ellipse(0,21,285,127,'#100401aa')
  ellipse(0,3,282,132,grad(0,-112,0,122,'#fbf7ed','#9a9089','#fff7ec','#c2b9a8'))
  for(const [i,color] of ['#0e3353','#fbfaf3','#155885','#cdcecd'].entries())ellipse(0,0,265-i*6,119-i*3,color)
  ellipse(0,0,239,105,grad(0,-112,0,111,'#9c8e78','#dee3e2','#fdfcf6'))
  c.restore()
}
function glow(x,y,r,center,end='#fff00000'){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,center); g.addColorStop(1,end)
  ellipse(x,y,r,r,g)
}
function flame(g){
  const t=g.time,power=g.flame==='high'?1.36:g.flame==='low'?.56:1
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<46;i++){
    const x=185*sin(i*9),y=208+12*cos(i*9),h=48+30*sin(t*19+i)+g.heat*52
    c.save();c.translate(x,y);c.scale(1,h*power/35)
    glow(0,-12,23,'#2186ff88','#323cca00')
    glow(0,-1,9,'#60dbff88','#263dc000')
    if(g.active&&(g.air||g.heat>.4)){
      glow(x*.19,-32,28,'#ff6a2055','#f3470300')
      if(g.flame==='high')glow(x*.23,-40,21,'#ffa52b55','#ff4e0f00')
    }
    c.restore()
  }
  c.restore()
}
function steam(g){
  for(let i=0;i<22;i++){
    const d=(g.time*.54+i/22)%1
    c.globalAlpha=(1-d)*(.11+g.heat*.13)
    glow(g.pan+sin(i*29)*103+cos(g.time+i)*65*d,-208*d,33+47*d,'#fff1dd','#fff8e000')
  }
  c.globalAlpha=1
  if(!g.air)return
  for(let i=0;i<52;i++){
    const t=g.flightAge, y=t*(835*t-(600+sin(i*51)*310))
    if(y<0)ellipse(g.pan*.5+sin(i*31)*(119+t*192),y,2+sin(i),2.8,'#ffdc86cc')
  }
}
// Cache small ingredient sprites so that movement stays fluid on phones.
export function makeRenderer(ctx,bg,makeCanvas) {
  const sprites = new Map()
  function layer(width,height,x,y,draw) {
    const tile=makeCanvas(width*2,height*2)
    c=tile.getContext('2d')
    c.scale(2,2)
    c.translate(x,y)
    draw()
    c=ctx
    return ()=>c.drawImage(tile,-x,-y,width,height)
  }
  const worktop=layer(800,660,0,0,counter)
  const surface=layer(792,500,396,222,boardSurface)
  const wok=layer(960,304,378,136,tool)
  const rim=layer(588,225,294,5,front)
  let currentLevel,boardKey,vegetables
  function drawFood(g,mode) {
    if(currentLevel!==g.level){sprites.clear();currentLevel=g.level}
    const progress=g.doneness
    const {browning,glaze,char}=g.finishProfile
    const flying=mode==='air', plated=mode==='plate'
    const pieces=g.food.filter(p=>!p.lost&&(plated||flying===p.air)).sort((a,b)=>a.z-b.z)
    for(const p of pieces){
      const kind=p.kind<5?0:p.kind
      const variant=Math.floor(p.phase*.6)
      const cooked=progress*.78+browning*.34+glaze*.35+(p.phase-3)*.088
      const grade=p.phase/6.28<char*.83?3:cooked>1.05?2:cooked>.29?1:0
      const key=kind*16+grade*4+variant
      if(!sprites.has(key)){
        const tile=makeCanvas(156,156)
        c=tile.getContext('2d')
        c.translate(78,78);c.scale(2,2)
        morsel(kind,variant,grade)
        sprites.set(key,tile)
        c=ctx
      }
      // Slightly stagger each piece as it leaves the pan. All survivors keep
      // their own rotation, color and position when they land on the plate.
      const spread=plated?min(1.44,179/max(1,Math.hypot(p.x,p.z))):1
      const x=p.x*spread
      const y=p.z*.36*spread-p.y+43-p.h-(flying||plated?0:(x*x+p.z*p.z)*.00085)
      c.save()
      const drop=g.stage==='cook'&&!g.tryCount&&g.age<.6?
        Math.max(0,1-(g.age/(.38+p.phase*.034))**2):0
      c.translate(x+112*drop,y-(plated?15+p.h*.65:0)-360*drop)
      if(!flying)ellipse(1,6,kind<9?14:23,kind<9?7:12,'#2708026a')
      c.rotate(p.rot)
      const size=(flying?1+p.y*.00076:plated?1.29:1.05)*(.96+p.phase*.022)
      const r=size*39
      c.drawImage(sprites.get(key),-r,-r,2*r,2*r)
      if(kind===11&&grade>=1)ellipse(4,-8,2.6,1.4,'#ffe3a2',1.8)
      c.restore()
    }
  }
  return (g,width,height,pointer=null)=>{
    c=ctx
    const s=min(width/760,height/685)
    const w=width/s,h=height/s
    c.setTransform(s,0,0,s,width/2,height/2)
    c.fillStyle='#281810'
    c.fillRect(-w/2,-h/2,w,h)
    if(bg.width){
      // Keep the burner under the pan even when the phone is vertical.
      const targetWidth=max(1200,w)
      const top=min(-344,-h/2), bottom=max(332,h/2)
      const sourceY=bg.height*0.56, lastY=bg.height*.984
      const x=-targetWidth/2
      c.drawImage(bg,0,0,bg.width,sourceY,x,top,targetWidth,35-top)
      c.drawImage(bg,0,sourceY,bg.width,lastY-sourceY,x,34,targetWidth,288)
      c.drawImage(bg,0,lastY,bg.width,bg.height-lastY,x,321,targetWidth,bottom-321)
      if(bottom>332){
        c.fillStyle=grad(0,322,0,bottom,'#28180c11','#190b06e8','#100805')
        c.fillRect(-w/2,322,w,bottom-322)
      }
    }
    if(['prep','sliced','plate','serving','served'].includes(g.stage)){
      c.save()
      const y=-Math.max(225,h*.30)
      c.translate(-w/2,y);c.scale(w/800,(h/2-y)/660)
      worktop()
      c.restore()
    }
    c.fillStyle=grad(0,-h/2,0,h/2,'#1507058a','#12050100','#14050444')
    c.fillRect(-w/2,-h/2,w,h)
    if(['prep','sliced'].includes(g.stage)) {
      surface()
      const key=g.level+'-'+g.cuts.map(c=>c.x).join(',')
      if(boardKey!==key){
        vegetables=layer(710,342,355,171,()=>boardVegetables(g))
        boardKey=key
      }
      vegetables()
      board(g,pointer,w)
      return
    }
    const plate=['plate','serving','served'].includes(g.stage)
    const progress=g.stage==='serving'?min(1,g.age*1.8):g.stage==='served'?1:0
    const slide=g.stage==='plate'?g.slide:0
    const plateY=128-progress*116
    if(plate)dish(plateY)
    else flame(g)
    if(progress<1){
      c.save()
      if(plate){
        c.translate(0,-149+slide*83-180*progress*progress)
        c.scale(.71,.71);c.rotate(.28+slide*.44+progress*1.2)
        c.globalAlpha=1-progress**4
      }else{
        c.translate(g.pan,-g.lift)
        c.rotate(g.lift*.0023)
      }
      wok()
      const oil=(g.stage==='oil'?g.dose:g.oil)
      if(oil>0){
        const sauce=g.stage==='sauce'?g.dose:g.sauce
        ellipse(0,27,oil*7,oil*2.72,grad(-70,5,80,53,'#fbc8585c','#66340966','#ffdb6d91'))
        ellipse(0,23,oil*6,oil*1.8,'#ffe37130')
        if(sauce)ellipse(0,23,105+sauce*3,47+sauce*1.4,g.level===3?'#ab2309b5':'#6c220d88')
        for(let i=1;i<=min(75,oil*4);i++){
          const z=(g.time*(1+sin(i*31)*.65)+i*.314)%1
          const a=i*2.4,r=oil*(5.4+sin(i)*1.7)
          const x=cos(a)*r,y=26+sin(a)*r*.33-z*3
          ellipse(x,y,z*3,z*1.9,'#ffe89999')
          ellipse(x+.4,y+.3,z*2,z*1.1,'#4e1c0299')
        }
      }
      if(!progress)drawFood(g,'rest')
      if(g.stage==='sauce'&&g.dose>0){
        const color=['#56220899','#de350477','#350e06bb','#fb330bd9','#562509ce','#a22508b4'][g.level]
        for(let j=0;j<g.dose*2;j++){
          const x=sin(j*9)*min(112,j*6),y=cos(j*47)*min(39,j*4)
          ellipse(x,y,12,6,color,j*.18)
          ellipse(x-1,y-2,4,1,'#fff5b599',j*.18)
        }
      }
      rim()
      c.restore()
      if(g.air)drawFood(g,'air')
      if(!plate&&g.food.length)steam(g)
      if(g.pouringStage)pour(g)
    }
    if(progress){
      c.save()
      const d=1-(1-progress)**2
      c.translate(0,plateY-265*(1-d))
      c.scale(.71+d*.29,.71+d*.29)
      drawFood(g,'plate')
      c.restore()
      if(progress===1)steam(g)
    }
    if(g.air&&g.flightAge>.08){
      const {x,aligned}=g.catchGuide
      c.save();c.translate(x,155)
      c.strokeStyle=aligned?'#5be7ab':'#ffde73'; c.lineWidth=5;c.lineCap='round'
      c.beginPath();c.ellipse(0,0,52,13,0,0,2*PI);c.stroke()
      if(aligned){
        c.beginPath();c.moveTo(-12,-4);c.lineTo(-3,5);c.lineTo(14,-12);c.stroke()
      }
      c.restore()
    }else if(plate&&!progress){
      const d=sin(g.time*5)*7
      c.save();c.translate(0,90+d)
      edge('M0 -43V42M-24 16L0 42L24 16','#194e6e',9)
      c.restore()
    }
  }
}
