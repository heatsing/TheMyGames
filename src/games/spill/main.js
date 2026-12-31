import {soundEnabled,saveSound} from '../sound.js'
import './style.css'
import {Delivery,clamp,orders,paceAt,skidSpeed} from './logic.js'
import {makeBowl} from './bowl.js'
import {ServiceAudio} from './sound.js'
import {restaurant} from './world.js'
import {flatRoom} from './fallback.js'

const $=s=>document.querySelector(s)
$('.actions').innerHTML=`
  <span id="spill-route"></span>
  <button id="spill-audio" type="button"></button>
  <button id="spill-pause" type="button" title="Pause" aria-label="Pause">
    <svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12" stroke-width="4"/></svg>
  </button>`
$('.viewport').innerHTML=`
  <div id="spill-game" tabindex="0" role="application" aria-label="Carry ramen to the end of the aisle. Hold to walk, slide sideways to steer. Or hold Space and steer with the arrow keys. Escape to pause.">
    <canvas id="spill-room"></canvas><canvas id="spill-bowl"></canvas>
    <div id="spill-hint">Hold to walk · Slide to steer · Let go to stop</div>
    <div id="spill-status" hidden>
      <div id="spill-meter"><span></span><i></i><b id="spill-pace"></b></div>
      <div id="spill-warning" role="status"></div>
    </div>
    <div id="spill-panel" hidden></div>
  </div>`
const game=$('#spill-game'),panel=$('#spill-panel'),pauseButton=$('#spill-pause')
const soundButton=$('#spill-audio'),route=$('#spill-route'),hint=$('#spill-hint')
const meter=$('#spill-meter'),amount=meter.querySelector('span'),warning=$('#spill-warning')
const pace=$('#spill-pace')
const bowl=makeBowl($('#spill-bowl')),audio=new ServiceAudio()
let sound=soundEnabled(window.read('spill-muted')!==true)
let g,world,state,aim=0,pointer=null,clock=0,previous=0,frameId,arrived=0
const keys=new Set()
function fallback(){
  const old=$('#spill-room'),fresh=document.createElement('canvas')
  fresh.id=old.id
  old.replaceWith(fresh)
  world?.dispose()
  world=flatRoom(fresh)
  game.dataset.renderer='2d'
}
const surface=$('#spill-room')
try{
  const context=surface.getContext('webgl2',{antialias:true,alpha:false})
  if(!context)fallback()
  else{
    world=restaurant(surface,context)
    game.dataset.renderer='3d'
    surface.addEventListener('webglcontextlost',()=>{pause();fallback();resize()},{once:true})
  }
}catch{fallback()}
function soundIcon(){
  const label=sound?'Mute':'Unmute'
  soundButton.title=label
  soundButton.setAttribute('aria-label',label)
  soundButton.innerHTML=`<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/>
    <path d="${sound?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6M22 9l-6 6'}"/></svg>`
}
function clear(){
  pointer=null;keys.clear()
}
function setState(next){
  state=game.dataset.state=next
  game.dataset.order=g.index+1
  hint.hidden=state!=='ready'
  $('#spill-status').hidden=state!=='playing'
  pauseButton.disabled=state!=='playing'
  panel.hidden=state!=='paused'&&state!=='ended'
  if(!panel.hidden)clear()
  else panel.replaceChildren()
}
function reset(index){
  g=new Delivery(index);aim=0;arrived=0
  clear();bowl.reset()
  setState('ready')
  draw()
}
function start(){
  if(state==='ready')window.markPlayed?.()
  if(state==='ready'||state==='paused'){
    previous=performance.now()
    setState('playing')
  }
  if(sound)audio.wake()
  game.focus({preventScroll:true})
}
function pause(){
  audio.mute()
  if(state!=='playing')return
  setState('paused')
  panel.innerHTML=`<section><h2>Paused</h2>
    <p>Keep at least 60% of the broth. Slide sideways to steer, up to rush or down to tiptoe across puddles. Release to stop.</p>
    <p>Keyboard · Space to walk, ← → to steer, Shift to rush, ↓ to tiptoe.</p>
    <button id="spill-resume">Resume</button></section>`
  $('#spill-resume').onclick=start
  $('#spill-resume').focus()
}
function finish(){
  setState('ended')
  audio.done(g.served)
  const bestKey='spill-best-'+g.index
  const best=Math.max(g.score,Number(window.read(bestKey))||0)
  if(g.served)window.save(bestKey,best)
  const last=g.index===orders-1
  const title=g.served?(last?'Shift complete!':g.soup===1?'Not a drop!':'Served!'):'Refill, please!'
  panel.innerHTML=`<section aria-live="polite"><h2>${title}</h2>
    <strong>${g.score} pts</strong>
    <p>${Math.floor(g.soup*100)}% left · ${g.time.toFixed(1)}s · ${g.hits} ${g.hits===1?'bump':'bumps'} · ${g.slips} ${g.slips===1?'slip':'slips'}<br>
    ${g.served?'Best for this order · '+best:'Keep at least 60% to serve.<br>'+(g.slips?'Tiptoe across the blue puddles.':'Release to let people pass.')}</p>
    <button id="spill-again">${g.served?last?'New shift':'Next order':'Try again'}</button>
    ${g.served?'<button id="spill-retry">Replay this order</button>':''}</section>`
  $('#spill-again').onclick=()=>{reset(g.served?(g.index+1)%orders:g.index);game.focus()}
  if(g.served)$('#spill-retry').onclick=()=>{reset(g.index);game.focus()}
  $('#spill-again').focus()
}
function draw(lost=0){
  const serve=g.served?1-(1-Math.min(1,arrived/.84))**3:0
  world.draw(g,clock,serve)
  bowl.draw(g,clock,lost,serve)
  const label='Order '+(g.index+1)+'/'+orders+' · '+Math.ceil(g.length-g.y)+' m'
  if(route.textContent!==label)route.textContent=label
  const percent=Math.floor(g.soup*100)
  if(amount.textContent!==percent+'% broth'){
    amount.textContent=percent+'% broth'
    meter.style.setProperty('--full',percent+'%')
    meter.classList.toggle('low',percent<60)
  }
  const current=g.pace
  if(pace.textContent!==current)pace.textContent=current
  pace.classList.toggle('careful',g.speed<skidSpeed&&!g.sliding&&!g.stun)
  const text=g.over?'':g.sliding?'Whoa!':g.wetAhead?(g.speed<skidSpeed?'Wet floor · Easy does it':pointer?'Wet floor · Slide down to slow':'Wet floor · Hold ↓ to slow'):''
  if(warning.textContent!==text)warning.textContent=text
}
function resize(){
  const w=game.clientWidth,h=game.clientHeight
  if(!w||!h)return
  const dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(1800000/(w*h)))
  world.resize(w,h,dpr);bowl.resize(w,h,dpr)
  if(g)draw()
}
function frame(now){
  const dt=clamp((now-previous)/1000,0,.1)
  if(state==='playing'||state==='ready'&&dt>=1/24){
    previous=now;clock+=dt
    let lost=0
    if(g.over)arrived+=dt
    else if(state==='playing'){
      const axis=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
      if(axis)aim=clamp(aim+axis*dt*2.4,-1.16,1.16)
      const held=pointer||keys.has('Space')||keys.has('ArrowUp')||keys.has('KeyW')
      const slow=keys.has('ArrowDown')||keys.has('KeyS')
      const rush=keys.has('ShiftLeft')||keys.has('ShiftRight')
      const speed=slow?1.05:held?(rush?3.1:pointer?.speed??1.85):0
      const stride=Math.floor(g.stride)
      const event=g.advance(dt,aim,speed)
      lost=event.lost
      if(event.meow)audio.bump('cat')
      if(event.stood)audio.chair()
      if(event.slipped)audio.skid()
      if(event.bump)audio.bump(event.bump)
      if(lost)audio.spill(lost*8)
      if(Math.floor(g.stride)!==stride)audio.step(g.vy)
    }
    draw(lost)
    if(g.over&&arrived>=(g.served?1.15:.4))finish()
  }else if(!panel.hidden)previous=now
  frameId=requestAnimationFrame(frame)
}
game.onpointerdown=e=>{
  if(e.button!==0||pointer||!panel.hidden||panel.contains(e.target))return
  e.preventDefault()
  game.setPointerCapture(e.pointerId)
  const {top,height}=game.getBoundingClientRect(),y=e.clientY-top
  pointer={id:e.pointerId,x:e.clientX,top,y,height,speed:paceAt(y,y,height)}
  start()
}
game.onpointermove=e=>{
  if(e.pointerId!==pointer?.id)return
  aim=clamp(aim+(e.clientX-pointer.x)*3.35/Math.min(game.clientWidth,650),-1.16,1.16)
  pointer.x=e.clientX
  pointer.speed=paceAt(pointer.y,e.clientY-pointer.top,pointer.height)
}
game.onpointerup=game.onpointercancel=game.onlostpointercapture=e=>{
  if(pointer?.id===e.pointerId)pointer=null
}
game.oncontextmenu=e=>e.preventDefault()
const controls=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||$('dialog[open]'))return
  if(e.code==='Escape'&&!e.repeat){
    if(state==='paused')start()
    else pause()
    return
  }
  if(!controls.includes(e.code)||!panel.hidden||e.target.closest('button,a,input,textarea,select'))return
  if(!e.code.startsWith('Shift'))e.preventDefault()
  if(e.repeat)return
  keys.add(e.code)
  if(!e.code.startsWith('Shift'))start()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
pauseButton.onclick=pause
soundButton.onclick=()=>{
  sound=!sound
  window.save('spill-muted',!sound);saveSound(sound)
  if(!sound)audio.mute()
  else if(state==='playing')audio.wake()
  soundIcon();soundButton.blur()
}
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
$('[data-feedback-open]')?.addEventListener('click',pause)
const observer=new ResizeObserver(resize)
window.addEventListener('pagehide',e=>{
  pause()
  if(e.persisted)return
  cancelAnimationFrame(frameId);observer.disconnect();audio.dispose();world.dispose()
})
soundIcon();resize();reset(0)
observer.observe(game)
frameId=requestAnimationFrame(frame)
