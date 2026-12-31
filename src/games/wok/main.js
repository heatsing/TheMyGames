import {soundEnabled,saveSound} from '../sound.js'
import './wok.css'
import {effect,startAudio,mix} from './sound.js'
import {plateResult,thumbnail} from './plate.js'
import {Kitchen,clamp,dishes} from './game.js'
import {makeRenderer} from './art.js'

const $=s=>document.querySelector(s)
const viewport=$('.stage[data-i="3"] .viewport')
$('.actions').innerHTML='<button id="wkMenu">Pause</button>'
viewport.innerHTML=`
<div class="wk">
  <canvas tabindex="-1" aria-label="Wok Star cooking surface. Space to chop, hold to pour, or tap to toss and serve. Move the wok with arrow keys."></canvas>
  <div class="wkTop">
    <div class="wkOrder"><span id="wkNo"></span><strong id="wkDish"></strong></div>
    <div class="wkTask"><span id="wkTask"></span><strong id="wkCount"></strong></div>
  </div>
  <div class="wkBurner" role="group" aria-label="Burner heat" hidden>
    <button data-fire="low" aria-label="Low heat">Low</button>
    <button data-fire="medium" aria-label="Medium heat">Med</button>
    <button data-fire="high" aria-label="High heat">High</button>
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
const burner=$('.wkBurner')
const atlas=new Image()
atlas.src='/wok-menu.webp'
let screen='', audible=soundEnabled(read('wokSound')!=='off')
function sound(){
  if(audible)startAudio()
  volume()
}
function volume(){
  mix(g,!audible||document.hidden||screen==='pause'||screen==='dishes')
}
function resetInput(){
  drag=null;left=right=false
  if(g){g.pouring=false;g.slide=0}
}
function start(i){
  resetInput()
  g=new Kitchen(i)
  g.event=event=>{
    if(event==='chop')window.markPlayed?.()
    effect(event)
    if(event==='served'){
      best[g.level]=Math.max(best[g.level],g.points.total)
      save('wokScores',best)
    }
    if(event==='served'||event==='failed')result()
  }
  $('#wkNo').textContent='RECIPE 0'+(g.level+1)
  $('#wkDish').textContent=g.dish.name
  setFire('medium',true)
  resume()
}
function resume(){
  screen=''
  paused=false
  last=0
  menu.textContent='Pause'
  shade.hidden=true
  sheet.innerHTML=''
  shade.dataset.screen=''
  menu.blur()
  canvas.focus({preventScroll:true})
  hud()
  volume()
}
function overlay(type,content){
  screen=type
  paused=true
  resetInput()
  burner.hidden=true
  volume()
  menu.textContent=type==='dishes'?(audible?'Sound on':'Sound off'):type==='result'?'Dishes':'Resume'
  shade.dataset.screen=type
  sheet.innerHTML=content
  shade.hidden=false
  shade.scrollTop=0
  sheet.querySelector('button').focus({preventScroll:true})
}
function choose(){
  overlay('dishes',`
    <h2>Choose a dish</h2>
    <div class="wkCards">${dishes.map((d,i)=>`
      <button class="wkCard" data-level="${i}">
        <span class="wkPlate" aria-hidden="true" style="${thumbnail(i)}"></span>
        <span class="wkLabel">
          <strong>${d.name}</strong><span class="wkSub">${d.summary}</span>
          <span class="wkRank">${d.difficulty}${best[i]?' · Best '+best[i]:''}</span>
        </span>
      </button>`).join('')}
    </div>`)
}
function result(){
  const won=g.stage==='served', p=g.points, finish=g.finishProfile
  const stars=p.total>=90?'★★★':p.total>=70?'★★☆':'★☆☆'
  const detail=won?finish.note:g.burns>=3?'Try a lower flame and toss as the marker reaches gold.':'Slide under the gold ring before the food lands.'
  overlay('result',`<div class="wkReveal">
      <div class="wkPhoto">
        <canvas width="480" height="480" role="img" aria-label="${g.dish.name} · ${finish.title}"></canvas>
      </div>
      <div class="wkTicket">
        <small>${won?finish.title:g.reason}</small>
        <h2>${g.dish.name}</h2>
        ${won?`<strong class="wkStars">${stars} · ${p.total}/100</strong>
         <div class="wkBreakdown">Knife ${p.knife}/20 · Flavor ${p.flavor}/30 · Wok ${p.wok}/50</div>`:''}
        <div class="wkTaste">${detail}</div>
        <div class="wkFacts">
         <div><span>Oil</span><b>${Math.round(g.oil)} ml</b></div>
         <div><span>${g.dish.sauce}</span><b>${Math.round(g.sauce)} ml</b></div>
         <div><span>Kept</span><b>${Math.round(100*g.kept)}%</b></div>
        </div>
        <button data-do="primary">${won?'Choose another dish':g.canRescue?'Retry from last pour (1 left)':'Try again'}</button>
        <div class="wkPair">
          ${g.canRescue?'<button data-do="retry">Start over</button>':''}
          <button data-do="${won?'retry':'list'}">${won?'Cook again':'All dishes'}</button>
          ${won?'<button data-do="copy">Copy result</button>':''}
        </div>
      </div>
    </div>`)
  const target=sheet.querySelector('canvas'),meal=g
  const finishPlate=()=>{
    if(target.isConnected&&atlas.naturalWidth)plateResult(target,atlas,meal)
  }
  if(atlas.naturalWidth)finishPlate()
  else{
    // A playable local fallback also covers a slow-loading menu texture.
    const fallback=document.createElement('canvas')
    fallback.width=760;fallback.height=685
    const still=makeRenderer(fallback.getContext('2d'),photo,(w,h)=>{
      const layer=document.createElement('canvas')
      layer.width=w;layer.height=h
      return layer
    })
    still(Object.assign(Object.create(Object.getPrototypeOf(meal)),meal,{stage:'served'}),760,685)
    target.getContext('2d').drawImage(fallback,64,185,632,340,0,0,480,480)
    if(!atlas.complete)atlas.addEventListener('load',finishPlate,{once:true})
  }
}
function pause(){
  overlay('pause',`<small>${g.dish.name}</small>
    <h2>Kitchen paused</h2>
    <div class="wkDetails">Space to chop, pour or toss. Arrow keys to move the wok. Use 1, 2 or 3 to adjust the flame.</div>
    <button data-do="primary">Resume</button>
    <button data-do="retry">Restart dish</button>
    <button data-do="list">All dishes</button>
    <button data-do="sound">Sound ${audible?'on':'off'}</button>`)
}
function speaker(){
  audible=!audible
  saveSound(audible)
  save('wokSound',audible?'on':'off')
  sound()
  return 'Sound '+(audible?'on':'off')
}
sheet.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.do==='sound'){b.textContent=speaker();return}
  sound()
  if(b.dataset.level!==undefined)return start(+b.dataset.level)
  switch(b.dataset.do){
    case 'copy':{
      const text='Wok Star · '+g.dish.name+' · '+g.finishProfile.title+' · '+g.points.total+'/100 · '+location.origin+location.pathname
      const fallback=()=>{b.textContent=text}
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>{b.textContent='Copied!'},fallback)
      else fallback()
      break
    }
    case 'retry':start(g.level);break
    case 'list':choose();break
    case 'primary':
      if(screen==='pause')resume()
      else if(g.stage==='served')choose()
      else if(g.rescue()){setFire(g.flame,true);resume()}
      else start(g.level)
  }
}
function toggle(){
  if(!paused)pause()
  else if(screen==='pause')resume()
  else if(screen==='result')choose()
}
function autoPause(){ if(!paused)pause();else volume() }
menu.onclick=()=>{
  if(screen==='dishes')menu.textContent=speaker()
  else toggle()
  menu.blur()
}
window.addEventListener('blur',autoPause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();else volume()})
function setFire(value,quiet=false){
  if(!g.setFlame(value))return
  for(const b of burner.querySelectorAll('button'))b.setAttribute('aria-pressed',String(value===b.dataset.fire))
  if(!quiet){
    sound()
    effect('flame')
    canvas.focus({preventScroll:true})
  }
}
burner.onclick=e=>{
  const b=e.target.closest('[data-fire]')
  if(b&&!paused)setFire(b.dataset.fire)
}

const elements={}
function text(id,value){
  const el=elements[id]??=$('#wk'+id)
  if(el.textContent!==value)el.textContent=value
}
function hud(){
  let count='',hint=''
  const landing=g.catchGuide
  if(g.stage==='prep'||g.stage==='sliced'){
    count=g.cuts.length+' / '+g.guides.length
    hint='Tap or slice down the dotted lines on the '+g.dish.prep+'.'
  }else if(g.pouringStage){
    count=g.stage==='oil'?'Cooking oil':g.dish.sauce
    const off=g.dose-g.goal
    hint=off>g.tolerance?'Too much! Release now.':off>=-g.tolerance?'In the sweet spot. Release now!':'Hold the bottle or wok. Release in gold.'
  }else if(g.active){
    count=g.turn+' / '+g.dish.turns
    hint=landing?(landing.aligned?'Lined up. Keep the wok here.':'Slide the wok under the gold ring.'):g.gold?'Toss now! Flick up or tap the wok.':'Flick up or tap the wok when the heat hits gold.'
  }else if(g.stage==='plate')hint='Drag the wok down onto the plate.'
  text('Task',names[g.stage])
  text('Count',count)
  text('Hint',hint)
  $('.wkBottom').hidden=!hint
  burner.hidden=paused||!(g.active||g.pouringStage)
  meter.hidden=!(g.active||g.pouringStage)
  if(!meter.hidden){
    meter.classList.toggle('wkHeat',g.active&&!g.air)
    meter.classList.toggle('wkAligned',!!landing?.aligned)
    const [a,b]=landing?.zone??g.zone
    zone.style.left=a*100+'%'
    zone.style.width=(b-a)*100+'%'
    zone.style.setProperty('--wk-hot',(1-b)/(b-a)*100+'%')
    cursor.style.left=(landing?.cursor??(g.pouringStage?g.dose/24:g.heat))*100+'%'
    text('Value',g.pouringStage?g.dose.toFixed(1)+' ml':Math.round(g.kept*100)+'% kept')
    text('Goal',landing?.cue??(g.pouringStage?g.goal+' ml':g.burns+'/3 burns'))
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
  if(g.pouringStage){g.pour();effect('pour')}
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
  else if(g.pouringStage){g.release();effect('stopPour')}
  else if(g.active&&!catching&&!g.air&&Math.abs(x-origin.x)<55)g.toss()
  else if(stage==='plate'){
    if(y-origin.y>86&&Math.abs(x)<308||Math.abs(y-128)<97&&Math.abs(x)<277)g.serve()
    else {g.slide=0;g.tip('Slide down to serve')}
  }
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId)resetInput()
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.repeat){toggle();return}
  if(paused||e.target.closest('button,a')||e.altKey||e.ctrlKey||e.metaKey)return
  if(['1','2','3'].includes(e.key)&&!burner.hidden&&!e.repeat){
    setFire(['low','medium','high'][+e.key-1])
    return
  }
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
g=new Kitchen()
choose()
new ResizeObserver(resize).observe(viewport)
resize()
requestAnimationFrame(tick)
