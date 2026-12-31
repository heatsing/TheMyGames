import {soundEnabled,saveSound} from '../sound.js'
import {Flight,clamp,deg,minimumPower,recordGap,repeatPull,validPull} from './logic.js'
import {layout,Scene} from './scene.js'
import {FlightAudio} from './sound.js'
import './style.css'

const $=s=>document.querySelector(s)
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
$('.actions').innerHTML=`
  <span id="hen-best" aria-label="Personal best" title="Personal best">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 4H2c0 5 2 8 6 8m10-8h4c0 5-2 8-6 8M12 15v5m-5 1h10"/><path fill="currentColor" d="M6 3H18c0 8-2 12-6 12S6 11 6 3Z"/></svg>
    <span></span>
  </span>
  <button type="button" id="hen-sound"></button>
  <button type="button" id="hen-pause" aria-label="Pause" title="Pause">${icon('M8 5v14M16 5v14')}</button>`
$('.viewport').innerHTML=`
<div id="hen-game">
  <canvas id="hen-scene" tabindex="0" role="application" aria-label="Angry Chicken. Drag back and down, then release. Or hold Space to pull and release it to launch. Up and Down adjust the angle. Escape pauses."></canvas>
  <div id="hen-pull" hidden><span></span><i></i></div>
  <div id="hen-distance" aria-hidden="true" hidden><span>0</span><small>m</small><div id="hen-gap" hidden></div></div>
  <button type="button" id="hen-record-pull" title="Use your best power and angle with fresh wind" hidden></button>
  <section id="hen-end" aria-live="polite" hidden>
    <div id="hen-ribbon"></div>
    <h2><span></span><small>m</small></h2>
    <div id="hen-summary"></div>
    <div class="hen-row">
      <button id="hen-again" type="button">${icon('M4 10a8 8 0 1 1 1 7 M4 4v6h6')}Fly again</button>
      <button id="hen-repeat" type="button" title="Same power and angle, a new flight">Same pull</button>
      <button id="hen-copy" type="button" aria-label="Copy score" title="Copy score">${icon('M10 8h10v13H10zM6 16H4V3h11v2')}</button>
    </div>
    <span id="hen-copy-note" role="status"></span>
  </section>
  <div id="hen-cover" hidden><section>
    <h2>Paused</h2>
    <p>Pull back and down, then let go. Your chicken takes it from there!</p>
    <p>Hold Space to pull. Aim with ↑ and ↓. Release Space to fly.</p>
    <button type="button" id="hen-resume">Resume</button>
  </section></div>
</div>`
const app=$('#hen-game'),canvas=$('#hen-scene'),c=canvas.getContext('2d',{alpha:false})
const sound=$('#hen-sound'),pauseBtn=$('#hen-pause'),cover=$('#hen-cover'),again=$('#hen-again')
const result=$('#hen-end'),counter=$('#hen-distance'),digits=$('#hen-distance span')
const meter=$('#hen-pull'),powerText=$('#hen-pull span'),gap=$('#hen-gap')
const audio=new FlightAudio(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let g=new Flight(),scene=new Scene(),muted=!soundEnabled(read('chicken-muted')!==true)
let best=Number(read('chicken-best'))||0,record=false,paused=false,drag=null,charging=false
let target=best,shortPull=0
let saved=read('chicken-best-pull')
const bestPull=$('#hen-record-pull')
let width=0,height=0,dpr=1,last=0,raf,angle=g.angle,beat=0,previous=-1
const arrows=new Set()
function updateBest(){
  $('#hen-best span').textContent=best+' m'
  $('#hen-best').hidden=best===0
  if(!validPull(saved,best))saved=null
  if(saved)bestPull.textContent='Fly best pull · '+Math.round(saved.power*100)+'% · '+Math.round(saved.angle/deg)+'°'
}
function speaker(){
  const label=muted?'Enable sound':'Mute'
  sound.setAttribute('aria-label',label);sound.title=label
  sound.innerHTML=icon('M3 9h4l5-4v14l-5-4H3z '+(muted?'M16 9l6 6M22 9l-6 6':'M16 9q3 3 0 6M19 6q6 6 0 12'))
}
const settings=()=>Math.round(g.power*100)+'% power · '+Math.round(g.angle/deg)+'°'
function drawMeter(state){
  const hint=state==='ready'&&shortPull>g.clock
  const hidden=state!=='aim'&&!hint
  if(meter.hidden!==hidden)meter.hidden=hidden
  if(hidden)return
  const low=hint||g.power<minimumPower
  const text=low?'Drag left and down to launch':settings()
  if(powerText.textContent!==text)powerText.textContent=text
  meter.classList.toggle('hen-low',low)
  meter.style.setProperty('--pull',g.power)
}
function wake(){if(!muted)audio.wake()}
sound.onclick=()=>{
  muted=!muted
  save('chicken-muted',muted);saveSound(!muted)
  if(muted)audio.mute()
  else if(!paused)wake()
  speaker();sound.blur()
}
function draw(){
  if(!width||!height)return
  c.setTransform(dpr,0,0,dpr,0,0)
  scene.paint(c,width,height,g,best,reduced.matches)
  const state=paused?'paused':g.state
  if(app.dataset.state!==state){
    app.dataset.state=state
    counter.hidden=!['fly','tumble'].includes(state)
    pauseBtn.disabled=paused||g.state==='landed'
    bestPull.hidden=!saved||!(state==='ready'||state==='landed'&&(saved.power!==g.power||saved.angle!==g.angle))
  }
  drawMeter(state)
  if(g.score!==previous){
    digits.textContent=g.score;previous=g.score
    gap.hidden=!target
    gap.textContent=recordGap(g.score,target)
    gap.classList.toggle('hen-ahead',g.score>target)
  }
}
function reset(next=new Flight()){
  g=next
  target=best;shortPull=0;previous=-1
  scene=new Scene()
  charging=false;drag=null;beat=0;record=false
  result.hidden=true;$('#hen-copy-note').textContent=''
  arrows.clear()
  last=performance.now()
  draw();canvas.focus({preventScroll:true})
}
function finish(){
  $('#hen-ribbon').textContent=record?'New best!':'Distance'
  $('#hen-end h2 span').textContent=g.score
  $('#hen-summary').textContent=[settings(),recordGap(g.score,target)].filter(Boolean).join('  ·  ')
  result.hidden=false
  audio.end(record)
  if(canvas.matches(':focus-visible'))again.focus({preventScroll:true})
}
again.onclick=()=>reset()
bestPull.onclick=()=>{
  if(!saved||paused||drag||charging||!['ready','landed'].includes(g.state))return
  const next=new Flight()
  next.aim(saved.power,saved.angle)
  wake();reset(next);release()
}
$('#hen-repeat').onclick=()=>{
  const next=repeatPull(g)
  if(!next)return
  wake()
  reset(next);release()
}
$('#hen-copy').onclick=async()=>{
  const share='I flew '+g.score+' m in Angry Chicken! '+location.origin+location.pathname
  const round=g
  try{
    await navigator.clipboard.writeText(share)
    if(round===g)$('#hen-copy-note').textContent='Score copied!'
  }catch{
    if(round===g)$('#hen-copy-note').textContent=share
  }
}
function cancelPull(){
  drag=null;charging=false;arrows.clear()
  g.cancel()
}
function pause(){
  if(paused)return
  audio.mute()
  if(g.state==='landed')return
  cancelPull()
  paused=true
  cover.hidden=false
  draw()
  if(!$('dialog[open]'))$('#hen-resume').focus({preventScroll:true})
}
function resume(){
  if(!paused)return
  wake()
  cover.hidden=true
  paused=false
  last=performance.now()
  draw()
  canvas.focus({preventScroll:true})
}
pauseBtn.onclick=pause
$('#hen-resume').onclick=resume
function resize(){
  const w=app.clientWidth,h=app.clientHeight
  if(!w||!h)return
  if(drag&&(width!==w||height!==h))cancelPull()
  width=w;height=h
  dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(3100000/(w*h)))
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr)
  draw()
}
function release(){
  charging=false;drag=null
  if(g.release()){
    angle=g.angle;shortPull=0
    window.markPlayed?.();audio.launch(g.power)
  }else shortPull=g.clock+1.45
  draw()
}
canvas.onpointerdown=e=>{
  if(e.button!==0||drag||charging||paused||!e.isPrimary)return
  if(g.state==='landed')reset()
  if(!g.active)return
  e.preventDefault()
  canvas.focus({preventScroll:true})
  wake();audio.grab()
  canvas.setPointerCapture(e.pointerId)
  // A relative pull works from anywhere on the scene, even with a thumb covering the sling.
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,distance:layout(width,height).pull}
  g.aim(0,angle)
}
function aim(e){
  if(!drag||drag.id!==e.pointerId)return
  const dx=Math.max(0,drag.x-e.clientX),dy=Math.max(0,e.clientY-drag.y)
  g.aim(Math.hypot(dx,dy)/drag.distance,dx||dy?Math.atan2(dy,dx):angle)
}
canvas.onpointermove=aim
canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  aim(e);release()
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
  if(drag?.id===e.pointerId)cancelPull()
}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||$('dialog[open]'))return
  if(e.code==='Escape'&&!e.repeat){
    if(paused)resume()
    else if(g.state==='aim')cancelPull()
    else if(g.state!=='landed')pause()
    return
  }
  if(paused||drag||e.target.closest('input,textarea,select,a'))return
  if(g.state==='landed'&&(e.code==='KeyR'||(e.code==='Space'&&!e.target.closest('button')))){
    e.preventDefault()
    if(!e.repeat)reset()
    return
  }
  if(!g.active||e.target.closest('button'))return
  if(e.code==='ArrowUp'||e.code==='ArrowDown'){
    e.preventDefault();arrows.add(e.code)
  }else if(e.code==='Space'){
    e.preventDefault()
    if(charging||e.repeat)return
    wake();audio.grab()
    charging=true;g.aim(.1,angle)
  }
})
window.addEventListener('keyup',e=>{
  arrows.delete(e.code)
  if(e.code==='Space'&&charging){e.preventDefault();release()}
})
function frame(now){
  const dt=clamp((now-last)/1000,0,.1)
  const idle=g.state==='ready'||g.state==='landed'
  if(!paused&&!document.hidden&&(!idle||dt>=1/32)){
    last=now
    if(g.active&&!drag){
      angle=clamp(angle+dt*55*deg*(Number(arrows.has('ArrowUp'))-Number(arrows.has('ArrowDown'))),4*deg,83*deg)
      if(charging)g.aim(g.power+dt*.91,angle)
    }
    for(const event of g.advance(dt)){
      if(event==='impact'){
        record=g.score>best
        if(record||(!saved&&g.score>0&&g.score===best)){
          best=g.score
          saved={score:best,power:g.power,angle:g.angle}
          save('chicken-best',best);save('chicken-best-pull',saved);updateBest()
        }
        audio.impact(g.impact)
      }else if(event==='end')finish()
      else audio.event(event)
    }
    if(g.state==='fly'){
      beat-=dt
      if(beat<=0){
        if(!['glide','dive'].includes(g.mode))audio.flap()
        beat=g.mode==='boost'?.19:.4
      }
    }
    audio.update(dt,{state:g.state,pull:g.power,speed:g.speed,height:g.y})
    draw()
  }
  raf=requestAnimationFrame(frame)
}
const observer=new ResizeObserver(resize)
observer.observe(app)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
$('[data-feedback-open]')?.addEventListener('click',pause)
window.addEventListener('pagehide',e=>{
  pause()
  if(e.persisted)return
  cancelAnimationFrame(raf);observer.disconnect();audio.dispose()
})
speaker();updateBest();resize()
document.fonts.ready.then(draw)
raf=requestAnimationFrame(frame)
