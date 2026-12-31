import {soundEnabled,saveSound} from '../sound.js'
import {Balloon} from './logic.js'
import {BalloonSound} from './sound.js'
import {paint,sky,colors} from './scene.js'
import {layout,counter,pump,hose} from './pump.js'
import './style.css'

const $=selector=>document.querySelector(selector)
const icon=body=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
const replayIcon=icon('<path d="M3 4v6h6M3.8 9a8.5 8.5 0 1 1 .6 8"/>')
document.body.classList.add('balloon')
$('.actions').innerHTML='<button type="button" id="puff-sound" aria-label="Sound"></button>'
$('.viewport').innerHTML=`
 <div id="puff-game" data-state="ready">
  <canvas id="puff-clouds" aria-hidden="true"></canvas>
  <canvas id="sky" aria-hidden="true"></canvas>
  <div id="pump-handle" tabindex="0" role="slider" aria-label="Pump handle" aria-orientation="vertical" aria-keyshortcuts="ArrowUp ArrowDown Home End" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div>
  <button id="bank" type="button" aria-keyshortcuts="Enter" disabled>${icon('<path d="m4 13 5 5L20 6"/>')}Finish</button>
  <section id="puff-result" hidden aria-live="polite">
    <div id="puff-summary"></div>
    <h2><strong id="points"></strong> pts</h2>
    <div id="puff-close" hidden>
      <div class="puff-track" aria-hidden="true"><div></div></div>
      <span></span>
    </div>
    <div id="puff-record">Best <b id="best"></b></div>
    <div id="puff-replay">
     <button id="again" type="button">${replayIcon}Play again</button>
     <button id="puff-copy-score" type="button">Copy score</button>
    </div>
    <div id="puff-copy-text" hidden></div>
  </section>
 </div>`
const app=$('#puff-game'),canvas=$('#sky'),ctx=canvas.getContext('2d')
const bg=$('#puff-clouds'),back=bg.getContext('2d')
const sound=new BalloonSound(),audio=$('#puff-sound'),handle=$('#pump-handle'),bank=$('#bank')
const result=$('#puff-result'),again=$('#again'),copy=$('#puff-copy-score')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const format=n=>n.toLocaleString('en-US')
let muted=!soundEnabled(read('puff-muted')!==true)
let best=Number(read('puff-best'))||0, round=new Balloon(),color=0
let drag=null,ended=0,frameId,L,ratio,prev,dirty=true
let size=round.size,velocity=0,kick=0,kickSpeed=0,lastMove=0,flow=0

function speaker(){
  audio.innerHTML=icon('<path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+(muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/>')
  audio.title=muted?'Turn sound on':'Mute'
  audio.setAttribute('aria-pressed',String(!muted))
}
audio.onclick=()=>{
  muted=!muted;save('puff-muted',muted);saveSound(!muted);speaker()
  if(muted)sound.silence()
  else sound.wake()
  audio.blur()
}
speaker()

function align(){
  handle.style.transform='translate3d('+L.px+'px,'+(L.top+round.position*L.travel)+'px,0) translate(-50%,-50%)'
  // A thumb can re-grip anywhere along the stroke, including the rod.
  // The visible piston only moves by the distance actually dragged.
  handle.style.setProperty('--stroke-top',-round.position*L.travel+'px')
  handle.style.setProperty('--stroke-bottom',(round.position-1)*L.travel+'px')
  handle.setAttribute('aria-valuenow',Math.round(100*(1-round.position)))
  dirty=true
}
function resize(){
  const w=app.clientWidth,h=app.clientHeight
  if(!w||!h)return
  interrupt()
  L=layout(w,h)
  ratio=Math.min(devicePixelRatio||1,2,2600/w,2200/h)
  canvas.width=bg.width=Math.round(w*ratio)
  canvas.height=bg.height=Math.round(h*ratio)
  back.setTransform(ratio,0,0,ratio,0,0)
  sky(back,w,h);counter(back,L)
  handle.style.width=Math.max(86,L.grip+12)+'px'
  handle.style.height=Math.max(56,L.scale*68)+'px'
  align()
}
function finish(){
  if(!round.finished||ended)return
  ended=performance.now()
  const pop=round.state==='popped',record=round.points>best
  if(record){best=round.points;save('puff-best',best)}
  if(pop)sound.pop()
  else sound.score(round.fill)
  app.dataset.state=round.state
  interrupt()
  bank.hidden=handle.hidden=true
  $('#puff-summary').textContent=pop?'POP!':record?'New best!':'Score'
  $('#points').textContent=format(round.points)
  $('#best').textContent=format(best)
  // Derive the recap from the final score only. No live pressure meter.
  $('#puff-close').hidden=pop
  if(!pop){
    const percent=(round.points/100).toFixed(2)+'%'
    $('.puff-track div').style.width=percent
    $('#puff-close span').textContent=percent+' full'
  }
  result.hidden=false;dirty=true
}
function restart(){
  if(!round.finished)return
  round=new Balloon();ended=0;color=(color+1)%colors.length
  velocity=kick=kickSpeed=flow=0;size=round.size
  app.dataset.state=round.state
  result.hidden=true
  $('#points').textContent=$('#best').textContent=''
  $('#puff-close').hidden=true
  $('#puff-close span').textContent=$('.puff-track div').style.width=''
  $('#puff-copy-text').hidden=true;copy.textContent='Copy score'
  bank.disabled=true
  bank.hidden=handle.hidden=false
  handle.focus({preventScroll:true})
  align()
}
function moveTo(position){
  const delta=round.move(position)
  if(!delta)return
  align()
  const now=performance.now()
  sound.update(delta*1000/Math.max(10,Math.min(70,now-lastMove)))
  lastMove=now
  if(round.finished){finish();return}
  if(round.position===0||round.position===1)sound.stopper(round.position===1)
  if(delta>0){
    flow=Math.min(1,flow+delta*3)
    kickSpeed=Math.min(15,kickSpeed+delta*24)
    if(bank.disabled){window.markPlayed?.();bank.disabled=false;app.dataset.state=round.state}
  }
}
handle.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||round.finished)return
  e.preventDefault()
  handle.setPointerCapture(e.pointerId)
  if(!muted)sound.wake()
  drag={id:e.pointerId,y:e.clientY}
  lastMove=performance.now()
  handle.classList.add('gripped');dirty=true
}
function stroke(e){
  if(!drag||drag.id!==e.pointerId)return
  const dy=e.clientY-drag.y
  if(Math.abs(dy)<.8)return
  drag.y=e.clientY
  // Reversing direction always takes effect immediately, even beyond a stop.
  moveTo(round.position+dy/L.travel*(e.shiftKey?.18:1))
}
handle.onpointermove=e=>{
  const samples=e.getCoalescedEvents?.()
  if(samples?.length)for(const point of samples)stroke(point)
  else stroke(e)
}
function interrupt(){
  drag=null
  handle.classList.remove('gripped')
  sound.update(0);dirty=true
}
handle.onpointerup=e=>{
  if(drag?.id===e.pointerId){stroke(e);interrupt()}
}
handle.onpointercancel=handle.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)interrupt()
}
handle.oncontextmenu=e=>e.preventDefault()
function settle(){
  if(drag||round.state!=='playing')return
  if(!muted)sound.wake()
  round.bank();finish()
}
bank.onclick=settle
// A touch ending after a burst must not activate a newly revealed button.
let resultPress=null
result.onpointerdown=e=>{resultPress=e.target.closest('button')}
result.onpointercancel=()=>{resultPress=null}
result.addEventListener('click',e=>{
  if((e.pointerType||e.detail)&&resultPress!==e.target.closest('button')){
    e.preventDefault();e.stopPropagation()
  }
  resultPress=null
},true)
again.onclick=restart
copy.onclick=async()=>{
  const current=round
  const text='I scored '+format(round.points)+' in '+$('.gamebar h1').textContent+'! '+location.origin+location.pathname
  try{
    await navigator.clipboard.writeText(text)
    if(current===round)copy.textContent='Copied!'
  }catch{
    if(current===round){
      $('#puff-copy-text').textContent=text
      $('#puff-copy-text').hidden=false
    }
  }
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||drag||$('#feedback-dialog')?.open||e.target.closest('a,button'))return
  if(e.key==='Enter'){
    e.preventDefault()
    if(e.repeat)return
    if(!round.finished)settle()
    else if(performance.now()-ended>400)restart()
  }
  if(round.finished||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
  e.preventDefault()
  if(!muted)sound.wake()
  if(e.key==='Home'||e.key==='End')moveTo(e.key==='Home'?1:0)
  else moveTo(round.position+(e.key==='ArrowDown'?1:-1)*(e.shiftKey ? .01 : .125))
})
function suspend(){interrupt();sound.silence()}
window.addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})

function frame(now){
  frameId=requestAnimationFrame(frame)
  if(!L||document.hidden||$('#feedback-dialog')?.open)return
  const dt=prev?Math.min(.034,Math.max(0,(now-prev)/1000)):0;prev=now
  const age=ended?Math.max(0,now-ended)/1000:0
  if(!dirty&&(reduce.matches||age>1.4))return
  dirty=false
  if(reduce.matches){size=round.size;kick=flow=0}
  else{
    flow=flow<.01?0:flow*Math.exp(-dt*7)
    // Air expands the membrane with a short lag. It settles without changing the score.
    velocity+=((round.size-size)*296-velocity*24)*dt
    size+=dt*velocity
    kickSpeed-=(kick*250+kickSpeed*11)*dt
    kick+=dt*kickSpeed
  }
  const t=reduce.matches?0:now/1000
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  hose(ctx,L,kick,round.state==='popped'?null:colors[color],flow,t)
  paint(ctx,L,{time:t,size,kick,state:round.state,ended:age,color,reduce:reduce.matches})
  pump(ctx,L,round.position,!!drag)
}
const observer=new ResizeObserver(resize)
observer.observe(app);resize();frameId=requestAnimationFrame(frame)
window.addEventListener('pagehide',e=>{
  suspend()
  if(!e.persisted){cancelAnimationFrame(frameId);observer.disconnect();sound.dispose()}
})
