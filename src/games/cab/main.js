import '../ride/style.css'
import './style.css'
import {Cab,cash,names} from './trip.js'
import {View} from '../ride/render.js'
import {driverView} from './gpu.js'
import {route,length,clamp} from '../ride/city.js'
import {guide,gps,routeControl,cancelPrompt} from '../ride/art.js'
import {startAudio,ding,hum,soundControl} from '../ride/sound.js'
import {createScene} from './art.js'

const $=q=>document.querySelector(q),root=$('.viewport')
document.body.classList.add('courier','taxi')
$('.actions').innerHTML='<span id="day"></span><button id="cam" aria-label="Change camera" title="Change camera (C)"><svg viewBox="0 0 24 24"><path d="M3 6h4l2-3h6l2 3h4v14H3z"/><circle cx="12" cy="13" r="4"/></svg></button><button id="pause" aria-label="Pause">Ⅱ</button>'
root.innerHTML='<canvas id="road" tabindex="0" aria-label="Drive by holding and dragging on the street" aria-describedby="info"></canvas><div id="info"></div><div id="signal"></div><div id="speed"></div><canvas tabindex="0" id="gps" width="360" height="360" role="button" aria-label="Route map" hidden></canvas><div id="sheet" hidden></div><div id="toast" role="status">Loading city…</div>'
const canvas=$('#road'),map=$('#gps'),sheet=$('#sheet'),info=$('#info'),pauseButton=$('#pause')
const recover=routeControl(root)
let view=driverView(canvas,fallback)
function fallback(){
 $('#street')?.remove()
 view=new View(canvas)
 dirty=true
}
const saved=read('cabShift1')
let g=saved.p?Object.assign(new Cab(),saved):new Cab()
let paused=!!(saved.p&&g.road),big=false,dirty=true,hold=null,keys={},timer,offers,render,lastPhase,hint=0
g.chase=read('cabCamera')==='chase'
const store=()=>save('cabShift1',g)
const controls=matchMedia('(pointer:coarse)').matches?'Hold to go · Slide to steer · Pull down to brake · Release at the curb':'WASD / arrows to drive · S brakes then reverses · Space to park'
const btn=(a,b,k='')=>'<button class="'+k+'" data-act="'+a+'">'+b+'</button>'
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const request=()=>['Could you avoid hard stops and bumps?','Please avoid bumps, hard stops and red lights in this rain.','Could we stop at '+g.ride.extra.name+' on the way?','I’m not in a hurry. Please wait for green lights.'][g.log.length]
function warn(msg){
 $('#toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2450)
}
function release(){keys={};hold=null}
function path(){return g.target?route(g.p,g.target):[]}
function show(){
 dirty=true;release();store();hum(0,false)
 const s=g.phase,n=g.log.length,r=g.ride,l=g.log.at(-1)
 if(s!==lastPhase&&!paused)ding(({verify:'counter',request:'call',receipt:'receipt',trip:'drop',boarding:'hall',exit:'hall'})[s])
 lastPhase=s
 map.hidden=!g.road||paused;map.classList.toggle('large',big)
 info.hidden=big||paused
 $('#cam').hidden=paused||big||!['offers','pickup','trip','free','via'].includes(s)
 $('#cam').setAttribute('aria-pressed',String(g.chase))
 pauseButton.hidden=['offers','receipt','end'].includes(s)
 pauseButton.textContent=paused||big?'▶':'Ⅱ'
 pauseButton.setAttribute('aria-label',paused||big?'Resume':'Pause')
 let tag='',title='',body=''
 if(paused){
  tag='DRIVER MENU';title='Paused'
  body='<p>'+controls+'. Stop in the green center of the marked curb for a 50¢ tip. Tap the map or press M for the route, R to recenter and C for the camera.</p>'+btn('resume','Resume','mint')+(g.road?btn('reset','Recenter on road'):'')+(r?btn('cancel','Cancel trip'):btn('offers','See requests'))
 }else if(s==='offers'){
  offers=g.offers()
  tag='● ONLINE   /   TRIP '+(n+1)+' OF 4   /   '+(n===1?'RAIN':'CLEAR')
  title='Ride requests'
  body=offers.map((o,i)=>btn('take'+i,'<strong>'+cash(o.price)+'</strong><b>'+o.name+' <em>★ '+o.rating+'</em></b><small>'+o.from.name+' → '+o.to.name+'</small><small>'+o.approach+' m away · '+o.distance+' m trip'+(o.priority?' · Express':'')+'</small>','order')).join('')+
  '<div class="pair">'+btn('skip','Skip offers')+btn('free','Free drive','mint')+'</div><p>'+controls+'</p>'+(n?btn('end','Finish shift'):'')
 }else if(s==='verify'){
  tag='PICKUP   /   '+r.from.name
  title='“Who’s this ride for?”'
  const ids=[r.id,(r.id+4)%12,(r.id+7)%12]
  body='<p>'+(r.curbTip?'Perfect pickup · +50¢ tip<br>':'')+'Confirm the name on your booking for '+r.to.name+'.</p>'+ids.map((_,j)=>{let id=ids[(j+r.id)%3];return btn('name'+id,names[id])}).join('')
 }else if(s==='request'){
  tag=r.name+'   /   ON BOARD';title='“'+request()+'”'
  body=btn('yes',n===2?'Add stop · +$3':'I’ll try · $1 bonus','mint')+btn('no',n===2?'Keep original route':'Sorry, I can’t')
 }else if(s==='receipt'){
  tag=l.name+'   /   '+(l.cancel?'CANCELED':'DROPPED OFF')
  title=cash(l.net)+' net'
  const review=l.late?'“A little late for me.”':l.bumps?'“That was a rough ride.”':l.reds?'“Please watch the lights.”':l.stars===5?'“Smooth ride. Thanks!”':'“Thanks for getting me here.”'
  body=(l.cancel?'':'<div class="stars">'+'★'.repeat(l.stars)+'☆'.repeat(5-l.stars)+'</div><p>'+review+'</p><p>'+l.late+'s late · '+l.harsh+' hard stops · '+l.reds+' reds · '+l.bumps+' hits</p>')+
   (l.curbTip?'<p>Precision stops · '+cash(l.curbTip)+' included in tip</p>':'')+
   '<p>Fare '+cash(l.fare-(l.bonus||0))+' · Tip '+cash(l.tip)+(l.bonus?' · Bonus '+cash(l.bonus):'')+'<br>Costs & penalties −'+cash(l.cost)+(l.distance?' · '+l.distance+' m':'')+'</p>'+btn(n===4?'end':'offers',n===4?'View shift report':'Next requests','mint')+(n<4?btn('end','Finish shift'):'')
 }else if(s==='end'){
  const complete=g.log.filter(v=>!v.cancel),avg=complete.length?(complete.reduce((a,b)=>a+b.stars,0)/complete.length).toFixed(2):'—'
  tag='SHIFT REPORT   /   '+g.p.km.toFixed(2)+' KM'
  title=cash(g.total)+' net'
  body='<p>'+complete.length+' completed · ★ '+avg+' · '+cash(g.log.reduce((v,l)=>v+l.tip,0))+' tips</p>'+g.log.map(a=>'<div class="entry"><span>'+a.name+' · '+(a.cancel?'Canceled':a.stars+' ★')+'</span><b>'+cash(a.net)+'</b></div>').join('')+btn('new','Start another shift','mint')
 }
 sheet.classList.toggle('dispatch',!paused&&(s==='offers'||s==='verify'))
 sheet.hidden=!body
 sheet.innerHTML=body?'<div class="paper"><small>'+tag+'</small><h2>'+title+'</h2>'+body+'</div>':''
 sheet.scrollTop=0
 if(paused||s==='offers')soundControl(sheet)
 hud(path())
}
function act(a){
 if(/^(free|take\d+|park|name\d+|yes|no)$/.test(a))window.markPlayed?.()
 if(a==='free'||a.startsWith('take')){
  if(a==='free')g.phase='free';else g.accept(offers[+a.slice(-1)])
  hint=g.t+5
 }else if(a==='skip')g.batch++
 else if(a==='resume')paused=big=false
 else if(a==='cancel')return cancelPrompt(sheet,'trip')
 else if(a==='confirm-cancel'&&paused&&g.ride){paused=false;g.finish(true)}
 else if(a==='reset'&&g.road){paused=big=false;g.reset();warn(g.target?'Back on course':'Recentered')}
 else if(a==='park'){if(g.near)g.tick(.001,{park:true},warn)}
 else if(a.startsWith('name')){
  if(!g.verify(+a.slice(4))){warn('Booking for '+g.ride.name+' · Try again');return}
 }else if(a==='yes'||a==='no'){
  g.reply(a==='yes')
  warn(a==='no'?'Continuing to destination':g.phase==='via'?'Stop added to route':'Drive carefully for a $1 bonus')
 }else if(a==='new'){g=new Cab();g.chase=read('cabCamera')==='chase';hint=0}
 else if(a==='offers'||a==='end'){g.phase=a;g.p.speed=0;paused=false}
 show()
}
function toggle(){
 if(big)big=false
 else if(!pauseButton.hidden)paused=!paused
 show()
}
function switchView(){
 if($('#cam').hidden)return
 g.chase=!g.chase
 save('cabCamera',g.chase?'chase':'driver')
 $('#cam').setAttribute('aria-pressed',String(g.chase))
 $('#cam').blur()
 dirty=true
}
$('#cam').onclick=switchView
pauseButton.onclick=toggle
map.onclick=()=>{big=!big;show()}
map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)map.click()}}
root.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)act(b.dataset.act)})
canvas.onpointerdown=e=>{
 if(big){toggle();return}
 if(hold||!g.road||paused||e.button!==0)return
 window.markPlayed?.()
 const rect=canvas.getBoundingClientRect()
 canvas.setPointerCapture(e.pointerId)
 hold={id:e.pointerId,x:(e.clientX-rect.left)/rect.width,y:(e.clientY-rect.top)/rect.height,sx:e.clientX,sy:e.clientY,turn:0,brake:false}
}
canvas.onpointermove=e=>{
 if(hold?.id!==e.pointerId)return
 const dx=e.clientX-hold.sx
 const u=clamp((dx-Math.sign(dx)*Math.min(7,Math.abs(dx)))/Math.min(88,innerWidth*.16),-1,1)
 hold.turn=u*(.62+.38*Math.abs(u))
 hold.brake=e.clientY-hold.sy>(hold.brake?24:39)
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(hold?.id===e.pointerId)hold=null}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('pointerdown',startAudio)
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]')||e.target.closest('textarea,input,select'))return
 startAudio()
 const k=e.key.toLowerCase()
 if(k==='c'&&!e.repeat)switchView()
 if(k==='p'||k==='escape'){if(!e.repeat)toggle();return}
 if(paused||!g.road)return
 if(k==='r'&&!e.repeat)return act('reset')
 if(k==='m'&&!e.repeat)map.click()
 if(!big&&['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)){
  if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('button,a,input,select,textarea'))window.markPlayed?.()
  e.preventDefault();keys[k]=true
  if(k===' '&&g.near&&!e.repeat)act('park')
 }
})
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
function autoPause(){
 release()
 if(render&&!big&&!paused&&!pauseButton.hidden){paused=true;show()}
}
window.addEventListener('blur',autoPause)
$('[data-feedback-open]')?.addEventListener('click',autoPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()})
window.addEventListener('pagehide',()=>{hum(0,false);store()})
new ResizeObserver(()=>{view.resize();dirty=true}).observe(canvas)
function hud(path){
 const r=g.ride,s=g.phase,p=g.p
 recover(g.road&&!paused,big,p,path)
 const top=cash(g.total)+(r?'   /   '+(g.left<0?'+':'')+time(Math.ceil(Math.abs(g.left))):'')
 if($('#day').textContent!==top)$('#day').textContent=top
 $('#day').classList.toggle('late',g.left<0)
 let msg='',bay=null
 if(g.road){
  if(r){
   const q=g.target,stop=g.approach
   const instruction=!stop?guide(p,path):stop.ahead< -8?'Reverse slowly':!stop.correct?'Move to '+stop.side+' curb':stop.ahead>12?'Stop on the '+stop.side:'Ease forward'
   const primary=g.near?btn('park',g.p.parking?'Stopping…':'Release to park','mint'):'<b>'+instruction+'</b>'
   const task=s==='pickup'?'Pick up '+r.name:s==='via'?'Extra stop':'Drop off '+r.name
   msg=primary+'<small>'+task+(g.near?'':' · '+Math.round(length(path))+' m')+'</small><small>'+q.name+' · '+q.road+'</small>'
   if(stop?.correct&&Math.abs(stop.ahead)<=15&&s!=='via'&&!r.assisted){
    bay=stop
    msg+='<span class="bay" aria-hidden="true"></span><small class="perk">Stop in green · +50¢</small>'
   }else if(r.promise)msg+=g.keptPromise?'<small class="perk">Request · $1 on track</small>':'<small>Request bonus lost</small>'
  }else msg=btn('offers','Ride requests','mint')
  if(g.t<hint&&!g.near&&!bay)msg+='<small>'+controls+'</small>'
 }else if(s==='boarding')msg=r.name+' is getting in'
 else if(s==='waiting')msg='Waiting for '+r.name
 else if(s==='exit')msg=r.name+' is getting out'
 const lamp=g.road&&!paused&&!big&&!g.near&&!g.approach?g.light:null
 const badge=$('#signal')
 badge.hidden=!lamp
 if(lamp){
  badge.classList.toggle('red',lamp.red)
  const label=(lamp.red?'Stop':'Green')+' · '+lamp.seconds+'s'
  if(badge.textContent!==label)badge.textContent=label
 }
 const speed=$('#speed')
 speed.hidden=!g.road||!g.chase||paused||big
 if(!speed.hidden){
  const reading=(p.speed<-.1?'R  ':'')+Math.round(Math.abs(p.speed)*3.6)+' km/h'
  if(speed.textContent!==reading)speed.textContent=reading
 }
 if(info.dataset.msg!==msg){info.innerHTML=msg;info.dataset.msg=msg}
 if(bay){
  info.style.setProperty('--car',clamp(50-bay.ahead*100/18,0,100)+'%')
  // Approximate the coast after release using road grip and curb deceleration.
  // Keep the real marker and the game's precision test independent of this cue.
  const decel=(3.8+.16*Math.abs(p.speed))*(g.rain?.78:1)+(p.parking?10:6)
  const remaining=bay.ahead-p.speed*Math.abs(p.speed)/(2*decel)
  const ready=g.near&&Math.abs(remaining)<=2.5
  const tip=info.querySelector('.perk')
  const cue=ready?(p.parking?'On target':'Release now')+' · +50¢':'Stop in green · +50¢'
  if(tip.textContent!==cue)tip.textContent=cue
  info.querySelector('.bay').classList.toggle('ready',ready)
 }
}
let last=0,lastSave=0,slow=0,smooth=0,lastPhysics=0
function physics(){
 const now=performance.now()
 const dt=Math.min(.6,(now-lastPhysics)/1000);lastPhysics=now
 const active=!paused&&!big&&(g.road||['boarding','exit','waiting'].includes(g.phase))
 if(active){
  const old=g.phase
  const input={turn:hold?.turn??(Number(!!(keys.d||keys.arrowright))-Number(!!(keys.a||keys.arrowleft))),gas:hold?!hold.brake:keys.w||keys.arrowup,brake:hold?.brake||keys.s||keys.arrowdown}
  for(let d=dt;d>0&&old===g.phase;d-=.02)g.tick(Math.min(.02,d),input,warn)
  if(g.phase!==old)show()
  if(g.road)hum(g.p.speed,g.rain)
  if(now-lastSave>2500){lastSave=now;store()}
 }
}
function frame(now){
 requestAnimationFrame(frame)
 if(!dirty&&now-last<(view.gl?15:31))return
 const active=!paused&&!big&&(g.road||['boarding','exit','waiting'].includes(g.phase))
 const dt=(now-last)/1000;last=now
 if(!active&&!dirty)return
 if(active&&g.road){
  slow=Math.max(0,slow+(dt>.065?1:-.4))
  smooth=dt<.036?smooth+dt:Math.max(0,smooth-.18)
  const floor=view.gl?.60:.44
  if(slow>4&&view.quality>floor){
   view.quality=Math.max(floor,view.quality*.8);view.resize();slow=smooth=0
  }else if(smooth>3&&view.quality<1){
   view.quality=Math.min(1,view.quality*1.18);view.resize();slow=smooth=0
  }
 }
 if(!active&&view.quality!==1){view.quality=1;view.resize()}
 const points=path()
 hud(points)
 try{render(view,g,points,hold)}catch(error){
  if(!view.gl)throw error
  console.warn('Switching to software rendering',error)
  fallback()
  render(view,g,points,hold)
 }
 if(g.road)gps(map.getContext('2d'),g,points,big)
 dirty=false
}
const image=new Image()
image.src='/shops.webp'
image.decode().catch(()=>{}).then(()=>{
 render=createScene(image.naturalWidth?image:null)
 $('#toast').textContent='';show();lastPhysics=performance.now();setInterval(physics,16);requestAnimationFrame(frame)
})
