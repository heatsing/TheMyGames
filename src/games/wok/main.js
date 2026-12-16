import './wok.css'
import {Kitchen,clamp,dishes} from './game.js'
import {makeRenderer} from './art.js'

const $=s=>document.querySelector(s)
const viewport=$('.stage[data-i="3"] .viewport')
$('.actions').innerHTML='<button id="wkMenu">Pause</button>'
viewport.innerHTML=`
<div class="wk">
  <canvas aria-label="Wok Star cooking surface. Space to chop, hold to pour, or tap to toss and serve. Move the wok with arrow keys."></canvas>
  <div class="wkTop">
    <div class="wkOrder"><span id="wkNo"></span><strong id="wkDish"></strong></div>
    <div class="wkTask"><span id="wkTask"></span><strong id="wkCount"></strong></div>
  </div>
  <div class="wkToast" role="status"></div>
  <div class="wkBottom">
    <div class="wkMeter" hidden>
      <b id="wkValue"></b><div class="wkRail"><i></i><em></em></div><b id="wkGoal"></b>
    </div>
    <div id="wkHint" aria-live="polite"></div>
  </div>
  <div class="wkShade" hidden><section class="wkSheet" role="dialog" aria-modal="true" aria-label="Wok Star menu"></section></div>
</div>`

const canvas=$('.wk canvas')
const photo=new Image()
photo.src='/kitchen.webp'
const render=makeRenderer(canvas.getContext('2d'),photo,(w,h)=>{
  let el=document.createElement('canvas')
  el.width=w;el.height=h
  return el
})
const menu=$('#wkMenu'), sheet=$('.wkSheet'), shade=$('.wkShade')
const meter=$('.wkMeter'), toast=$('.wkToast')
const zone=$('.wkRail i'), cursor=$('.wkRail em')
const names={prep:'Knife work',sliced:'Knife work',oil:'Heat the wok',cook:'Toss',sauce:'Season',finish:'Toss',plate:'Plate up',serving:'Plate up',served:'Served',failed:'Closed'}
const best=Array.from({length:dishes.length},(_,i)=>Number(read('wokScores')[i])||0)
let g, last=0, paused=false, drag=null, left=false, right=false
let audio, sizzle, source, audible=read('wokSound')!=='off'
function sound(){
  if(!audible||!window.AudioContext)return
  if(audio){if(audio.state==='suspended')audio.resume();return}
  try { audio=new AudioContext() } catch { audible=false; return }
  const buffer=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const noise=buffer.getChannelData(0)
  for(let i=0;i<noise.length;i++)noise[i]=(Math.random()*2-1)*(Math.random()<.002?1:.1)
  source=audio.createBufferSource()
  source.buffer=buffer;source.loop=true
  const filter=audio.createBiquadFilter()
  filter.type='highpass';filter.frequency.value=2300
  sizzle=audio.createGain();sizzle.gain.value=0
  source.connect(filter).connect(sizzle).connect(audio.destination)
  source.start()
}
function effect(type){
  if(!audio||!audible)return
  const hz={chop:278,toss:137,land:395,burn:98,served:780,failed:103,cook:316,finish:360}[type]
  if(!hz)return
  const t=audio.currentTime
  const osc=audio.createOscillator(), gain=audio.createGain()
  osc.type=type==='chop'?'triangle':'sine'
  osc.frequency.setValueAtTime(hz,t)
  osc.frequency.exponentialRampToValueAtTime(type==='chop'?64:hz*1.34,t+.08)
  gain.gain.setValueAtTime(.14,t)
  gain.gain.exponentialRampToValueAtTime(.0001,t+(type==='chop'?.095:.36))
  osc.connect(gain).connect(audio.destination)
  osc.start();osc.stop(t+.4)
}
function volume(){
  if(!sizzle)return
  const level=paused||!audible||document.hidden?0:g.pouring?.25:g.active?.12+g.heat*.2:0
  sizzle.gain.setTargetAtTime(level,audio.currentTime,.04)
}
function resetInput(){
  drag=null;left=right=false
  if(g){g.pouring=false;g.slide=0}
}
function start(i){
  resetInput()
  g=new Kitchen(i)
  g.event=event=>{
    effect(event)
    if(event==='served'){
      best[g.level]=Math.max(best[g.level],g.points.total)
      save('wokScores',best)
    }
    if(event==='served'||event==='failed')openMenu()
  }
  $('#wkNo').textContent='ORDER 0'+(g.level+1)
  $('#wkDish').textContent=g.dish.name
  resume()
}
function resume(){
  paused=false
  last=0
  menu.textContent='Pause'
  shade.hidden=true
  menu.blur()
  hud()
}
function openMenu(){
  paused=true
  resetInput()
  volume()
  const won=g.stage==='served', failed=g.stage==='failed', finished=won||failed
  menu.textContent=finished?'Menu':'Resume'
  const p=g.points
  const headline=won?g.dish.name:failed?g.reason:'Kitchen paused'
  const stars=p.total>=90?'★★★':p.total>=70?'★★☆':'★☆☆'
  const feedback=won?`<strong class="wkStars">${stars} · ${p.total}/100</strong>
    <div class="wkDetails">Cuts ${p.knife}/20 &nbsp; Pour ${p.flavor}/30 &nbsp; Wok ${p.wok}/50</div>`:
    failed?`<div class="wkDetails">${g.burns>=3?'Flick up when the marker reaches gold.':'Slide under the gold ring as the food falls.'}</div>`:
    '<div class="wkDetails">Space to chop, pour, toss or serve. Arrow keys to catch.</div>'
  const next=g.level+1
  sheet.innerHTML=`<small>WOK STAR &nbsp; / &nbsp; ${won?'ORDER SERVED':failed?'TRY AGAIN':'MENU'}</small>
    <h2>${headline}</h2>${feedback}
    <button data-do="primary">${!finished?'Resume':won&&next<dishes.length?'Next · '+dishes[next].name:'Play again'}</button>
    ${dishes.map((dish,j)=>`<button data-level="${j}">${g.level===j?'↻ ':''}${dish.name}<span>${best[j]?'Best '+best[j]:'0'+(j+1)}</span></button>`).join('')}
    ${won?'<button data-do="copy">Copy result</button>':''}
    <button data-do="sound">Sound ${audible?'on':'off'}</button>`
  sheet.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.do==='copy'){
      const result='Wok Star · '+g.dish.name+' · '+p.total+'/100 · '+location.href
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(result).then(()=>{
        b.textContent='Copied!'
      },()=>{b.textContent=result})
      else b.textContent=result
      return
    }
    if(b.dataset.do==='sound'){
      audible=!audible
      save('wokSound',audible?'on':'off')
      b.textContent='Sound '+(audible?'on':'off')
      sound();effect('land')
      return
    }
    sound()
    if(b.dataset.level!==undefined)start(+b.dataset.level)
    else if(!finished)resume()
    else start(won&&next<dishes.length?next:g.level)
  }
  shade.hidden=false
  sheet.querySelector('button').focus({preventScroll:true})
}
function toggle(){
  if(!paused)openMenu()
  else if(!['served','failed'].includes(g.stage))resume()
  else sheet.querySelector('button').focus()
}
function autoPause(){ if(!paused)openMenu() }
menu.onclick=()=>{toggle();menu.blur()}
window.addEventListener('blur',autoPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause()})

const elements={}
function text(id,value){
  const el=elements[id]??=$('#wk'+id)
  if(el.textContent!==value)el.textContent=value
}
function hud(){
  let count='',hint=''
  if(g.stage==='prep'||g.stage==='sliced'){
    count=g.cuts.length+' / '+g.guides.length
    hint='Tap or slice down the dotted lines on the '+g.dish.prep+'.'
  }else if(g.pouringStage){
    count=g.stage==='oil'?'Cooking oil':g.dish.sauce
    hint='Hold the bottle or wok. Release in gold.'
  }else if(g.active){
    count=g.turn+' / '+g.dish.turns
    hint=g.air?(g.level?'Slide the wok under the gold ring.':'Slide the wok to catch the rice.'):g.gold?'Toss now! Flick up or tap the wok.':'Flick up or tap the wok when the heat hits gold.'
  }else if(g.stage==='plate')hint='Drag the wok down onto the plate.'
  text('Task',names[g.stage])
  text('Count',count)
  text('Hint',hint)
  $('.wkBottom').hidden=!hint
  meter.hidden=!(g.active||g.pouringStage)
  if(!meter.hidden){
    meter.classList.toggle('wkHeat',g.active&&!g.air)
    const [a,b]=g.zone
    zone.style.left=a*100+'%'
    zone.style.width=(b-a)*100+'%'
    zone.style.setProperty('--wk-hot',(1-b)/(b-a)*100+'%')
    cursor.style.left=(g.pouringStage?g.dose/24:g.heat)*100+'%'
    text('Value',g.pouringStage?g.dose.toFixed(1)+' ml':Math.round(g.kept*100)+'% kept')
    text('Goal',g.pouringStage?g.goal+' ml':g.burns+'/3 burns')
  }
  toast.hidden=g.time>=g.until
  if(!toast.hidden&&toast.textContent!==g.notice)toast.textContent=g.notice
}
function point(e){
  const b=canvas.getBoundingClientRect()
  const s=Math.min(b.width/760,b.height/685)
  return {x:(e.clientX-b.left-b.width/2)/s,y:(e.clientY-b.top-b.height/2)/s}
}
canvas.onpointerdown=e=>{
  if(paused||drag||e.button!==0)return
  e.preventDefault()
  sound()
  const p=point(e)
  if(g.stage==='prep'&&(Math.abs(p.x)>343||Math.abs(p.y)>213))return
  canvas.setPointerCapture(e.pointerId)
  drag={...p,origin:p,stage:g.stage,id:e.pointerId,t:performance.now(),pan:g.pan,catching:!!g.air}
  if(g.pouringStage)g.pour()
  if(g.air)g.move(p.x)
}
function move(e){
  if(!drag||drag.id!==e.pointerId||g.stage!==drag.stage)return
  const p=point(e)
  const dx=p.x-drag.origin.x,dy=p.y-drag.origin.y
  Object.assign(drag,p)
  if(g.stage==='plate')g.slide=clamp(dy/180,0,1)
  if(g.active){
    if(!drag.catching&&dy< -54){
      g.toss(.85+Math.min(.3,-dy/(performance.now()-drag.t+1)*.26))
      drag.catching=true
      drag.launched=true
    }
    if(drag.catching)g.move(drag.launched?drag.pan+dx:p.x)
    else if(Math.abs(dx)>20)g.move(drag.pan+dx)
  }
}
canvas.onpointermove=move
canvas.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return
  move(e)
  const {x,y,origin,stage,catching}=drag
  drag=null
  if(stage!==g.stage)return
  if(stage==='prep')g.cut((x+origin.x)/2)
  else if(g.pouringStage)g.release()
  else if(g.active&&!catching&&!g.air&&Math.abs(x-origin.x)<55)g.toss()
  else if(stage==='plate'){
    if(y-origin.y>86&&Math.abs(x)<308||Math.abs(y-128)<97&&Math.abs(x)<277)g.serve()
    else {g.slide=0;g.tip('Slide down to serve')}
  }
}
canvas.onpointercancel=resetInput
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.repeat){toggle();return}
  if(paused||e.target.closest('button,a')||e.altKey||e.ctrlKey||e.metaKey)return
  if(!['ArrowLeft','ArrowRight','Space','ArrowUp','ArrowDown'].includes(e.code))return
  e.preventDefault()
  if(e.repeat)return
  sound()
  if(e.code==='ArrowLeft')left=true
  else if(e.code==='ArrowRight')right=true
  else if(g.stage==='prep')g.cut(g.guides.find(x=>!g.cuts.some(c=>c.guide===x)))
  else if(g.pouringStage)g.pour()
  else if(g.active)g.toss()
  else if(g.stage==='plate')g.serve()
})
window.addEventListener('keyup',e=>{
  if(e.code==='ArrowLeft')left=false
  if(e.code==='ArrowRight')right=false
  if(!paused&&['Space','ArrowUp','ArrowDown'].includes(e.code))g.release()
})
function resize(){
  const ratio=Math.min(2,devicePixelRatio||1,1900/Math.max(1,viewport.clientWidth))
  canvas.width=Math.max(1,Math.round(viewport.clientWidth*ratio))
  canvas.height=Math.max(1,Math.round(viewport.clientHeight*ratio))
  render(g,canvas.width,canvas.height)
}
function tick(t){
  if(!paused){
    let dt=last?Math.min(.09,(t-last)/1000):0
    last=t
    if(left||right)g.move(g.target+(right-left)*dt*375)
    while(dt>0&&!paused){
      g.step(Math.min(dt,1/90))
      dt-=1/90
    }
    render(g,canvas.width,canvas.height,g.stage==='prep'?drag:null)
    volume()
    hud()
  }
  requestAnimationFrame(tick)
}
start(0)
new ResizeObserver(resize).observe(viewport)
resize()
requestAnimationFrame(tick)
