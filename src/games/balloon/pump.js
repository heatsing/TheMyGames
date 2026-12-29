// All dimensions are CSS pixels. The cylinder, rod and feet share a local scale.
export function layout(w,h){
  const portrait=w<h*.91
  const base=h*(h<410?.75:.80)
  const scale=portrait?Math.min(w/520,h/1490):Math.min(w/920,h/795)
  const grip=252*scale
  const radius=portrait?Math.min(.38*w,.19*h):Math.min(.284*w,.29*h)
  const gap=Math.min(w*.086,h*.134)
  const px=portrait?w*.646:w/2+radius+gap/2
  const bx=portrait?w*.426:w/2-(grip+gap)/2
  const by=portrait?h*.456:base-h*.115
  const travel=204*scale,top=base-477*scale
  return {w,h,portrait,base,scale,grip,px,bx,by,top,travel,radius}
}
function rect(c,x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()
}
function oval(c,x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=color;c.fill()
}
function ramp(c,x1,y1,x2,y2,...colors){
  const g=c.createLinearGradient(x1,y1,x2,y2)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
function shadow(c,x,y,w,h,opacity){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,.04,0,0,1)
  g.addColorStop(0,'rgba(62,27,14,'+opacity+')');g.addColorStop(1,'rgba(69,34,14,0)')
  oval(c,0,0,1,1,g);c.restore()
}
const steel=['#40505d','#afbfc6','#fff','#c8dae2','#6e8292','#374450','#d4dcdf']
const brass=['#814519','#e7a536','#fff7b7','#fac65a','#ad601a','#714018','#ffdf86']
const rubber=['#0b1626','#344864','#212f46','#142034','#0c1826','#0a0f1d','#30405a']
const enamel=['#bb570c','#ffae0e','#ffcf32','#ffba0f','#f49a04','#d86c08','#ae4604']
function sleeve(c,y,width,height,r,material){
  const x=width/2
  rect(c,-x,y,width,height,r,ramp(c,-x,0,x,0,...material))
}

// Perspective planks and contact shadows. Repaint only on resize.
export function counter(c,L){
  const {w,h,px,base,scale:s}=L
  const back=base-h*.115
  let seed=21
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.save();c.translate(0,back)
  const depth=h-back
  c.fillStyle=ramp(c,0,0,0,depth,'#ffda94','#edb169','#da8f50','#c67c3d');c.fillRect(0,0,w,depth)
  for(let i=0;i<1700;i++){
    const x=rnd()*w,y=rnd()*depth,len=(.08+rnd()*.3)*w
    c.beginPath();c.moveTo(x-len,y);c.bezierCurveTo(x-len*.4,y+2,x,y-3,x+len*.5,y)
    c.lineWidth=.2+rnd()*1.3;c.strokeStyle=rnd()<.5?'#97360912':'#fff3b61a';c.stroke()
  }
  for(const t of [.105,.32,.65]){
    const y=depth*t
    rect(c,0,y,w,1.8,0,'#70391866');rect(c,0,y+1.8,w,1.6,0,'#ffefb799')
  }
  rect(c,0,0,w,2,0,'#fff4bf')
  c.restore()
  shadow(c,px+s*29,base-6*s,212*s,31*s,.48)
  shadow(c,px,base+6*s,130*s,14*s,.67)
}

// Rubber hose, brass barbs and a valve that stays attached as the latex stretches.
export function hose(c,L,kick,color,flow=0,time=0){
  const {base,px,bx,by,scale:s,portrait}=L
  const distance=(px-bx)/s,height=(base-by)/s
  c.save();c.translate(bx,by);c.scale(s,s)
  const bottom=height+14+kick*3
  shadow(c,distance*.33,height+15,distance*.75,13,.38)
  c.beginPath();c.moveTo(0,24)
  if(portrait){
    c.bezierCurveTo(-20,92,-distance-35,height-35,-distance*.72,height+6)
    c.bezierCurveTo(-distance*.5,height+40,distance*.29,bottom+40,distance-100,height-21)
  }else{
    c.bezierCurveTo(0,70,-44,height+6,44,bottom+5)
    c.bezierCurveTo(distance*.43,bottom+20,distance*.55,height-21,distance-100,height-21)
  }
  c.lineCap='round'
  for(const [width,col] of [[20,'#0b1220'],[16,'#192336'],[9,'#293649'],[3,'#455468']]){
    c.strokeStyle=col;c.lineWidth=width;c.stroke()
    c.translate(0,-.9)
  }
  // Air travels toward the valve on compression. Only piston motion drives it.
  if(flow>0&&color){
    c.globalAlpha=flow
    c.setLineDash([34,68]);c.lineDashOffset=time*520
    c.strokeStyle='#95dafa';c.lineWidth=6;c.stroke()
    c.strokeStyle='#fff';c.lineWidth=2;c.stroke()
  }
  c.restore()
  c.save();c.translate(bx,by);c.scale(s,s)
  sleeve(c,8,23,35,5,rubber)
  for(let i=0;i<4;i++)sleeve(c,25+5*i,24-i,2,1,steel)
  sleeve(c,-3,32,26,4,brass)
  for(let i=0;i<11;i++)rect(c,-14+i*2.7,6,1,11,.5,'#6d390951')
  sleeve(c,-12,21,16,3,brass)
  if(color){
    sleeve(c,-12,21,14,4,[color[3],color[1],color[0],color[2],color[5]])
    sleeve(c,-5,31,7,3,[color[3],color[1],color[0],color[2],color[5]])
  }
  c.restore()
}
function piston(c,position,gripped){
  const y=-477+position*204
  sleeve(c,y+7,24,-254-y,1,steel)
  sleeve(c,y+18,44,25,6,rubber)
  sleeve(c,y+33,39,8,2,steel)
  c.translate(0,y)
  rect(c,-120,-15,240,35,14,'#111929')
  rect(c,-120,-17,240,34,14,ramp(c,0,-17,0,17,'#253752','#4c6079','#223048','#101929','#0a1524'))
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    rect(c,38,-21,86,43,12,ramp(c,0,-21,0,22,'#101b2b','#45546a','#23324a','#0b1421','#222d41'))
    for(let i=0;i<12;i++){
      rect(c,49+i*5.5,-19,2.2,39,1.1,'#0d182dac')
      rect(c,51.3+i*5.5,-18,1.1,26,.5,'#8190a657')
    }
    for(const x of [34,116]){
      rect(c,x,-23,10,47,5,ramp(c,0,-23,0,23,'#152037','#4b607a','#182338','#080e18','#223450'))
    }
    c.restore()
  }
  rect(c,-25,-20,50,51,9,ramp(c,-25,0,25,0,...rubber))
  rect(c,-23,-17,46,3,2,'#a7c2d448')
  oval(c,0,2,12,12,'#0b1120');oval(c,0,2,9,9,ramp(c,0,-7,0,10,...steel))
  rect(c,-5,1,10,2,1,'#26374c')
  if(gripped)rect(c,-110,-16,220,3,2,'#ffffff27')
}
export function pump(c,L,position,gripped){
  c.save();c.translate(L.px,L.base);c.scale(L.scale,L.scale)
  c.save();c.translate(-33,-21);c.rotate(Math.PI/2)
  sleeve(c,0,23,73,4,rubber);sleeve(c,7,30,31,4,brass);sleeve(c,38,27,11,2,steel)
  for(let i=0;i<4;i++)sleeve(c,50+i*5,25,3,1,rubber)
  c.restore()
  // Bevelled, ribbed foot plate.
  rect(c,-111,-17,222,30,12,'#101825')
  rect(c,-111,-22,222,26,11,ramp(c,0,-22,0,4,'#556373','#303d4c','#273342','#435367'))
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    for(let i=0;i<10;i++)rect(c,48+i*5.5,-18,3,16,1.5,'#152133')
    c.restore()
  }
  sleeve(c,-44,92,47,10,rubber)
  sleeve(c,-34,90,6,2,steel)
  sleeve(c,-242,72,202,6,enamel)
  rect(c,-24,-238,5,187,2,'#fff6bf67')
  rect(c,-18,-238,2,187,1,'#ffe19d88')
  for(const y of [-225,-73]){
    sleeve(c,y,72,5,0,rubber);sleeve(c,y+9,72,2,0,rubber)
  }
  // Winged lightning emblem, without pressure markings.
  c.save();c.translate(0,-146)
  oval(c,0,0,27,28,'#ffde6a');oval(c,0,0,24,25,'#15263e')
  c.fillStyle='#ffd34d';c.beginPath();c.moveTo(7,-18);c.lineTo(-12,3);c.lineTo(-2,3);c.lineTo(-7,18)
  c.lineTo(13,-4);c.lineTo(3,-4);c.closePath();c.fill()
  c.restore()
  sleeve(c,-54,83,15,4,steel);sleeve(c,-59,79,5,1,rubber)
  c.save();piston(c,position,gripped);c.restore()
  sleeve(c,-253,52,19,5,steel)
  sleeve(c,-248,82,15,4,rubber);sleeve(c,-233,78,6,1,steel)
  c.restore()
}
