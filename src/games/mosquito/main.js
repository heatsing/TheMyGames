import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {goal,swarm,buzz,hitBug,windowTime,flyby} from './rules.js'

const ink='#231e40',gold='#ffd560',cream='#fff6da',rose='#f75e75',blue='#8ce9fb'
function glow(c,x,y,r,color){
  const radial=c.createRadialGradient(x,y,0,x,y,r)
  radial.addColorStop(0,color);radial.addColorStop(1,'#ffbb3500')
  circle(c,x,y,r,radial)
}
function star(c,x,y,r,color){
  poly(c,[x,y-r*1.4,x+r*.25,y-r*.23,x+r,y,x+r*.25,y+r*.23,x,y+r*1.4,x-r*.25,y+r*.23,x-r,y,x-r*.25,y-r*.23],color)
}
function bedroom(c,w,h,t,light){
  const wx=w*.23,wy=h*.34,ww=Math.min(272,w*.44),wh=Math.min(225,h*.36)
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#423a72','#60528c','#332342'))
  for(let i=0;i<w;i+=52)rect(c,i,0,20,h,'#c8a2fb12')
  rect(c,0,h*.83,w,h*.17,'#563b64')
  line(c,0,h*.83,w,h*.83,ink,7)
  c.save();c.translate(wx,wy)
  rect(c,-ww/2-11,-wh/2-11,ww+22,wh+22,'#9e9bdb',ink,5,10)
  rect(c,-ww/2,-wh/2,ww,wh,gradient(c,0,-wh/2,0,wh/2,'#172456','#525cc1','#e572ad'),ink)
  const mx=ww*.22,my=-wh*.21
  circle(c,mx,my,41,'#fff2b5')
  circle(c,mx+14,my-7,35,'#323d89')
  for(let i=0;i<18;i++){
    const x=Math.sin(i*13.3)*ww*.44,y=Math.cos(i*19.7)*wh*.43
    if(Math.hypot(x-mx,y-my)>47)star(c,x,y,3+.8*Math.cos(t*2+i),cream)
  }
  for(let i=0;i<10;i++){
    const x=-ww/2+i*ww/10,y=wh*.5
    const height=27+Math.cos(i*3.4)*17
    rect(c,x,y-height,ww/10+1,height,'#19254e')
    for(let j=0;j<3;j++)rect(c,x+3+5*j,y-height+6,3,5,j===i%3?gold:'#8e85c4')
  }
  line(c,0,-wh/2,0,wh/2,'#8887c8',8)
  line(c,-ww/2,6,ww/2,6,'#8887c8',8)
  rect(c,-ww/2-26,wh/2+2,ww+52,18,'#8270b5',ink,4,6)
  c.save();c.translate(-ww*.29,wh/2)
  path(c,'M-13 -2Q-54 0 -37 -41Q-27 -48 -30 -29Q-41 -15 -13 -12',null,ink,8)
  oval(c,0,-20,19,23,ink)
  path(c,'M-22 -39L-20 -66L-9 -57L10 -57L21 -66L22 -39Q22 -25 0 -25Q-22 -25 -22 -39Z',ink)
  for(let d of [-1,1])oval(c,d*9,-43,4,5,'#ecfca0')
  c.restore()
  rect(c,-ww/2-24,-wh/2-26,ww+48,13,ink,ink,2,6)
  for(const d of [-1,1]){
    c.save();c.scale(d,1);c.translate(ww/2,-wh/2-14)
    path(c,'M-50 0L20 0L37 244Q7 250 -29 242Q-22 170 1 126Q-54 85 -50 0Z','#9979bd',ink,3)
    path(c,'M-29 4Q-31 70 6 121L-9 229',null,'#735190',6)
    line(c,0,126,26,126,'#ffb768',8)
    c.restore()
  }
  c.restore()
  c.save();c.translate(w*.77,h*.31);c.rotate(.08)
  rect(c,-70,-66,140,132,'#e5a87d',ink,4,8)
  rect(c,-57,-54,114,108,'#f4d6aa',ink,3)
  circle(c,10,-14,32,'#ee7b4f')
  path(c,'M-57 11L-25 -24L10 16L32 -12L56 18V53H-57Z','#31777a',ink,2)
  path(c,'M-56 31Q-24 10 0 29T56 26V53H-56Z','#65a486')
  c.restore()
  if(light>0){
    c.save();c.globalAlpha=light
    rect(c,0,0,w,h,'#ffc07340')
    glow(c,w*.18,h*.66,Math.max(w,h)*.82,'#ffdc7bdc')
    c.restore()
  }
  // Lamp, alarm clock and nightstand
  c.save();c.translate(w*.14,h*.79)
  rect(c,-92,-9,188,122,'#986385',ink,4,10)
  rect(c,-80,17,163,53,'#714f79',ink,3,6)
  circle(c,0,44,8,'#f8b866',ink,3)
  rect(c,-105,-11,216,20,'#b98490',ink,4,5)
  line(c,-12,-104,-12,-23,ink,10)
  oval(c,-12,-20,35,9,'#95a6ff',ink)
  if(light>0)glow(c,-12,-100,166,'rgba(255,197,82,'+light*.64+')')
  circle(c,-12,-87,20,light>.25?'#fff5c6':'#6d6a98',ink)
  line(c,24,-100,24,-55,ink,2)
  circle(c,24,-53,6,gold,ink,2)
  path(c,'M-51 -153H26L44 -86Q-12 -75 -70 -86Z',light>.25?'#ffe08b':'#9987b3',ink,4)
  line(c,-51,-94,28,-94,light>.25?'#ff9d43':'#d1929f',5)
  rect(c,14,-46,83,35,ink,'#df6e89',3,8)
  label(c,'2:13',55,-28,23,'#ff8392')
  c.restore()
}
function sleeper(c,w,h,t,ouch,won){
  const unit=Math.min(1.25,w/565)
  c.save();c.translate(w*.73,h*.814);c.scale(unit,unit)
  rect(c,-95,-137,310,226,'#9d6e8d',ink,4,38)
  rect(c,-260,-3,482,115,'#aa7192',ink,4,11)
  rect(c,-275,-34,499,81,'#d5def9',ink,4,22)
  oval(c,31,-48,138,55,'#dfdaee',ink,4,-.16)
  c.translate(0,Math.sin(t*2.7)*3)
  c.save();c.rotate(.18)
  oval(c,5,-87,90,76,'#42304c',ink,5)
  oval(c,5,-74,78,62,'#f7b582',ink,4)
  path(c,'M-74 -74Q-90 -147 -9 -158Q66 -163 91 -103Q102 -67 68 -54L50 -100Q26 -91 8 -108Q-8 -92 -39 -103Z','#432a44',ink,4)
  line(c,-41,-127,-30,-133,'#79495c',6)
  line(c,-18,-138,7,-140,'#79495c',6)
  for(const d of [-1,1]){
    oval(c,d*47-4,-62,14,7,'#f07670')
    c.save();c.translate(d*26,-77)
    if(ouch){
      oval(c,0,0,11,15,'#fff6da',ink)
      circle(c,-3,-5,5,ink)
    }else path(c,'M-12 0Q0 10 12 0',null,ink,5)
    c.restore()
  }
  if(ouch){
    circle(c,41,-58,9,rose,ink,2)
    path(c,'M-25 -43Q-6 -64 14 -45L12 -34Q-9 -38 -25 -33Z','#982a51',ink,3)
  }else if(won)path(c,'M-24 -52Q-4 -33 15 -52',null,ink,4)
  else{
    oval(c,-5,-47,9,8+3*Math.cos(t*2.7),ink)
    circle(c,-15,-55,9+4*Math.sin(t*2.7),'#a2e9fa99','#c0f3ff',1.5)
  }
  c.restore()
  path(c,'M-279 89V-4Q-270 -58 -151 -80Q-61 -98 -30 -40Q2 -7 38 -8Q72 14 62 97Z','#268e9f',ink,4)
  path(c,'M-192 -68Q-95 -32 -78 90L-48 90Q-65 -44 -155 -78Z','#4abcc0')
  for(let i=0;i<9;i++)star(c,-244+88*(i%3)+Math.floor(i/3)*16,2+Math.floor(i/3)*33,9,'#ffc77d')
  path(c,'M-119 -82Q-45 -98 7 -29Q67 -26 77 17L83 89H45Q37 -10 -10 -11Q-57 -58 -117 -58Z','#68cbca',ink,4)
  oval(c,-93,-62,29,16,'#ffb67c',ink,3,-.2)
  if(!ouch)for(let i=0;i<3;i++)label(c,'z',-105-i*24,-125-i*27+7*Math.sin(t*1.6+i),21+i*5,'#aad9fe','center',ink,3)
  c.restore()
}
function insect(c,x,y,t,size,faceRight,flat=false,bluff=false){
  c.save();c.translate(x,y);c.scale(faceRight?size:-size,flat?.3*size:size)
  c.rotate(.15*Math.cos(t*9))
  for(let d of [-1,1]){
    for(let j=0;j<3;j++){
      const sx=-26+j*13,sy=d*(21+j*4)
      line(c,sx,6,sx+j*6,sy,ink,3)
      line(c,sx+j*6,sy,sx+j*6-8,sy+4,ink,3)
    }
  }
  oval(c,-26,1,24,13,bluff?gold:'#f84c72',ink,3,.23)
  line(c,-22,-7,-26,10,ink,3)
  line(c,-32,-10,-36,6,ink,3)
  oval(c,-2,0,15,16,'#6b5098',ink)
  for(let i=0;i<2;i++){
    c.save();c.translate(0,-11)
    c.rotate(.35+i*.7+Math.cos(t*61)*.28)
    oval(c,-24,0,25,10,'#aff1ffcd',ink,2.5)
    line(c,-37,0,-9,0,'#fefffc',2)
    c.restore()
  }
  poly(c,[23,0,63,24,22,10],'#ffad4e',ink,3)
  circle(c,18,-7,21,'#97507f',ink,3)
  for(const d of [-1,1]){
    const px=18+d*11
    oval(c,px,-13,11,15,cream,ink,2)
    if(flat){
      line(c,px-5,-18,px+5,-9,ink,3)
      line(c,px-5,-9,px+5,-18,ink,3)
    }else{
      circle(c,px+4,-10,5,ink)
      circle(c,px+5,-12,1.8,cream)
      line(c,px-9*d,-20,px+6*d,-28,ink,4)
    }
  }
  path(c,'M5 1Q13 11 26 7',null,ink,3)
  c.restore()
}
function racket(c,x,y,a){
  c.save();c.translate(x,y);c.rotate(Math.sin(a*4)*.7-.8)
  c.globalAlpha=Math.max(0,1-a)
  line(c,0,37,0,239,ink,13)
  line(c,0,37,0,239,'#ff5973',7)
  rect(c,-42,-48,84,102,'#ffd2f120',ink,8,16)
  rect(c,-42,-48,84,102,null,rose,4,16)
  for(let i=0;i<7;i++)line(c,-33+i*11,-43,-33+i*11,51,'#ff7b94',2)
  for(let i=0;i<8;i++)line(c,-38,-39+i*12,38,-39+i*12,'#ff7b94',2)
  c.restore()
}

// Positional low-volume flyby. The audio graph exists only while hunting.
function hum(api){
  let source,stereo,gain
  function stop(){
    if(!source)return
    const t=gain.context.currentTime
    gain.gain.setTargetAtTime(0,t,.009)
    source.stop(t+.05)
    source=null
  }
  return {stop,track({frequency,volume,pan}){
    const audio=api.audio()
    if(!audio){stop();return}
    if(!source){
      source=audio.createOscillator()
      source.type='triangle'
      gain=audio.createGain()
      gain.gain.value=0
      stereo=audio.createStereoPanner?.()
      source.connect(gain)
      if(stereo)gain.connect(stereo).connect(audio.destination)
      else gain.connect(audio.destination)
      source.start()
    }
    const now=audio.currentTime
    source.frequency.setTargetAtTime(frequency,now,.025)
    gain.gain.setTargetAtTime(volume,now,.025)
    stereo?.pan.setTargetAtTime(pan,now,.035)
  }}
}
mount(api=>{
  const {w,h}=api,voices=Array.from({length:3},()=>hum(api))
  let bugs,t,phase,timer,hits,bites,points,light,swipe,gain,lastSound,drag,limit
  let targetPoint,streak,longest
  const directions=new Set()
  const silence=()=>voices.forEach(fx=>fx.stop())
  const leftAlive=()=>bugs.filter(p=>!p.out).length
  function display(){
    api.score(points+' pts')
    if(phase==='ready'||phase==='dark'){
      api.buttons('Light on')
      api.hint(phase==='ready'?'Tap for light, then tap the mosquito.':
        bugs.length>1?bugs.length+' buzzing! Follow the ripples and tap for light.':'Follow the buzz. Tap for light.')
    }else if(phase==='lit'){
      api.buttons()
      api.hint(bugs.some(b=>b.stunned&&!b.out)?'Playing dead! Tap it again!':
        bugs.some(b=>b.bluff)?'The gold one takes two swats!':
        leftAlive()>1?'Swat all '+leftAlive()+' before the light fades!':'One left! Tap the mosquito.')
    }else api.hint(phase==='hit'?'Direct hit!':'Ouch! Three bites and you’re done.')
  }
  function reset(){
    silence()
    directions.clear();targetPoint=null;streak=longest=0
    bugs=swarm(w,h,0)
    const p=bugs[0]
    p.x=w*.48;p.y=h*.39;p.dir=.12
    phase='ready';timer=0;t=hits=bites=points=gain=lastSound=0;light=.23;swipe=drag=null
    display()
  }
  function finish(score){
    drag=null
    gain=score
    phase=gain?'hit':'bite';timer=1.06
    if(!gain){bites++;streak=0}
    silence()
    api.tone(gain?180:500,.2,gain?'triangle':'sine',.11,gain?40:200)
    display()
  }
  function lamp(){
    if(phase==='dark'||phase==='ready'){
      phase='lit';timer=limit=windowTime(hits)+.94*(bugs.length-1)
      api.tone(240,.045,'triangle',.09,1100)
      display()
    }
  }
  function strike(x,y){
    if(swipe&&swipe.t<.09)return
    swipe={x,y,t:0}
    const hit=hitBug(bugs,x,y,Math.min(windowTime(hits),timer))
    if(!hit){
      swipe.miss=true;streak=0
      timer=Math.max(0,timer-.34)
      for(const p of bugs)if(!p.out&&!p.stunned)p.dir=Math.atan2(p.y-y,p.x-x)
      api.tone(120,.12,'triangle',.08,50)
      return
    }
    const {target,score}=hit
    voices[target.voice].stop()
    if(score){
      longest=Math.max(longest,++streak)
      points+=score;hits++;target.points=score;target.since=t
      if(!leftAlive()){finish(score);return}
      api.tone(170,.14,'triangle',.11,53)
    }else api.tone(345,.2,'sine',.07,860)
    timer=Math.min(limit,timer+(score ? .34 : .95))
    display()
  }
  return {
    reset,action:lamp,pause:silence,dispose:silence,
    accepts:code=>code.startsWith('Arrow')||code==='Enter',
    key(code,down){
      if(!down){directions.delete(code);return}
      targetPoint??={x:w/2,y:h*.4}
      if(code==='Enter'){
        if(phase==='lit')strike(targetPoint.x,targetPoint.y)
        else lamp()
      }else directions.add(code)
    },
    down(x,y){
      targetPoint=null
      if(phase==='lit')strike(x,y)
      else if(phase==='dark'||phase==='ready'){
        lamp()
        drag={x,y}
      }
    },
    up(x,y){
      // A tap only flips the light. Dragging to the bug can do both in one motion.
      if(drag&&phase==='lit'&&Math.hypot(x-drag.x,y-drag.y)>24)strike(x,y)
      drag=null
    },
    cancel(){drag=null},
    step(dt){
      t+=dt
      if(targetPoint&&directions.size){
        const dx=directions.has('ArrowRight')-directions.has('ArrowLeft')
        const dy=directions.has('ArrowDown')-directions.has('ArrowUp')
        const step=dt*440/(Math.hypot(dx,dy)||1)
        targetPoint.x=Math.max(28,Math.min(w-28,targetPoint.x+dx*step))
        targetPoint.y=Math.max(100,Math.min(h-30,targetPoint.y+dy*step))
      }
      if(swipe&&(swipe.t+=dt)>.45)swipe=null
      if(phase==='ready'){
        const p=bugs[0]
        p.x=w*.48+Math.sin(t*2)*25;p.y=h*.39+Math.sin(t*3.7)*10
        return
      }
      timer-=dt
      light+=((phase==='dark'?0:1)-light)*dt*8
      if(phase==='dark'||phase==='lit'){
        const sound=t-lastSound>.025
        for(const p of bugs){
          if(p.out)continue
          if(p.stunned){
            p.stunned=Math.max(0,p.stunned-dt)
            if(!p.stunned){
              p.dir+=Math.PI
              api.tone(570,.14,'sine',.045,850)
              display()
            }
          }else{
            buzz(p,dt,w,h,hits,phase==='lit')
            if(sound)voices[p.voice].track(flyby(p,w,h,t))
          }
        }
        if(sound)lastSound=t
        if(timer<=0)finish(0)
      }else if(timer<=0){
        if(hits===goal)api.end('Sweet dreams!',hits+' mosquitoes caught. '+bites+' bites. Best streak: '+longest+'.',points)
        else if(bites===3)api.end('Midnight snack!',hits+' swatted before the third bite. Best streak: '+longest+'.',points)
        else{
          phase='dark';timer=5.5;bugs=swarm(w,h,hits)
          display()
        }
      }
    },
    draw(c){
      bedroom(c,w,h,t,light)
      sleeper(c,w,h,t,phase==='bite',hits===goal)
      if(light<.98){
        c.save();c.globalAlpha=(1-light)*.54
        rect(c,0,0,w,h,'#080c36');c.restore()
      }
      const ready=phase==='ready',dark=phase==='dark'
      for(const p of bugs){
        if(dark||ready){
          for(let i=0;i<2;i++){
            const swing=(t*1.24+i*.5)%1
            c.save();c.globalAlpha=(1-swing)*(dark?.88:.7)
            circle(c,p.x,p.y,(ready?77:16)+swing*45,null,'#aee8fa',3)
            c.restore()
          }
          if(dark){
            circle(c,p.x,p.y,4,blue)
            label(c,'bzzz',p.x,p.y-43+Math.sin(t*4)*4,17,blue,'center',ink,3)
          }
        }
        if(ready||phase==='lit'||phase==='hit'){
          const fake=p.stunned&&!p.out
          if(p.out&&t-p.since>.55&&phase!=='hit')continue
          if(fake)circle(c,p.x,p.y,44+4*Math.cos(t*18),null,gold,4)
          insect(c,p.x,p.y,t,ready?1.58:.91,ready||Math.cos(p.dir)>=0,p.out||fake,p.bluff||fake)
          if(phase==='lit'&&p.out)label(c,'+'+p.points,p.x,p.y-24-(t-p.since)*34,24,gold,'center',ink,5)
          if(fake)label(c,'Again!',Math.max(64,Math.min(w-64,p.x)),Math.max(105,p.y-55),24,gold,'center',ink,5)
        }
      }
      if(targetPoint&&(ready||dark||phase==='lit')){
        const {x,y}=targetPoint
        circle(c,x,y,39,null,ink,6);circle(c,x,y,39,null,cream,3)
        circle(c,x,y,4,gold,ink,2)
        for(const d of [-1,1]){
          line(c,x,y+27*d,x,y+48*d,cream,4)
          line(c,x+27*d,y,x+48*d,y,cream,4)
        }
      }
      if(streak>1){
        rect(c,w/2-82,h-49,164,37,ink,gold,2,18)
        label(c,streak+' in a row!',w/2,h-30,21,gold)
      }
      if(swipe)racket(c,swipe.x,swipe.y,swipe.t/.45)
      const panelW=Math.min(w-28,452),left=(w-panelW)/2
      rect(c,left,16,panelW,56,'#19162fe6','#9088bb',2,22)
      label(c,hits+' / '+goal+' swatted',left+22,44,22,cream,'left')
      label(c,'Bites',left+panelW-154,44,21,cream,'left')
      for(let i=0;i<3;i++)circle(c,left+panelW-81+i*27,44,10,i<bites?rose:'#494368','#a89fc8',2)
      if(phase==='lit'||phase==='dark'){
        const span=panelW-14
        rect(c,left+7,76,span,10,ink,null,0,5)
        const fraction=timer/(dark?5.5:limit)
        rect(c,left+7,76,span*fraction,10,fraction<.22?rose:dark?blue:gold,null,0,5)
        if(swipe?.miss){
          const x=Math.max(74,Math.min(w-74,swipe.x))
          label(c,'−0.34 s',x,Math.max(110,swipe.y-52-50*swipe.t),23,rose,'center',ink,5)
        }
      }
      if(phase==='hit'||phase==='bite'){
        label(c,phase==='hit'?'Smack! +'+gain:'Ouch!',w/2,h*.36,46,phase==='hit'?gold:rose,'center',ink,8)
      }
    }
  }
})
