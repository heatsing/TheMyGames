import {mount} from '../mini/shell.js'
import {rect,circle,oval,label,path,line,gradient} from '../mini/art.js'
import {item,bathroom,ceramic,white,ink} from './art.js'
import {tray,names,secrets,clues,capacity,outcome,sizes,recipes,cleanupProgress,restoreMix} from './logic.js'

const tau=Math.PI*2
const unit=x=>Math.min(1,Math.max(0,x))
const ease=x=>1-(1-unit(x))**3
mount(api=>{
  const {portrait:P,w,h}=api,cx=w/2,cy=P?268:278,k=P?.985:1.01
  const shelf=P?482:478
  const room=document.createElement('canvas')
  room.width=w*2;room.height=h*2
  const bg=room.getContext('2d')
  bg.scale(2,2)
  bathroom(bg,w,h,cy+96)
  const stored=window.read?.('flush-finds')
  const finds=new Set(Array.isArray(stored)?stored.filter(i=>Number.isInteger(i)&&i>=0&&i<11):[])
  let time,age,phase,objects,drops,drag,result,book,surge,jolt,notice,noise
  let lastMix=[],clean=null,sweep=1,plunged=false
  const canRemix=()=>phase==='idle'&&!objects.length
  function score(){api.score(finds.size+' / 11')}
  function reset(){
    noise?.stop();noise=null
    time=age=surge=jolt=0;phase='idle';objects=[];drops=[]
    drag=result=clean=null;book=false;notice='';lastMix=restoreMix(window.read?.('flush-last-mix'))
    controls();score()
  }
  function controls(){
    if(book){
      api.buttons('Back')
      const known=recipes.some((_,i)=>finds.has(i+8))
      api.hint(!known?'Try mixing things to discover all three secrets.':canRemix()?'Tap a gold row to load a secret mix.':'Empty the bowl to reload a secret mix.')
    }else if(phase==='jam'||phase==='flood'){
      api.buttons(phase==='jam'?'Plunge':'Mop up','Finds')
      api.hint(phase==='jam'?'Drag down to plunge.':'Swipe across the water to mop up.')
    }else if(phase==='idle'){
      if(objects.length)api.buttons('Flush','Finds','Undo')
      else if(lastMix.length)api.buttons('Flush','Finds','Last mix')
      else api.buttons('Flush','Finds')
      api.hint(!objects.length?'Tap or drag things into the bowl.':objects.length===capacity?'Packed to the brim!':objects.length+' in the bowl. Tap one to take it out.')
    }else{
      api.buttons()
      api.hint(phase==='clear'?'Cleaning up…':'Will it flush?')
    }
  }
  function particles(n,x,y,speed,color='water'){
    for(let i=0;i<n;i++){
      const a=Math.random()*tau,v=(.4+Math.random())*speed
      drops.push({x,y,dx:Math.cos(a)*v,dy:-Math.abs(Math.sin(a))*v-40,r:2+Math.random()*7,color,life:1})
    }
  }
  function pop(pitch=300){api.tone(pitch,.11,'sine',.06,pitch*1.7)}
  function rush(){
    const audio=api.audio()
    if(!audio)return
    const now=audio.currentTime
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*1.56),audio.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
    noise=audio.createBufferSource()
    noise.buffer=buffer
    const filter=audio.createBiquadFilter(),volume=audio.createGain()
    filter.type='bandpass';filter.Q.value=.74
    filter.frequency.setValueAtTime(1600,now)
    filter.frequency.exponentialRampToValueAtTime(230,now+1.48)
    volume.gain.setValueAtTime(.002,now)
    volume.gain.linearRampToValueAtTime(.27,now+.28)
    volume.gain.linearRampToValueAtTime(.49,now+1.22)
    volume.gain.exponentialRampToValueAtTime(.001,now+1.53)
    noise.connect(filter).connect(volume).connect(audio.destination)
    noise.start()
  }
  function spread(){
    // Two staggered rows keep taps on small objects reachable.
    for(let i=0;i<objects.length;i++){
      const count=Math.min(3,objects.length-(i>=3?3:0)),obj=objects[i]
      obj.to=(i%3-(count-1)*.5)*(count===2?108:91)*(1-obj.s/230)
    }
  }
  function add(id,x=0,y=-172,quiet=false){
    if(objects.length===capacity){api.hint('It’s full! Flush or tap something to remove it.');pop(105);return}
    notice=''
    const s=sizes[id]
    objects.push({id,x,y:Math.min(y,-38),s,dy:0,angle:(Math.random()-.5)*.50,landed:false})
    spread()
    if(!quiet){pop(380);controls()}
  }
  function loadMix(ids){
    book=false
    ids.forEach((id,i)=>add(id,(i-(ids.length-1)/2)*52,-140-i*19,true))
    pop(425);controls()
  }
  function remove(i){
    objects.splice(i,1);spread();pop(215);controls()
  }
  function flush(){
    drag=null;age=0;notice=''
    if(phase==='jam'||phase==='flood'){
      sweep=clean?.dir??1
      plunged=!!clean
      clean=null
      phase='clear';pop(118)
    }else{
      if(phase!=='idle')return
      const ids=objects.map(o=>o.id)
      if(ids.length){lastMix=ids;window.save?.('flush-last-mix',ids)}
      phase='spin';result=outcome(ids)
      for(const o of objects){o.startX=o.x;o.startY=o.y;o.a=o.angle}
      rush()
      api.tone(230,.73,'triangle',.12,42)
    }
    controls()
  }
  function action(i){
    if(book||i===1){book=!book;drag=clean=null;controls();return}
    if(i===2&&phase==='idle'){
      drag=null
      if(objects.length)remove(objects.length-1)
      else loadMix(lastMix)
      return
    }
    flush()
  }
  const local=(x,y)=>[(x-cx)/k,(y-cy)/k]
  function down(x,y){
    if(book){
      const top=h/2-263+329,i=Math.floor((y-top)/60)
      if(i>=0&&i<recipes.length&&Math.abs(x-cx)<=203&&y-top-60*i<=51){
        if(canRemix()&&finds.has(i+8))loadMix(recipes[i])
        return
      }
      action(0);return
    }
    if(phase==='jam'||phase==='flood'){
      clean={x,y,progress:0,dir:1}
      return
    }
    if(phase!=='idle')return
    for(let i=0;i<8;i++){
      const [u,v]=tray(P,i)
      if(Math.abs(u-x)<53&&Math.abs(v-y)<50){
        drag={id:i,x,y,u:x,v:y}
        return
      }
    }
    const [u,v]=local(x,y)
    if(Math.abs(u-80)<53&&Math.abs(v+140)<40){flush();return}
    for(let i=objects.length-1;i>=0;i--){
      const o=objects[i]
      if(Math.hypot(o.x-u,o.y-v)<o.s){
        remove(i);return
      }
    }
  }
  function move(x,y){
    if(drag){drag.x=x;drag.y=y}
    if(!clean)return
    clean.dir=x<clean.x?-1:1
    clean.progress=cleanupProgress(phase,x-clean.x,y-clean.y)
    if(clean.progress===1)flush()
  }
  function up(x,y){
    if(clean){move(x,y);clean=null;return}
    if(!drag)return
    const {id,u,v}=drag
    drag=null
    if(Math.hypot(x-u,y-v)<20)add(id)
    else{
      const [px,py]=local(x,y)
      // The dragged item floats above the fingertip. Accept its visible
      // center over the near rim as well as a direct pointer hit.
      if(Math.abs(px)<211&&py>-263&&py<116+41/k)add(id,px,py-36)
      else api.hint('Drop it in the bowl, or just tap it.')
    }
  }
  function reveal(){
    const {kind,secret,title}=result
    phase=kind==='jam'||kind==='flood'?kind:'idle'
    age=0;notice=title
    if(objects.length){
      const fresh=result.finds.filter(i=>!finds.has(i))
      for(const i of fresh)finds.add(i)
      score()
      window.save?.('flush-finds',[...finds])
    }else notice='Just water!'
    const blast=kind==='boom'||kind==='flood'
    jolt=blast?1:.35
    particles(blast?125:25,0,-8,blast?546:269)
    if(kind==='boom'){
      particles(45,0,-6,470,secret===10?'melon':'fire')
      api.tone(154,.5,'sawtooth',.11,24)
    }else if(kind==='jam')api.tone(240,.4,'square',.04,74)
    else pop(411)
    if(secret===9)for(let i=0;i<13;i++)particles(1,0,-4,420,'duck')
    if(secret===8||objects.some(o=>o.id===4))particles(54,0,0,270,'soap')
    if(kind==='bounce')for(const o of objects){
      if(o.id!==3)continue
      particles(1,0,-6,480,'ball')
      const ball=drops[drops.length-1]
      ball.dy=-530;ball.dx=(Math.random()<.5?-1:1)*(300+Math.random()*180)
    }
    if(phase==='idle')objects=[]
    else for(const o of objects){o.landed=true;o.dy=0;o.angle=o.a;o.y=-o.s*.44}
    controls()
    if(phase==='idle'&&result.secret!==null)api.hint(title+' Open Finds to play this mix again.')
  }
  function step(dt){
    if(book)return
    time+=dt;age+=dt
    if(phase==='spin'){
      const t=unit(age/1.52)
      if(Math.floor(age*10)!==Math.floor((age-dt)*10))pop(70+Math.random()*95)
      for(let i=0;i<objects.length;i++){
        const o=objects[i],a=t*t*18+i*2.37
        const stuck=result.kind==='flood'||result.kind==='jam'
        const mix=ease(t*4),radius=Math.min(94,142-o.s*.7)*(1-t*.86)
        o.x=o.startX*(1-mix)+Math.cos(a)*radius*mix
        o.y=o.startY*(1-mix)+(Math.sin(a)*radius*.26-o.s*.33)*mix
        o.angle=o.a+t*t*(o.s>70?1.5:10)
        o.scale=stuck?1-t*.14:1-ease((t-.61)/.46)
      }
      if(Math.random()<.4)particles(1,(Math.random()-.5)*190,0,108)
      if(t>=1)reveal()
    }else if(phase==='clear'){
      if(age>=.39&&age-dt<.39){
        particles(42,0,-4,368);pop(524);objects=[]
      }
      if(age>.81){phase='idle';age=0;notice='All clear!';controls()}
    }else{
      if(age>2.3&&phase==='idle')notice=''
      for(let i=0;i<objects.length;i++){
        const o=objects[i]
        o.x+=(o.to-o.x)*dt*8
        const top=-o.s*.54+Math.sin(time*3+i)*3-(i>=3?35:0)
        if(o.landed)o.y+=(top-o.y)*dt*8
        else{
          o.dy+=dt*1400;o.y+=o.dy*dt
          if(o.y>top){
            o.y=top
            if(o.dy>130){
              particles(14,o.x,0,185)
              o.dy*=-.28;pop(155)
            }else o.landed=true
          }
        }
      }
    }
    surge=unit(surge+dt*(phase==='flood'?1.52:-1.7))
    jolt=Math.max(0,jolt-dt*1.8)
    for(const d of drops){
      d.dy+=dt*(d.color==='soap'?126:790)
      d.x+=d.dx*dt;d.y+=d.dy*dt
      d.life-=dt*(d.color==='soap'?.51:.83)
      if(d.color==='ball'){
        if(d.y>112&&d.dy>0){d.dy*=-.85;pop(230)}
        if(Math.abs(d.x)>w*.5-49&&d.x*d.dx>0){d.dx*=-.96;pop(165)}
      }
    }
    drops=drops.filter(d=>d.life>0&&d.y<266)
  }
  function water(c,spin){
    c.save()
    oval(c,2,-13,137,46,null)
    c.clip()
    const fill=gradient(c,0,-42,0,39,'#3dd4eb','#50ddfc','#17a2df')
    oval(c,2,-4,136,41,fill,'#c3fdfb',3)
    c.translate(1,-2);c.scale(1,.29)
    const flow=spin?unit(age*3):0
    circle(c,0,0,36+flow*15,'#167eb78a')
    circle(c,0,0,20+flow*13,'#1658879c')
    if(spin){
      c.save();c.rotate(age*7)
      for(let j=0;j<3;j++){
        c.rotate(tau/3)
        const spiral=new Path2D()
        for(let i=0;i<=46;i++){
          const r=17+i*2.4,a=i*.075
          spiral.lineTo(Math.cos(a)*r,Math.sin(a)*r)
        }
        path(c,spiral,null,'#d7feff99',flow*10)
      }
      c.restore()
    }
    for(let i=0;i<9;i++){
      const a=i*tau/9+time*.7+(spin?age*age*5:0)
      c.save();c.rotate(a)
      path(c,'M126 0Q121 71 '+(53-33*flow)+' '+(85-68*flow),null,i%3?'#94f6ff':'#f4ffff',4+flow*6)
      c.restore()
    }
    c.restore()
    for(let i=0;i<11;i++){
      const t=i*8.4+time*(spin?6:.55)
      circle(c,Math.cos(t)*111,-4+Math.sin(t)*30,2+i%3,'#c7f7ff','#ffffff',1)
    }
  }
  function flood(c){
    if(!surge)return
    for(let i=0;i<9;i++){
      const x=(i-4)*28,y=26-Math.abs(i-4)*3,fall=surge*(224-y)
      const d='M'+x+' '+y+' q'+x*.29+' 30 '+x*.19+' '+fall
      path(c,d,null,'#1086bf',32)
      path(c,d,null,'#3fe2f6',27)
      path(c,d,null,'#caffff',5)
    }
    const y=245-208*surge
    const wave=new Path2D()
    wave.moveTo(-w,380)
    for(let x=-w;x<=w;x+=6)wave.lineTo(x,y+Math.sin(x*.06+time*6)*7)
    wave.lineTo(w,380);wave.closePath()
    path(c,wave,gradient(c,0,y,0,236,'#65f8ffeb','#159be5ea'),white,6)
    for(let i=0;i<44;i++)oval(c,Math.sin(i*7+time*.12)*w*.53,y+20+(i*31)%151,9+i%15,2,'#e2ffff95')
    item(c,0,Math.cos(time)*166,y+Math.sin(time*4)*8,39,Math.sin(time*5)*.22)
  }
  function fx(c){
    if(result?.kind==='boom'&&phase==='idle'&&age<.6){
      c.save();c.globalAlpha=1-age/.6
      for(let i=0;i<3;i++)circle(c,0,0,15+(360+i*210)*age,null,i?'#fff9be':'#ff9545',14-i*3)
      c.restore()
    }
    for(const d of drops){
      c.save()
      c.globalAlpha=unit(d.life*3)
      if(d.color==='duck')item(c,0,d.x,d.y,28,d.life*9)
      else if(d.color==='ball')item(c,3,d.x,d.y,49,d.life*12)
      else if(d.color==='soap'||d.color==='water'){
        const r=d.r*(d.color==='soap'?2.8:1)
        circle(c,d.x,d.y,r,d.color==='soap'?'#ff97d26b':'#45cbff',white,1.7)
        circle(c,d.x-r*.28,d.y-r*.38,r*.2,white)
      }else if(d.color==='melon'){
        c.translate(d.x,d.y);c.rotate(d.life*8)
        path(c,'M-21 12L0 -13L21 12Q0 23 -21 12Z','#ff4561','#318e57',4)
        circle(c,-5,5,2,ink);circle(c,4,4,2,ink)
      }else{
        circle(c,d.x,d.y,d.r*2,'#ff861e','#ffd542',3)
      }
      c.restore()
    }
  }
  function trayArt(c){
    rect(c,-5,shelf,w+10,h-shelf+10,'#304163',ink,4,12)
    for(let i=0;i<8;i++){
      const [x,y]=tray(P,i),selected=drag?.id===i
      const width=P?109:101
      rect(c,x-width/2,y-47,width,99,'#122b46',null,0,14)
      rect(c,x-width/2,y-49,width,96,selected?'#ffdf68':white,selected?'#ff9034':'#abc6dc',2,14)
      oval(c,x,y+14,30,6,'#6b677d26')
      item(c,i,x,y-14,i===6?40:31,selected?Math.sin(time*16)*.14:i===2?-.22:0)
      label(c,names[i],x,y+30,18,ink)
      const count=objects.filter(o=>o.id===i).length
      if(count&&phase==='idle'){
        circle(c,x-width/2+15,y-34,14,'#ffdb63',ink,2)
        label(c,count,x-width/2+15,y-33,18,ink)
      }
      if(finds.has(i)){
        circle(c,x+width/2-12,y-36,10,'#149474')
        label(c,'✓',x+width/2-12,y-35,14,white)
      }
    }
  }
  function collection(c){
    rect(c,0,0,w,h,'#13233dc2')
    const x=w/2,y=h/2-263
    rect(c,x-227,y,454,526,white,ink,4,24)
    label(c,'Your finds',x,y+40,32,ink)
    for(let i=0;i<8;i++){
      const dx=x+(i%4-1.5)*106,dy=y+110+Math.floor(i/4)*107
      rect(c,dx-48,dy-42,96,99,finds.has(i)?'#b1f6de':'#e0e7ed',null,0,14)
      if(finds.has(i))item(c,i,dx,dy-5,32)
      else label(c,'?',dx,dy-5,35,'#71859a')
      label(c,names[i],dx,dy+36,17,ink)
    }
    label(c,'Secret mixes',x,y+305,25,ink)
    for(let i=0;i<3;i++){
      const known=finds.has(i+8)
      rect(c,x-203,y+329+i*60,406,51,known?'#ffe67a':'#e1edf2',null,0,18)
      const row=y+355+i*60
      if(!known)label(c,clues[i],x,row,20,ink)
      else{
        recipes[i].forEach((id,j)=>item(c,id,x-169+j*37,row,id===5?19:17))
        label(c,secrets[i],x+35,row,21,ink)
        if(canRemix())path(c,'M'+(x+165)+' '+(row-10)+'l16 10l-16 10Z',ink)
      }
    }
  }
  function cleanupTool(c){
    const clearing=phase==='clear'
    if(!clearing&&!clean)return
    c.save()
    if(result.kind==='flood'){
      const travel=clearing?ease(age/.65):0
      const dir=clearing?sweep:clean.dir
      const x=clearing?dir*(travel*249-64):dir*(clean.progress*104-168)
      c.translate(x,104+36*Math.sin(travel*Math.PI))
      c.rotate(.26*dir)
      rect(c,-7,-189,14,167,'#ffb45d',ink,4,7)
      for(let j=-4;j<=4;j++){
        const dx=j*10
        const d='M'+dx+' -28q'+(-dir*16)+' 24 '+(-dir*27+dx*.36)+' '+(40+Math.cos(j)*6)
        path(c,d,null,ink,15)
        path(c,d,null,j%2?'#b9eff1':white,10)
      }
      rect(c,-49,-43,98,22,'#46ddbb',ink,4,9)
    }else{
      const lift=clearing?(age<.39&&plunged?0:Math.abs(Math.cos(age*4))):1-clean.progress
      c.translate(0,-22-130*lift)
      c.rotate(.23)
      rect(c,-8,-163,16,148,'#eea455',ink,4,8)
      path(c,'M-52 0Q-44 -47 0 -44Q44 -47 52 0Z','#e44e47',ink,4)
      rect(c,-58,-9,116,19,'#ff6655',ink,4,9)
    }
    c.restore()
  }
  function draw(c){
    c.drawImage(room,0,0,w,h)
    c.save();c.translate(cx+Math.sin(time*70)*jolt*11,cy+Math.cos(time*59)*jolt*6)
    c.scale(k,k)
    const spin=phase==='spin'
    ceramic(c,spin?Math.sin(unit(age*2.2)*Math.PI):0)
    water(c,spin)
    if(!objects.length&&phase==='idle'&&!notice){
      const x=86+Math.sin(time*4)*4
      path(c,'M'+x+' -91l0 -15l-10 0l16 -18l16 18l-10 0l0 15Z','#ffe569',ink,3)
    }
    for(const o of objects){
      const s=o.s*(spin?o.scale??1:1)
      if(s>2){
        oval(c,o.x,4,s*.77,s*.17,'#16517856')
        const wobble=o.landed&&!spin?.08*Math.sin(time*3+o.x):0
        const buzz=phase==='jam'&&o.id===2&&age%1<.41
        if(buzz){
          for(const sign of [-1,1])for(let j=0;j<2;j++){
            const x=o.x+sign*(43+j*12)
            path(c,'M'+x+' '+(o.y-24)+'q'+(15*sign)+' 19 0 40',null,ink,4)
          }
        }
        item(c,o.id,o.x,o.y,s,o.angle+wobble+(buzz?Math.sin(time*70)*.13:0))
      }
    }
    flood(c);cleanupTool(c);fx(c)
    if(notice&&phase!=='clear'&&!clean){
      const s=Math.min(1,age*9)
      c.save();c.translate(0,-176);c.scale(s,s);c.rotate(-.07)
      label(c,notice,0,0,44,'#ffeb61','center',ink,11)
      c.restore()
    }
    c.restore()
    trayArt(c)
    if(drag)item(c,drag.id,drag.x,drag.y-41,sizes[drag.id],.13*Math.sin(time*7))
    if(book)collection(c)
  }
  function key(code,on){
    if(!on||book||phase!=='idle')return
    if(/^Digit[1-8]$/.test(code))add(Number(code.slice(-1))-1)
    if(code==='Enter')flush()
    if(code==='Backspace'&&objects.length)remove(objects.length-1)
  }
  return {reset,step,draw,action,down,up,move,accepts:code=>/^(Digit[1-8]|Enter|Backspace)$/.test(code),cancel(){drag=clean=null},key,staticFrame:()=>book||null}
})
