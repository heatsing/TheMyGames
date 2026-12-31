import {soundEnabled,saveSound} from '../sound.js'
import {Study, clamp, layout, HOLD} from './physics.js'
import {scene} from './art.js'
import {roomAudio} from './sound.js'
import './style.css'

const stage=document.querySelector('.stage[data-i="7"]')
const view=stage.querySelector('.viewport')
const tools=stage.querySelector('.actions')
view.innerHTML=`
 <canvas class="smoke-room" tabindex="0" aria-label="Smoke Break. Hold the cigarette to draw, release to exhale, tap to flick ash." aria-describedby="smoke-guide"></canvas>
 <div class="smoke-tip" role="status"></div>
 <div class="rain-sketch" hidden>
   <button type="button" hidden>Clear sketch</button>
   <button type="button" aria-pressed="false">Window sketch</button>
 </div>
 <div class="smoke-card" hidden>
   <h2>Embers out</h2>
   <div id="smoke-guide">Turn on Rain to draw on the misted window. Window sketch pauses the room and keeps your lines until you clear them. In the room, hold the cigarette for one draw. Release to breathe out. Tap it to flick off the ash, or drag down to put it out. Swipe to move the smoke.
    <span>Hold Space and release for a breath. Press A to tap, the arrows to move smoke or Enter to put it out.</span>
   </div>
   <button type="button">Replay</button>
 </div>`
tools.innerHTML='<button type="button" title="Toggle all sounds" aria-pressed="true">Sound on</button><button type="button" title="Rain and window drawing" aria-pressed="false">Rain off</button><button type="button">Pause</button><button type="button" aria-label="How to play">?</button>'
const [sound,rainButton,pause,help]=tools.querySelectorAll('button')
const canvas=view.querySelector('canvas'),card=view.querySelector('.smoke-card')
const resume=card.querySelector('button'),tip=view.querySelector('.smoke-tip'),guide=card.querySelector('#smoke-guide')
let game=new Study(), paint, drag, last=null, paused=false, keys=false
let tipUntil=0,showedFlick=false,firstLift=true
const audio=roomAudio()
let enabled=soundEnabled(window.read?.('smoke.audio')!=='off'),rain=window.read?.('smoke.rain')==='on'
const sketchBar=view.querySelector('.rain-sketch')
const [erase,windowButton]=sketchBar.querySelectorAll('button')
const roomLabel=canvas.getAttribute('aria-label')
// A separate clock lets rain fall while the original room is frozen.
const sketch={time:0,inhale:0,exhale:0}
let full=false
function render(){paint?.(full?sketch:game,rain,full)}
function windowMode(active){
 release()
 full=active
 last=null
 tip.hidden=full||paused||game.finished
 erase.hidden=!full
 windowButton.textContent=full?'Back to room':'Window sketch'
 windowButton.setAttribute('aria-pressed',String(full))
 canvas.setAttribute('aria-label',full?'Misted window. Drag to draw.':roomLabel)
 canvas.style.cursor='crosshair'
 render()
}
windowButton.onclick=()=>{windowMode(!full);unlock();windowButton.blur()}
erase.onclick=()=>{paint?.clear(true);render();erase.blur()}
function suggest(message,seconds=7){
 tip.textContent=message
 tipUntil=game.time+seconds
 tip.classList.remove('faded')
}
function intro(){
 showedFlick=false;firstLift=true
 suggest(rain?'Draw on the misted window':'Turn on Rain to draw on the window',10)
}
intro()
function resize(){
 const w=view.clientWidth,h=view.clientHeight
 if(!w||!h)return
 const k=Math.min(devicePixelRatio||1,2,Math.sqrt(1750000/(w*h)))
 canvas.width=Math.round(w*k)
 canvas.height=Math.round(h*k)
 paint=scene(canvas,paint?.sketch())
 render()
}
new ResizeObserver(resize).observe(view)
resize()

function mix(){
 sketchBar.hidden=!rain||paused||game.stopped
 audio.setMuted(!enabled)
 audio.setRain(rain)
 audio.suspend(paused||document.hidden)
 sound.textContent=enabled?'Sound on':'Sound off'
 sound.setAttribute('aria-pressed',String(enabled))
 rainButton.textContent=rain?'Rain on':'Rain off'
 rainButton.setAttribute('aria-pressed',String(rain))
}
function unlock(){
 if(enabled&&!paused&&!document.hidden){
  if(!audio.unlock()){
   sound.textContent='No audio';sound.disabled=true
  }
  audio.update(full?sketch:game)
 }
}
mix()
sound.onclick=()=>{
 enabled=!enabled
 saveSound(enabled)
 window.save?.('smoke.audio',enabled?'on':'off')
 mix();unlock();sound.blur()
}
rainButton.onclick=()=>{
 rain=!rain
 if(!rain&&full)windowMode(false)
 paint?.clear()
 if(rain)suggest('Draw on the misted window',6)
 else tipUntil=0
 paint?.(game,rain)
 window.save?.('smoke.rain',rain?'on':'off')
 mix();unlock();rainButton.blur()
}
function release(){
 drag=null;keys=false;game.release(true)
}
function panel(state){
 release()
 paused=state==='pause'||state==='guide'
 tip.hidden=!!state||full
 card.hidden=!state
 card.querySelector('h2').textContent=paused?(state==='guide'?'How to play':'Paused'):'Embers out'
 guide.hidden=state!=='guide'
 pause.textContent=paused?'Resume':'Pause'
 resume.textContent=game.finished?'Replay':'Resume'
 help.hidden=pause.hidden=game.finished
 last=null;mix()
 if(state)resume.focus({preventScroll:true})
 else{canvas.focus({preventScroll:true});unlock()}
}
function toggle(){
 if(game.finished){game=new Study();paint?.clear();intro();panel('')}
 else panel(paused?'':'pause')
}
pause.onclick=resume.onclick=toggle
help.onclick=()=>panel('guide')
function rest(){
 if(!paused&&!game.finished&&(full||game.started||drag||keys))panel('pause')
 else{last=null;release();mix()}
}
window.addEventListener('blur',rest)
document.addEventListener('visibilitychange',()=>{if(document.hidden)rest();else{last=null;mix()}})

function point(e){
 const b=canvas.getBoundingClientRect(),{ox,oy,scale}=layout(b.width,b.height)
 return {x:(e.clientX-b.left-ox)/scale,y:(e.clientY-b.top-oy)/scale,scale}
}
function flick(){
 window.markPlayed?.()
 game.tap()
 audio.update(game)
 tipUntil=0
}
function snuff(){
 window.markPlayed?.()
 game.extinguish()
 tipUntil=0;release();audio.update(game)
}
function finish(){
 game.release()
 audio.update(game)
 if(!showedFlick&&game.started){
  showedFlick=true
  suggest('Tap to flick the ash · Drag down to put it out',5)
 }else tipUntil=0
}
function begin(){
 // A late frame may include time from before the finger touched the screen.
 last=performance.now()
 game.begin()
 window.markPlayed?.()
 if(firstLift)suggest('Release to exhale',3)
 else tipUntil=0
}
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointerdown',e=>{
 if(drag||keys||paused||game.stopped||e.button!==0)return
 const {x,y,scale}=point(e)
 canvas.setPointerCapture(e.pointerId)
 const stick=!full&&game.hit(x,y,Math.max(35,21/scale))
 drag={id:e.pointerId,start:e.timeStamp,stick,origin:y,x,y,last:e.timeStamp,threshold:clamp(68/scale,65,138),down:false}
 unlock()
 if(stick)begin()
 else if(rain&&paint?.wipe(x,y,x,y,full)){
  window.markPlayed?.();tipUntil=0
 }else if(!game.started)suggest('Hold the cigarette to draw · Tap it to flick ash',5)
})
canvas.addEventListener('pointermove',e=>{
 if(paused||game.stopped)return
 const {x,y,scale}=point(e)
 if(!drag){
  canvas.style.cursor=!full&&game.hit(x,y,Math.max(35,21/scale))?'grab':'crosshair'
  return
 }
 if(e.pointerId!==drag.id)return
 if(drag.stick){
  const travel=(y-drag.origin)/drag.threshold
  if(travel>.27&&!drag.down){
   drag.down=true;game.release(true)
   suggest('Drag down into the tray',2)
  }
  if(drag.down)game.pull=clamp(travel,0,1)
  if(travel>=1)snuff()
 }else{
  const dt=Math.max(12,e.timeStamp-drag.last)*.001
  window.markPlayed?.()
  if(rain)paint?.wipe(drag.x,drag.y,x,y,full)
  if(!full)game.blow(x,y,(x-drag.x)/dt,(y-drag.y)/dt)
 }
 if(drag){drag.x=x;drag.y=y;drag.last=e.timeStamp}
})
canvas.addEventListener('pointerup',e=>{
 if(e.pointerId!==drag?.id)return
 if(drag.stick){
  if(point(e).y-drag.origin>=drag.threshold){snuff();return}
  if(!drag.down&&last!==null){
   const now=performance.now()
   game.step((now-last)/1000)
   last=now
  }
  if(drag.down){game.release(true);tipUntil=0}
  else if(game.drawTime<=HOLD&&e.timeStamp-drag.start<330){
   game.release(true);flick()
  }else finish()
 }
 drag=null
})
for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
 if(drag?.id===e.pointerId)release()
})
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
 if(e.key==='Escape'&&!e.repeat&&!game.finished){toggle();return}
 if(full||game.stopped||paused||drag||e.target.closest('a,button'))return
 const arrows={ArrowUp:[0,-810],ArrowDown:[0,810],ArrowLeft:[-810,0],ArrowRight:[810,0]}
 if(Object.hasOwn(arrows,e.key)){
  if(!e.repeat)window.markPlayed?.()
  game.blow(game.stick.ex,-130,...arrows[e.key])
 }else if(e.code==='Space'){
  if(!e.repeat&&!keys){unlock();keys=true;begin()}
 }else if(e.key==='Enter'&&!e.repeat){unlock();snuff()}
 else if(e.key.toLowerCase()==='a'&&!e.repeat&&!keys){unlock();flick()}
 else return
 e.preventDefault()
})
window.addEventListener('keyup',e=>{
 if(e.code==='Space'&&keys){keys=false;finish()}
})
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||paused||!paint||game.finished||last!==null&&now-last<1000/35)return
 const dt=last===null?1/60:(now-last)/1000
 last=now
 if(full){sketch.time+=dt;render();return}
 game.step(dt)
 if(game.stopped)sketchBar.hidden=true
 if(game.inhale)firstLift=false
 if(game.held&&game.spent&&tip.textContent==='Release to exhale')tipUntil=0
 audio.update(game);paint(game,rain)
 tip.classList.toggle('faded',game.time>=tipUntil||game.stopped)
 if(game.finished)panel('end')
}
requestAnimationFrame(frame)
