const TAU=Math.PI*2
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
const mix=(a,b,t)=>a+(b-a)*t
function gradient(g,...colors){
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function oval(c,x,y,w,h,color,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,TAU);c.fillStyle=color;c.fill()
}
function line(c,color,w){
  c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()
}
function cloud(c,x,y,size,random){
  c.save();c.translate(x,y);c.scale(size,size)
  const puffs=[]
  for(let i=0;i<18;i++){
    const dx=(random()-.5)*2, r=(1-Math.abs(dx)*.55)*(.34+random()*.32)
    puffs.push([dx,-r*.75-random()*.25,r])
  }
  const light=gradient(c.createLinearGradient(0,-1.05,0,.23),'#fffdf0','#f6faff','#deefff','#c3dcfa')
  for(const [u,v,r] of puffs)oval(c,u,v,r,r,light)
  for(const [u,v,r] of puffs){
    const shade=gradient(c.createRadialGradient(u-r*.28,v-r*.72,0,u,v,r),'#fffffdbb','#fffafa66','#cedfff00')
    oval(c,u,v,r,r,shade)
  }
  c.restore()
}
function distant(c,x,y,r,hue){
  c.save();c.translate(x,y);c.scale(r,r);c.globalAlpha=.73
  c.fillStyle='#816575';c.fillRect(-.2,1.48,.4,.32)
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(s*.33,1);c.lineTo(s*.16,1.6);line(c,'#806887',.045)
  }
  for(const [k,color] of [[1,hue],[.72,'#fff8e2'],[.35,hue]]){
    c.beginPath();c.moveTo(0,1.3)
    for(const s of [-1,1]){
      c.bezierCurveTo(s*.3*k,1.25,s*k,.49,s*k,0)
      c.bezierCurveTo(s*k,-.59,s*.6*k,-1,0,-1)
      c.moveTo(0,1.3)
    }
    c.fillStyle=color;c.fill()
  }
  c.restore()
}
// Cache the clouds and sky separately from the fast-moving balloon.
export function sky(c,w,h){
  let seed=731
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),'#69c9fb','#99e1ff','#cdf0ff','#ffecd6')
  c.fillRect(0,0,w,h)
  const light=gradient(c.createRadialGradient(.16*w,.15*h,0,.16*w,.15*h,.64*h),'#fffaca70','#ffffff00')
  c.fillStyle=light;c.fillRect(0,0,w,h)
  const unit=Math.min(w,h)
  c.save()
  c.globalAlpha=.42
  cloud(c,-.02*w,h*.31,unit*.24,random)
  cloud(c,w*.98,h*.4,unit*.22,random)
  c.globalAlpha=.72
  for(let i=0;i<w/unit*4+1;i++){
    cloud(c,i*unit*.25,h*(.77+random()*.14),unit*(.13+random()*.11),random)
  }
  c.globalAlpha=1
  distant(c,.135*w,.5*h,unit*.041,'#ff8758')
  distant(c,.876*w,.29*h,unit*.027,'#8e83f3')
  cloud(c,.01*w,h*.88,unit*.31,random)
  cloud(c,.98*w,h*.91,unit*.39,random)
  for(let i=0;i<w/unit*3+1;i++){
    cloud(c,i*unit*.34,h*(1.04+random()*.08),unit*(.23+random()*.1),random)
  }
  // Distant swifts.
  for(const [u,v,size] of [[.17,.24,1],[.205,.26,.65],[.81,.49,.72],[.84,.46,.9],[.78,.47,.53]]){
    c.save();c.translate(w*u,h*v);c.rotate(.15*Math.sin(u*33))
    const k=unit*.014*size
    c.beginPath();c.moveTo(-k,0);c.quadraticCurveTo(-k*.3,-k*.15,0,k*.37);c.quadraticCurveTo(k*.26,0,k,-k*.22);line(c,'#4772967a',Math.max(1,k*.17))
    c.restore()
  }
  c.restore()
}
export const colors=[
  ['#ff9781','#ff4055','#f71743','#ba0532','#f72b51','#8f1035'],
  ['#c9adff','#a876ff','#8742f6','#5009a7','#963cfc','#4c1473'],
  ['#74ffed','#11d5c0','#00b3aa','#007583','#00afaa','#034d5d'],
  ['#ffeb79','#ffbd38','#ff8822','#dc4618','#ff8b1b','#af4317']
]
function shell(c,tension){
  const neck=mix(1.29,1.09,tension)
  c.beginPath();c.moveTo(0,-1)
  for(const s of [1,-1]){
    if(s<0)c.moveTo(0,-1)
    c.bezierCurveTo(.59*s,-1,1*s,-.58,1*s,-.04)
    c.bezierCurveTo(s,.63,mix(.43,.64,tension)*s,neck-.2,.17*s,neck-.09)
    c.bezierCurveTo(.09*s,neck-.05,.054*s,neck-.04,.045*s,neck+.036)
    c.lineTo(0,neck+.036);c.lineTo(0,-1)
  }
  return neck
}
function latex(c,tension,palette){
  c.save()
  const [a,b,d,e,f,deep]=palette
  const neck=shell(c,tension)
  c.clip()
  const base=gradient(c.createRadialGradient(-.33,-.57,.08,-.09,-.07,1.22),a,b,d,e,f,deep)
  c.fillStyle=base;c.fillRect(-1,-1,2,2.5)
  const glow=gradient(c.createRadialGradient(.16,.44,0,.16,.44,.83),a+'88',b+'64',f+'00')
  c.fillStyle=glow;c.fillRect(-1,-1,2,2.45)
  c.fillStyle=gradient(c.createLinearGradient(0,.62,0,neck),e+'00',deep+'90',deep)
  c.fillRect(-1,.62,2,.76)
  // Thin film light along the rim and two soft studio reflections.
  c.globalCompositeOperation='screen'
  c.fillStyle=gradient(c.createRadialGradient(0,0,.79,0,0,1.018),'#fff7f900','#ffd2c70b','#fff0dc4d')
  c.fillRect(-1,-1,2,2.35)
  c.globalAlpha=.52
  c.beginPath();c.moveTo(-.93,-.13);c.bezierCurveTo(-.79,-.9,-.16,-1.12,.43,-.8)
  c.bezierCurveTo(-.11,-.98,-.68,-.74,-.93,-.13)
  c.fillStyle='#ffdfcc70';c.fill()
  c.globalAlpha=1
  const shine=gradient(c.createRadialGradient(-.49,-.57,.02,-.49,-.57,.36),'#fff8eeb3','#fff1e43b','#fff1e400')
  oval(c,-.49,-.57,.49,.43,shine)
  oval(c,-.524,-.62,.198,.077,'#fffde9de',-.69)
  oval(c,-.729,-.394,.047,.037,'#fffff5c9',-.91)
  oval(c,.833,-.27,.038,.19,'#ffdfd970',-.37)
  c.beginPath();c.moveTo(.92,.24);c.quadraticCurveTo(.79,.66,.39,.81);c.quadraticCurveTo(.86,.66,.92,.24)
  c.fillStyle='#ffcaad70';c.fill()
  c.restore()
  c.beginPath();c.moveTo(-.04,neck);c.lineTo(-.106,neck+.126);c.quadraticCurveTo(0,neck+.17,.102,neck+.126);c.lineTo(.04,neck)
  c.fillStyle=gradient(c.createLinearGradient(-.09,0,.1,0),e,a,d,deep);c.fill()
  oval(c,0,neck+.016,.069,.038,deep)
  oval(c,-.006,neck+.007,.062,.028,f)
  oval(c,-.026,neck,.019,.01,a)
}
function burst(c,x,y,r,t,palette){
  c.save();c.translate(x,y)
  if(t<.28){
    c.globalAlpha=(1-t/.28)*.88
    c.beginPath();c.arc(0,0,r*(.7+t*4),0,TAU);line(c,'white',r*(.1-t*.32))
    for(let i=0;i<16;i++){
      c.rotate(TAU/16);c.beginPath();c.moveTo(0,r*(.2+t*4));c.lineTo(0,r*(1.1+t*3+i%3*.14));line(c,'#fff9cd',r*.025)
    }
  }
  c.globalAlpha=clamp((1-t)*2)
  for(let i=0;i<38;i++){
    const a=i*2.4,k=(i*53%31)/31,dist=r*(.3+(1-Math.exp(-3.2*t))*(.7+1.6*k))
    c.save();c.translate(Math.cos(a)*dist,Math.sin(a)*dist+r*t*t*2.7)
    c.rotate(a+t*(i%2?10:-14));c.scale(r*.08*(.4+k),r*.068*(.48+k))
    c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(.1,-1,1,-.3)
    c.lineTo(.4,.35);c.quadraticCurveTo(-.25,0,-1,.88)
    c.fillStyle=palette[i%6];c.fill();c.restore()
  }
  c.restore()
}

export function paint(c,pose){
  const {x,y,r,time,fill,blowing,ended,state,color,reduce}=pose
  const popped=state==='popped',banked=state==='banked'
  const danger=clamp((fill-.76)/.24)
  const shake=reduce||banked?0:r*.024*danger**2
  const dx=Math.sin(time*79)*shake+Math.sin(time*39.6)*shake*.5
  const dy=Math.cos(time*87)*shake*.58
  const tilt=reduce?0:Math.sin(time*1.78)*.038
  const bounce=reduce?0:blowing?.012*Math.sin(time*14):.008*Math.sin(time*3.2)
  const neck=mix(1.29,1.09,fill)+.01
  const X=x+dx,Y=y+dy
  if(popped){
    if(!reduce&&ended<1)burst(c,X,Y,r,ended,colors[color])
    return
  }
  if(banked&&fill>=.9&&!reduce&&ended<1.35){
    c.save()
    c.globalAlpha=clamp((1.35-ended)*3)
    for(let i=0;i<36;i++){
      const side=i%2?1:-1,k=(i*53%37)/37
      c.save()
      c.translate(x+side*r*(.28+ended*(1.3+k*2)),y+r*(.2-ended*(3.2+2.3*k)+ended**2*4.6))
      c.rotate(i+ended*(i%5+4));c.fillStyle=['#fd4157','#ffb91c','#7352ea','#10ae9d'][i%4]
      c.fillRect(-3,-5,6*Math.cos(ended*10+i),11)
      c.restore()
    }
    c.restore()
  }
  c.save();c.translate(X,Y);c.rotate(tilt);c.scale(r*(1+bounce),r*(1-bounce))
  c.beginPath();c.moveTo(0,neck)
  for(let j=0;j<4;j++){
    const y0=neck+j*1.35,s=((j%2)*2-1)*.22+Math.sin(time*2-j)*.09
    c.bezierCurveTo(s,y0+.46,-s*.7,y0+.74,s*.22,y0+1.36)
  }
  if(!banked){line(c,'#38668955',3.3/r);line(c,'#fffdf5',1.9/r)}
  latex(c,fill,colors[color])
  if(danger&&!banked){
    c.globalAlpha=.65+Math.sin(time*17)*.23
    for(const side of [-1,1]){
      c.save();c.scale(side,1)
      for(let i=0;i<3;i++){
        const a=i*.26-.3,inner=1.04,outer=inner+danger*(i===1?.15:.09)
        c.beginPath();c.moveTo(Math.cos(a)*inner,Math.sin(a)*inner);c.lineTo(Math.cos(a)*outer,Math.sin(a)*outer)
        line(c,fill>.95?'#ed2244':'#fff',.024)
      }
      c.restore()
    }
  }
  c.restore()
}
