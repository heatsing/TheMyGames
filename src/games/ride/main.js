import './style.css'
import {startAudio,hum,ding} from './sound.js'
import {Shift,drive,traffic,moveTraffic,route,clamp,vertical,snap,length,homes} from './city.js'
import {View} from './render.js'
import {buildCity} from './scene.js'
import {gps,guide,rideArt,interior} from './art.js'
document.body.classList.add('courier')
const $=q=>document.querySelector(q),root=$('.viewport')
$('.actions').innerHTML='<span id="day"></span><button id="pause" aria-label="Pause">Ⅱ</button>'
root.innerHTML='<canvas id="road"></canvas><div id="info"></div><canvas id="gps" width="360" height="360" tabindex="0" role="button" aria-label="City map"></canvas><div id="sheet"></div><div id="toast" role="status"></div>'
const canvas=$('#road'),map=$('#gps'),info=$('#info'),sheet=$('#sheet'),view=new View(canvas),scene=[]
const money=n=>(n<0?'−':'')+'$'+Math.abs(n).toFixed(2)
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const touch=matchMedia('(pointer:coarse)').matches
const controls=touch?'Hold to ride · Slide left or right to steer · Pull down to brake':'WASD or arrows to ride · S brakes then reverses · Release to stop · Or hold and drag'
const saved=read('cityShift2')
let g=saved.p?Object.assign(new Shift(),saved):new Shift(),pause=false,big=false,hold=null,keys={},t=g.time,choices,render,dirty=true,pin='',timer,hint=0,lift=0
let cars=traffic(t)
const saveGame=()=>save('cityShift2',g)
function notice(message){
 $('#toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2450)
}
function release(){keys={};hold=null}
function reset(){
 const p=g.p
 if(vertical(p))p.x=snap(p.x);else p.z=snap(p.z)
 p.speed=p.steer=p.lean=0
 let q=g.target&&route(p,g.target).find(a=>Math.hypot(a.x-p.x,a.z-p.z)>8)
 p.yaw=q?Math.atan2(q.x-p.x,p.z-q.z):p.yaw+Math.PI
}
const btn=(id,label,style='')=>'<button data-act="'+id+'" class="'+style+'">'+label+'</button>'
let lastStage
window.addEventListener('pointerdown',startAudio)
window.addEventListener('keydown',startAudio)
function show(){
 hum(0,false)
 if(g.stage!==lastStage&&!pause)ding(g.stage)
 lastStage=g.stage
 release();dirty=true;saveGame()
 const s=g.stage,o=g.o,r=g.receipt
 map.hidden=!g.onRoad||pause
 info.hidden=pause||big
 $('#pause').hidden=['offers','receipt','end'].includes(s)
 $('#pause').textContent=pause||big?'▶':'Ⅱ'
 let body='',eyebrow='',title=''
 if(pause){
   eyebrow='OFF THE CLOCK';title='Paused'
   body='<p>'+controls+'. Hold and drag anywhere to steer. Stop inside the gold marker. Tap the map for the full route.</p>'+btn('resume','Resume','mint')+(g.onRoad?btn('reset','Face the route'):'')+(o?btn('cancel','Cancel order') :btn('offers','Check orders'))
 }else if(s==='offers'){
  choices=g.offers()
  eyebrow='DISPATCH  /  '+(g.log.length+1)+' OF 3   ·   '+(g.log.length===1?'RAIN':'CLEAR')
  title='Choose an order'
  body=choices.map((a,i)=>btn('take'+i,'<strong>'+money(a.pay)+'</strong><b>'+a.shop.name+'</b><small>'+a.shop.meal+' → '+a.home.name+'</small><small>'+Math.round(a.travel)+' m · '+clock(a.limit)+' allowed'+(a.urgent?' · Priority':'')+'</small>','order')).join('')+
   '<div class="pair">'+btn('refresh','New offers')+btn('free','Free ride','mint')+'</div><p>'+controls+'</p>'+(g.log.length?btn('end','End shift'):'')
 }else if(s==='call'){
  const next=homes[(homes.findIndex(h=>h.name===o.home.name)+3)%homes.length]
  eyebrow='CUSTOMER CALL  /  '+o.client;title=o.wrong?'Address changed':'On the way?'
  body='<p>'+(o.wrong?'“Sorry, I used my old address. Can you bring it to '+next.name+' on '+next.road+'?”':'“I’m waiting upstairs. Please bring it to apartment '+g.room+'. The entry code is '+o.gate+'.”')+'</p>'+btn('answer',o.wrong?'Update GPS · +30 sec':'I’m on my way','mint')
 }else if(s==='gate'){
  eyebrow=o.home.name+'  /  INTERCOM';title='Enter '+o.gate
  body='<output id="pin">'+pin.padEnd(4,'·')+'</output><div class="pad">'+[1,2,3,4,5,6,7,8,9,'⌫',0,'✓'].map(n=>btn('key'+n,n,n==='✓'?'mint':'')).join('')+'</div>'
 }else if(s==='lift'){
  eyebrow='ELEVATOR  /  APT '+g.room;title='Choose floor '+o.floor
  body='<div class="pad">'+[2,3,4,5,6,7,8].map(n=>btn('floor'+n,n)).join('')+'</div>'
 }else if(s==='receipt'){
  eyebrow=r.shop+'  /  '+r.client;title=r.cancel?'Order canceled':money(r.net)+' earned'
  body=(r.cancel?'':'<div class="stars">'+'★'.repeat(r.stars)+'☆'.repeat(5-r.stars)+'</div><p>'+(r.late?r.late+'s late': 'On time')+' · '+r.bumps+' bumps · '+g.mistakes+' mix-ups</p>')+
  '<p>Fare '+money(r.pay)+' · Tip '+money(r.tip)+' · Fines '+money(r.reds)+'</p>'+btn(g.log.length<3?'offers':'end',g.log.length<3?'Next orders':'Shift report','mint')
 }else if(s==='end'){
  eyebrow='SHIFT REPORT  /  '+g.p.km.toFixed(2)+' KM';title=money(g.earn)+' total'
  body=g.log.map(a=>'<p>'+a.shop+' · '+(a.cancel?'Canceled':a.stars+' ★')+' · '+money(a.net)+'</p>').join('')+btn('new','Start another shift','mint')+btn('share','Share results')
 }
 sheet.hidden=!body
 sheet.innerHTML=body?'<div class="paper"><small>'+eyebrow+'</small><h2>'+title+'</h2>'+body+'</div>':''
 sheet.classList.toggle('dispatch',!pause&&s==='offers')
 map.classList.toggle('large',big)
 hud(g.target?route(g.p,g.target):[])
}
function wrong(msg){g.mistakes++;notice(msg)}
function act(a){
 if(a.startsWith('take')||a==='free'){
   if(a==='free')g.stage='free';else g.accept(choices[+a.at(-1)])
   hint=t+6
 }else if(a==='refresh')g.turn++
 else if(a==='resume')pause=big=false
 else if(a==='reset'){reset();pause=false}
 else if(a==='cancel'){pause=false;g.finish(true)}
 else if(a==='answer')g.answer()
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
    if(pin===g.o.gate)g.stage='lift';else wrong('Incorrect code')
    pin=''
   }
   if(g.stage==='gate'){$('#pin').textContent=pin.padEnd(g.o.gate.length,'·');return}
 }else if(a.startsWith('floor')){
   if(+a.at(-1)!==g.o.floor){wrong('Check the apartment number');return}
   g.stage='rising';lift=0
 }else{g.stage=a;pause=false;g.p.speed=0}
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
map.onkeydown=e=>{if(e.key==='Enter')map.click()}
canvas.onpointerdown=e=>{
 if(pause)return
 if(big){big=false;show();return}
 const b=canvas.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height
 if(g.onRoad){
  if(hold)return
  canvas.setPointerCapture(e.pointerId)
  hold={x,y,turn:0,brake:false,id:e.pointerId,sx:e.clientX,sy:e.clientY}
 }else if(['counter','hall'].includes(g.stage)){
   const hit=scene.find(q=>Math.abs(x*view.w-q.x)<q.w/2&&Math.abs(y*view.h-q.y)<q.h/2)
   if(!hit)return
   if(g.stage==='counter'){
    if(g.time<g.readyAt)return notice('Still cooking…')
    if(hit.id!==g.o.code)return wrong('Wrong bag · Check the ticket')
    g.pack();notice('Packed · Follow the green line')
   }else{
    if(hit.id!==g.room)return wrong('Wrong apartment')
    g.finish()
   }
   show()
 }
}
canvas.onpointermove=e=>{
 if(hold?.id!==e.pointerId)return
 hold.turn=clamp((e.clientX-hold.sx)/Math.min(87,innerWidth*.18),-1,1)
 hold.brake=e.clientY-hold.sy>36
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(hold?.id===e.pointerId)hold=null}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase()
 if(k==='escape'||k==='p'){if(!e.repeat)toggle();return}
 if(pause)return
 if(k==='m'&&g.onRoad&&!e.repeat)map.click()
 if(g.stage==='gate'&&!e.repeat&&/^[0-9]$/.test(k))act('key'+k)
 if(!g.onRoad)return
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k)){
   e.preventDefault();keys[k]=true
   if(k===' '&&g.near&&!e.repeat)act('park')
 }
})
window.addEventListener('keyup',e=>delete keys[e.key.toLowerCase()])
window.addEventListener('blur',()=>{release();if(!pause&&!big&&(g.onRoad||g.o)){pause=true;show()}})
window.addEventListener('pagehide',saveGame)
new ResizeObserver(()=>{view.resize();dirty=true}).observe(canvas)
function hud(path){
 const s=g.stage,o=g.o
 let text=clock(600+g.shiftTime)+'  ·  '+money(g.earn)+(o?'  /  '+(g.left<0?'+':'')+clock(Math.ceil(Math.abs(g.left))):'')
 if($('#day').textContent!==text)$('#day').textContent=text
 $('#day').classList.toggle('late',g.left<0)
 let msg=''
 if(g.onRoad){
  msg=o?(g.near?btn('park','Park here','mint'):'<b>'+guide(g.p,path)+'</b>')+'<small>'+(s==='pickup'?'Pick up':'Deliver')+' · '+g.target.name+' · '+Math.round(length(path))+' m</small>':btn('offers','View orders')
  if(t<hint)msg+='<small>'+controls+'</small>'
 }else if(s==='counter')msg='<b>'+o.shop.name+' · #'+o.code+'</b><small>'+(g.time<g.readyAt?'Cooking · '+Math.ceil(g.readyAt-g.time)+'s':'Tap your bag to collect')+'</small>'
 else if(s==='hall')msg='Knock on door '+g.room+' · '+o.client
 else if(s==='rising')msg='Floor '+Math.min(g.o.floor,1+Math.floor(lift*3))
 if(info.dataset.msg!==msg){info.innerHTML=msg;info.dataset.msg=msg}
}
let last=0,lastSave=0,slow=0
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<30&&!dirty)return
 const dt=Math.min(.18,(now-last)/1000);last=now
 const active=!pause&&!big&&(g.onRoad||['counter','rising','hall','gate','lift'].includes(g.stage))
 if(!dirty&&!active)return
 if(active&&g.onRoad){
   slow+=dt>.068?1:-.4
   slow=Math.max(0,slow)
   if(slow>=4&&view.quality>.47){
    view.quality*=.74;view.resize();slow=0
   }
 }else if((!active||!g.onRoad)&&view.quality!==1){view.quality=1;view.resize()}
 const old=g.stage,p=g.p
 if(active){
   t+=dt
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
   if(g.stage==='rising'&&(lift+=dt)>g.o.floor/3+.35)g.stage='hall'
   if(old!==g.stage){if(!g.onRoad&&view.quality!==1){view.quality=1;view.resize()}show()}
   if(now-lastSave>2000){saveGame();lastSave=now}
 }
 const path=g.target?route(p,g.target):[]
 hud(path)
 if(['counter','gate','lift','rising','hall'].includes(g.stage)){if(dirty)interior(view.ctx,g,t,scene)}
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
