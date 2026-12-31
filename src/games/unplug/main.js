import {soundEnabled,saveSound} from '../sound.js'
import {Shift,rounds} from './logic.js'
import {room,device,rect} from './art.js'
import {layout,strip,cables} from './cords.js'
import {accident,captions} from './accidents.js'
import './style.css'

const $=selector=>document.querySelector(selector)
document.body.classList.add('unplug')
$('.actions').innerHTML='<span id="unplug-progress" role="img"></span><button type="button" id="unplug-audio" aria-label="Sound"></button>'
$('.viewport').innerHTML=`
<div id="unplug-game">
  <canvas aria-hidden="true" id="unplug-desk"></canvas>
  <canvas aria-hidden="true" id="unplug-board"></canvas>
  <div id="unplug-target" role="status"></div>
  <div id="unplug-grips" role="group" aria-label="Drag a plug up to pull it out"></div>
  <section id="unplug-end" hidden aria-live="polite">
    <h2></h2><div id="unplug-tally"></div><button type="button" id="unplug-again">Play again</button>
  </section>
</div>`
const game=$('#unplug-game'),grips=$('#unplug-grips'),goal=$('#unplug-target')
const desk=$('#unplug-desk'),board=$('#unplug-board'),c=board.getContext('2d')
const end=$('#unplug-end'),again=$('#unplug-again'),speaker=$('#unplug-audio')
const progress=$('#unplug-progress')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let muted=!soundEnabled(read('unplug-muted')!==true),audio
let shift=new Shift(),L,drag,slot=-1,focus=-1,lift=0,elapsed=0,time=0,prev=0,fan=0,tip=0

function soundIcon(){
  speaker.title=muted?'Enable sound':'Mute sound'
  speaker.setAttribute('aria-pressed',String(!muted))
  speaker.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(muted?'m16 9 6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
}
function tone(from,to,duration,delay=0){
  if(muted||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
    o.type='triangle'
    o.frequency.setValueAtTime(from,start);o.frequency.exponentialRampToValueAtTime(to,start+duration)
    g.gain.setValueAtTime(.001,start);g.gain.linearRampToValueAtTime(.135,start+.01)
    g.gain.exponentialRampToValueAtTime(.001,start+duration)
    o.connect(g).connect(audio.destination);o.start(start);o.stop(start+duration)
  }catch{}
}
speaker.onclick=()=>{
  muted=!muted;save('unplug-muted',muted);saveSound(!muted);soundIcon();speaker.blur()
  if(muted)audio?.suspend().catch(()=>{})
  else tone(360,780,.18)
}
soundIcon()

function resize(){
  const w=game.clientWidth,h=game.clientHeight
  if(!w||!h)return
  const scale=Math.min(devicePixelRatio,2,2300/Math.max(w,h))
  L=layout(w,h,shift.board)
  for(const canvas of [desk,board]){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
    canvas.getContext('2d').scale(scale,scale)
  }
  const back=desk.getContext('2d')
  room(back,L);strip(back,L)
  const bw=Math.min(L.space*.99,Math.max(45,L.size*1.32))
  const bh=Math.max(44,L.size*1.4)
  Array.from(grips.children).forEach((button,i)=>{
    button.style.cssText='width:'+bw+'px;height:'+bh+'px;left:'+L.plugX(i)+'px;top:'+L.y+'px'
  })
  paint()
}
function state(value){
  game.dataset.state=value
  game.dataset.round=String(shift.round+1)
  const lives=3-shift.misses
  progress.setAttribute('aria-label','Round '+(shift.round+1)+' of '+rounds+', '+lives+' lives left')
  progress.innerHTML=(shift.round+1)+' / '+rounds+' <span>'+'♥'.repeat(lives)+'</span><span>'+'♥'.repeat(3-lives)+'</span>'
  const target=shift.board.items[shift.board.target]
  goal.textContent='Unplug the '+target.toLowerCase()
  if(value==='correct')goal.textContent=['Nice pull!','Sneaky!','Clean getaway!'][shift.round%3]
  if(value==='wrong'){
    const object=shift.board.items[shift.selected]
    goal.textContent=captions[object]
  }
}
function start(){
  end.hidden=true;goal.hidden=false
  slot=focus=-1;drag=null;elapsed=tip=lift=0
  grips.replaceChildren()
  shift.board.items.forEach((_,i)=>{
    const b=document.createElement('button')
    b.className='unplug-plug';b.type='button'
    b.disabled=shift.ruledOut.has(i)
    b.setAttribute('aria-label','Plug '+(i+1)+(b.disabled?', already tried':''))
    b.setAttribute('aria-keyshortcuts',String(i+1))
    b.onfocus=()=>{focus=i}
    b.onblur=()=>{if(focus===i)focus=-1}
    b.onpointerenter=e=>{if(!b.disabled&&!drag&&e.pointerType==='mouse')focus=i}
    b.onpointerleave=()=>{if(!drag)focus=-1}
    b.onpointerdown=e=>{
      if(e.button!==0||b.disabled||drag||shift.state!=='playing'||paused())return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,start:e.clientY}
      slot=focus=i;lift=0;tip=0
      state('pulling');tone(200,120,.08)
    }
    b.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return
      lift=Math.min(L.pull*1.25,Math.max(0,drag.start-e.clientY))
      if(lift>=L.pull)pull(i)
    }
    b.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return
      if(drag.start-e.clientY>=L.pull)pull(i)
      else{
        cancel()
        goal.textContent='Pull a plug up ↑';tip=1.35
      }
    }
    b.onlostpointercapture=b.onpointercancel=cancel
    b.onclick=e=>{if(e.detail===0)pull(i)}
    grips.append(b)
  })
  state('playing');resize()
}
function cancel(e){
  if(!drag||(e?.pointerId!==undefined&&drag.id!==e.pointerId))return
  drag=null;focus=-1;state('playing')
}
function pull(i){
  if(paused()||!shift.pull(i))return
  window.markPlayed?.()
  drag=null;slot=i;focus=-1;elapsed=tip=0
  state(shift.state)
  tone(410,75,.105)
  if(shift.state==='correct'){
    tone(650,740,.14,.1);tone(980,1050,.23,.22)
  }else{
    tone(300,135,.22,.09);tone(165,56,.4,.31)
  }
}
function finish(){
  state(shift.state)
  const won=shift.state==='won'
  const points=shift.solved*100-shift.misses*20
  const score=Math.max(0,points)
  const best=Math.max(Number(read('unplug-best'))||0,score)
  save('unplug-best',best)
  goal.hidden=true;end.hidden=false
  $('#unplug-end h2').textContent=won?(shift.misses?'All clear!':'Perfect heist!'):'Lights out!'
  $('#unplug-tally').textContent=shift.solved+' / '+rounds+' unplugged · '+score+' pts · Best '+best
  for(const b of grips.children)b.disabled=true
  again.focus({preventScroll:true})
  if(won)[520,655,786,1040].forEach((f,i)=>tone(f,f,.38,.09*i))
  else tone(260,32,.54)
}
again.onclick=()=>{shift=new Shift();start()}
const paused=()=>document.hidden||!!$('#feedback-dialog[open]')
document.addEventListener('keydown',e=>{
  if(paused()||e.altKey||e.ctrlKey||e.metaKey||shift.state!=='playing'||(e.target.closest('.gamebar')&&['Enter',' '].includes(e.key)))return
  if(e.key==='Escape')cancel()
  if(drag||e.repeat)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    const i=shift.nextPlug(focus,e.key==='ArrowRight'?1:-1)
    grips.children[i].focus({preventScroll:true})
  }else if(['Enter',' ','ArrowUp'].includes(e.key)){
    if(focus<0)grips.children[shift.nextPlug(-1,1)].focus({preventScroll:true})
    else pull(focus)
  }else if(/^[1-5]$/.test(e.key))pull(Number(e.key)-1)
  else return
  e.preventDefault()
})
window.addEventListener('blur',cancel)
document.addEventListener('visibilitychange',cancel)

function paint(){
  const {w,h,unit,deviceX,shelf}=L
  c.clearRect(0,0,w,h)
  const {board,selected,misses,state}=shift
  const wrong=state==='wrong',correct=state==='correct',off=state==='tripped'
  const unplugged=state!=='playing'
  const color=unplugged?(wrong||off?'#ff704b':'#68f8bb'):null
  cables(c,L,board,slot,lift,focus,color,misses,shift.ruledOut)
  board.items.forEach((name,i)=>{
    const disabled=off||(unplugged&&selected===i)
    const shake=disabled&&!reduce.matches?.16*Math.sin(elapsed*35)*Math.exp(-elapsed*6):0
    device(c,name,deviceX(i),shelf,unit,name==='Fan'?fan:time,!disabled,!unplugged&&board.target===i,shake,wrong&&disabled)
  })
  if(off||unplugged&&board.items[selected]==='Lamp')rect(c,0,0,w,h,0,off?'#100e29ba':'#15183d80')
  if(wrong)accident(c,L,board.items[selected],selected,elapsed,reduce.matches)
  if((wrong||correct)&&elapsed<.4&&!reduce.matches){
    c.save();c.translate(L.plugX(slot),L.y);c.globalAlpha=1-elapsed/.4
    for(let i=0;i<11;i++){
      c.rotate(2*Math.PI/11)
      rect(c,L.size*(.43+elapsed*2),0,L.size*.235,3,2,i%2?color:'#fff6bd')
    }
    c.restore()
  }
}
function tick(now){
  requestAnimationFrame(tick)
  const dt=Math.min(.05,(now-prev)/1000);prev=now
  if(paused()||!end.hidden||!L)return
  if(!reduce.matches){
    time+=dt
    if(shift.state==='playing'||shift.board.items[shift.selected]!=='Fan')fan+=dt*6
  }
  if(tip>0&&(tip-=dt)<=0)state('playing')
  if(shift.state!=='playing'){
    elapsed+=dt
    lift+=(L.size*1.12-lift)*(1-Math.exp(-dt*25))
    if(elapsed>(shift.state==='correct'?.95:1.45)){
      shift.settle()
      if(shift.state==='playing')start()
      else finish()
    }
  }else if(!drag)lift*=Math.exp(-dt*24)
  paint()
}
start()
new ResizeObserver(resize).observe(game)
requestAnimationFrame(tick)
