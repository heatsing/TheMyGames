import {mount} from '../mini/shell.js'
import {rect,circle,label,line,poly,oval,path} from '../mini/art.js'
import {ink,gold,cream,ground,suitcase,item,packed,lid} from './art.js'
import {gear,bin,covers,fits,worth,pressure,risks,maxDepth,settle,zipperLimit,scatter,bounce} from './logic.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
mount(api=>{
  const {w,h,portrait:small}=api
  const bag={x:small?240:283,y:small?220:303,k:small?1:1.18}
  const shelves=gear.map((_,i)=>small?
    {x:67+(i%4)*115,y:480+Math.floor(i/4)*128}:
    {x:643+(i%2)*153,y:108+Math.floor(i/2)*130})
  const local=(x,y)=>({x:(x-bag.x)/bag.k,y:(y-bag.y)/bag.k})
  const room={left:local(0,0).x,right:local(w,0).x,top:local(0,0).y,bottom:local(0,h).y}
  const hint='Drag to pack. Tap to rotate.'
  let stock,items,mode,drag,progress,pulling,force,elapsed,flying,peak,toast,timer,click,history,landing
  let pressing,jam,shards,packedRisks
  function refresh(){
    peak=pressure(items,force).peak
    if(mode==='pack')packedRisks=risks(items)
    api.score('$'+worth(items))
  }
  function arrange(){
    mode='pack';drag=jam=null;progress=force=timer=0;pulling=pressing=false
    refresh();api.buttons('Zip it','Undo');api.hint(hint)
  }
  function reset(){
    stock=gear.map(()=>2);items=[];elapsed=0;flying=[];history=[];landing=null
    arrange()
  }
  function note(text){
    toast=text;timer=1.35
  }
  function down(x,y){
    const p=local(x,y)
    if(mode==='lid'){
      if(Math.abs(p.x-(progress*326-163))<47&&p.y>50){
        pulling=true;click=progress
      }else if(Math.abs(p.x)<206&&p.y>-150&&p.y<60){
        pressing=true;action(0)
      }
      return
    }
    if(mode!=='pack'||drag)return
    const snapshot={items:items.slice(),stock:stock.slice()}
    const id=shelves.findIndex(s=>Math.abs(s.x-x)<(small?55:70)&&Math.abs(s.y-y)<59)
    if(id!==-1&&stock[id]){
      const o={...gear[id],id,...p}
      drag={o,x,y}
      stock[id]--
    }else{
      const i=items.findLastIndex(o=>covers(o,p.x,p.y))
      if(i<0)return
      const [source]=items.splice(i,1)
      drag={o:{...source},x,y,source,dx:source.x-p.x,dy:source.y-p.y}
    }
    drag.snapshot=snapshot
    landing=jam=null;timer=0;api.hint(hint)
    api.tone(240,.06,'triangle',.08,340)
    refresh()
  }
  function burst(){
    mode='burst';elapsed=0;pulling=pressing=false
    jam=pressure(items,Math.min(1,force*2)).spot
    api.buttons();api.hint('The zipper gave up!')
    flying=scatter(items,jam)
    shards=Array.from({length:24},(_,i)=>({
      x:progress*326-163,y:96,w:i?7:22,h:i?13:40,
      vx:Math.cos(i*2.4)*(120+i*17),vy:-370+Math.sin(i*2.4)*375,a:0,s:9-i
    }))
    api.tone(370,.37,'sawtooth',.09,39)
  }
  function pull(x){
    const d=clamp((local(x,0).x+163)/326,0,1)
    if(d<=progress)return
    if(d-click>.04){api.tone(110+d*490,.04,'sawtooth',.032,170);click=d}
    // A fast flick crosses the breaking point between pointer samples.
    // Scatter the teeth at the jam rather than the end of the gesture.
    const limit=zipperLimit(peak)
    progress=Math.min(d,limit)
    if(d>limit){burst();return}
    if(progress>.97){
      mode='closed';elapsed=0;pulling=false;progress=1
      api.buttons()
      api.tone(590,.16,'triangle',.08,970)
      api.hint('All packed. Hold onto the handle!')
    }
  }
  function move(x,y){
    if(pressing&&local(x,y).y>50){
      const dx=local(x,y).x-(progress*326-163)
      if(Math.abs(dx)<50){pulling=true;pressing=false;click=progress}
    }
    if(pulling){pull(x);return}
    if(!drag)return
    if(Math.hypot(x-drag.x,y-drag.y)>=10)drag.moved=true
    const p=local(x,y)
    drag.o.x=p.x+(drag.dx||0);drag.o.y=p.y+(drag.dy||0)
    // Catch the rim instead of dropping things through the walls.
    if(Math.abs(p.x)<bin.w/2+11&&Math.abs(p.y)<bin.h/2+11){
      settle(drag.o,items)
    }
    drag.load=fits(drag.o)?risks([...items,drag.o]):null
  }
  function up(x,y){
    move(x,y);pulling=pressing=false
    if(!drag)return
    const {o,source}=drag
    const rotate=source&&!drag.moved
    if(rotate){
      o.x=source.x;o.y=source.y;o.turned=!o.turned
      settle(o,items)
    }
    if(source||fits(o)){
      history.push(drag.snapshot)
      if(history.length>32)history.shift()
    }
    if(fits(o)){
      items.push(o)
      landing={o,rotate,start:elapsed}
      api.tone(rotate?520:280,.08,'triangle',.1,rotate?780:120)
    }else{
      stock[o.id]++
      if(!source)note('Drop it inside the suitcase.')
    }
    drag=null;refresh()
    if(peak>maxDepth){
      note(pressure(items,1).peak>maxDepth?'Something hard is sticking out!':'Sit on the lid before you zip.')
    }
  }
  function cancel(){
    pulling=pressing=false
    if(!drag)return
    items=drag.snapshot.items;stock=drag.snapshot.stock
    drag=null;refresh()
  }
  function action(i){
    if(drag)return
    if(mode==='pack'){
      if(i===1){
        const last=history.pop()
        if(last){items=last.items;stock=last.stock;landing=jam=null;api.hint(hint)}
        else note('Nothing to unpack.')
        refresh();timer=last?0:timer;return
      }
      if(!items.length){note('Pack something first!');return}
      mode='lid';timer=0;jam=null
      api.hint('Press the lid, then zip right.')
      api.buttons('Sit!','Repack')
      api.tone(175,.2,'triangle',.13,70)
    }else if(mode==='lid'){
      if(i===1){arrange();return}
      force=1;refresh();timer=0
      api.tone(280,.19,'sawtooth',.04,64)
      if(peak>maxDepth)note('Rigid gear won’t squash!')
    }else if(mode==='scattered'){
      if(i===1){reset();return}
      const fault=jam
      arrange();jam=fault;landing=null
      api.hint('Move the marked stack or tap Undo.')
    }
  }
  function step(dt){
    elapsed+=dt;timer-=dt
    if(mode==='lid'&&force>0&&!pressing){
      force=Math.max(0,force-dt*.35)
      peak=pressure(items,Math.min(1,force*2)).peak
    }
    if(mode==='burst'||(mode==='scattered'&&elapsed<2)){
      for(const p of flying)bounce(p,dt,room)
      for(const p of shards)bounce(p,dt,room)
      if(mode==='burst'&&elapsed>.86){
        mode='scattered'
        api.hint(pressure(items,1).peak>maxDepth?'Hard items collided! Spread them apart.':'Sit on the lid and zip before it springs up!')
        api.buttons('Repack','Start over')
      }
    }
    if(mode==='closed'&&elapsed>.79){
      const v=worth(items)
      api.end(v>395?'Packing wizard!':'Ready for takeoff!',items.length+' packed • $'+v+' saved. How much can you squeeze in?',v)
    }
  }
  function draw(c){
    c.save();c.lineCap=c.lineJoin='round'
    ground(c,w,h)
    const arranging=mode==='pack'
    const burst=mode==='burst'||mode==='scattered'
    // Hotel room rug and shelf.
    rect(c,small?-16:8,small?8:45,small?512:550,small?392:526,'#348d85',ink,4,26)
    rect(c,small?-5:19,small?18:56,small?490:528,small?371:504,null,'#b3e5c2',5,23)
    label(c,'CARRY-ON',small?83:117,small?39:81,small?16:20,cream)
    c.save();c.translate(bag.x,bag.y);c.scale(bag.k,bag.k)
    if(mode==='closed')c.rotate(Math.sin(12*elapsed)*.06)
    if(burst)c.rotate(Math.sin(43*elapsed)*.11*Math.exp(-7*elapsed))
    suitcase(c)
    if(arranging){
      if(!items.length&&!drag){
        rect(c,-100,-29,200,58,'#143950c4',null,0,17)
        label(c,'Pack here',0,-1,28,cream)
      }
      for(const o of items){
        if(o!==landing?.o||elapsed-landing.start>=.22){packed(c,o);continue}
        const t=(elapsed-landing.start)/.22
        c.save();c.translate(o.x,o.y)
        if(landing.rotate)c.rotate((o.turned?-1:1)*Math.PI/2*(1-t)**3)
        const bounce=Math.sin(t*Math.PI)*(1-t)*.16
        c.scale(1+bounce,1-bounce);c.translate(-o.x,-o.y)
        packed(c,o);c.restore()
      }
    }else if(!burst){
      const f=Math.max(0,peak-58)/66
      if(mode==='lid')c.translate(Math.sin(elapsed*34)*Math.min(3,f*2),0)
      lid(c,progress,Math.min(f,1.4))
      if(force>0&&mode==='lid'){
        // Denim pockets land above the zipper when the traveler sits.
        c.save()
        c.translate(0,Math.sin((1-force)*29)*Math.exp(-10*(1-force))*23-17)
        path(c,'M-113-129H113L129-34C142 44 64 83 0 43C-64 83-142 44-129-34Z','#5089c2',ink,4)
        path(c,'M-110-106Q0-87 110-106M0-92V42',null,ink,4)
        for(const x of [-67,67]){
          poly(c,[x-31,-70,x+31,-70,x+27,-17,x,0,x-27,-17],'#3c669c',ink,3)
          line(c,x-25,-62,x+25,-62,gold,3)
        }
        c.restore()
      }
      if(mode==='lid'){
        // Point along the rail.
        const x=-163+progress*326
        if(progress<.7){
          line(c,x+32,93,x+73,93,cream,6)
          poly(c,[x+71,81,x+88,93,x+71,105],cream)
        }
      }
    }else{
      if(elapsed<.18){
        c.save();c.translate(0,-elapsed*1200);c.scale(1,1-elapsed*5)
        lid(c,progress,1.6);c.restore()
      }
      for(const p of shards){
        c.save();c.translate(p.x,p.y);c.rotate(p.a)
        rect(c,-p.w/2,-p.h/2,p.w,p.h,gold,ink,2,3)
        if(p.h>20)rect(c,-5,-10,10,20,ink,null,0,4)
        c.restore()
      }
      for(const p of flying){
        c.save();c.translate(p.x,p.y);c.rotate(p.a);item(c,p);c.restore()
      }
      const z=Math.min(1,elapsed*6)+.24*Math.sin(elapsed*21)*Math.exp(-elapsed*3)
      c.scale(z,z);c.rotate(-.1)
      label(c,'POP!',0,0,81,'#ffe477','center',ink,11)
    }
    c.restore()
    if(arranging){
      for(const [i,s] of shelves.entries()){
        const o=gear[i]
        c.save();c.translate(s.x,s.y)
        const a=small?52:69
        rect(c,-a,-57,2*a,119,'#a05537',ink,3,15)
        rect(c,-a,-60,2*a,118,stock[i]?cream:'#c9a083',ink,3,15)
        c.save();c.translate(0,-13);c.scale(.74,.74)
        c.globalAlpha=stock[i]?1:.26;item(c,o);c.restore()
        circle(c,a-14,-45,13,stock[i]?aquaShade:'#74433b',ink,2)
        label(c,String(stock[i]),a-14,-44,17,cream)
        label(c,'$'+o.value,0,42,19,ink)
        c.restore()
      }
    }else if(mode==='lid'){
      const x=small?240:706,y=small?536:280
      rect(c,x-135,y-89,270,184,cream,ink,4,20)
      label(c,'Lid pressure',x,y-51,26,ink)
      rect(c,x-111,y-19,222,24,'#334967',ink,3,11)
      const stress=Math.min(1,peak/127)
      rect(c,x-108,y-16,216*stress,18,peak>maxDepth?'#e84d52':gold,null,0,8)
      line(c,x+52,y-26,x+52,y+11,ink,4)
      const prompt=peak<=maxDepth?'Pull the zipper':pressure(items,1).peak>maxDepth?'Spread hard gear':'Sit on the lid!'
      label(c,prompt,x,y+47,23,peak>maxDepth?'#af2d3a':ink)
      if(force>0)line(c,x-103,y+76,x-103+force*206,y+76,'#278577',7)
    }
    if(drag){
      c.save();c.translate(bag.x,bag.y);c.scale(bag.k,bag.k)
      packed(c,drag.o,true)
      c.restore()
    }
    if(arranging&&(items.length||drag?.load)){
      const {hard,zones}=drag?.load||packedRisks
      c.save();c.translate(bag.x,bag.y);c.scale(bag.k,bag.k)
      for(const z of zones)rect(c,z.x,z.y,z.w,z.h,z.rigid?'#ff1837af':'#ffcc279e')
      if(jam){
        circle(c,jam.x,jam.y,23+3*Math.cos(9*elapsed),'#ffb14266',cream,3)
        circle(c,jam.x,jam.y,16,'#b52335',ink,2)
        label(c,'!',jam.x,jam.y,25,cream)
      }
      c.restore()
      const x=small?328:421,y=small?38:81
      const text=hard?'Spread red stacks':zones.length?'Sit to compress':'Ready to zip'
      rect(c,x-104,y-17,208,34,hard?'#ab243b':zones.length?gold:'#116556',ink,2,18)
      label(c,text,x,y,19,!hard&&zones.length?ink:cream)
    }
    if(timer>0&&!burst&&mode!=='closed'){
      const y=small?397:539
      rect(c,bag.x-202,y-20,404,40,ink,null,0,12)
      label(c,toast,bag.x,y,20,cream)
    }
    c.restore()
  }
  const aquaShade='#287a72'
  return {reset,draw,down,move,up,cancel,action,step,staticFrame:()=>mode==='scattered'&&elapsed>2?'landed':null,
    key(code,on){
      if(!on||mode!=='lid'||pulling)return
      if(code==='ArrowRight'){click=progress;pull(bag.x+163*bag.k)}
    }}
})
