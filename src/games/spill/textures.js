import {CanvasTexture, SRGBColorSpace} from 'three'

function canvas(w,h){
  const image=document.createElement('canvas')
  image.width=w;image.height=h
  return image.getContext('2d')
}
function texture(ctx){
  const map=new CanvasTexture(ctx.canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}
function noise(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function rect(c,color,x,y,w,h){
  c.fillStyle=color;c.fillRect(x,y,w,h)
}
function circle(c,color,x,y,r){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function path(c,color,points,width=0){
  c.beginPath()
  for(const [x,y] of points)c.lineTo(x,y)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  else {c.fillStyle=color;c.closePath();c.fill()}
}
function gradient(c,h,...colors){
  const g=c.createLinearGradient(0,0,0,h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function shade(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,'rgba(51,17,16,0)')
  rect(c,g,-1,-1,2,2)
  c.restore()
}

function planks(c,w,h,boards,rand){
  rect(c,'#653721',0,0,w,h)
  const pw=w/boards
  for(let i=0;i<boards;i++){
    const x=i*pw
    let y=-rand()*pw*10
    while(y<h){
      const length=(9+rand()*8)*pw
      rect(c,['#b66c3d','#ba7040','#c37c43','#ae6233','#bc7644'][Math.floor(rand()*5)],x+1,y+1,pw-1,length-1)
      rect(c,'#f4c27b77',x+1,y+1,1.2,length-1)
      rect(c,'#f4c27b44',x+1,y+1,pw-1,1.2)
      for(let j=0;j<46;j++){
        const u=x+rand()*pw,v=y+length*.77*rand()
        c.strokeStyle=rand()<.6?'#682c101c':'#ffeeaa29'
        c.lineWidth=rand()*1.5+.15
        c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+rand()*pw*.18,v+pw,u-rand()*pw*.15,v+pw*1.5,u,v+rand()*length*.25);c.stroke()
      }
      y+=length
    }
  }
}

// One pre-lit floor map. Long seams give the player a fixed reference for speed.
export function floorMap(length,stations,puddles){
  const w=768,h=2048,r=noise(225),c=canvas(w,h)
  planks(c,w,h,29,r)
  rect(c,'#44192055',0,0,w,h)
  c.save();c.scale(w/8,h/(length+7));c.translate(4,length+4)
  for(const z of stations){
    // Sunlight from the shoji windows falls diagonally across the aisle.
    const beam='rgba(255,199,104,.34)'
    for(let i=0;i<3;i++){
      const a=z-1.38+i*.96
      path(c,beam,[[-3.8,a],[-3.8,a+.86],[1.75,a+2.4],[1.75,a+1.54]])
    }
    shade(c,-1.4,z+.6,4.5,2.8,'#ffd98938')
    for(const s of [-1,1]){
      shade(c,s*2.48,z,1.83,2.5,'#2d141adc')
      for(const dz of [-1.08,0,1.08]){
        shade(c,s*2.44,z+dz,1.31,.8,'#240f17d9')
        for(const side of [-1,1])shade(c,s*2.45+.52*side,z+dz,.26,.52,'#32111be8')
      }
    }
  }
  shade(c,0,-length-1.64,2.1,1.55,'#291418fa')
  for(const {x,y,rx,ry} of puddles){
    c.save();c.translate(x,-y);c.scale(rx,ry)
    const patch=new Path2D('M-1 0 Q-.98 -.47 -.62 -.56 Q-.28 -1.27 .33 -.91 Q.86 -.88 .86 -.31 C1.21 .14 .86 .3 .69 .52 Q.36 1.32 -.32 .86 Q-.63 .85 -.73 .49 Q-1.13 .38 -1 0Z')
    c.fillStyle='#3c98b4ad';c.strokeStyle='#b7edee';c.lineWidth=.036
    c.fill(patch);c.stroke(patch)
    c.lineCap='round';c.strokeStyle='#dcffff'
    c.stroke(new Path2D('M-.71 -.18 Q-.59 -.37 -.33 -.42 M.1 .74 Q.46 .67 .52 .46 M.27 -.25 H.6 M-.58 .17 H-.4'))
    circle(c,'#ccf8ff',.7,.16,.065);circle(c,'#95daea',-.55,1.04,.09)
    c.restore()
  }
  for(const s of [-1,1])shade(c,3.88*s,-length/2,1.23,length,'#2c1317f2')
  c.restore()
  return texture(c)
}
export function tableMap(){
  const c=canvas(1024,384)
  planks(c,1024,384,10,noise(57))
  rect(c,'#ffb44f40',0,0,1024,384)
  // Atlas halves correspond to side tables and the final serving counter.
  for(const y of [88,296])shade(c,261,y,197,109,'#38151cea')
  for(const [x,y] of [[94,269],[431,133],[431,231]]){
    shade(c,x,y,68,54,'#522214a6')
    shade(c,x,y,40,32,'#490f0ced')
  }
  for(const x of [577,962])shade(c,x,122,56,79,'#3b1813d9')
  shade(c,770,196,230,197,'#371214be')
  return texture(c)
}

export function windowMap(){
  const w=1024,h=512,c=canvas(w,h),r=noise(850)
  rect(c,gradient(c,h,'#86c6d2','#fff0bd','#c2c1a1'),0,0,w,h)
  for(let j=0;j<34;j++)circle(c,'#fff7d777',r()*w,90+r()*96,8+r()*42)
  for(let j=0;j<2;j++){
    const mountain=[[0,h]]
    for(let x=0;x<=w;x+=16)mountain.push([x,139+Math.sin(x*.013+j*3.7)*48+x*.08+36*j+r()*25])
    mountain.push([w,h]);path(c,j?'#82aaaa':'#abc4bd',mountain)
  }
  for(let x=-65;x<w;x+=120){
    const y=210+r()*147
    rect(c,'#fce2be',x,y,118,310)
    path(c,'#717b79',[[x-9,y],[x+9,y-33],[x+104,y-33],[x+128,y]])
    for(let j=0;j<4;j++)rect(c,'#79959b',x+11+j*25,y+13,19,38)
    rect(c,'#b67956',x,y+53,118,10)
    rect(c,r()>.5?'#c16c56':'#62968e',x,y+92,114,33)
  }
  for(const x of [232,742]){
    rect(c,'#617981',x,64,10,456);rect(c,'#617981',x-32,79,73,6)
  }
  for(let j=0;j<2;j++){
    c.beginPath();c.moveTo(-52,137+j*10)
    for(const x of [232,742,1252])c.quadraticCurveTo(x-240,171+j*16,x,80+j*6)
    c.strokeStyle='#586971ae';c.lineWidth=2;c.stroke()
  }
  for(const [x,y] of [[40,87],[889,184],[467,384]]){
    path(c,'#776455',[[x-55,540],[x-23,y+99],[x+28,y],[x-1,y+121],[x-24,540]])
    for(let j=0;j<300;j++){
      const a=r()*Math.PI*2,d=r()**.48
      const u=x+Math.cos(a)*d*183,v=y+Math.sin(a)*d*126
      const tint=v>y+27?['#679286','#598478','#769678']:['#a9bd62','#d1d775','#97b66d']
      circle(c,tint[Math.floor(r()*3)],u,v,2+r()*25)
    }
  }
  rect(c,'#fff8ce24',0,0,w,h)
  for(const x of [0,452,922]){
    path(c,'#fff6ce27',[[x+217,0],[x+290,0],[x+73,h],[x,h]])
    path(c,'#fff6ce24',[[x+304,0],[x+324,0],[x+107,h],[x+87,h]])
  }
  return texture(c)
}

function bowl(c,x,y,s,tint){
  c.save();c.translate(x,y);c.scale(s,s)
  c.lineWidth=12;c.lineCap='round';c.strokeStyle=tint
  c.beginPath();c.arc(0,0,101,0,Math.PI);c.stroke()
  rect(c,tint,-108,-7,216,14);rect(c,tint,-39,97,78,11)
  for(const n of [-1,0,1]){
    c.beginPath();c.moveTo(n*43,-33);c.bezierCurveTo(n*43+23,-64,n*43-28,-75,n*43,-112);c.stroke()
  }
  c.restore()
}
export function curtainMap(){
  const c=canvas(768,384)
  rect(c,gradient(c,384,'#103740','#245459','#152f41'),0,0,768,384)
  for(let i=0;i<768;i+=3)rect(c,'#fff7d407',i,0,1,384)
  const cream='#ffe8b7'
  for(const x of [128,640]){
    circle(c,'#d84b35',x,156,78)
    path(c,cream,[[x-119,253],[x-48,159],[x-18,183],[x+9,143],[x+113,253]])
    path(c,'#1d424b',[[x-121,253],[x-47,186],[x-17,222],[x+7,177],[x+117,253]])
    for(let i=0;i<5;i++)rect(c,cream,x-86-i*4,263+i*8,172+i*8,3)
  }
  circle(c,'#fbde9f',384,190,113);circle(c,'#183e49',384,190,105)
  bowl(c,384,193,.72,cream)
  for(const y of [17,367])rect(c,'#ffffc28a',0,y,768,3)
  for(let i=0;i<768;i++){
    const t=i%256/256
    const fold=Math.sin(t*Math.PI*6)*.11+Math.cos(t*Math.PI*10)*.047
    c.globalAlpha=Math.abs(fold)
    rect(c,fold>0?'#abdbce':'#130e20',i,0,1,384)
  }
  c.globalAlpha=1
  return texture(c)
}
export function printMap(){
  const c=canvas(384,512)
  rect(c,gradient(c,512,'#ffe6b2','#eeb879','#f18554'),0,0,384,512)
  circle(c,'#e04d35',241,172,89)
  path(c,'#46556c',[[0,373],[169,127],[384,362],[384,512],[0,512]])
  path(c,'#fff5dc',[[97,231],[169,127],[247,212],[205,206],[189,233],[155,201],[135,223]])
  for(let j=0;j<6;j++){
    const y=326+j*30
    for(let x=-51;x<425;x+=52){
      circle(c,j%2?'#245466':'#307d81',x+j*24%52,y,53)
      for(let k=0;k<4;k++){
        c.strokeStyle='#d1e1bd';c.lineWidth=2;c.beginPath();c.arc(x+j*24%52,y,50-k*6,Math.PI,2*Math.PI);c.stroke()
      }
    }
  }
  return texture(c)
}
export function glowMap(){
  const c=canvas(128,128)
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffd394ad');g.addColorStop(.27,'#ffb04f4b');g.addColorStop(1,'#ffb45f00')
  rect(c,g,0,0,128,128)
  return texture(c)
}
