import './style.css'
import {counter} from './counter.js'
import {exchange,over} from './exchange.js'
import {startAudio,hum,ding,soundControl} from './sound.js'
import {Shift,drive,traffic,moveTraffic,route,clamp,recenter,length} from './city.js'
import {View} from './render.js'
import {buildCity} from './scene.js'
import {gps,guide,rideArt,interior,routeControl,cancelPrompt} from './art.js'
document.body.classList.add('courier')
const $=q=>document.querySelector(q),root=$('.viewport')
$('.actions').innerHTML='<span id="day"></span><button id="pause" aria-label="Pause">Ⅱ</button>'
root.innerHTML='<canvas id="road" tabindex="0" aria-label="Delivery scooter. Hold to ride and drag to steer." aria-describedby="info"></canvas><div id="info" role="status" aria-live="off"></div><canvas id="gps" width="360" height="360" tabindex="0" role="button" aria-label="City map"></canvas><div id="sheet"></div><div id="toast" role="status"></div>'
const canvas=$('#road'),map=$('#gps'),info=$('#info'),sheet=$('#sheet'),view=new View(canvas),scene=[]
const recover=routeControl(root)
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(2)
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const touch=matchMedia('(pointer:coarse)').matches
const controls=touch?'Hold to ride · Slide left or right to steer · Pull down to brake':'WASD or arrows to ride · S brakes then reverses · Release to stop · Or hold and drag'
const saved=read('cityShift2')
let g=saved.p?Object.assign(new Shift(),saved):new Shift(),pause=!!(saved.p&&(g.onRoad||g.o)),big=false,hold=null,keys={},t=g.time,choices,render,dirty=true,pin='',timer,hint=0,age=0,drag=null,transfer=null
let cars=traffic(t)
const saveGame=()=>save('cityShift2',g)
function notice(message){
 $('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2450)
}
function release(){keys={};hold=null;drag=null;transfer=null}
const btn=(id,label,style='')=>'<button data-act="'+id+'" class="'+style+'">'+label+'</button>'
let lastStage
window.addEventListener('pointerdown',startAudio,true)
window.addEventListener('keydown',startAudio,true)
function show(){
 hum(0,false)
 if(g.stage!==lastStage){
  age=0;scene.length=0
  if(g.stage!=='drop'){clearTimeout(timer);$('#toast').textContent=''}
  if(!pause)ding(g.stage)
 }
 lastStage=g.stage
 release();dirty=true;saveGame()
 const s=g.stage,o=g.o,r=g.receipt
 canvas.dataset.step=s
 const help={counter:'Match your ticket and move the bag to the delivery box. Use keys 1, 2 or 3 from the left.',hall:'Knock on the correct apartment. Use 1, 2 or 3 from the left.',handoff:'Move the bag to the customer or press Enter.',payment:'Move the cash to the wallet or press Enter.'}
 canvas.setAttribute('aria-label',help[s]||'Delivery scooter. Hold to ride and drag to steer.')
 info.classList.toggle('inside',!g.onRoad)
 map.hidden=!g.onRoad||pause
 info.hidden=pause||big
 $('#pause').hidden=['offers','receipt','end'].includes(s)
 $('#pause').textContent=pause||big?'▶':'Ⅱ'
 $('#pause').setAttribute('aria-label',pause||big?'Resume':'Pause')
 let body='',eyebrow='',title=''
 if(pause){
   eyebrow='OFF THE CLOCK';title='Paused'
   body='<p>'+(help[s]||controls+'. Stop inside the gold marker. Tap the map or press M for the route and R to recenter.')+'</p>'+btn('resume','Resume','mint')+(g.onRoad?btn('reset','Recenter on road'):'')+(s==='payment'?'':o?btn('cancel','Cancel order') :btn('offers','Check orders'))
 }else if(s==='offers'){
  choices=g.offers()
  eyebrow='DISPATCH  /  '+(g.log.length+1)+' OF 3   ·   '+(g.log.length===1?'RAIN':'CLEAR')
  title='Choose an order'
  body=(g.streak?'<p>On time, no bumps, fines or mix-ups · +'+money(g.extraTip)+'</p>':'')+
   choices.map((a,i)=>btn('take'+i,'<strong>'+money(a.pay)+'</strong><b>'+a.shop.name+'</b><small>'+a.shop.meal+' → '+a.home.name+'</small><small>'+Math.round(a.travel)+' m · '+clock(a.limit)+' allowed'+(a.urgent?' · Priority':'')+'</small>','order')).join('')+
   '<div class="pair">'+btn('refresh','New offers')+btn('free','Free ride','mint')+'</div><p>'+controls+'</p>'+(g.log.length?btn('end','End shift'):'')
 }else if(s==='call'){
  const change=g.relocation,next=change?.next
  eyebrow='CUSTOMER CALL  /  '+o.client;title=o.wrong?'Address changed':'On the way?'
  body='<p>'+(change?'“Sorry, I used my old address. Can you bring it to '+next.name+' on '+next.road+'?”':'“I’m waiting upstairs. Please bring it to apartment '+g.room+'. The entry code is '+o.gate+'.”')+'</p>'+btn('answer',change?'Update GPS · +'+change.seconds+' sec':'I’m on my way','mint')
 }else if(s==='gate'){
  eyebrow=o.home.name+'  /  INTERCOM';title='Enter '+o.gate
  body='<output id="pin">'+pin.padEnd(4,'·')+'</output><div class="pad">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(n=>btn('key'+n,n,n==='✓'?'mint':'')).join('')+'</div>'
 }else if(s==='lift'){
  eyebrow='ELEVATOR  /  APT '+g.room;title='Choose floor '+o.floor
  body='<div class="pad">'+[2,3,4,5,6,7,8].map(n=>btn('floor'+n,n)).join('')+'</div>'
 }else if(s==='receipt'){
  eyebrow=r.shop+'  /  '+r.client;title=r.cancel?'Order canceled':money(r.net)+' earned'
  body=(r.cancel?'':'<div class="stars">'+'★'.repeat(r.stars)+'☆'.repeat(5-r.stars)+'</div><p>'+(r.late?r.late+'s late': 'On time')+' · '+r.bumps+' bumps · '+g.mistakes+' mix-ups</p>')+
  (r.streakTip?'<p>'+r.streak+' clean deliveries in a row · '+money(r.streakTip)+' included in tip</p>':r.streak&&g.log.length<3?'<p>Clean delivery! Keep it up for +'+money(g.extraTip)+' next time.</p>':'')+
  (r.cancel?'':'<p>Cash collected <b>'+money(r.cash??(r.pay+r.tip))+'</b></p>')+'<p>Delivery '+money(r.pay)+' · Tip '+money(r.tip)+' · Fines '+money(r.reds)+'</p><p>Shift balance <b>'+money(g.earn)+'</b></p>'+btn(g.log.length<3?'offers':'end',g.log.length<3?'Next orders':'Shift report','mint')
 }else if(s==='end'){
  eyebrow='SHIFT REPORT  /  '+g.p.km.toFixed(2)+' KM';title=money(g.earn)+' total'
  body=g.log.map(a=>'<p>'+a.shop+' · '+(a.cancel?'Canceled':a.stars+' ★')+' · '+money(a.net)+'</p>').join('')+btn('new','Start another shift','mint')+btn('share','Share results')
 }
 sheet.hidden=!body
 sheet.innerHTML=body?'<div class="paper"><small>'+eyebrow+'</small><h2>'+title+'</h2>'+body+'</div>':''
 sheet.classList.toggle('dispatch',!pause&&s==='offers')
 if(pause||s==='offers')soundControl(sheet)
 map.classList.toggle('large',big)
 if(!pause&&s==='gate')updatePin()
 hud(g.onRoad&&g.target?route(g.p,g.target):[])
}
function updatePin(){
 const output=$('#pin')
 const matches=g.o.gate.startsWith(pin)
 output.textContent=pin.padEnd(g.o.gate.length,'·')
 output.setAttribute('aria-invalid',String(!matches))
 output.setAttribute('aria-label',matches?'Entry code':'Check your code. Backspace to correct.')
 const back=$('[data-act="key⌫"]')
 back.classList.toggle('correct-pin',!matches)
 back.setAttribute('aria-label','Delete last digit')
}
function wrong(msg){ding('miss');notice(msg);saveGame()}
function act(a){
 if(/^(free|take\d+|answer|park|key.|floor\d+)$/.test(a))window.markPlayed?.()
 if(a.startsWith('take')||a==='free'){
   if(a==='free')g.stage='free';else g.accept(choices[+a.at(-1)])
   hint=t+6
 }else if(a==='refresh')g.turn++
 else if(a==='resume')pause=big=false
 else if(a==='reset'&&g.onRoad){recenter(g.p,g.target);pause=big=false;notice(g.target?'Back on course':'Recentered')}
 else if(a==='cancel')return cancelPrompt(sheet,'order')
 else if(a==='confirm-cancel'&&pause&&g.o){pause=false;g.cancel()}
 else if(a==='answer'){g.answer();if(g.o.wrong)notice('New route · '+g.target.name)}
 else if(a==='park'){if(g.near){g.p.speed=0;g.clock(0)}}
 else if(a==='new'){g=new Shift();t=0;cars=traffic(0)}
 else if(a==='share'){
   const title=$('.gamebar h1').textContent
   const text=title+' · '+money(g.earn)+' in '+g.p.km.toFixed(2)+' km · '+g.log.filter(r=>!r.cancel).length+' deliveries'
   if(navigator.share)navigator.share({title,text,url:location.origin+location.pathname}).catch(()=>{})
   else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>notice('Copied!'),()=>notice(text))
   else notice(text)
   return
 }else if(a.startsWith('key')){
   const k=a.slice(3)
   if(k==='⌫')pin=pin.slice(0,-1)
   else if(k!=='✓')pin+=k
   if(pin.length===g.o.gate.length||k==='✓'){
    if(!g.enterCode(pin))wrong('Incorrect code')
    pin=''
   }
   if(g.stage==='gate'){updatePin();return}
 }else if(a.startsWith('floor')){
   if(!g.chooseFloor(+a.at(-1))){wrong('Check the apartment number');return}
 }else if(['end','offers'].includes(a)&&!g.o){g.stage=a;pause=false;g.p.speed=0}
 else return
 if(g.stage!=='gate')pin=''
 show()
}
root.addEventListener('click',e=>{const button=e.target.closest('[data-act]');if(button)act(button.dataset.act)})
function toggle(){
 if(big)big=false
 else if(!$('#pause').hidden)pause=!pause
 show()
}
$('#pause').onclick=toggle
map.onclick=()=>{big=!big;show()}
map.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)map.click()}}
// Direct manipulation, with a tap-to-transfer alternative for small screens.
const targets={counter:'box',handoff:'hands',payment:'wallet'}
function point(e){
 const b=canvas.getBoundingClientRect()
 return {x:(e.clientX-b.left)*view.w/b.width,y:(e.clientY-b.top)*view.h/b.height}
}
function grab(hit,pointerId){
 if(!hit||drag||transfer)return
 if(g.stage==='hall'){
  window.markPlayed?.()
  if(!g.knock(hit.id))return wrong('Wrong door · Find apartment '+g.room)
  show();return
 }
 const goal=scene.find(q=>q.id===targets[g.stage])
 if(!goal||goal===hit)return
 window.markPlayed?.()
 if(g.stage==='counter'){
   if(g.time<g.readyAt)return notice('Still cooking…')
   if(hit.id!==g.o.code){
    g.pack(hit.id)
    return wrong('Wrong bag · Look for #'+g.o.code)
   }
 }
 if(g.stage!=='payment')ding('bag')
 clearTimeout(timer);$('#toast').textContent=''
 drag={id:hit.id,x:hit.x,y:hit.y,goal,pointerId,step:g.stage}
 if(pointerId===null)send()
}
function send(){
 if(!drag)return
 transfer={from:{...drag},elapsed:0}
 drag.pointerId=null
}
function animateTransfer(dt){
 if(!transfer)return
 const {from}=transfer
 const u=Math.min(1,(transfer.elapsed+=dt)/.29)
 const k=1-(1-u)**3
 drag.x=from.x+(from.goal.x-from.x)*k
 drag.y=from.y+(from.goal.y-from.y)*k-Math.sin(Math.PI*u)*view.h*.045
 if(u<1)return
 drag=transfer=null
 if(g.stage!==from.step)return
 if(from.step==='counter'&&g.pack(from.id)){
   ding('packed');notice('Packed #'+from.id+' · Follow the green route')
 }else if(from.step==='handoff')g.handover()
 else if(from.step==='payment'&&g.collect())ding('cash')
 show()
}
canvas.onpointerdown=e=>{
 if(pause||hold||drag||transfer||e.button!==0)return
 if(big){big=false;show();return}
 const p=point(e)
 if(g.onRoad){
  window.markPlayed?.()
  canvas.setPointerCapture(e.pointerId)
  hold={x:p.x/view.w,y:p.y/view.h,turn:0,brake:false,id:e.pointerId,sx:e.clientX,sy:e.clientY}
 }else{
  const hit=scene.find(q=>over(q,p))
  grab(hit,e.pointerId)
  if(drag){
   canvas.setPointerCapture(e.pointerId)
   Object.assign(drag,{sx:e.clientX,sy:e.clientY,dx:drag.x-p.x,dy:drag.y-p.y})
  }
 }
}
canvas.onpointermove=e=>{
 if(drag?.pointerId===e.pointerId){
  const p=point(e)
  drag.x=clamp(p.x+drag.dx,0,view.w);drag.y=clamp(p.y+drag.dy,0,view.h)
  return
 }
 if(hold?.id!==e.pointerId)return
 const dx=e.clientX-hold.sx
 hold.turn=clamp((dx-clamp(dx,-6,6))/Math.min(81,innerWidth*.17),-1,1)
 hold.brake=e.clientY-hold.sy>(hold.brake?23:36)
}
canvas.onpointerup=e=>{
 if(hold?.id===e.pointerId)hold=null
 if(drag?.pointerId!==e.pointerId)return
 const p=point(e)
 drag.x=p.x+drag.dx;drag.y=p.y+drag.dy
 if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<9||over(drag.goal,p)||over(drag.goal,drag))send()
 else drag=null
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 if(hold?.id===e.pointerId)hold=null
 if(drag?.pointerId===e.pointerId)drag=null
}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]')||e.target.closest('textarea,input,select'))return
 const k=e.key.toLowerCase()
 if(k==='escape'||k==='p'){if(!e.repeat)toggle();return}
 if(pause)return
 if(k==='r'&&g.onRoad&&!e.repeat)return act('reset')
 if(k==='m'&&g.onRoad&&!e.repeat)map.click()
 if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(g.stage==='gate'&&/^[0-9]$/.test(k))return act('key'+k)
  if(g.stage==='gate'&&k==='backspace')return act('key⌫')
  if(g.stage==='lift'&&/^[2-8]$/.test(k))return act('floor'+k)
  if(['counter','hall'].includes(g.stage)&&/^[123]$/.test(k)){
   const row=scene.filter(q=>q.id!=='box').sort((a,b)=>a.x-b.x)
   return grab(row[+k-1],null)
  }
  if(['payment','handoff'].includes(g.stage)&&k==='enter'&&!e.target.closest('button,a')){
   e.preventDefault()
   return grab(scene[0],null)
  }
 }
 if(!g.onRoad||big)return
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k)){
   if(!big&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('button,a,input,select,textarea'))window.markPlayed?.()
   e.preventDefault();keys[k]=true
   if(k===' '&&g.near&&!e.repeat)act('park')
 }
})
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
function autoPause(){
 release()
 if(render&&!pause&&!big&&(g.onRoad||g.o)){pause=true;show()}
}
window.addEventListener('blur',autoPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()})
$('[data-feedback-open]')?.addEventListener('click',autoPause)
window.addEventListener('pagehide',saveGame)
new ResizeObserver(()=>{release();scene.length=0;view.resize();dirty=true}).observe(canvas)
function hud(path){
 const s=g.stage,o=g.o
 recover(g.onRoad&&!pause,big,g.p,path)
 let text=clock(600+g.shiftTime)+'  ·  '+money(g.earn)+(o&&s!=='payment'?'  /  '+(g.left<0?'+':'')+clock(Math.ceil(Math.abs(g.left))):'')
 if($('#day').textContent!==text)$('#day').textContent=text
 $('#day').classList.toggle('late',g.left<0)
 let msg=''
 if(g.onRoad){
  if(o){
   const meters=Math.round(length(path)),cue=guide(g.p,path)
   msg=(g.near?btn('park','Park here','mint'):'<b>'+(meters<24&&cue.startsWith('↑')?'Slow down':cue)+'</b>')+
    '<small>'+(s==='pickup'?'Pick up':'Bag #'+o.code+' · Deliver')+' · '+g.target.name+(g.near?' · Release to stop':' · '+meters+' m')+'</small>'
   if(g.streak)msg+=g.clean?'<small class="perk">Clean run · +'+money(g.extraTip)+'</small>':'<small>Streak ended</small>'
  }else msg=btn('offers','View orders')
  if(t<hint&&!g.near)msg+='<small>'+controls+'</small>'
 }else if(s==='counter')msg='<b>'+o.shop.name+' · #'+o.code+'</b><small>'+(g.time<g.readyAt?'Cooking · '+Math.ceil(g.readyAt-g.time)+'s':'Drag your bag into the box or tap it')+'</small>'
 else if(s==='hall')msg='Knock on door '+g.room+' · '+o.client
 else if(s==='rising')msg='Floor '+Math.min(o.floor,1+Math.floor((g.liftTime||0)*3))
 else if(s==='handoff')msg='<b>'+o.client+' · Apt '+g.room+'</b><small>Drag the bag to '+o.client+' or tap it</small>'
 else if(s==='payment')msg='<b>Collect '+money(g.pending.cash)+(g.pending.tip?' · '+money(g.pending.tip)+' tip included':'')+'</b><small>Drag the cash to your wallet or tap it</small>'
 if(info.dataset.msg!==msg){info.innerHTML=msg;info.dataset.msg=msg}
}
let last=0,lastSave=0,slow=0
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<30&&!dirty)return
 const dt=Math.min(.18,(now-last)/1000);last=now
 const active=!pause&&!big&&(g.onRoad||['counter','rising','hall','gate','lift','handoff','payment'].includes(g.stage))
 if(!dirty&&!active)return
 if(active&&g.onRoad){
   slow+=dt>.068?1:-.4
   slow=Math.max(0,slow)
   if(slow>=4&&view.quality>.47){
    view.quality*=.74;view.resize();slow=0
   }
 }else if((!active||!g.onRoad)&&view.quality!==1){view.quality=1;view.resize()}
 const old=g.stage,p=g.p,waiting=old==='counter'&&g.time<g.readyAt
 if(active){
   t+=dt;age+=dt
   if(g.onRoad){
    const input={gas:hold?!hold.brake:keys.w||keys.arrowup,brake:hold?.brake||keys.s||keys.arrowdown,left:keys.a||keys.arrowleft,right:keys.d||keys.arrowright,turn:hold?.turn}
    moveTraffic(cars,dt,t)
    for(let left=dt;left>0;left-=.02){
     drive(p,input,Math.min(.02,left),t,g.rain,cars,notice)
     if(g.near&&!input.gas&&!input.brake)p.speed*=Math.exp(-Math.min(.02,left)*5)
    }
   }
   if(g.onRoad)hum(p.speed,g.rain)
   g.clock(dt)
   if(waiting&&g.time>=g.readyAt){
    clearTimeout(timer);$('#toast').textContent=''
    ding('ready')
   }
   if(transfer)animateTransfer(dt)
   else if(old!==g.stage){if(!g.onRoad&&view.quality!==1){view.quality=1;view.resize()}show()}
   if(now-lastSave>2000){saveGame();lastSave=now}
 }
 const path=g.onRoad&&g.target?route(p,g.target):[]
 hud(path)
 if(g.stage==='counter')counter(view.ctx,g,t,scene,drag)
 else if(g.stage==='handoff'||g.stage==='payment')exchange(view.ctx,g,t,scene,drag,age)
 else if(['gate','lift','rising','hall'].includes(g.stage)){if(dirty||g.stage==='rising')interior(view.ctx,g,t,scene)}
 else{
  view.begin(p,g.rain);render(view,p,t,cars,path,g.target);view.finish();rideArt(view,g,path,t,hold)
  if(g.onRoad)gps(map.getContext('2d'),g,path,big)
 }
 dirty=false
}
const img=new Image()
img.src='/shops.webp'
img.decode().catch(()=>{}).then(()=>{
 render=buildCity(img.naturalWidth?img:null)
 show();requestAnimationFrame(frame)
})
