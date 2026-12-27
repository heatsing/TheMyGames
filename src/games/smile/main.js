import {sizes,burst,frameAt} from './logic.js'
import {background,scene} from './scene.js'
import {snapshot,releasePhoto} from './snapshot.js'
import {readChallenge} from './challenge.js'
import {mountReview} from './review.js'
import {shutterSound} from './sound.js'
import './style.css'

const $=s=>document.querySelector(s)
const icon=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const camera=icon('M5 6h3l2-3h4l2 3h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 3-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM18.5 9h.1')
$('.actions').innerHTML=`
  <button id="sp-sound"></button>
  <button id="sp-pause" title="Pause" aria-label="Pause">${icon('M8 5v14M16 5v14')}</button>`
$('.viewport').innerHTML=`
<div id="sp-game" data-mode="live">
  <div id="sp-view">
    <canvas id="sp-scene" aria-label="Animated group portrait. Take a photo when everyone is smiling."></canvas>
    <div id="sp-guide">Catch all <b></b> smiling!</div>
    <i></i><i></i><i></i><i></i>
  </div>
  <div id="sp-deck">
    <button id="sp-level" title="Choose a level">
      <span></span><span id="sp-film" aria-hidden="true"></span>
    </button>
    <button id="sp-shutter" aria-label="Take photo" aria-keyshortcuts="Space" title="Take photo (Space)">${camera}</button>
    <div id="sp-hint"><span>Press <kbd>Space</kbd></span><span>Tap to snap</span></div>
  </div>
  <div id="sp-review" hidden></div>
  <div id="sp-panel" hidden>
    <section>
      <h2>Pick a group</h2>
      <p>One shot. Get everyone smiling to unlock a bigger group. Watch out for pets!</p>
      <div id="sp-levels"></div>
      <button id="sp-resume" class="sp-primary">Resume</button>
    </section>
  </div>
  <div id="sp-flash" hidden></div>
</div>`

const app=$('#sp-game'),view=$('#sp-view'),canvas=$('#sp-scene'),ctx=canvas.getContext('2d',{alpha:false})
const plate=document.createElement('canvas'),back=plate.getContext('2d',{alpha:false})
const portraits=new Map()
const panel=$('#sp-panel'),review=$('#sp-review')
const showPhoto=mountReview(review,icon),advance=$('#sp-advance')
let challenge=readChallenge(location.search)
const normalLevel=()=>Math.min(sizes.length-1,cleared)
const shutter=$('#sp-shutter'),pause=$('#sp-pause'),mute=$('#sp-sound')
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),audio=shutterSound()
const locations=[['beach','Sunny Pier'],['lake','Alpine Lake'],['festival','Lantern Festival']]
const backdrops=locations.map(([name])=>{
  const img=new Image()
  img.onload=()=>{if(img===backdrop)refreshSize()}
  img.src='/smile-'+name+'.webp'
  return img
})
let backdrop
let muted=read('smile-muted')===true
const completed=Number(read('smile-completed'))
let cleared=Number.isInteger(completed)&&completed>=0&&completed<=sizes.length?completed:0
let level=0,plan,elapsed=0,clock=0,last=0,raf=0,shot,displayed
let w=0,h=0
function speaker(){
  mute.innerHTML=icon('M3 9h4l5-4v14l-5-4H3z '+(muted?'M16 9l6 6M22 9l-6 6':'M16 9q3 3 0 6M19 6q6 6 0 12'))
  mute.title=muted?'Enable sound':'Mute'
  mute.setAttribute('aria-label',mute.title)
}
mute.onclick=()=>{muted=!muted;save('smile-muted',muted);speaker();mute.blur()}
function refreshSize(){
  portraits.clear()
  w=view.clientWidth;h=view.clientHeight
  if(!w||!h)return
  const ratio=Math.min(2,window.devicePixelRatio||1,2048/Math.max(w,h))
  plate.width=canvas.width=Math.round(w*ratio)
  plate.height=canvas.height=Math.round(h*ratio)
  back.setTransform(plate.width/w,0,0,plate.height/h,0,0)
  background(back,w,h,backdrop)
  draw()
}
function draw(){
  if(!w||!h||!plan||shot)return
  const faces=frameAt(plan,elapsed)
  displayed={faces,time:clock,w,h,reduced:reduced.matches,level,place:locations[Math.floor(level/3)][1]}
  ctx.setTransform(1,0,0,1,0,0)
  ctx.drawImage(plate,0,0)
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
  scene(ctx,w,h,faces,clock,reduced.matches,portraits)
}
function tick(now){
  if(app.dataset.mode!=='live'||document.hidden)return
  if(now-last>=1000/36){
    const delta=Math.min(.1,(now-last)/1000)
    last=now
    clock+=delta;elapsed+=delta
    if(elapsed>=plan.period){elapsed=0;plan=burst(level)}
    draw()
  }
  raf=requestAnimationFrame(tick)
}
function resume(){
  panel.hidden=true
  app.dataset.mode='live'
  pause.disabled=false
  view.inert=false
  $('#sp-deck').inert=false
  last=performance.now()
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(tick)
}
function start(index){
  level=index;plan=burst(level)
  backdrop=backdrops[Math.floor(level/3)]
  releasePhoto(shot)
  clock=elapsed=0;shot=null
  app.dataset.level=level+1
  review.hidden=true
  $('#sp-print').replaceChildren()
  $('#sp-flash').hidden=true
  const guide=$('#sp-guide')
  guide.textContent=challenge?(challenge.smiles===challenge.total?'Match ':'Beat '):'Catch all '
  const target=document.createElement('b')
  target.textContent=challenge?challenge.smiles+'/'+challenge.total:sizes[level]
  guide.append(target,challenge?' smiles!':' smiling!')
  $('#sp-level span').innerHTML='Level '+(level+1)+' <small>/ '+sizes.length+'</small> '+icon('M6 9l6 6 6-6')
  $('#sp-film').innerHTML=sizes.map((_,i)=>'<i class="'+(i===level?'current':i<cleared?'done':'')+'"></i>').join('')
  resume()
  refreshSize()
}
function pauseGame(){
  if(app.dataset.mode!=='live')return
  cancelAnimationFrame(raf)
  app.dataset.mode='paused'
  pause.disabled=true
  view.inert=true
  $('#sp-deck').inert=true
  const list=$('#sp-levels')
  list.replaceChildren()
  $('#sp-panel h2').textContent=challenge?'Friend challenge':'Pick a group'
  $('#sp-panel p').textContent=challenge?'You’re playing for fun. Pick an unlocked group to leave this challenge.':
    'One shot. Get everyone smiling to unlock a bigger group. Watch out for pets!'
  sizes.forEach((n,i)=>{
    const b=document.createElement('button')
    b.textContent=n
    b.setAttribute('aria-label','Level '+(i+1)+', '+n+' people')
    b.setAttribute('aria-pressed',i===level)
    b.disabled=i>cleared
    if(i<cleared)b.className='complete'
    b.onclick=()=>leaveChallenge(i)
    list.append(b)
  })
  panel.hidden=false
  if(!$('dialog[open]'))$('#sp-resume').focus({preventScroll:true})
}
pause.onclick=$('#sp-level').onclick=pauseGame
$('#sp-resume').onclick=resume
function snap(){
  if(!displayed||app.dataset.mode!=='live'||document.hidden||$('dialog[open]'))return
  app.dataset.mode='review'
  cancelAnimationFrame(raf)
  window.markPlayed?.()
  if(!muted)audio.click()
  pause.disabled=true
  $('#sp-deck').inert=true
  view.inert=true
  const photo=shot=snapshot(displayed,backdrop)
  const {perfect,total,smiles}=photo.score
  if(!challenge&&perfect&&level>=cleared){
    cleared=level+1
    save('smile-completed',cleared)
  }
  let verdict
  if(challenge){
    verdict=smiles>challenge.smiles?'You beat '+challenge.smiles+'/'+total+'!':
      smiles===challenge.smiles?'You tied at '+smiles+'/'+total+'!':'Target: '+challenge.smiles+'/'+total+' smiles'
  }
  showPhoto(photo,()=>shot===photo,verdict)
  const next=perfect&&!challenge
  advance.innerHTML=next?(level+1===sizes.length?'Play again':'Next group')+icon('M4 12h15M13 5l7 7-7 7'):icon('M4 11a8 8 0 1 1 1 6M4 5v6h6')+'Retake'
  $('#sp-exit').hidden=!challenge
  review.hidden=false
  review.scrollTop=0
  $('#sp-flash').hidden=false
}
function leaveChallenge(index){
  if(challenge){
    challenge=null
    const url=new URL(location.href)
    url.searchParams.delete('sp')
    try{history.replaceState(history.state,'',url)}catch{}
  }
  start(index)
}
$('#sp-exit').onclick=()=>leaveChallenge(normalLevel())
advance.onclick=()=>start(!challenge&&shot.score.perfect?(level+1)%sizes.length:level)
// Freeze on contact. A long press or the following synthetic click can never
// take a second photo or accidentally advance to the next group.
for(const el of [view,shutter]){
  el.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    e.preventDefault()
    snap()
  }
  el.onclick=snap
}
window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]'))return
  if(e.key==='Escape'&&!shot){
    if(!e.repeat)panel.hidden?pauseGame():resume()
    return
  }
  if(e.code!=='Space'||!panel.hidden||e.target.closest('input,textarea,a,button:not(#sp-shutter)'))return
  e.preventDefault()
  if(e.repeat)return
  if(shot)advance.click()
  else snap()
})
const observer=new ResizeObserver(refreshSize)
observer.observe(view)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()})
window.addEventListener('blur',pauseGame)
$('[data-feedback-open]')?.addEventListener('click',pauseGame)
window.addEventListener('pagehide',e=>{
  pauseGame()
  if(!e.persisted){releasePhoto(shot);shot=null;observer.disconnect();audio.dispose()}
})
speaker()
start(challenge?.level??normalLevel())
