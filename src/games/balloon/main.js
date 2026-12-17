import {Balloon} from './logic.js'
import {BalloonSound} from './sound.js'
import {paint,sky,colors} from './scene.js'
import './style.css'

const $=selector=>document.querySelector(selector)
const icon=(body,size=24)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
const inflateIcon=icon('<path d="M3 8h10a3 3 0 1 0-3-3M1 12h18a3 3 0 1 1-3 3M4 16h5a2.5 2.5 0 1 1-2.5 2.5"/>')
const flag=icon('<path d="M5 21V4m0 1c5-6 9 4 15-1v10c-6 5-10-5-15 1"/>',21)
const trophy=icon('<path fill="#ffcc55" d="M6 3h12v6a6 6 0 1 1-12 0z"/><path d="M6 5H2c0 5 1.5 6 5 7m11-7h4c0 5-1.5 6-5 7M12 15v5m-4 1h8"/>',20)
const againIcon=icon('<path d="M3 4v6h6M3.8 9a8.5 8.5 0 1 1 .6 8"/>',21)
document.body.classList.add('balloon')
$('.actions').innerHTML='<div class="puff-best" aria-label="Best score">'+trophy+'<span>Best</span> <b id="best">0</b></div><button type="button" id="puff-sound" aria-label="Sound"></button>'
$('.viewport').innerHTML=`
 <div id="puff-game" data-state="ready">
  <canvas id="puff-clouds" aria-hidden="true"></canvas>
  <canvas id="sky" aria-label="Hold to inflate. Release to pause. Press Enter to bank your score."></canvas>
  <div class="puff-copy" role="status">
   <h2 id="puff-title"></h2>
   <div id="puff-sub"></div>
  </div>
  <div id="puff-result" hidden aria-live="polite">
    <strong id="points"></strong><span> points</span>
    <div id="puff-record"></div>
  </div>
  <div class="puff-deck">
   <div class="puff-buttons" id="puff-controls">
    <button id="inflate" type="button">${inflateIcon}<span>Hold to blow</span></button>
    <button id="bank" type="button" disabled>${flag}Bank score</button>
   </div>
   <div class="puff-buttons" id="puff-replay" hidden>
    <button id="again" type="button">${againIcon}Play again</button>
    <button id="puff-copy-score" type="button">Copy score</button>
   </div>
   <div id="puff-tip"></div>
  </div>
 </div>`
const app=$('#puff-game'),canvas=$('#sky'),ctx=canvas.getContext('2d')
const bg=$('#puff-clouds'),back=bg.getContext('2d')
const sound=new BalloonSound(),audio=$('#puff-sound'),inflate=$('#inflate'),bank=$('#bank')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const coarse=matchMedia('(pointer:coarse)')
const format=n=>n.toLocaleString('en-US')
const put=(el,value)=>{if(el.textContent!==value)el.textContent=value}
let muted=read('puff-muted')===true
let best=Number(read('puff-best'))||0, round=new Balloon(),color=0
let owner=null,ended=0,newBest=false,lastCue='',frameId
let w,h,ratio,radius,center,fit,velocity=0,prev=0
const elapsed=()=>performance.now()

function speaker(){
  audio.innerHTML=icon('<path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+(muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/>')
  audio.title=muted?'Turn sound on':'Mute'
  audio.setAttribute('aria-pressed',String(!muted))
}
audio.onclick=()=>{
  muted=!muted;save('puff-muted',muted);speaker()
  if(muted)sound.silence()
  else sound.wake()
  audio.blur()
}
speaker()
function resize(){
  w=app.clientWidth;h=app.clientHeight
  if(!w||!h)return
  ratio=Math.min(devicePixelRatio||1,2,2400/w,2000/h)
  canvas.width=bg.width=Math.round(w*ratio)
  canvas.height=bg.height=Math.round(h*ratio)
  back.setTransform(ratio,0,0,ratio,0,0);sky(back,w,h)
  const ceiling=$('.puff-copy').offsetTop+$('.puff-copy').offsetHeight
  const floor=$('.puff-deck').offsetTop
  fit=Math.max(1,Math.min(w*.407,(floor-ceiling)*.418))
  center=ceiling+(floor-ceiling)*.454
}
const cueTitle=$('#puff-title'),cueSub=$('#puff-sub'),tip=$('#puff-tip')
function updateUI(){
  const {fill,finished,state,points}=round
  const stage=fill>=.965?4:fill>=.9?3:fill>=.76?2:fill>=.42?1:0
  const key=state+stage
  if(lastCue===key)return
  lastCue=key
  app.dataset.state=state
  app.dataset.danger=String(stage>=3&&!finished)
  const paused=state==='paused',ready=state==='ready'
  $('#puff-controls').hidden=finished
  $('#puff-result').hidden=$('#puff-replay').hidden=!finished
  put($('#best'),format(best))
  bank.disabled=!paused
  put(inflate.querySelector('span'),paused?'Blow more':ready?'Hold to blow':'Blowing…')
  if(finished){
    const pop=state==='popped'
    put(cueTitle,pop?'POP!':fill>=.98?'On the edge!':fill>=.9?'So close!':'Score banked!')
    const missed=round.atRisk?'You could have banked '+format(round.atRisk)+' points.':'That last puff was one too many.'
    put(cueSub,pop?missed:(points/100).toFixed(2)+'% of the way to popping')
    put($('#points'),format(points))
    put($('#puff-record'),newBest?'New personal best!':pop?'One more try?':round.puffs===1?'In one breath':round.puffs+' puffs')
    put(tip,pop?'Try shorter puffs as it starts to shake.':((10000-points)/100).toFixed(2)+'% left before the pop.')
    return
  }
  put(cueTitle,ready?'How close can you get?':['A little more…','Keep going…','Getting tight!','Easy now…','One more puff?'][stage])
  put(cueSub,ready?'The closer to popping, the higher your score.':paused?'Keep blowing or bank your points.':stage>=3?'Pop it and you lose it all.':'Release to pause. You can always add more.')
  put(tip,coarse.matches?'Hold anywhere to blow. Pop it and score zero.':'Hold Space to blow  ·  Enter to bank  ·  Pop = 0')
}
function finish(now){
  if(ended||!round.finished)return
  ended=now;owner=null;resultPress=null
  newBest=round.points>best
  if(newBest){best=round.points;save('puff-best',best)}
  if(round.state==='popped')sound.pop()
  else sound.score(round.fill)
  updateUI()
}
function start(id){
  if(owner!==null||round.finished||$('#feedback-dialog')?.open)return false
  if(!muted)sound.wake()
  owner=id
  round.start(elapsed())
  updateUI()
  return true
}
function release(id){
  if(id!==owner||owner===null)return
  const now=elapsed()
  owner=null;round.stop(now)
  if(round.finished)finish(now)
  else sound.update(round.fill,false)
  updateUI()
}
function bankScore(){
  if(round.finished||round.state==='ready')return
  const now=elapsed()
  round.bank(now);finish(now)
}
function again(){
  if(!round.finished)return
  round=new Balloon();ended=0;newBest=false
  velocity=0;radius=0;color=(color+1)%colors.length
  $('#puff-copy-score').textContent='Copy score'
  updateUI()
}
for(const el of [canvas,inflate]){
  el.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    e.preventDefault()
    if(start(e.pointerId))el.setPointerCapture(e.pointerId)
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>release(e.pointerId)
  el.oncontextmenu=e=>e.preventDefault()
}
// On touch screens a pop can replace the held button before its synthetic click.
// Replay and copy require their own press, while keyboard activation stays native.
const replay=$('#puff-replay')
let resultPress=null
replay.addEventListener('pointerdown',e=>{resultPress=e.target.closest('button')})
replay.addEventListener('pointercancel',()=>{resultPress=null})
replay.addEventListener('click',e=>{
  if((e.pointerType||e.detail)&&resultPress!==e.target.closest('button')){
    e.preventDefault()
    e.stopPropagation()
  }
  resultPress=null
},true)
bank.onclick=bankScore
$('#again').onclick=again
$('#puff-copy-score').onclick=async e=>{
  const button=e.currentTarget
  const copiedRound=round
  const result='I scored '+format(round.points)+' in One More Puff! How close can you get? '+location.origin+location.pathname
  try{
    await navigator.clipboard.writeText(result)
    if(copiedRound===round)button.textContent='Copied!'
  }catch{if(copiedRound===round)put(tip,result)}
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||$('#feedback-dialog')?.open)return
  if(e.target.closest('a,button')&&e.target!==inflate)return
  if(e.code==='Space'){
    e.preventDefault()
    if(!e.repeat)start('key')
  }else if(e.key==='Enter'){
    e.preventDefault()
    if(!e.repeat){
      if(!round.finished)bankScore()
      else if(elapsed()-ended>350)again()
    }
  }
})
window.addEventListener('keyup',e=>{if(e.code==='Space')release('key')})
function interrupt(){
  release(owner)
  sound.silence()
}
window.addEventListener('blur',interrupt)
document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
function frame(now){
  frameId=requestAnimationFrame(frame)
  if(!fit||document.hidden||$('#feedback-dialog')?.open)return
  const dt=Math.min(.04,Math.max(0,(now-prev)/1000));prev=now
  if(round.state==='blowing'){
    round.advance(now)
    if(round.finished)finish(now)
  }
  if(round.state==='blowing')sound.update(round.fill,true)
  updateUI()
  const age=ended?Math.max(0,now-ended)/1000:0
  const banked=round.state==='banked'
  // Initial stretch is fast. Near the elastic limit a small puff barely changes the radius.
  const target=banked ? .54 : .46+.54*Math.pow(round.fill,.72)
  if(!radius||reduce.matches){radius=target;velocity=0}
  else{
    velocity+=((target-radius)*235-velocity*22)*dt
    radius+=dt*velocity
  }
  const t=reduce.matches?0:now/1000
  const rise=banked?(reduce.matches?1:Math.min(1,age*4)):0
  const y=center-fit*.32*rise+Math.sin(t*1.93)*fit*.021
  const x=w*.5+Math.sin(t*1.2)*fit*.017
  ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  paint(ctx,{x,y,r:radius*fit,time:t,fill:round.fill,blowing:round.state==='blowing',
    state:round.state,ended:age,color,reduce:reduce.matches})
}
updateUI()
const observer=new ResizeObserver(resize)
observer.observe(app);observer.observe($('.puff-deck'));observer.observe($('.puff-copy'))
resize();frameId=requestAnimationFrame(frame)
window.addEventListener('pagehide',e=>{
  interrupt()
  if(!e.persisted){cancelAnimationFrame(frameId);observer.disconnect();sound.dispose()}
})
