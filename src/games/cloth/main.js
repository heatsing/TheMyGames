import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {length,state,clamp,tug,advance,kept,grade,dishPoints,settled,capture} from './logic.js'

const ink='#241b39',cream='#fff4d0',gold='#ffbe40',red='#d92948',glass='#d2f7ffdd'
function plate(c,w){
  path(c,'M-68-18Q-65-3-33 0H33Q65-3 68-18Z','#8ea8ca',ink)
  oval(c,0,-17,w,8,cream,ink)
  oval(c,0,-17,w*.82,3,'#927ca9')
}
function sprig(c,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle)
  for(let i=-1;i<=1;i++)oval(c,7*i,-9,6,13,'#60b650',ink,2,i*.57)
  c.restore()
}
function dish(c,kind,t){
  if(kind==='goblet'){
    oval(c,0,-5,25,6,glass,ink)
    rect(c,-4,-68,8,61,glass,ink,2,4)
    path(c,'M-26-137C-39-96-30-65 0-62C30-65 39-96 26-137Z',glass,ink,3)
    path(c,'M-27-106C-30-53 30-53 27-106Z','#d43862',ink,2)
    oval(c,0,-106,27,5,'#fc7291',ink,2)
    oval(c,0,-137,26,5,'#a4bce3',ink,2)
    for(let i=0;i<5;i++)circle(c,9*Math.cos(i*3.7),-76-((i*16+t*18)%26),2,'#ffd990')
    line(c,-21,-120,-23,-97,'#fff',4)
    oval(c,24,-118,4,7,'#fff')
  }else if(kind==='soup'){
    rect(c,-29,-10,58,10,'#8abac5',ink,3,4)
    path(c,'M-55-50Q-51-5 0-7Q51-5 55-50Z','#fbefdb',ink,3)
    path(c,'M-46-32Q0-19 46-32',null,'#3389bd',5)
    oval(c,0,-49,55,11,'#ffe6a2',ink,3)
    oval(c,0,-48,48,8,'#e3572c',ink,2)
    oval(c,5,-49,22,4,'#f8a232')
    sprig(c,13,-51,.4)
    for(const i of [-1,1]){
      c.save();c.translate(i*19,-59)
      c.translate(Math.sin(t*2+i)*5,-4*Math.cos(t*3+i))
      path(c,'M0 0Q-14-12 0-24Q11-30 3-42',null,'#fff9de88',5)
      c.restore()
    }
  }else if(kind==='bird'){
    plate(c,86)
    sprig(c,-57,-24,-.85);sprig(c,58,-22,.8)
    oval(c,0,-49,59,35,gradient(c,0,-83,0,-19,'#ffbc42','#e87621','#bc442c'),ink)
    for(let i=-1;i<=1;i++)line(c,i*18-15,-69,i*18-6,-55,'#9f3928',4)
    path(c,'M-75-70L-52-56L-48-62L-71-79Q-72-94-83-86Q-91-87-86-76Q-86-66-75-70Z',cream,ink)
    path(c,'M-60-70Q-79-50-35-33C-3-22-8-61-31-62Z','#f99132',ink)
    oval(c,-31,-51,9,4,'#ffd668')
    circle(c,32,-31,13,'#e5393a',ink);sprig(c,33,-39,0)
    for(const x of [-68,67])circle(c,x,-23,7,'#80bc39',ink,2)
  }else if(kind==='cake'){
    oval(c,0,-6,43,6,'#c6def3',ink)
    rect(c,-9,-35,18,30,'#9ab9e6',ink,3,4)
    oval(c,0,-36,58,10,cream,ink)
    rect(c,-48,-103,96,68,'#ec7d87',ink,3,10)
    rect(c,-46,-61,92,12,'#ffe09a',ink,2,1)
    path(c,'M-49-99V-84Q-44-65-33-80Q-28-91-19-76Q-8-61 2-80Q13-92 23-77Q35-67 38-84Q53-80 49-101Z','#fff0dd',ink)
    oval(c,0,-103,49,10,'#ffe3e0',ink)
    for(const x of [-32,0,32]){
      circle(c,x,-112,11,'#fc4161',ink)
      circle(c,x-3,-116,3,'#ffdabc')
      path(c,'M'+x+' -122q0 -14 10 -20',null,ink,2)
    }
  }else{
    for(const s of [-1,1,0]){
      const x=s*29,y=-179+Math.abs(s)*25
      line(c,0,-100,x,y,'#38663a',5)
      sprig(c,x*.86,y+24,s*.66)
      for(let i=0;i<6;i++)circle(c,x+14*Math.sin(Math.PI*i/3),y+14*Math.cos(Math.PI*i/3),10,s?'#ff8c54':'#ff4d68',ink,2)
      circle(c,x,y,11,gold,ink,2)
    }
    path(c,'M-21-122Q-2-87-26-66Q-44-36-21-3Q0 2 21-3Q44-36 26-66Q2-87 21-122Z','#34b6c9',ink,3)
    rect(c,-24,-126,48,11,cream,ink,3,5)
    rect(c,-18,-90,36,9,gold,ink,2,4)
    line(c,-25,-43,0,-26,gold,5);line(c,25,-43,0,-26,gold,5)
    oval(c,-15,-54,5,13,'#9cf0e5',null,0,.34)
  }
}
function room(c,w,h,y,t){
  c.fillStyle=gradient(c,0,0,0,h,'#151438','#3a3768','#8362a2')
  c.fillRect(0,0,w,h)
  for(let i=0;i<52;i++){
    const a=i*56.73,b=i*137.79
    const x=(a%1)*w,sy=(b%1)*y
    oval(c,x,sy,1.7,4+Math.cos(2*t+i)*2,'#fff4c46e')
    oval(c,x,sy,4+Math.cos(2*t+i)*2,1.7,'#fff4c46e')
  }
  poly(c,[w*.32,0,w*.68,0,w*1.02,y,-22,y],'#fff5d82d')
  for(const i of [0,1]){
    c.save();c.translate(i*w,0);c.scale(i?-1:1,1)
    const cw=w*.28
    const p=new Path2D()
    p.moveTo(0,0);p.lineTo(cw,0);p.quadraticCurveTo(cw*.8,y*.54,cw*.18,y*.74)
    p.lineTo(cw*.57,h);p.lineTo(0,h);p.closePath()
    path(c,p,'#a9234c',ink,5)
    c.save();c.clip(p)
    for(let j=0;j<5;j++){
      c.beginPath();c.moveTo(cw*j*.23,0);c.lineTo(cw*(.028+j*.032),y*.74);c.lineTo(cw*(j*.11),h)
      c.strokeStyle='#681839';c.lineWidth=15;c.stroke()
      c.strokeStyle='#da3d4b';c.lineWidth=6;c.stroke()
    }
    c.restore()
    rect(c,-5,y*.73,cw*.23+6,18,gold,ink,3,4)
    c.restore()
  }
  const floor=h-64
  rect(c,0,floor,w,84,'#ce8243',ink,4)
  for(let i=0;i<w;i+=55)line(c,i,floor,i-14,h,'#8f5038',3)
}
function rig(c,m,b,wave,held){
  const {x,y,k}=b
  c.save();c.translate(x,y)
  c.scale(k,k)
  for(let i of [62,length-62]){
    const h=b.leg
    rect(c,i-20,24,40,h-35,'#b15e45',ink,4,14)
    line(c,i-11,43,i-11,h-14,'#f7a352',7)
    for(let v of [h-17,80])rect(c,i-25,v,50,21,gold,ink,4,8)
  }
  rect(c,-16,-7,length+32,52,'#984a3a',ink,5,13)
  rect(c,-18,-12,length+36,37,cream,ink,5,12)
  for(let i=0;i<length;i+=47)line(c,i,10,i+15,1,'#dfbdac',3)
  if(m.cloth<length+120){
    c.save()
    const x=m.cloth
    c.translate(x,0)
    const f=new Path2D()
    f.moveTo(-13,-11)
    f.lineTo(length+14,-11)
    const add=wave*15
    f.lineTo(length+27,168+add)
    for(let i=7;i>=0;i--)f.quadraticCurveTo((i+.5)*88-15,193+Math.cos(i)*add,i*88-15,152+Math.sin(i)*add)
    f.closePath()
    path(c,f,gradient(c,0,-20,0,170,'#ff7951','#dd2143','#b9143f'),ink,5)
    c.save();c.clip(f)
    for(let i=0;i<9;i++){
      const x=i*88-15
      poly(c,[x-14,0,x+13,6,x+21,180,x-11,180],'#7d173a50')
      line(c,x+29,7,x+42,153,'#ff61563d',12)
      circle(c,x+47,139+Math.cos(i)*add,7,gold,ink,1.6)
    }
    line(c,-10,-5,length+22,-5,'#ff8f75',6)
    line(c,-8,13,length+59,13,'#ffbf44',4)
    line(c,1,0,1,184,gold,5)
    line(c,-3,119,length+27,119,gold,4)
    c.restore()
    if(m.age===0&&x<5){
      const a=held?0:Math.sin(wave)*10
      rect(c,112,35,443,66,'#791635',ink,3,33)
      label(c,'FLICK RIGHT',293,69,38,cream)
      for(const i of [0,1]){
        const j=i*34+446+a
        line(c,j,53,j+16,68,gold,10);line(c,j+16,68,j,83,gold,10)
      }
    }
    c.restore()
  }
  c.restore()
}
mount(api=>{
  const {w,h,portrait:small}=api
  const board={x:small?28:112,y:small?407:297,k:small?424/length:1}
  board.leg=(h-board.y-34)/board.k
  let m,drag,elapsed,started,snap,parts,result
  let frames,replay,angle,firstLoss,nextFrame,trail
  function reset(){
    frames=[];trail=[];replay=null;angle=nextFrame=0;firstLoss=''
    m=state();drag=null;elapsed=0;started=false;snap=false;parts=[];result=null
    api.score('5/5')
    api.hint('Flick the cloth right in one quick, level swipe.')
    api.buttons()
  }
  function down(x,y){
    if(started)return
    if(y<board.y-44||y>board.y+186*board.k+58){
      api.hint('Start on the red cloth and flick right.')
      return
    }
    drag={x,y,d:0,dy:0}
    trail=[{x,y,t:elapsed}]
  }
  function move(x,y){
    if(!drag)return
    drag.d=Math.max(0,(x-drag.x)/board.k*1.8)
    drag.dy=(y-drag.y)/board.k
    // A player can grab the hem, steady a finger and then flick.
    if(drag.d>=8&&drag.t===undefined){
      drag.t=elapsed
      capture(frames,m,parts,elapsed,true)
    }
    if(drag.t!==undefined){
      // Keep one position per physics tick, including the final release.
      if(trail.length>1&&trail.at(-1).t===elapsed)trail.pop()
      if(trail.length>=180)trail.splice(1,1)
      trail.push({x,y,t:elapsed})
    }
  }
  function up(x,y){
    if(!drag)return
    move(x,y)
    if(drag.d<28&&m.cloth<28){cancel();return}
    angle=Math.round(Math.atan2(drag.dy,drag.d/1.8)*180/Math.PI)
    tug(m,drag.d,drag.dy,elapsed-drag.t)
    api.tone(180+m.speed*.09,.23,'triangle',.11,60)
    drag=null;started=true
    api.hint('Hold your breath…')
  }
  function cancel(){
    if(!drag)return
    reset()
  }
  function step(dt){
    if(replay){
      replay.t+=dt
      if(replay.t>=replay.duration)return finishReplay()
      show(frames[Math.floor(frames.length*replay.t/replay.duration)])
      return
    }
    elapsed+=dt
    if(!drag&&!started)return
    if(drag){
      m.speed=clamp((drag.d-m.cloth)/dt,0,9000)
      m.wind=clamp(drag.dy/Math.max(drag.d,150),-.9,.9)
    }
    advance(m,dt)
    if(drag)m.age=0
    for(const o of m.items){
      if((o.tipped||o.fell)&&!o.chimed){
        api.tone(940,.16,'triangle',.11,222)
        if(!firstLoss)firstLoss=o.kind
        o.chimed=true
        const color={soup:'#ffa032',vase:'#2fdfdc',goblet:'#ff567b',bird:'#d97b28',cake:'#ffd4de'}[o.kind]
        for(let i=0;i<13;i++)parts.push({x:o.x,y:o.y-o.h*.5,vx:Math.random()*420-140,vy:-Math.random()*420,color})
      }
    }
    for(const p of parts){p.vy+=dt*1370;p.x+=dt*p.vx;p.y+=dt*p.vy}
    parts=parts.filter(p=>p.y<470)
    if(!snap&&m.cloth>=length){snap=true;api.tone(500,.17,'sine',.07,95)}
    api.score(kept(m).length+'/5')
    if((started||drag?.t!==undefined)&&elapsed>=nextFrame){
      capture(frames,m,parts,elapsed,!!drag)
      nextFrame=elapsed+1/60-1e-6
    }
    if(started&&!result&&(settled(m)||m.age>=1.85)){
      result={...grade(m),time:m.age}
      if(m.cloth>=length&&result.saved===5)api.tone(520,.23,'triangle',.09,980)
    }
    if(result&&m.age-result.time>.47){
      api.hint('')
      const {score,saved}=grade(m)
      capture(frames,m,parts,elapsed,false)
      const review={title:'What stayed upright?',rows:m.items.map(o=>({
        label:o.kind[0].toUpperCase()+o.kind.slice(1),
        value:o.fell?'Fell off':o.tipped?'Tipped':m.cloth<length?'Standing':dishPoints(m,o)+' / 20 pts',
        highlight:!o.fell&&!o.tipped
      }))}
      const option={review,label:'Slow-motion replay',start(done){
        replay={done,t:0,duration:Math.min(5,frames.length/23)}
        show(frames[0])
        api.buttons('Skip replay')
        api.hint(firstLoss?'Watch the '+firstLoss+'.':'Watch how far the dishes slide.')
      }}
      const pull=angle===0?'Level pull. ':Math.abs(angle)+'° '+(angle<0?'up':'down')+'. '
      const loss=firstLoss?'First to go: '+firstLoss+'. ':''
      if(m.cloth<length)api.end('Stuck halfway!',pull+loss+'Start farther left and flick faster.',0,option)
      else{
        const tip=score===100?'Not a crumb out of place!':Math.abs(m.wind)>.08?'Keep your hand level.':score>=95?'Barely moved a crumb!':'Flick a little faster.'
        api.end(score>=95?'Standing ovation!':saved===5?'Dinner is served!':'Table for fewer!',saved+' of 5 standing. '+pull+loss+tip,score,option)
      }
    }
  }
  function show(frame){
    m=frame.m;parts=frame.parts;elapsed=frame.elapsed
    replay.grabbing=frame.grabbing
    api.score(kept(m).length+'/5')
  }
  function finishReplay(){
    if(!replay)return
    const {done}=replay
    show(frames.at(-1));replay=null
    api.buttons();api.hint('');done()
  }
  function guide(c){
    const start=trail[0]
    c.save()
    c.setLineDash([8,7])
    line(c,start.x,start.y,w-12,start.y,ink,5)
    line(c,start.x,start.y,w-12,start.y,cream,2.5)
    c.setLineDash([])
    let tip=start
    for(const p of trail){
      if(p.t>elapsed)break
      line(c,tip.x,tip.y,p.x,p.y,ink,8)
      line(c,tip.x,tip.y,p.x,p.y,gold,4)
      tip=p
    }
    circle(c,start.x,start.y,8,cream,ink,3)
    circle(c,tip.x,tip.y,9,gold,ink,3)
    c.restore()
    if(replay){
      const tilt=angle===0?'Level':Math.abs(angle)+'° '+(angle<0?'up':'down')
      rect(c,w/2-121,h-64,242,41,ink,cream,2,20)
      label(c,'Your pull  ·  '+tilt,w/2,h-43,21,cream)
    }
  }
  function draw(c){
    c.save();c.lineJoin=c.lineCap='round'
    room(c,w,h,board.y,elapsed)
    const signY=small?107:42
    const sw=small?341:423
    for(const x of [w/2-sw*.42,w/2+sw*.42])line(c,x,0,x,signY,'#f6b038',5)
    rect(c,w/2-sw/2,signY-34,sw,72,'#872540',ink,5,20)
    rect(c,w/2-sw/2+6,signY-28,sw-12,60,null,gold,4,15)
    for(const side of [-1,1])for(const j of [-1,0,1])circle(c,w/2+side*(sw/2-20),signY+2+16*j,4,'#fff4aa')
    const sign=replay?'SLOW MOTION':result?(m.cloth<length?'SNAGGED!':result.score===100?'PERFECT!':result.score+' / 100'):started||drag?'STEADY…':'MAGIC DINNER'
    label(c,sign,w/2,signY+4,small?32:38,result?gold:cream)
    oval(c,w/2,h-28,w*.47,23,'#401d355c')
    const held=!!drag||!!replay?.grabbing
    rig(c,m,board,held?m.wind:started?Math.sin(m.age*38):Math.sin(elapsed*4),held)
    if(replay){
      const y=signY+49
      line(c,w/2-120,y,w/2+120,y,ink,8)
      line(c,w/2-120,y,w/2-120+240*replay.t/replay.duration,y,gold,5)
      for(const o of m.items){
        const from=board.x+o.home*board.k,to=board.x+o.x*board.k
        line(c,from,board.y+10,to,board.y+10,cream,4)
        circle(c,from,board.y+10,5,gold,ink,2)
        if(o.tipped||o.fell){
          const y=board.y-(o.h+28)*board.k
          poly(c,[to-11,y-12,to+11,y-12,to,y+3],red,cream,3)
        }
      }
    }
    for(const o of m.items){
      const x=board.x+o.x*board.k,y=board.y+o.y*board.k
      if(!o.fell)oval(c,x,board.y-5,board.k*o.r*1.33,6,'#400f3344')
      c.save();c.translate(x,y-(o.x+o.r>m.cloth?9:3))
      c.scale(board.k,small?.84:1)
      c.translate(0,-o.r*Math.abs(Math.sin(o.a)))
      c.rotate(o.a);dish(c,o.kind,elapsed);c.restore()
    }
    for(const p of parts)circle(c,board.x+p.x*board.k,board.y+p.y*board.k,5,p.color,ink,1)
    if(drag||replay)guide(c)
    c.restore()
  }
  return {draw,reset,step,down,move,up,cancel,action:finishReplay}
})
