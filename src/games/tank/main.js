import {swim,spawnFish,flee,clamp} from './motion.js'
import {water} from './water.js'
import './tank.css'
import {journal} from './journal.js'
let W=1100
const H=570,TAU=2*Math.PI,{sin,cos,abs,min,max,atan2,hypot}=Math
let seed=722
function rand(n=1){seed=seed*16807%2147483647;return seed/2147483647*n}
function fade(c,x,y,X,Y,...colors){let a=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
function oval(c,x,y,w,h,fill,angle=0){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fill()}
function stroke(c,col,w,x,y,a,b){c.beginPath();c.strokeStyle=col;c.lineWidth=w;c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
const breeds=[
 ['Goldfish','#813511','#ff9c22','#ffe7a3','#ff7132'],
 ['Koi','#564242','#f7dfc7','#fffdf5','#f25326'],
 ['Blue gourami','#133851','#4fc7e1','#bcfffa','#227fa0'],
 ['Sunset platy','#a12510','#fa5432','#ffbd68','#301e31'],
 ['Pearl gourami','#654347','#e7aa98','#ffeac3','#cd7559'],['Platinum butterfly koi']]
import {renderFish} from './software.js'
import {createSchool} from './fish.js'
// UI
const $=s=>document.querySelector(s),stage=$('.stage'),play=$('#play'),bar=$('.actions'),note=$('#status')
stage.classList.add('aquarium');document.body.classList.add('river')
play.innerHTML='<canvas width="1100" height="570" aria-label="Fish tank. Tap water to feed, tap fish to inspect, or wipe the glass."></canvas><div id="fishinfo"></div>'
play.closest(".viewport")?.after($("#fishinfo"))
const canvas=$('#play canvas'),c=canvas.getContext('2d'),bg=new Image()
let school=null
try{school=createSchool()}catch(e){console.warn(e.message)}
bg.onload=()=>requestAnimationFrame(loop)
bg.src='/river.webp'
bar.innerHTML=''
let state=read('freshwater2'),now=Date.now()
const algae=()=>({x:rand(W-160)+80,y:rand(325)+96,r:rand(28)+25})
if(!state.fish)state={time:now,fish:[0,1,2].map(i=>({i,age:0,full:0,meals:0})),moss:[algae()],food:[],night:false}
state.broods??=0;state.light??=state.night?'Moonlight':'Auto'
state.fish.forEach(f=>f.mark??=Math.random()*40)
state.money??=12;state.water??=100;state.decor??=[]
let lastDrop=0,mode=0,last=0,drag=null,rings=[],cursor=null,actors=[],spark=[],muteUntil=0
const worldLists=()=>[state.decor,state.food,state.moss]
function persist(){
 state.time=Date.now()
 const obj={...state}
 for(const key of ['decor','food','moss'])obj[key]=state[key].map(v=>({...v,x:v.x*1100/W}))
 save('freshwater2',obj)
}
function resize(){
 const narrow=innerWidth<innerHeight*.92
 const next=narrow?Math.max(385,Math.round(570*innerWidth/innerHeight*1.34)):clamp(Math.round(570*innerWidth/Math.max(1,innerHeight-78)),800,1100)
 if(next!==W){
  for(const list of [...worldLists(),actors,rings,spark])for(const f of list){f.x*=next/W;if(f.dx!=null)f.dx*=next/W}
  W=next
 }
 const ratio=clamp((innerWidth*devicePixelRatio)/W,1,1.65)
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
 play.style.setProperty('--tank',W/H)
}
window.addEventListener('resize',resize)
function offline(){
 let sec=max(0,(Date.now()-state.time)/1000)
 state.water=max(35,state.water-min(45,sec/1800));for(let f of state.fish){f.full=max(0,f.full-sec/110);if(f.meals)f.age=min(1,f.age+sec/86400)}
 for(let p of state.food){p.z??=0;p.y=min(p.base,p.y+sec*25)}
 const growth=min(12-state.moss.length,Math.floor(sec/1800))
 for(let i=0;i<growth;i++)state.moss.push(algae())
 persist()
}
offline()
function spawn(i){actors.push(spawnFish(i,W,state.fish[i].mark))}
state.fish.forEach((f,i)=>spawn(i));resize()
const hints=['Tap water to feed · Hold still to attract fish · Double tap to knock','Drag across the green patches to scrub the glass.','Drag the tube over leftover food on the gravel.','Tap a fish to open its journal and give it a name.','Tap the gravel to plant. Drag to move decorations.']
function say(msg){note.textContent=msg;muteUntil=performance.now()+3300}
let autoTool=false,hover=null,knock=null,pressed=null,waiting=null
let tagged=null,tagUntil=0
const book=journal(state.fish,breeds,i=>{
 tagged=actors[i];tagUntil=performance.now()+4300
 persist()
},i=>{select(0);feed(actors[i].x,1)})
function refresh(){
 book.update()
 $('#fishinfo').textContent=state.fish.length+' fish  ·  '+state.fish.filter(f=>f.full<.82).length+' hungry  ·  '+state.food.filter(p=>p.y>=p.base).length+' leftovers · Water '+quality()+'% · '+state.money+' pearls'
}
function action(title,fn){let b=document.createElement('button');b.textContent=title;b.onclick=fn;bar.append(b);return b}
let tools=['Feed','Sponge','Siphon','Inspect'].map((title,i)=>action(title,()=>select(i)))
function select(i){
 clearTimeout(waiting);waiting=knock=null
 menu();mode=i;tools.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));cursor=null;muteUntil=0;note.textContent=hints[i]
 if(i===3){window.markPlayed?.();book.open(0)}
}
const drawer=document.createElement('div');drawer.className='drawer';stage.append(drawer)
let chosen=null,item='Plant'
function menu(){drawer.replaceChildren()}
function choice(name,fn){let b=document.createElement('button');b.textContent=name;b.onclick=fn;drawer.append(b);return b}
function addFish(i,baby){
 window.markPlayed?.()
 state.fish.push({i,mark:Math.random()*40,age:0,full:0,meals:0,baby});spawn(state.fish.length-1)
 say('A young '+breeds[i][0].toLowerCase()+' joined the tank.');persist();refresh()
}
function quality(){return max(0,Math.round(state.water-state.food.filter(p=>p.y>=p.base).length*3-state.moss.length*1.5))}
function nursery(){
 if(state.fish.length>=8)return say('Eight fish live here. Rehome an adult to free a space.')
 if(quality()<80)return say('Bring water quality up to 80% before breeding.')
 let i=breeds.findIndex((b,j)=>state.fish.filter(f=>f.i===j&&f.age>=1&&f.full>.2).length>=2)
 if(i===-1)return say('Feed two adults of the same species to raise a fry.')
 let parents=state.fish.filter(f=>f.i===i&&f.age>=1&&f.full>.2).slice(0,2)
 parents.forEach(f=>f.full=0)
 state.broods++
 const rare=state.broods%3===0||Math.random()<.14
 const child=rare?5:i
 addFish(child,true);menu();say((child===5?'Rare hatch! ':'New ')+breeds[child][0]+' fry · Tap the fish to see its growth.')
}
action('Fish shop',()=>{
 select(0)
 breeds.slice(0,5).forEach(([name],i)=>choice(name+' · 6 pearls',()=>{
 if(state.fish.length>=8)return say('Tank full. Rehome a fish first.')
 if(state.money<6)return say('Earn a pearl each time a fish eats.')
 state.money-=6;addFish(i,true);menu()}))
 choice('Breed · '+(3-state.broods%3)+' to guaranteed rare',nursery)
 choice('Rehome',()=>{
 menu();state.fish.forEach((f,i)=>choice((i+1)+'. '+(f.name||breeds[f.i][0]),()=>{
 if(state.fish.length<2)return say('Keep at least one fish.')
 menu();choice('Confirm rehome '+(f.name||breeds[f.i][0]),()=>{
 window.markPlayed?.()
 state.fish.splice(i,1);actors.splice(i,1);actors.forEach((a,j)=>a.i=j)
 menu();persist();refresh();say('Fish rehomed.')});choice('Cancel',menu)
 }));choice('Cancel',menu)})
 choice('Close',menu)
})
// A gesture is one edit. Keep only scenery, independent of fish, food and water.
const past=[],future=[]
let beforeEdit,undo,redo
const arrangement=()=>({width:W,items:state.decor.map(m=>({...m}))})
function restoreDecor(snapshot){
 state.decor=snapshot.items.map(m=>({...m,x:m.x*(W/snapshot.width)}))
}
function updateEdits(){
 undo.disabled=!past.length||!!beforeEdit
 redo.disabled=!future.length||!!beforeEdit
}
function finishEdit(cancel=false){
 if(!beforeEdit)return
 const previous=beforeEdit.items
 if(cancel)restoreDecor(beforeEdit)
 else if(previous.length!==state.decor.length||state.decor.some((m,i)=>
  Math.abs(m.x-previous[i].x*(W/beforeEdit.width))>.001||m.y!==previous[i].y)){
  past.push(beforeEdit)
  if(past.length>25)past.shift()
  future.length=0
 }
 chosen=beforeEdit=null
 updateEdits()
}
function edit(from,to){
 if(beforeEdit||!from.length)return
 to.push(arrangement())
 restoreDecor(from.pop())
 updateEdits();persist()
 say((from===past?'Undone':'Redone')+' · '+state.decor.length+' / 10 decorations')
}
action('Arrange',()=>{
 select(4);item='Plant'
 const choices=['Plant','Stone','Lotus','Driftwood','Remove'].map(type=>choice(type,()=>{
  item=type
  choices.forEach(b=>b.setAttribute('aria-pressed',b.textContent===item))
  say(type==='Remove'?'Tap a decoration to remove it.':'Tap empty gravel to place a '+type.toLowerCase()+'. Drag to move.')
 }))
 choices[0].setAttribute('aria-pressed','true')
 undo=choice('Undo',()=>edit(past,future))
 redo=choice('Redo',()=>edit(future,past))
 updateEdits()
 choice('Done',()=>select(0))
})
action('Change water',()=>{window.markPlayed?.();state.water=min(100,state.water+30);refresh();persist();say('Fresh water added. Siphon leftover food for clearer water.');canvas.animate([{filter:'brightness(1.4)'},{filter:'none'}],800)})
function decor(t){
 for(let m of state.decor){
 c.save();c.translate(m.x,m.y);oval(c,0,1,53,11,'#05151a66')
 if(m.type==='Driftwood'){
 c.lineCap='round'
 for(const [x,y,w] of [[-104,-50,17],[87,-93,14],[38,-132,9],[-31,-85,8]]){
  for(const [shade,shift] of [['#291d13',0],['#72412b',-3],['#a87a49',-5]]){
   c.beginPath();c.moveTo(0,shift);c.bezierCurveTo(-27,y*.47,26+x*.52,y*.57+shift,x,y+shift);c.strokeStyle=shade;c.lineWidth=w+(shift*1.3);c.stroke()
  }
 }
 c.lineCap='butt'
 }else if(m.type==='Stone'){
 for(let j=0;j<3;j++){let x=[0,-31,23][j],y=-[23,11,8][j]
 oval(c,x,y,35-j*6,26-j*7,fade(c,x,y-24,x,y+19,'#bcb6a0','#666a55','#202d2c'),.21*(j-1))}
 }else{
 for(let j=-4;j<=4;j++){
 let x=j*13+sin(t+j)*4,y=-135+abs(j)*20+sin(j)*21
 c.beginPath();c.moveTo(0,1);c.bezierCurveTo(x-19,-46,x+12,y*.78,x,y);c.bezierCurveTo(x+22,y*.8,9,-48,0,1)
 c.fillStyle=fade(c,0,0,x,y,'#14352b','#469b47','#bfed63');c.fill()
 }
 if(m.type==='Lotus')for(let j=-4;j<=4;j++)oval(c,j*5,-122+abs(j)*3,9,23,fade(c,0,-146,0,-97,'#fff9e0','#f36b92','#ab214a'),j*.32)
 }
 c.restore()
 }}
const lights=['Auto','Daylight','Moonlight']
let light=action('Light · '+state.light,()=>{
 state.light=lights[(lights.indexOf(state.light)+1)%3];light.textContent='Light · '+state.light;persist()
})
function darkness(){
 let now=new Date(),hr=now.getHours()+now.getMinutes()/60
 const dusk=clamp(Math.max((hr-17)/3,(8-hr)/2),0,1)
 return state.light==='Auto'?dusk:state.light==='Moonlight'?1:0
}
function watch(){select(0);stage.classList.add('watching');hideExit()}
const show=document.createElement('button');show.textContent='Watch';show.className='observe'
$('.gamebar').insertBefore(show,$('#next'));show.onclick=watch
let hide
function hideExit(){exit.style.opacity=1;clearTimeout(hide);hide=setTimeout(()=>exit.style.opacity=0,2200)}
let exit=document.createElement('button');exit.textContent='Exit';exit.className='leave';exit.onclick=()=>{stage.classList.remove('watching');clearTimeout(hide)};play.append(exit)
document.addEventListener('keydown',e=>{if(e.key==='Escape')exit.click()})
select(0);refresh()
function pointer(e){
 let rect=canvas.getBoundingClientRect();return {x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height}
}
function clean(p){
 if(mode===1){
 let before=state.moss.length
 state.moss=state.moss.filter(m=>{if(hypot(m.x-p.x,m.y-p.y)<m.r+45)m.r-=18;return m.r>6})
 if(before&&!state.moss.length)say('The glass is clear.')
 }else if(mode===2){
 let n=state.food.length;state.food=state.food.filter(a=>hypot(p.x-a.x,p.y-a.y)>68)
 if(n>state.food.length){spark.push({...p,life:1});say('Removed '+(n-state.food.length)+' flakes.');refresh()}
 }}
function closestFish(p){
 return [...actors].sort((a,b)=>b.z-a.z).find(b=>hypot((p.x-b.x)/(b.size*(29+abs(cos(b.yaw))*39)),(p.y-b.y)/(b.size*39))<1)
}
function tapFish(p){
 const f=p.pick===undefined?closestFish(p):p.pick
 if(!f||!actors.includes(f))return false
 hover=null
 book.open(f.i)
 return true
}
function feed(x,n=3){
 if(state.food.length>=24)return say('Too much food. Sweep the gravel to remove leftovers.')
 for(let j=0;j<n&&state.food.length<24;j++){
   state.food.push({x:clamp(x+rand(54)-27,76,W-76),z:rand(130)-65,y:27+rand(9),speed:14+rand(13),base:484+rand(36),phase:rand(6)})
 }
 rings.push({x,y:28,life:1});if(state.fish.every(f=>f.full>=.82))say('They’re full. Extra flakes will sink.')
 persist()
}
function tap(p){
 if(knock&&performance.now()-knock.time<320&&hypot(knock.x-p.x,knock.y-p.y)<58){
  clearTimeout(waiting);knock=null;hover=null;flee(actors,p,W)
  rings.push({...p,life:1,glass:true});return
 }
 if(waiting&&knock){clearTimeout(waiting);resolveTap(knock)}
 knock={...p,time:performance.now()}
 waiting=setTimeout(()=>{resolveTap(knock);knock=null;waiting=null},325)
}
function resolveTap(p){if(p&&!stage.classList.contains('watching')&&!tapFish(p))feed(p.x)}

function resetTool(){
 if(autoTool){autoTool=false;mode=0}
 drag=null;cursor=null;persist()
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary)return
 if(stage.classList.contains('watching')){hideExit();return}
 pressed={...pointer(e),pick:closestFish(pointer(e)),time:performance.now(),moved:false}
 hover={...pressed}
 canvas.setPointerCapture(e.pointerId);drag=pointer(e);cursor=drag
 let {x,y}=drag
 if(stage.classList.contains('watching'))return
 if(e.button===0)window.markPlayed?.()
 if(mode===0){
   if(state.moss.some(m=>hypot(x-m.x,y-m.y)<m.r+25))mode=1
   else if(state.food.some(f=>f.y>=f.base&&hypot(x-f.x,y-f.y)<62))mode=2

   autoTool=mode!==0
 }
 if(mode===4){
 beforeEdit=arrangement();updateEdits()
 chosen=state.decor.findLast(m=>abs(x-m.x)<60&&abs(y-m.y+44)<91)
 if(item==='Remove'){if(chosen)state.decor.splice(state.decor.indexOf(chosen),1);chosen=null}
 else if(!chosen&&state.decor.length<10){chosen={x:max(55,min(W-55,x)),y:max(465,min(547,y)),type:item};state.decor.push(chosen)}
 else if(!chosen)say('Room for ten decorations. Remove one first.')
 }else if(mode===0){lastDrop=x
 }else if(mode===3){
 if(!pressed.pick)say('Tap closer to a fish.')
 }else clean(drag)
 persist()
}
canvas.onpointermove=e=>{if(!e.isPrimary)return;let p=pointer(e);cursor=p
 if(stage.classList.contains('watching'))hideExit()
 if(!hover||hypot(p.x-hover.x,p.y-hover.y)>24)hover={...p,time:performance.now()}
 if(!drag)return
 if(pressed&&hypot(p.x-pressed.x,p.y-pressed.y)>12)pressed.moved=true
 if(stage.classList.contains('watching'))return
 if(mode===4&&chosen){chosen.x=max(55,min(W-55,p.x));chosen.y=max(465,min(547,p.y))}
 if(mode===0&&abs(p.x-lastDrop)>72&&pressed&&performance.now()-pressed.time<440){
 lastDrop=p.x;feed(p.x,1)
 }
 let n=Math.ceil(hypot(p.x-drag.x,p.y-drag.y)/14)
 for(let i=1;i<=n;i++)clean({x:drag.x+(p.x-drag.x)*i/n,y:drag.y+(p.y-drag.y)*i/n})
 drag=p}
canvas.onpointerup=e=>{
 if(!e.isPrimary)return
 finishEdit()
 if(pressed&&!pressed.moved){
  if(mode===3)tapFish(pressed)
  else if(mode===0&&performance.now()-pressed.time<405)tap(pressed)
 }
 pressed=null;resetTool();if(e.pointerType!=='mouse')hover=null
}
canvas.onpointercancel=e=>{if(e.isPrimary){finishEdit(true);pressed=hover=null;resetTool()}}
canvas.onpointerleave=()=>{if(!drag){cursor=null;hover=null}}
function advance(f,i,t,dt,interest){
 const a=state.fish[i]
 a.full=max(0,a.full-dt/110)
 if(a.meals)a.age=min(1,a.age+dt/86400)
 swim(f,actors,a,state.food,interest,W,t,dt,state.night,target=>{
  state.food.splice(state.food.indexOf(target),1);a.meals++;state.money++;state.water=max(35,state.water-.7)
  a.age=min(1,a.age+(quality()>=70?.085:.025));a.full=min(1,a.full+.34)
  spark.push({...target,life:.85,pearl:true});persist();refresh()
 })
}
let stamp=0,saveTime=0
function loop(now){
 let dt=min(.25,(now-last)/1000),t=now/1000;last=now
 const night=darkness();state.night=night>.65
 const interest=mode===0&&hover&&now-hover.time>440&&(pressed||now-hover.time<6400)?hover:null
 water(c,bg,W,H,t)
 decor(t);c.fillStyle="rgba(115,120,41,"+((100-quality())*.005)+")";c.fillRect(0,0,W,H)
 for(let p of state.food){if(p.y<p.base){p.y=min(p.base,p.y+dt*p.speed);p.x+=dt*12*sin(t*3+p.phase)}oval(c,p.x,p.y,6,3,'#6d2914',p.phase);oval(c,p.x,p.y-1,5,2.3,'#ffc067',p.phase)}
 const steps=Math.max(1,Math.ceil(dt/.035))
 for(let k=1;k<=steps;k++)actors.forEach((f,i)=>advance(f,i,t,dt/steps,interest))
 for(let f of actors)oval(c,f.x,511+f.z*.09,60*f.size,9,"#011b221c")
 if(!school?.(c,actors,state,t,W,H))for(let f of [...actors].sort((a,b)=>a.z-b.z))renderFish(c,f,state.fish[f.i].i,t)
 for(let r of rings){r.life-=dt;c.strokeStyle='rgba(245,255,255,'+max(0,r.life)+')';c.beginPath();c.ellipse(r.x,r.y,1+110*(1-r.life),r.glass?1+110*(1-r.life):5,0,0,TAU);c.stroke()}
 rings=rings.filter(r=>r.life>0)
 for(let r of spark){r.life-=dt;for(let i=0;i<5;i++)oval(c,r.x+sin(i*61)*(1-r.life)*18,r.y-(1-r.life)*(10+i*7),1.7,1.7,'#ddffff99')}
 c.save();c.font='bold 17px N,sans-serif';c.textAlign='center';c.textBaseline='middle'
 for(const r of spark)if(r.pearl){
  c.save();c.globalAlpha=min(1,r.life*3)
  const y=max(17,r.y-75*(1-r.life))
  oval(c,r.x-12,y,8,8,'#f8efd4');oval(c,r.x-14,y-2,4,4,'#fff')
  c.fillStyle='#fff';c.shadowColor='#001d23';c.shadowBlur=4;c.fillText('+1',r.x+10,y);c.restore()
 }
 c.restore()
 spark=spark.filter(r=>r.life>0)
 for(let m of state.moss){for(let j=0;j<105;j++)oval(c,m.x+cos(j*36)*m.r*j/105,m.y+sin(j*36)*m.r*j/105,m.r*.23,m.r*.21,'#83952d13')}
 if(night>0){
 c.fillStyle='rgba(4,13,58,'+(night*.42)+')';c.fillRect(0,0,W,H)
 const halo=c.createRadialGradient(W*.45,0,10,W*.48,0,530)
 halo.addColorStop(0,'rgba(98,182,255,'+(.24*night)+')');halo.addColorStop(1,'#2040aa00')
 c.fillStyle=halo;c.fillRect(0,0,W,H)
 }
 if(!stage.classList.contains('watching')&&(mode===3||now<tagUntil)){
  c.save();c.font='bold 17px N,sans-serif';c.textAlign='center';c.textBaseline='middle'
  for(const a of actors){
   if(mode!==3&&a!==tagged)continue
   const f=state.fish[a.i],name=f.name||breeds[f.i][0],w=min(W-10,c.measureText(name).width+24)
   const x=clamp(a.x,w/2+4,W-w/2-4),y=a.y<64?a.y+52:a.y-52
   c.fillStyle='#03222bda';c.beginPath();c.roundRect(x-w/2,y-14,w,28,14);c.fill()
   c.fillStyle='#c2ffee';c.fillText(name,x,y+1,w-16)
  }
  c.restore()
 }
 if(cursor&&mode===1){c.fillStyle='#ffc95a';c.fillRect(cursor.x-43,cursor.y-25,86,50);c.fillStyle='#44804e';c.fillRect(cursor.x-43,cursor.y+16,86,10)}
 if(cursor&&mode===2){stroke(c,'#d5faf8aa',26,cursor.x+50,0,cursor.x,cursor.y);stroke(c,'#0c464f99',16,cursor.x+50,0,cursor.x,cursor.y)}
 if(now>muteUntil&&note.textContent!==hints[mode])note.textContent=hints[mode]
 if(now-stamp>1000){stamp=now;state.water=max(35,state.water-state.food.filter(p=>p.y>=p.base).length*.04);refresh()}
 if(now-saveTime>20000){saveTime=now;persist()}
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',persist)
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist();else offline()})
