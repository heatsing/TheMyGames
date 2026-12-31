import {soundEnabled,saveSound} from '../sound.js'
import {Round,levels,keyboardGrip,nudge} from './logic.js'
import {desk,display,cable,fallback,rect,dot,text} from './art.js'
import {cues,alerts} from './cues.js'
import './style.css'
const $=s=>document.querySelector(s)
document.body.classList.add('battery')
$('.actions').remove()
const viewport=$('.viewport')
viewport.innerHTML=`<div id="table"><canvas id="surface"></canvas><canvas id="objects"></canvas><canvas id="touch" aria-label="Drag the charging plug to the port" tabindex="0"></canvas></div>
<div id="panel" hidden></div>`
const nav=$('.gamebar')
const hud=document.createElement('div')
hud.id='hud'
hud.innerHTML=`<button id="levels" title="Levels"><span></span> <b></b> ▾</button><div id="clock"><i></i><span></span></div><button id="audio" aria-label="Sound" title="Sound"></button><button id="pause" title="Pause" aria-label="Pause"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg></button>`
nav.insertBefore(hud,$('#next'))
const surface=$('#surface'),gl=$('#objects'),touch=$('#touch'),panel=$('#panel'),hint=$('#status')
const off=()=>document.createElement('canvas'),screen=off(),bg=off()
screen.width=546;screen.height=1128
const c=surface.getContext('2d'),ui=touch.getContext('2d'),s=screen.getContext('2d')
let g,world,scale,width,models,key,dragId,previous=0,paused=false,activeTime=0,fx=0,view='',audio,muted=!soundEnabled(read('one-muted')!==true)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let deskKey='',sway=0,velocity=0,prevX=0,pulse=0,sceneKey='',beat=false,record=false
let records=read('one-best-v1'),returnView=''
const held=new Set()
let keyboard=false,loop=0
if(!Array.isArray(records))records=[]
const total=()=>records.reduce((n,r)=>n+(r?.stars||0),0)
const unlocked=()=>Math.min(7,records.findIndex(x=>!x)>=0?records.findIndex(x=>!x):records.length)
const set=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const paintButton=()=>{$('#audio').innerHTML='<svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+(muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>';$('#audio').setAttribute('aria-pressed',String(!muted))}
paintButton()
function wake(){
 if(muted||!window.AudioContext)return
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function sound(...freqs){
 if(!audio||muted)return
 freqs.forEach((freq,i)=>{
 const start=audio.currentTime+i*.11,o=audio.createOscillator(),gain=audio.createGain()
 o.frequency.value=freq;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.09,start+.01);gain.gain.exponentialRampToValueAtTime(.001,start+.29)
 o.connect(gain);gain.connect(audio.destination);o.start(start);o.stop(start+.3)
 })
}
$('#audio').onclick=()=>{muted=!muted;save('one-muted',muted);saveSound(!muted);paintButton();wake();sound(640);$('#audio').blur()}
function resize(){
 let b=touch.getBoundingClientRect()
 if(!b.width||!b.height)return
 let ratio=Math.min(2,window.devicePixelRatio||1,2000/b.width,1536/b.height)
 let w=Math.round(b.width*ratio),h=Math.round(b.height*ratio)
 scale=Math.min(h/720,w/396);width=w/scale;world=h/scale
 for(const el of [surface,touch]){
  if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 }
 const nextDesk=[w,h,g.n===7].join('/')
 if(nextDesk!==deskKey){
  bg.width=w;bg.height=h
  const canvas=bg.getContext('2d')
  transform(canvas);desk(canvas,width,g.n,world)
  deskKey=nextDesk
 }
 sceneKey=''
 const shrink=Math.min(1,1250/w,1100/h);models?.resize(Math.round(w*shrink),Math.round(h*shrink),width,world)
 draw()
}
function transform(ctx){ctx.setTransform(scale,0,0,scale,touch.width/2,(touch.height-720*scale)/2)}
function start(n){
 held.clear();keyboard=false;loop=0
 g=new Round(n)
 prevX=g.plug.x;velocity=sway=pulse=0;record=beat=false;touch.style.cursor='default'
 paused=false;view=returnView='';panel.hidden=true;panel.replaceChildren();dragId=null;key='';fx=0
 set($('#levels span'),String(n+1).padStart(2,'0')+' / 08');set($('#levels b'),levels[n][0])
 touch.setAttribute('aria-label',g.hint);resize()
}
function menu(type){
 held.clear()
 if(type==='levels'&&view!=='levels')returnView=view
 if(g.drag)g.up(true)
 touch.style.cursor='default'
 dragId=null;paused=true;view=type;panel.hidden=false
 const n=g.n
 let title,sub,items='',tag='LEVEL '+(n+1)+' / 8'
 const btn=(id,txt,primary=false)=>'<button data-do="'+id+'" class="'+(primary?'hot':'')+'">'+txt+'</button>'
 if(type==='levels'){
   tag=total()+' / 24 STARS';title='Choose a level';sub='Finish each challenge to unlock the next.'
   items='<div class="grid">'+levels.map(([name],i)=>{
     const best=records[i],locked=i>unlocked()
     const stats=best?'★'.repeat(best.stars)+' · '+best.time.toFixed(1)+'s':locked?'Locked':'Ready'
     return '<button '+(locked?'disabled':i===n?'aria-current="step"':'')+' data-do="'+i+'"><small>0'+(i+1)+' · '+stats+'</small>'+name+'</button>'
   }).join('')+'</div>'+btn('close','Back')
 }else if(type==='pause'){
   title='Paused';sub=g.hint+'<br>Arrow keys to move · Space to release or switch loops.';items=btn('close','Resume',true)+btn('retry','Restart')+btn('levels','Levels')
 }else if(type==='lost'){
   title='Power off';sub=['Grab the white end. Line up its metal tip with the center port.','Move the plug around the lower edge of the screen to find the port.','Pull the phone down and left first.','Move the loops apart so the white cord never crosses itself.','Pull the black brick down. Put the white one in its place, then charge.','Once connected, hold the cable at the green mark for 1.5 seconds.','Swipe both alerts off the screen before the next one arrives.','Follow the port as it slows near the edge. Keep holding for a full second.'][n]
   items=btn('retry','Try again',true)+btn('levels','Levels')
 }else if(type==='final'){
   title='All eight saved!';tag='1% BATTERY · COMPLETE';sub='You earned '+total()+' of 24 stars. Your best times add up to '+records.reduce((a,v)=>a+v.time,0).toFixed(1)+' seconds.'
   items=btn('share','Share result',true)+btn('levels','Improve stars')+btn('0','Play again')
 }else{
   title=record?'New best!':'Charging!';tag='LEVEL '+(n+1)+'   ·   '+'★'.repeat(g.stars)+'☆'.repeat(3-g.stars)
   sub=g.t.toFixed(1)+'s · Best '+records[n].time.toFixed(1)+'s'
   if(g.stars<3){
    sub+='<br>'+g.left.toFixed(1)+'s left · '+g.errors+(g.errors===1?' miss':' misses')
    sub+='<br>For 3 stars, finish with over '+(g.limit*.56).toFixed(2)+'s left and at most one miss.'
   }
   items=btn(n===7?'final':String(n+1),n===7?'See final score':'Next level',true)+btn('retry','Retry')+btn('levels','Levels')
 }
 panel.innerHTML='<section role="dialog" aria-label="'+title+'"><small>'+tag+'</small><h2>'+title+'</h2><p>'+sub+'</p><div class="options">'+items+'</div></section>'
 panel.scrollTop=0
 panel.querySelector('.hot,[aria-current]')?.focus({preventScroll:true})
}
function close(){
 if(view==='levels'&&returnView)return menu(returnView)
 if(['won','lost'].includes(g.phase))return menu(g.phase)
 panel.hidden=true;paused=false;view='';previous=performance.now();touch.focus({preventScroll:true})
}
panel.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 const id=b.dataset.do;wake()
 if(id==='close')close()
 else if(id==='levels'||id==='final')menu(id)
 else if(id==='retry')start(g.n)
 else if(id==='share'){
  const msg='I saved all 8 phones with 1% battery! '+total()+'/24 stars. Can you beat me? '+location.href
  try{if(navigator.share)await navigator.share({text:msg});else{await navigator.clipboard.writeText(msg);b.textContent='Copied!'}}catch(err){if(err.name!=='AbortError')panel.querySelector('p').textContent=msg}
 }else if(+id<=unlocked())start(+id)
}
$('#pause').onclick=()=>paused?close():menu('pause')
$('#levels').onclick=()=>view==='levels'?close():menu('levels')
function pause(){if(!paused&&g.phase==='live')menu('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
const directions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
function steer(step){
 const x=Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft'))
 const y=Number(held.has('ArrowDown'))-Number(held.has('ArrowUp'))
 if(!g.drag||(!x&&!y))return
 const lock=g.lock,reachable=g.reachable
 nudge(g,x*step,y*step)
 if(!lock&&g.lock)held.clear()
 feedback(lock,reachable)
}
window.addEventListener('keyup',e=>held.delete(e.code))
touch.addEventListener('blur',()=>held.clear())
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]')||e.target.closest('input,textarea,select'))return
 if(!paused&&dragId==null&&(g.phase==='live'||g.phase==='ready')&&!e.target.closest('a,button')&&(directions.includes(e.code)||e.code==='Space')){
  e.preventDefault()
  if(e.repeat)return
  touch.focus({preventScroll:true})
  keyboard=true
  if(e.code==='Space'){
   held.clear()
   if(g.n===3&&!g.solved)loop=(loop+1)%g.nodes.length
   if(g.drag)drop()
   return
  }
  if(!g.drag){
   const p=keyboardGrip(g,loop)
   if(!p)return
   g.down(p)
   if(!g.drag)return
   previous=performance.now()
   wake();sound(275);window.markPlayed?.()
  }
  held.add(e.code);steer(6)
  return
 }
 if(e.repeat)return
 if(e.key==='Escape'&&!document.fullscreenElement)$('#pause').click()
 if(e.key.toLowerCase()==='r'&&view!=='levels'&&view!=='final')start(g.n)
 if(e.key==='Enter'&&paused&&!e.target.closest('a,button')){
  e.preventDefault();panel.querySelector('.hot')?.click()
 }
})
function point(e){let b=touch.getBoundingClientRect();return{x:((e.clientX-b.left)/b.width-.5)*width,y:360+((e.clientY-b.top)/b.height-.5)*world}}
touch.onpointerdown=e=>{
 if(paused||!e.isPrimary||e.button!==0)return
 if(keyboard){held.clear();g.up(true);keyboard=false}
 if(g.phase==="ready")previous=performance.now()
 g.down(point(e))
 if(!g.drag)return
 window.markPlayed?.()
 wake();touch.setPointerCapture(e.pointerId);dragId=e.pointerId
 touch.style.cursor='grabbing';sound(275)
}
function move(e){
 if(e.pointerId!==dragId||paused)return
 const lock=g.lock,reachable=g.reachable
 g.move(point(e))
 feedback(lock,reachable)
}
function feedback(lock,reachable){
 if(!lock&&g.lock){pulse=1;sound(600,910)}
 if(!reachable&&g.reachable)sound(490,705)
}
touch.onpointermove=e=>{
 if(e.pointerType==='mouse'&&dragId==null)touch.style.cursor=g.hit(point(e))?'grab':'default'
 move(e)
}
touch.onpointerup=e=>{
 if(e.pointerId!==dragId)return
 move(e)
 drop();dragId=null;touch.style.cursor=g.hit(point(e))?'grab':'default'
}
function drop(){
 const {block,power,solved}=g,count=g.messages.length
 g.up()
 if(block!==g.block||power!==g.power||solved!==g.solved||count!==g.messages.length)sound(510,735)
}
touch.onlostpointercapture=touch.onpointercancel=e=>{if(e.pointerId===dragId){dragId=null;g.up(true);touch.style.cursor='default'}}
function adapter(){
 const x=g.block?0:g.plug.x,y=g.block?g.adapter.y:g.plug.y
 rect(c,-100,429,200,83,17,'#848584');rect(c,-100,421,200,83,17,'#e5e1d6')
 dot(c,-76,463,6,'#73bd66')
 for(let a of [-16,16])rect(c,a-4,448,8,27,3,'#171717')
 rect(c,x-46,y-22,92,83,12,g.block?'#101113':'#a5a19a')
 rect(c,x-46,y-29,92,82,12,g.block?'#31343a':'#fffdf5')
 text(c,g.block?'↓':'↑',x,y+24,36,g.block?'#ffd25b':'#444')
}
// Redraw the desk, shadows and hardware only when their pose changes.
function hardware(f,p,n,hide,k){
 c.resetTransform();c.drawImage(bg,0,0);transform(c)
 if(key!==k){display(s,g);key=k}
 if(n===7){
  for(let side of [-1,1])for(let j=0;j<8;j++)rect(c,side*183-3,(j*120+g.t*156)%960-120,6,62,3,'#f7cc6555')
 }
 c.save();c.shadowColor='#030404de';c.shadowOffsetY=14*scale;c.shadowOffsetX=8*scale;c.shadowBlur=21*scale
 rect(c,f.x-95,f.y-349,190,356,31,'#111')
 c.restore()
 if(g.n===4&&g.power){
  rect(c,49,478,126,82,14,'#a2a7a4');rect(c,49,470,126,82,14,'#d9d6d0')
  rect(c,77,489,70,82,11,'#ebe9df');dot(c,111,524,5,'#27bd67')
 }
 if(hide)adapter()
 else{
  cable(c,g,sway,360+world/2)
  c.save();c.translate(p.x+6,p.y+9);c.rotate(-g.angle);c.shadowColor='#0009';c.shadowBlur=10*scale;rect(c,-16,16,33,58,7,'#0005');c.restore()
 }
 if(models)models.draw(g,k,hide);else fallback(c,g,screen,hide)
}
function draw(){
 if(!scale)return
 const {phone:f,plug:p,n}=g,hide=n===4&&!g.power
 const k=[g.phase==='lost'?'off':g.phase==='won'?'won':'on',g.lock,n].join('/')
 const pose=[k,f.x,f.y,p.x,p.y,g.angle,hide,g.adapter.y,g.block,g.solved,
  n===3&&!g.solved?g.nodes.map(a=>a.x+','+a.y):'',Math.round(sway*2),!!models].join('/')
 if(pose!==sceneKey){
  hardware(f,p,n,hide,k);sceneKey=pose
 }
 ui.resetTransform();ui.clearRect(0,0,touch.width,touch.height);transform(ui)
 if(n===1&&!g.lock){
  let light=ui.createRadialGradient(p.x,p.y-22,59,p.x,p.y-22,164)
  light.addColorStop(0,'#01040a00');light.addColorStop(1,'#020309f7')
  ui.fillStyle=light;ui.fillRect(-width/2,-world,width,world*3)
 }
 if(g.blocked)alerts(ui,g)
 cues(ui,g,reduced.matches?0:activeTime,reduced.matches?0:pulse)
 let status=g.hint
 if(keyboard&&(g.phase==='live'||g.phase==='ready')){
  if(n===3&&!g.solved){
   const node=g.nodes[loop]
   ui.beginPath();ui.arc(node.x,node.y,30,0,Math.PI*2)
   ui.strokeStyle='#fff';ui.lineWidth=4;ui.stroke()
   status='Loop '+(loop+1)+' · Arrows move · Space switches'
  }else if(g.drag?.kind==='angle'&&!g.contact)status='Use ← → to tilt into green.'
  else if(g.drag&&!['plug','angle'].includes(g.drag.kind))status+=' Space to release.'
 }else if(g.phase==='ready'&&n===0)status+=' Or use arrow keys.'
 set(hint,status);if(touch.getAttribute('aria-label')!==status)touch.setAttribute('aria-label',status)
 set($('#clock span'),g.left.toFixed(1)+'s')
 $('#clock').classList.toggle('danger',g.left<5)
 $('#clock i').style.width=g.left/g.limit*100+'%'
}
function frame(t){
 let dt=previous?Math.min(1,Math.max(0,(t-previous)/1000)):0;previous=t
 if(!paused&&!document.hidden){
   activeTime+=dt
   const last=g.phase,sec=Math.ceil(g.left),messages=g.messages.length
   if(held.size)steer(Math.min(.05,dt)*(g.drag?.kind==='angle'?155:246))
   g.step(dt)
   pulse=Math.max(0,pulse-dt*2.25)
   // A damped bend trails the plug. Keep the tip exactly under player control.
   if(!reduced.matches){
    const step=Math.min(dt,.032)
    velocity+=Math.max(-70,Math.min(70,prevX-g.plug.x))*14
    velocity-=step*(210*sway+20*velocity)
    sway=Math.max(-72,Math.min(72,sway+step*velocity))
    if(Math.abs(sway)<.1&&Math.abs(velocity)<1)sway=velocity=0
   }
   prevX=g.plug.x
   if(!beat&&g.contact&&(g.n===5||g.n===7)&&g.slip===0)sound(740)
   beat=g.contact||g.slip>0&&g.slip<=.12&&g.fill>0
   if(Math.ceil(g.left)<sec&&sec<=5)sound(390)
   if(g.messages.length>messages)sound(780,860)
   if(last!==g.phase&&g.phase==='won'){
    const old=records[g.n]
    record=!!old&&g.t<old.time;pulse=1
    records[g.n]={time:Math.min(old?.time??Infinity,g.t),stars:Math.max(old?.stars||0,g.stars)}
    save('one-best-v1',records);fx=.52;sound(523,659,784,1046)
   }else if(last!==g.phase&&g.phase==='lost'){fx=.4;sound(360,255,140)}
   draw()
   if(fx>0&&last===g.phase){fx-=dt;if(fx<=0)menu(g.phase)}
 }
 requestAnimationFrame(frame)
}
start(unlocked());new ResizeObserver(resize).observe(viewport)
requestAnimationFrame(frame)
document.fonts.ready.then(()=>{key=sceneKey='';draw()})
if(gl.getContext('webgl2',{alpha:true,antialias:true})){
 import('./models.js').then(m=>{models=m.build(gl,screen);resize()}).catch(()=>{models=null;gl.hidden=true;sceneKey='';draw()})
 gl.addEventListener('webglcontextlost',()=>{models=null;gl.hidden=true;sceneKey='';draw()})
}
