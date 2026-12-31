import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {grip,settle,species,collection,rareSlot,valueOfToy,swingStep} from './logic.js'

const ink='#392346',milk='#fff6df'
const colors=[['#ffb545','#ef7438'],['#ff89af','#ee457a'],['#76d4ef','#517ecf'],['#9ee675','#49b788'],['#cf98ff','#9354ce'],['#ffea68','#ffa438'],['#fff7c7','#efad56']]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function star(c,x,y,r,fill,stroke=ink){
  const pts=[]
  for(let i=0;i<10;i++){
    const t=i*Math.PI/5,a=r*(i%2?.52:1)
    pts.push(x+Math.sin(t)*a,y-Math.cos(t)*a)
  }
  poly(c,pts,fill,stroke,r*.13)
}
function plush(c,p,blink=false){
  const {x,y,kind,r}=p,[base,shade]=colors[kind]
  c.save();c.translate(x,y);c.rotate(p.angle);c.scale(r/50,r/50)
  const fill=gradient(c,0,-36,3,43,base,base,shade)
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    if(kind===1){
      oval(c,23,-37,13,29,base,ink,3,.24)
      oval(c,23,-41,6.5,17,'#ffe2dc',null,0,.24)
    }else if(kind===2||kind===4){
      path(c,'M16 -31L40 -52Q47 -54 45 -21L41 -8Z',base,ink,3)
      poly(c,[27,-31,40,-44,41,-21],'#ffb9bd')
    }else if(kind!==5){
      circle(c,32,-30,16,base,ink,3)
      circle(c,32,-30,8,kind===3?'#fffaf1':shade)
      if(kind===3)circle(c,30,-30,4,ink)
    }
    oval(c,41,18,12,19,base,ink,3,-.25)
    oval(c,23,40,15,11,shade,ink,3,-.18)
    c.restore()
  }
  if(kind===5)path(c,'M-8 -31Q-25 -62 1 -42Q19 -59 10 -37','#ffb138',ink,3)
  rect(c,-46,-38,92,82,fill,ink,3.5,37)
  oval(c,0,28,26,15,milk)
  if(kind===0||kind===4||kind===6)oval(c,0,3,21,14,milk)
  for(const side of [-1,1]){
    oval(c,side*29,6,8,5,'#fb6b7e')
    if(kind!==3){
      if(blink)line(c,side*21-5,-7,side*21+5,-7,ink,3.5)
      else{
        oval(c,side*21,-7,5.6,7.2,ink)
        circle(c,side*21-1.5,-10,2,'#fff')
      }
    }
  }
  if(kind===5)oval(c,0,3,13,6,'#ff8441',ink,2)
  else if(kind===3)path(c,'M-22 -5Q0 13 22 -5',null,ink,3)
  else{
    oval(c,0,-1,4.6,3.5,ink)
    path(c,'M-9 5Q-4 12 0 4Q5 12 10 4M0 4V0',null,ink,2.6)
  }
  path(c,'M-32 -21Q-25 -30 -15 -30',null,'#fff8d7aa',4)
  if(kind===6){
    path(c,'M-19 -35L-25 -58L-9 -50L0 -66L10 -50L26 -58L19 -35Z','#ffdb38',ink,3)
    rect(c,-21,-40,42,9,'#f4a832',ink,3,4)
    circle(c,0,-47,5,'#ff4973',ink,2)
    path(c,'M0 25L-18 17V34L0 27L18 34V17Z','#ef4572',ink,2)
    circle(c,0,26,5,'#ff7999',ink,2)
  }else if(kind===4)star(c,0,27,11,'#ffdb38')
  else line(c,-7,26,7,26,shade,3)
  c.restore()
}

mount(api=>{
  const {w,h,portrait}=api
  const rail=80,top=rail+52,floor=h-71,wall=portrait?107:157,bin=(wall+20)/2
  const left=wall+8,right=w-26,count=portrait?4:7,r=(right-left)/(count*2+.48)
  let x,y,tx,vx,swing,spin,spread,held,strength,offset,mode,t,age,toys,coins,points,prizes,flash,confetti,caption,dir,slipReason
  const album=collection(window.read?.('claw-collection'))
  const owned=()=>album.filter(Boolean).length
  const tip=()=>x+swing
  const hint='Drag to aim. Drop when steady.'
  function setMode(m){mode=m;t=0}
  function stats(){api.score(points+' pts')}
  function controls(){
    api.buttons('Drop','Collection '+owned()+'/'+species.length)
    api.hint(hint)
  }
  function action(i){
    if(mode==='album'){setMode('aim');controls();return}
    if(mode!=='aim')return
    if(i===0){drop();return}
    dir=0;setMode('album')
    api.buttons('Back')
    api.hint('Star cats score double. A crowned bear scores triple!')
  }
  function reset(){
    x=tx=w*.55;y=top;vx=spin=swing=age=dir=points=0;spread=1;held=null
    coins=5;prizes=[];caption='';confetti=[];flash=0;setMode('aim')
    toys=[]
    const shift=Math.floor(Math.random()*6)
    const rows=portrait?3:2
    const rare=rareSlot(count-(rows-1)%2,Math.random())
    for(let row=0;row<rows;row++){
      for(let col=0;col<count-row%2;col++){
        const kind=row===rows-1&&col===rare?6:(shift+col+row*3)%6
        toys.push({kind,r,x:left+r*(1.16+col*2.012+row%2),y:floor-r*(1+1.8*row),
          vy:0,vx:0,angle:(Math.random()-.5)*.47})
      }
    }
    controls();stats()
  }
  // The preview and collision test use the same reach and front-to-back order.
  function underClaw(height){
    let target
    for(const p of toys){
      if(Math.abs(p.x-tip())>=p.r*1.05||p.y-height>1.16*r)continue
      if(!target||p.y<target.y)target=p
    }
    return target
  }
  function aim(px){if(mode==='aim')tx=clamp(px,left+r*.82,right-r*.82)}
  function drop(){
    if(mode!=='aim')return
    api.tone(540,.09,'triangle',.1,270);coins--
    api.buttons();api.hint('');setMode('down');dir=0
    tx=x
  }
  function finish(msg){
    caption=msg
    if(coins){setMode('home');tx=w*.55}
    else setMode('last')
  }
  function step(dt){
    if(mode==='album')return
    age+=dt;t+=dt;flash-=dt
    if(mode==='aim'&&dir)aim(tx+dir*dt*315)
    const speed=mode==='aim'?540:325
    const a=clamp((tx-x)*50-vx*11,-2300,2300)
    const previous=vx
    vx=clamp(vx+dt*a,-speed,speed);x+=vx*dt
    ;[swing,spin]=swingStep(swing,spin,(vx-previous)/dt,y-rail,dt)
    settle(toys,held,left,right,floor,dt)
    if(mode==='down'){
      y+=dt*330
      const touched=underClaw(y)
      if(touched||y>=floor-r*1.5){
        held=touched||null
        if(held){
          offset=held.x-tip()
          strength=grip(offset,r,spin/145)
          slipReason=grip(offset,r,0)<.55?'Off center!':'Too much swing!'
        }
        setMode('clamp');api.tone(125,.15,'triangle',.13,60)
      }
    }else if(mode==='clamp'){
      spread=Math.max(held?.27:0,1-3*t)
      if(t>.36)setMode('rise')
    }else if(mode==='rise'){
      y=Math.max(top,y-dt*250)
      if(held&&strength<.24&&t>.12)slip()
      if(y===top){tx=bin;setMode('carry')}
    }else if(mode==='carry'){
      if(held&&strength<.55&&x<wall+r*1.1+(1-strength)*40)slip()
      if(Math.abs(x-bin)<3&&Math.abs(vx)<26){
        if(held){setMode('release');held.vy=0}
        else finish(caption||'Empty claw!')
      }
    }else if(mode==='release'){
      spread=Math.min(1,spread+dt*4)
      held.vy+=dt*1450;held.y+=dt*held.vy;held.angle+=dt
      if(held.y>floor-r){
        const value=valueOfToy(held.kind)
        points+=value;stats();flash=.8
        prizes.push(held.kind)
        const first=!album[held.kind]
        album[held.kind]++
        window.save?.('claw-collection',album)
        toys.splice(toys.indexOf(held),1);held=null
        for(let i=0;i<26;i++)confetti.push({x:bin,y:floor-70,vx:Math.random()*400-165,vy:-200-Math.random()*460,color:colors[i%6][0]})
        api.tone(350,.32,'sine',.17,1400)
        finish('+'+value+(first?'  New prize!':'  Got it!'))
      }
    }else if(mode==='home'){
      spread=Math.min(1,spread+dt*4)
      if(t>1.15&&Math.abs(tx-x)<4){
        setMode('aim');controls();caption=''
      }
    }else if(mode==='last'&&t>1.05){
      api.end(prizes.length?'Prize haul!':'So close!',prizes.length+(prizes.length===1?' toy':' toys')+' in five drops. Collection '+owned()+'/'+species.length+'.',points)
    }
    if(held&&mode!=='release'){
      offset*=Math.exp(-dt*5)
      held.x=tip()+offset;held.y=y+1.17*r
      held.angle=swing*.018+Math.sin(age*8)*.06
    }
    for(const p of confetti){p.vy+=dt*980;p.x+=dt*p.vx;p.y+=p.vy*dt}
    confetti=confetti.filter(p=>p.y<h)
  }
  function slip(){
    held.vy=-50;held.vx=90;held=null
    spread=.74;caption=slipReason
    api.tone(250,.22,'sine',.1,68)
  }
  function claw(c){
    const cx=tip()
    line(c,x,rail,cx,y,ink,10);line(c,x-2,rail,cx-2,y,'#8da7dd',3)
    rect(c,x-42,rail-13,84,29,'#fc497a',ink,4,9)
    rect(c,x-32,rail-6,64,6,'#ffb3cc',null,0,3)
    c.save();c.translate(cx,y);c.rotate(-Math.atan2(swing,y-rail)*.5);c.scale(r/50,r/50)
    for(const s of [-1,1]){
      c.save();c.scale(s,1)
      const b=39+spread*31,d=15+spread*38
      for(const [color,width] of [[ink,18],['#8fb1d7',11],['#fff7f5',4]]){
        path(c,'M13 3 Q'+(b+4)+' 22 '+b+' 61 L'+d+' 93',null,color,width)
      }
      circle(c,b,58,9,'#5867a4',ink,3);circle(c,b,58,3,'#fff');c.restore()
    }
    rect(c,-25,-15,50,34,'#fd689e',ink,4,12)
    star(c,0,1,12,'#ffe554')
    c.restore()
  }
  function showAlbum(c){
    rect(c,0,0,w,h,'#21143fc9')
    c.save();c.translate(w/2,h/2)
    rect(c,-223,-261,446,522,milk,ink,5,23)
    label(c,'Collection   '+owned()+'/'+species.length,0,-222,30,ink)
    for(const [i,name] of species.entries()){
      const last=i===6,have=album[i]>0
      const px=last?0:(i%3-1)*134,py=last?184:Math.floor(i/3)*147-115
      c.save();c.translate(px,py)
      const rw=last?392:124
      rect(c,-rw/2,-71,rw,last?124:138,have?(last?'#ffdd6f':'#f5d2e8'):'#e4e0ed',null,0,15)
      if(have){
        plush(c,{x:last?-129:0,y:last?-4:-17,angle:0,kind:i,r:last?45:36})
      }else{
        c.save();c.globalAlpha=.19
        plush(c,{x:last?-129:0,y:last?-4:-17,angle:0,kind:i,r:last?45:36})
        c.restore()
        label(c,'?',last?-129:0,last?-5:-18,32,ink)
      }
      label(c,name,last?35:0,last?-28:26,last?25:19,ink)
      label(c,(have?'×'+album[i]+'  ·  ':'')+valueOfToy(i)+' pts',last?35:0,last?9:49,last?22:16,'#664376')
      c.restore()
    }
    c.restore()
  }
  function draw(c){
    rect(c,0,0,w,h,'#da396a')
    rect(c,7,6,w-14,h-11,'#ff82aa',ink,4,22)
    rect(c,20,49,w-40,floor-45,gradient(c,0,50,0,floor,'#6544ac','#8983e6','#4adddd','#fcfaf2'),ink,6,20)
    for(let i=0;i<17;i++){
      const px=44+(i*89)%(w-88),py=121+(i*137)%(floor-170)
      star(c,px,py,6+i%4*3,'#fffabe77',null)
    }
    for(const [px,py] of [[w*.25,195],[w*.82,255],[w*.46,332]]){
      for(let j=0;j<3;j++)oval(c,px+(j-1)*38,py-j%2*14,43,23,'#e8fdff33')
    }
    for(let i=0;i<5;i++)circle(c,w/2+(i-2)*28,27,9,i<coins?'#ffe958':'#ab406e',ink,2.5)
    for(const s of [-1,1]){
      const a=s===1?w-64:64
      star(c,a,26,16,'#ffe058');star(c,a+28*s,22,9,milk)
    }
    rect(c,21,rail-6,w-42,14,'#554071',ink,3)
    line(c,23,rail-4,w-23,rail-4,'#fff4da',3)
    if(mode==='aim'){
      const steady=Math.abs(tx-x)<4&&Math.abs(swing)<5&&Math.abs(spin)<35
      const target=underClaw(floor)
      const center=target&&grip(target.x-tip(),r,spin/145)>=.55
      const color=steady&&center?'#a1ffcd':'#ffdf69'
      const bottom=target?target.y-r*1.03:floor
      c.save();c.setLineDash([6,9]);line(c,tip(),y+2*r,tip(),bottom,color,4);c.restore()
      if(target){
        const x=target.x
        poly(c,[x-11,bottom-23,x+11,bottom-23,x,bottom-8],color,ink,3)
        circle(c,x,target.y,r*1.05,null,color,5)
      }
      const advice=!steady?'Swinging…':!target?'Empty':!center?'Off center':species[target.kind]
      rect(c,29,105,portrait?138:164,36,ink,null,0,14)
      label(c,advice,portrait?98:111,124,portrait?18:21,color)
    }
    for(const p of toys)if(p!==held){
      plush(c,p,Math.cos(age*2+p.kind)>.997)
      if(p.kind===6)for(const side of [-1,1])
        star(c,p.x+side*r*.83,p.y-r,8+3*Math.cos(6*age+side),'#fff49b')
    }
    if(held)plush(c,held)
    rect(c,20,floor-120,wall-20,124,'#4f3675',ink,4,9)
    rect(c,wall-4,floor-148,12,152,'#d2f4ff',ink,3,5)
    poly(c,[bin-10,floor-96,bin+10,floor-96,bin+10,floor-64,bin+25,floor-64,bin,floor-38,bin-25,floor-64,bin-10,floor-64],flash>0?'#86ffae':'#ffe663',ink,4)
    claw(c)
    for(const px of [12,w-12]){
      for(let i=0;i<12;i++)circle(c,px,70+i*(floor-90)/11,5.5,Math.floor(age*4+i)%3?'#fff8ce':'#ffdf47',ink,1.6)
    }
    rect(c,20,floor,w-40,54,'#992e63',ink,3,13)
    label(c,coins+' left',portrait?78:99,floor+27,portrait?21:25,milk)
    for(let i=0;i<5;i++){
      const px=w-57-i*(portrait?53:62)
      circle(c,px,floor+27,20,'#542449','#d45179',3)
      if(i<prizes.length)plush(c,{x:px,y:floor+28,r:17,angle:0,kind:prizes[i]})
    }
    if(caption)label(c,caption,w*.52,h*.45,portrait?39:48,'#fff5b1','center',ink,8)
    for(const p of confetti)rect(c,p.x,p.y,7,12,p.color)
    if(mode==='album')showAlbum(c)
  }
  return {reset,step,draw,accepts:k=>k==='ArrowLeft'||k==='ArrowRight',down:aim,move:aim,action,staticFrame:()=>mode==='album'?'album':null,pause(){dir=0},key(k,pressed){
    if(mode==='aim'&&(k==='ArrowLeft'||k==='ArrowRight'))dir=pressed?(k==='ArrowLeft'?-1:1):0
  }}
})
