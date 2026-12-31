import {soundEnabled,saveSound} from '../sound.js'
import {Night,smooth,tasks} from './logic.js'
import {makeRoom} from './room.js'
import {drawSleeper} from './sleeper.js'
import {layout,hit,props} from './props.js'
import {QuietAudio} from './sound.js'
import './style.css'

const $=s=>document.querySelector(s)
$('.actions').innerHTML=`
  <span id="quiet-task" role="status"></span>
  <button type="button" id="quiet-sound"></button>
  <button type="button" id="quiet-pause" aria-label="Pause" title="Pause">
    <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 6v12M16 6v12" stroke-width="4"/></svg>
  </button>`
$('.viewport').innerHTML=`
  <div id="quiet-game">
    <canvas id="quiet-scene" tabindex="0" role="application" aria-label="Don’t wake your roommate. Drag slowly in the direction of the arrow, or hold Space. Stop when he stirs. Press Escape to pause."></canvas>
    <div id="quiet-watch" hidden><span></span><i role="meter" aria-label="Alertness" aria-valuemin="0" aria-valuemax="100"></i></div>
    <div id="quiet-grip" aria-hidden="true">
      <svg viewBox="-20 -20 88 40"><circle cx="0" cy="0" r="14"/>
        <path d="M23 0H52M40 -11L52 0L40 11"/><path d="M23 0H52M40 -11L52 0L40 11"/>
      </svg>
    </div>
    <div id="quiet-panel" hidden></div>
  </div>`
const game=$('#quiet-game'),canvas=$('#quiet-scene'),ctx=canvas.getContext('2d',{alpha:false})
const audioButton=$('#quiet-sound'),pauseButton=$('#quiet-pause'),grip=$('#quiet-grip')
const panel=$('#quiet-panel'),task=$('#quiet-task'),audio=new QuietAudio(),room=makeRoom()
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const watch=$('#quiet-watch'),cue=$('#quiet-watch span'),alertness=$('#quiet-watch i')
let g=new Night(Math.random,true),w=0,h=0,dpr,L
let sound=soundEnabled(window.read('quiet-muted')!==true)
let last=0,frameId,pointer,key,slow=false,miss=-10,arrive=-10
const arrows=['ArrowRight','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ArrowRight','ArrowUp']

function soundIcon(){
  const label=sound?'Mute':'Enable sound'
  audioButton.title=label
  audioButton.setAttribute('aria-label',label)
  audioButton.innerHTML=`<svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M3 9h4l5-4v14l-5-4H3z"/>
    <path d="${sound?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6M22 9l-6 6'}"/></svg>`
}
function wakeAudio(){if(sound)audio.wake()}
audioButton.onclick=()=>{
  sound=!sound
  window.save('quiet-muted',!sound);saveSound(sound)
  if(!sound)audio.mute()
  else if(g.state!=='paused'&&g.state!=='ended')wakeAudio()
  soundIcon();audioButton.blur()
}
function clear(){
  pointer=key=null
  canvas.classList.remove('dragging')
  slow=false
  canvas.style.cursor='grab'
}
function sync(){
  game.dataset.state=g.state
  game.dataset.task=g.task
  task.textContent=(g.index+1)+'/'+g.route.length+' · '+tasks[g.task]
  watch.hidden=g.state!=='playing'&&g.state!=='between'
  pauseButton.disabled=!['playing','between'].includes(g.state)
  panel.hidden=g.state!=='paused'&&g.state!=='ended'
  if(panel.hidden)panel.replaceChildren()
}
function pause(){
  audio.mute()
  clear()
  if(g.state!=='playing'&&g.state!=='between')return
  g.pause()
  sync()
  panel.innerHTML=`<section><h2>Paused</h2>
    <p>Drag slowly. His snores can cover your noise. If he stirs, let go and wait.</p>
    <p>Hold Space to move. Add Shift to slow down. Release between actions.</p>
    <button id="quiet-resume">Resume</button></section>`
  $('#quiet-resume').onclick=resume
  $('#quiet-resume').focus({preventScroll:true})
  draw()
}
function resume(){
  wakeAudio()
  g.resume();sync()
  canvas.focus({preventScroll:true})
  last=performance.now()
}
function end(){
  clear();sync()
  const full=g.route.length===6,bestKey=full?'quiet-best-six':'quiet-best'
  const score=g.score,record=Number(window.read(bestKey))||0
  if(score>record)window.save(bestKey,score)
  const quotes=['“Are you eating my chips?”','“Was that a soda?”','“Just pick it up!”','“Where are you going?”','“Who sets a 2 AM alarm?”','“Those are MY keys!”']
  const title=g.won?'Silent getaway!':quotes[g.stage]
  const result=g.won?
    `<strong>${score} pts</strong><p>${g.elapsed.toFixed(1)}s · Best ${Math.max(record,score)}</p>`:
    `<p>${g.index} of ${g.route.length} done · ${g.stage===0?'Tear slowly while he snores.':'Let go when he stirs.'}</p>`
  panel.innerHTML=`<section aria-live="polite"><h2>${title}</h2>${result}
    <button id="quiet-replay">${g.won?'Play again':'Try again'}</button>
    <button id="quiet-switch">${full?'Quick run · 4 tasks':'Full night · 6 tasks'}</button></section>`
  const replay=$('#quiet-replay')
  function retry(extended){
    audio.mute();wakeAudio()
    g=new Night(Math.random,extended)
    miss=arrive=-10
    last=performance.now()
    sync();draw()
    canvas.focus({preventScroll:true})
  }
  replay.onclick=()=>retry(full)
  $('#quiet-switch').onclick=()=>retry(!full)
  replay.focus({preventScroll:true})
}
function draw(){
  if(!w||!h)return
  L=layout(w,h,g)
  const {bed}=L
  ctx.setTransform(dpr,0,0,dpr,0,0)
  room(ctx,w,h,bed,g.t,g.awake)
  ctx.save()
  ctx.translate(bed.x,bed.y)
  ctx.scale(bed.w/800,bed.w/800)
  drawSleeper(ctx,g)
  ctx.restore()
  if(!watch.hidden){
    if(cue.textContent!==g.sleepCue)cue.textContent=g.sleepCue
    const value=String(Math.round(g.alert*100))
    if(alertness.getAttribute('aria-valuenow')!==value){
      alertness.setAttribute('aria-valuenow',value)
      alertness.style.setProperty('--noise',value+'%')
    }
    watch.classList.toggle('danger',g.alert>=.72)
    watch.classList.toggle('safe',g.sleepCue==='Snoring')
  }
  const entrance=motion.matches?0:1-smooth((g.t-arrive)/.38)
  ctx.save()
  if(g.stage===3)ctx.translate(entrance*w*.56,0)
  else if(g.stage===2)ctx.translate(entrance*w,0)
  props(ctx,w,h,g,L,!!(pointer||key),entrance)
  ctx.restore()
  const reveal=g.active&&!pointer&&!key&&entrance<.05&&g.speed<.1
  grip.hidden=!reveal
  if(reveal){
    const angle=Math.atan2(L.dy,L.dx)
    const scale=Math.min(1.1,Math.max(.74,L.s))
    const x=Math.max(L.dx<0?64*scale:16,Math.min(w-(L.dx>0?64*scale:16),L.x))
    const y=Math.max(16,Math.min(h-16,L.y))
    grip.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'rad) scale('+scale+')'
    grip.classList.toggle('pulse',g.t-miss<1.1)
  }
}
function resize(){
  w=game.clientWidth;h=game.clientHeight
  if(!w||!h)return
  dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2600000/(w*h)))
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
  if(pointer)clear()
  draw()
}
function start(){
  wakeAudio()
  canvas.classList.toggle('dragging',!!pointer)
  canvas.focus({preventScroll:true})
  if(g.state==='ready'){g.start();sync()}
  audio.click(g.stage)
}
function local(e){
  const rect=canvas.getBoundingClientRect()
  return {x:e.clientX-rect.left,y:e.clientY-rect.top}
}
canvas.onpointerdown=e=>{
  if(e.button!==0||pointer||key||!g.active)return
  e.preventDefault()
  const {x,y}=local(e)
  if(!hit(w,h,g,L,x,y)){wakeAudio();miss=g.t;return}
  canvas.setPointerCapture(e.pointerId)
  pointer={id:e.pointerId,x,y,from:g.target,dx:L.dx,dy:L.dy,stop:g.stop}
  canvas.style.cursor='grabbing'
  start()
}
function drag(e){
  if(!pointer||pointer.id!==e.pointerId)return
  const a=pointer,{x,y}=local(e)
  const movement=a.dx?(x-a.x)/a.dx:(y-a.y)/a.dy
  // A fingertip can land a couple of CSS pixels short of the drawn stop.
  const goal=a.from+movement
  g.move(movement>0&&(a.stop-goal)*Math.abs(a.dx||a.dy)<3?a.stop:Math.min(a.stop,goal))
}
canvas.onpointermove=e=>{
  if(!pointer&&g.active){
    const {x,y}=local(e)
    canvas.style.cursor=hit(w,h,g,L,x,y)?'grab':'default'
  }else drag(e)
}
canvas.onpointerup=e=>{
  if(e.pointerId!==pointer?.id)return
  drag(e)
  if(g.target-pointer.from<.015)miss=g.t
  clear()
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId===pointer?.id)clear()
}
canvas.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||$('dialog[open]'))return
  if(e.code==='Escape'&&!e.repeat){
    if(g.state==='paused')resume()
    else pause()
    return
  }
  if(e.key==='Shift'){slow=true;return}
  if(e.target.closest('button,a,input,textarea,select'))return
  if(e.code!=='Space'&&e.code!==arrows[g.task])return
  e.preventDefault()
  if(!g.active||e.repeat||pointer||key)return
  key=e.code
  slow=e.shiftKey
  start()
})
window.addEventListener('keyup',e=>{
  if(e.code===key)key=null
  if(e.key==='Shift')slow=false
})
pauseButton.onclick=pause
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
$('[data-feedback-open]')?.addEventListener('click',pause)
function frame(now){
  const dt=Math.max(0,Math.min(.1,(now-last)/1000))
  if(!document.hidden&&g.state!=='ended'&&g.state!=='paused'&&(dt>=1/30||g.state!=='ready')){
    last=now
    if(key&&g.active)g.move(g.target+dt*(slow?.29:.77))
    if(g.stage===0&&g.progress===0&&g.target>0)window.markPlayed?.()
    const before=g.state
    for(const event of g.advance(dt)){
      if(event==='snap'){audio.snap(g.stage);continue}
      clear()
      if(event==='caught'||event==='escaped')audio.finish(event==='escaped')
      if(event==='next')arrive=g.t
      sync()
    }
    audio.update(dt,g)
    if(before!=='ended'&&g.state==='ended')end()
    draw()
  }
  frameId=requestAnimationFrame(frame)
}
const observer=new ResizeObserver(resize)
observer.observe(game)
window.addEventListener('pagehide',e=>{
  pause()
  if(e.persisted)return
  observer.disconnect();cancelAnimationFrame(frameId);audio.dispose()
})
sync();soundIcon();resize()
frameId=requestAnimationFrame(frame)
