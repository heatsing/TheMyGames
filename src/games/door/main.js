import {soundEnabled,saveSound} from '../sound.js'
import './style.css'
import {Shift} from './logic.js'
import {entrance} from './art.js'

const $=s=>document.querySelector(s)
document.body.classList.add('door')
$('.actions').innerHTML=`
  <button type="button" id="door-sound"></button>
  <button type="button" id="door-pause" aria-label="Pause" title="Pause">
    <svg viewBox="0 0 24 24"><path d="M8 6v12M16 6v12" stroke-width="4"/></svg>
  </button>`
$('.viewport').innerHTML=`
  <div id="door-game">
    <canvas id="door-view" tabindex="0" role="application"
      aria-label="Hold to open for shoppers and couriers. Release to keep animals out. Some shoppers turn back. Use touch, mouse, Space or Up. Escape pauses."></canvas>
    <div id="door-overlay" hidden></div>
  </div>`

const game=$('#door-game'),view=$('#door-view'),overlay=$('#door-overlay')
const pauseBtn=$('#door-pause'),audioBtn=$('#door-sound')
const draw=entrance(view)
let g=new Shift(),pointer=null,audio,sound=soundEnabled(window.read('door-muted')!==true)
let best=Number(window.read('door-best'))||0
let then=performance.now(),clock=0
const keys=new Set()

function soundIcon(){
  const action=sound?'Mute':'Unmute'
  audioBtn.title=action
  audioBtn.setAttribute('aria-label',action)
  audioBtn.innerHTML=`<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z"/>
   <path d="${sound?'M16 9q3 3 0 6M19 6q6 6 0 12':'M16 9l6 6M22 9l-6 6'}"/></svg>`
}
function unlock(){
  if(!sound||!window.AudioContext)return
  try {
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{}
}
function tone(hz,to,len,delay=0,wave='sine',volume=.063){
  if(!audio||!sound)return
  const t=audio.currentTime+delay
  const osc=audio.createOscillator(),v=audio.createGain()
  osc.type=wave
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(to,t+len)
  v.gain.setValueAtTime(.0001,t)
  v.gain.exponentialRampToValueAtTime(volume,t+.016)
  v.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(v).connect(audio.destination)
  osc.start(t);osc.stop(t+len)
}
function chime(e){
  if(e.good&&!e.bird){
    tone(783,783,.32)
    tone(1046,1046,.42,.105)
  }else if(e.good){
    tone(350,480,.16)
    tone(461,311,.2,.113)
  }else{
    tone(279,198,.21,0,'triangle',.14)
    tone(196,111,.43,.14,'triangle',.14)
  }
}
audioBtn.onclick=()=>{
  sound=!sound
  window.save('door-muted',!sound);saveSound(sound)
  soundIcon();unlock();tone(618,880,.25)
  audioBtn.blur()
}
function sync(){
  game.dataset.state=g.state
  pauseBtn.disabled=g.state!=='playing'
  overlay.hidden=g.state!=='paused'&&g.state!=='ended'
}
function clear(){
  pointer=null;keys.clear()
}
function pause(){
  clear()
  if(g.state!=='playing')return
  g.pause()
  overlay.innerHTML=`<section><h2>Paused</h2>
    <p>Hold for people. Release for animals. Watch for shoppers who turn back!</p>
    <button id="door-resume">Resume</button></section>`
  sync()
  $('#door-resume').onclick=()=>{
    g.start();then=performance.now();sync();view.focus({preventScroll:true})
  }
  $('#door-resume').focus()
}
function finish(){
  clear()
  const score=g.customers+g.blocked
  if(score>best){
    best=score
    window.save('door-best',score)
  }
  const complete=g.lives>0
  const title=complete?(g.lives===3?'Perfect shift!':'Shift complete!'):'Off duty!'
  overlay.innerHTML=`<section><h2>${title}</h2>
    <strong>${score}</strong><small>Best ${best} · Streak ${g.bestStreak}</small>
    <p>${g.customers} guest${g.customers===1?'':'s'} in · ${g.blocked} animal${g.blocked===1?'':'s'} out</p>
    <button id="door-again">Play again</button></section>`
  sync()
  $('#door-again').onclick=()=>{
    g=new Shift()
    sync();view.focus({preventScroll:true})
  }
  $('#door-again').focus()
  if(g.lives)for(const [i,n] of [523,659,784,1046].entries())tone(n,n,.5,i*.1)
}
function down(){
  if(g.state==='ready'){g.start();window.markPlayed?.();then=performance.now();sync()}
  unlock()
  if(g.gap<1)tone(146,272,.3,0,'sine',.046)
}
view.onpointerdown=e=>{
  if(e.button!==0||pointer!==null||!overlay.hidden)return
  e.preventDefault()
  view.focus({preventScroll:true})
  view.setPointerCapture(e.pointerId);pointer=e.pointerId
  down()
}
view.onpointerup=view.onlostpointercapture=view.onpointercancel=e=>{
  if(e.pointerId===pointer)pointer=null
}
view.oncontextmenu=e=>e.preventDefault()
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]'))return
  if(e.code==='Escape'&&!e.repeat){
    if(g.state==='paused')$('#door-resume').click()
    else pause()
    return
  }
  if(!['Space','ArrowUp'].includes(e.code)||!overlay.hidden||e.target.closest('button,a,input,textarea,select'))return
  e.preventDefault()
  if(!e.repeat&&!keys.has(e.code)){
    keys.add(e.code);down()
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
document.querySelector('[data-feedback-open]')?.addEventListener('click',pause)
pauseBtn.onclick=pause
function frame(now){
  const dt=Math.max(0,Math.min(.08,(now-then)/1000))
  then=now
  if(g.state==='ready'||g.state==='playing'){
    clock+=dt
    const gap=g.gap
    for(const e of g.advance(dt,pointer!==null||keys.size>0))chime(e)
    if(gap>0&&!g.gap)tone(140,70,.11,0,'triangle',.09)
    draw(g,clock)
    if(g.state==='ended')finish()
  }
  requestAnimationFrame(frame)
}
new ResizeObserver(()=>draw(g,clock)).observe(view)
soundIcon()
sync()
requestAnimationFrame(frame)
