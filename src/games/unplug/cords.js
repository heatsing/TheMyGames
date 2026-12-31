import {rect,oval,grad,glow,line,tau} from './art.js'

export function layout(w,h,board){
  const n=board.items.length
  const span=Math.min(w*.95,h*1.35),step=span/n
  const unit=Math.min(h*.265,step*.92)
  const shelf=Math.min(h*.396,h*.25+unit*.57)
  const space=Math.min(w/(n+.5),h*.249,step)
  const size=Math.min(space*.64,h*.108,110)
  const mid=(n-1)/2
  const y=h*.866
  return {w,h,shelf,unit,n,space,size,y,
    deviceX:i=>w*.5+(i-mid)*step,plugX:i=>w*.5+(i-mid)*space,
    radius:Math.min(h*.022,step*.14,18),
    pull:Math.max(16,Math.min(50,h*.076,size*.83))}
}

export function strip(c,L){
  const {w,n,y,size:b,space,plugX}=L
  const left=plugX(0)-b*1.13,right=plugX(n-1)+b*1.13,width=right-left
  c.save();c.translate(0,y)
  const ink='#352337'
  c.beginPath();c.moveTo(right-4,b*.09);c.bezierCurveTo(right+space*.84,-b*.17,w-space*.46,-b,w+10,-b*1.17)
  line(c,ink,b*.22);line(c,'#634955',b*.09)
  rect(c,left-b*.02,-b*.48,width+b*.04,b*1.49,b*.31,'#52233261')
  rect(c,left,-b*.64,width,b*1.51,b*.31,grad(c,0,0,0,b,'#735458','#d2a47b','#865856'))
  rect(c,left,-b*.75,width,b*1.44,b*.33,grad(c,left,0,right,0,'#dfb996','#fff1cf','#ffe2af','#ffecbc','#d0a084'))
  rect(c,left+b*.07,-b*.73,width-b*.14,b*1.29,b*.27,grad(c,0,-b*.73,0,b*.65,'#fff9d9','#ffdeb3','#e5b78c'))
  c.save();c.translate(left+b*.315,0);c.scale(b,b)
  rect(c,-.15,-.38,.3,.76,.09,ink)
  rect(c,-.11,-.33,.22,.6,.05,grad(c,0,-.31,0,.28,'#be393d','#ff7754','#d63f36'))
  rect(c,-.014,-.24,.028,.13,.01,'#fff7db')
  c.beginPath();c.arc(0,.104,.057,0,tau);line(c,'#ffe6cb',.022)
  c.restore()
  for(let i=0;i<n;i++){
    const x=plugX(i)
    oval(c,x,1,b*.583,b*.583,'#ffeac4')
    oval(c,x,-1,b*.58,b*.58,'#805757')
    oval(c,x,0,b*.55,b*.55,grad(c,x,-b*.54,x,b*.52,'#9b6e63','#ddb48e','#ffe6bb'))
    for(const side of [-1,1])rect(c,x+side*b*.19-b*.05,-b*.155,b*.1,b*.28,b*.025,ink)
    oval(c,x,b*.212,b*.06,b*.066,ink)
  }
  c.restore()
}

function cable(c,L,path,phase,offset,lit){
  const {shelf,deviceX,plugX,space,size,y,radius}=L
  const p=new Path2D()
  const h=y-size*.52-shelf-offset*.7
  const dy=h/(path.length-1)
  let x=deviceX(path[0]),a=shelf
  p.moveTo(x,a)
  for(let j=1;j<path.length;j++){
    const k=path[j],f=j/(path.length-1)
    const next=(1-f)*deviceX(k)+f*plugX(k)+Math.sin(phase+f*6.4)*space*.12*Math.sin(f*Math.PI)
    const b=shelf+h*f
    p.bezierCurveTo(x,a+dy*.52,next,b-dy*.52,next,b)
    a=b;x=next
  }
  p.lineTo(x,y-offset-size*.34)
  c.save();c.lineCap='round'
  const stroke=(color,width,dx=0,dy=0)=>{
    c.save();c.translate(dx,dy);c.lineWidth=radius*width;c.strokeStyle=color;c.stroke(p);c.restore()
  }
  stroke('#36173153',1.38,radius*.1,radius*.41)
  stroke('#20172a',1.25)
  stroke(lit||'#433751',.92)
  stroke(lit?'#fff3c3':'#696076',.23,-radius*.1,-radius*.17)
  c.restore()
}

function plug(c,x,y,size,lift,focus,lit){
  c.save();c.translate(x,y);c.scale(size,size)
  oval(c,.034,.09-lift*.3,.49,.5,'#3e193865')
  c.translate(0,-lift)
  const ink='#251d30'
  if(lift>.18){
    for(const side of [-.185,.185]){
      rect(c,side-.059,.31,.118,.43,.019,ink)
      rect(c,side-.04,.32,.08,.39,.01,'#fdd46b')
      oval(c,side,.648,.02,.025,ink)
    }
  }
  if(focus||lit){
    glow(c,0,0,.96,lit?'#ffdfa198':'#fff5afab')
    oval(c,0,0,.56,.54,lit||'#fff6c6')
  }
  rect(c,-.128,-.691,.256,.38,.063,ink)
  for(let j=0;j<3;j++)rect(c,-.129,-.68+j*.073,.258,.036,.015,'#655970')
  rect(c,-.433,-.46,.866,.958,.24,ink)
  rect(c,-.39,-.447,.78,.886,.214,grad(c,0,-.15,0,.52,'#5e5561','#2d293f','#695368'))
  rect(c,-.36,-.439,.72,.732,.204,grad(c,-.32,-.5,.15,.27,'#877b8a','#524961','#41384e'))
  rect(c,-.29,-.377,.58,.04,.018,'#afa0a251')
  for(let j=0;j<3;j++){
    rect(c,-.224,-.211+j*.119,.448,.078,.039,'#221d32')
    rect(c,-.222,-.164+j*.119,.444,.036,.018,'#878092')
  }
  c.restore()
}

export function cables(c,L,board,selected,lift,focus,color,misses,ruledOut){
  const {size:b,y,plugX,n}=L
  for(let i=0;i<3;i++){
    const x=plugX(n-1)+b*.806,v=y+(i-1)*b*.254
    oval(c,x,v,b*.087,b*.087,'#733d48')
    if(i<3-misses){glow(c,x,v,b*.2,'#ffa04fb7');oval(c,x,v,b*.065,b*.065,'#ff6440')}
  }
  const id=board.sockets[selected]
  board.routes.forEach((path,i)=>{
    if(i!==id)cable(c,L,path,board.phase,0,null)
  })
  if(id!=null)cable(c,L,board.routes[id],board.phase,lift,color)
  for(let i=0;i<n;i++)plug(c,plugX(i),y,b,i===selected?lift/b:0,i===focus,i===selected?color:null)
  for(const i of ruledOut){
    if(i===selected&&color)continue
    c.save();c.translate(plugX(i),y);c.scale(b,b)
    oval(c,0,0,.36,.36,'#25192de6')
    oval(c,0,0,.29,.29,'#bc3848')
    c.lineCap='round'
    c.beginPath();c.moveTo(-.12,-.12);c.lineTo(.12,.12);c.moveTo(-.12,.12);c.lineTo(.12,-.12)
    line(c,'#ffe5c4',.09)
    c.restore()
  }
}
