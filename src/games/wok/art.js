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
function morsel(p){
 c.save();let r=p.kind
 if(p.h)ellipse(0,4,14,7,'#1b090575')
 if(r<5){
 for(let j=0;j<8;j++){
 let x=cos(p.phase*j)*10,y=sin(j*7+p.phase)*8
 ellipse(x,y+1.7,7,3,'#974719',p.phase+j)
 ellipse(x,y,6.8,2.55,j%3?'#ffcf79':'#fff0ae',p.phase+j)
 ellipse(x-1,y-.6,4,1,'#fffdd8ab',p.phase+j)
 }
 }else if(r===5){
 ellipse(0,0,9,9,'#3b5416');ellipse(-1,-1,8,8,'#7caa28');ellipse(-3,-4,3,2,'#ceea64')
 }else if(r===6){
 fill('M-10 -9 L9 -8 L12 8 L-11 9Z','#a22209')
 fill('M-10 -9 L9 -8 L8 4 L-11 5Z','#ff5321')
 edge('M-9 -8 L7 -7','#ffa347',2)
 }else if(r===7){
 ellipse(0,0,12,6,'#265517');ellipse(-2,-3,11,5,'#80c640');ellipse(-3,-3,8,2.6,'#22451c')
 }else if(r===8){
 for(let j=0;j<6;j++){let x=cos(j*p.phase)*10,y=sin(j*p.phase)*6;ellipse(x,y,8,6,'#c36713');ellipse(x-1,y-2,7,5,j%3?'#ffbf23':'#ffe49b')}
 }
 else if(r===9){
   fill('M7 12Q22 12 26 23L16 22L14 28Q8 25 7 12','#d63f0d')
   for(let i=0;i<8;i++){
     const a=i*.66+.12, w=13-i*.89
     c.save(); c.translate(16*cos(a),-16*sin(a)); c.rotate(-a)
     ellipse(0,1,w,w*.94,'#8e2b11')
     ellipse(0,0,w,w*.89,grad(-w,0,w,0,'#ec571b','#ffdfac','#ff8957','#e52e06'))
     ellipse(-2,-3,w*.38,w*.28,'#fff2daab')
     c.restore()
   }
 }else if(r===10){
   fill('M-19 -6Q-3 -20 19 -6L16 6Q1 -3 -19 8Z',grad(-4,-11,0,5,'#a81b0e','#ff8728','#ed1e07','#8b1609'))
   edge('M-14 -6Q-3 -14 12 -7','#ffdf91aa',2)
 }else{
   for(let j=0;j<3;j++){
     let y=j*6-9
     c.translate(0,y)
     let path='M-33 3Q-14 -19 3 0T34 -4'
     edge(path,'#8d3616',8)
     edge(path,grad(-33,0,30,0,'#ffa129','#ffdf8e','#d56b14','#ffd173'),6)
     c.translate(0,-1);edge(path,'#fffab893',1.6)
     c.translate(0,1-y)
   }
 }
 c.restore()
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
function board(g,pointer,w){
  const t=g.time
  c.save()
  const edges=[-300,...g.cuts.map(c=>c.x).sort((a,b)=>a-b),300]
  const [dark,mid,light]=[['#204811','#71ad23','#cdef5b'],['#800f07','#ed200b','#ff9570'],['#b93d0c','#ff7513','#ffcc59']][g.level]
  for(let j=0;j<4;j++)for(let k=0;k<edges.length-1;k++){
    let x=edges[k]+(k?6:0), w=edges[k+1]-x-5
    let y=-81+j*54+sin(k*3+j)*5
    const pale=!g.level&&!k
    c.save();c.translate(x,y);c.rotate(sin(j*15+k)*.019)
    c.shadowColor='#30160abe';c.shadowBlur=8;c.shadowOffsetY=9
    let base=pale?grad(0,-24,4,22,'#96a760','#fdffe2','#d5ec9e','#446426'):
      grad(0,-22,2,23,dark,light,mid,mid,dark)
    if(g.level){
      // Give each pepper a curved shoulder and taper the carrot toward its tip.
      const radius=u=>g.level===1?6+18*Math.sqrt(Math.max(0,1-u**2)):22-13*u
      const shape=(u,k)=>g.level===1?sin(u*5+j+k)*5:sin(j+u)*2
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
        ellipse(w,shape(end,0),4,radius(end)*.74,g.level===1?dark:mid)
      }
      c.shadowColor='transparent'
      edge('M9 -5q'+w*.28+' -4 '+w*.77+' 1','#ffeeb89c',2.3)
      if(g.level===2)for(let n=0;n<Math.floor(w/10);n++){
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
    ellipse(w,0,6,17,pale?'#99b35f':g.level===2?'#ff9720':dark)
    ellipse(w+1,1,4,13,g.level===2?mid:'#180d0455')
    c.restore()
  }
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
  const tone=oil?'#ffc038':g.level===1?'#e5370e':'#793416'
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
  c.fillText(oil?'OIL':g.level===1?'CHILI':'SOY',0,6)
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
  const t=g.time
  c.save();c.globalCompositeOperation='lighter'
  for(let i=0;i<46;i++){
    const x=185*sin(i*9),y=208+12*cos(i*9),h=48+30*sin(t*19+i)+g.heat*52
    c.save();c.translate(x,y);c.scale(1,h/35)
    glow(0,-12,23,'#2186ff88','#323cca00')
    glow(0,-1,9,'#60dbff88','#263dc000')
    if(g.active&&(g.air||g.heat>.4))glow(x*.19,-32,28,'#ff6a2055','#f3470300')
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
  function drawFood(g,mode){
    for(const p of g.food) {
      if(p.lost || mode==='rest'&&p.air || mode==='air'&&!p.air)continue
      const key=p.kind*5+Math.floor(p.phase*.79)
      if(!sprites.has(key)){
        const tile=makeCanvas(156,156)
        c=tile.getContext('2d')
        c.translate(78,78);c.scale(2,2)
        morsel(p)
        sprites.set(key,tile)
        c=ctx
      }
      const flying=mode==='air', plated=mode==='plate'
      const x=p.x*(plated?1.12:1)
      const y=p.z*.34-p.y+43-p.h-(flying?0:(x*x+p.z*p.z)*.0009)
      c.save()
      const drop=g.stage==='cook'&&!g.tryCount&&g.age<.6?
        Math.max(0,1-(g.age/(.38+p.phase*.034))**2):0
      c.translate(x+112*drop,y-(plated?19+p.h*.65:0)-360*drop)
      c.rotate(p.rot)
      const size=flying?1+p.y*.0008:plated?1.16:1
      const r=size*39
      c.drawImage(sprites.get(key),-r,-r,2*r,2*r)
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
      ellipse(0,28,oil*7,oil*2.72,'#ba811965')
      ellipse(0,23,oil*6,oil*1.8,'#ffe37130')
      if(!progress)drawFood(g,'rest')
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
    if(g.air&&g.flightAge>.08&&g.level>0){
      c.save();c.translate(clamp(g.landing,-165,165),155)
      c.strokeStyle='#ffde73'; c.lineWidth=5;c.lineCap='round'
      c.beginPath();c.ellipse(0,0,52,13,0,0,2*PI);c.stroke()
      c.restore()
    }else if(plate&&!progress){
      const d=sin(g.time*5)*7
      c.save();c.translate(0,90+d)
      edge('M0 -43V42M-24 16L0 42L24 16','#194e6e',9)
      c.restore()
    }
  }
}
