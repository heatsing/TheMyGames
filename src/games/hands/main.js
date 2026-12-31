import {soundEnabled,saveSound} from '../sound.js'
import './style.css'
import {render,warm,courtScale} from './scene.js'
import {advance,gesture,names,rivals,start,throwHand,mystery} from './duel.mjs'

const viewport=document.querySelector('.stage[data-i="2"] .viewport')
viewport.innerHTML='<canvas id="duel" tabindex="0" aria-label="Rock paper scissors. Swipe left for rock, tap for paper or swipe right for scissors. Keyboard: left, space or right."></canvas><span id="duel-feedback" aria-live="polite"></span>'
const alternate=document.createElement('button')
alternate.id='duel-mode'
alternate.type='button'
alternate.hidden=true
viewport.append(alternate)
const canvas=viewport.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
const feedback=viewport.querySelector('#duel-feedback')
const moves=document.createElement('div')
moves.id='duel-moves'
moves.setAttribute('role','group')
moves.setAttribute('aria-label','Choose your throw')
const throws=names.map((name,i)=>{
 const button=document.createElement('button')
 button.type='button'
 button.textContent=name
 button.setAttribute('aria-keyshortcuts',['ArrowLeft 1','Space 2','ArrowRight 3'][i])
 const hint=document.createElement('small')
 hint.textContent=['← Swipe left','Tap court','Swipe right →'][i]
 hint.setAttribute('aria-hidden','true')
 button.append(hint)
 button.onclick=()=>{
  if(pressed||!ready()||mode!=='idle')return
  canvas.focus({preventScroll:true})
  play(i)
 }
 moves.append(button)
 return button
})
viewport.append(moves)
const actions=document.querySelector('.gamebar .actions')
actions.innerHTML='<button type="button" id="duel-mute"></button><button type="button" id="duel-reset">Restart</button>'
const mute=actions.querySelector('#duel-mute')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const saved=Number(read('hands.rival'))
let sound=soundEnabled(read('hands.muted')!==true),audio,game=start(rivals[saved]?saved:0),best=Number(read('hands.streak'))||0
let campaign
let mode='idle',since=0,phase=0,pressed=null,preview=null,selected=null
let w=0,h=0,scale=1,tick=0

function updateSound(){
 mute.textContent=sound?'Sound on':'Sound off'
 mute.setAttribute('aria-pressed',String(sound))
}
function unlock(){
 if(!sound||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{sound=false;updateSound()}
}
function tone(hz,duration=.105,delay=0){
 if(!sound||!audio)return
 const t=audio.currentTime+delay,osc=audio.createOscillator(),gain=audio.createGain()
 osc.type='triangle'
 osc.frequency.value=hz
 osc.frequency.exponentialRampToValueAtTime(hz*.86,t+duration)
 gain.gain.setValueAtTime(.001,t)
 gain.gain.exponentialRampToValueAtTime(.14,t+.007)
 gain.gain.exponentialRampToValueAtTime(.001,t+duration)
 osc.connect(gain).connect(audio.destination)
 osc.start(t);osc.stop(t+duration)
}
function announce(text){feedback.textContent=text}
function enter(next){
 mode=next
 alternate.hidden=mode!=='over'
 moves.hidden=mode==='over'
 throws.forEach((button,i)=>{
  button.classList.toggle('chosen',mode!=='idle'&&selected===i)
  button.disabled=mode!=='idle'
 })
 since=performance.now()
 phase=0
}
function openMatch(next){
 game=next
 pressed=selected=preview=null
 enter('idle')
 if(!game.mystery)save('hands.rival',game.level)
 announce(game.mystery?'Mystery match. Spot the pattern in the last three throws.':rivals[game.level].hint)
 warm(game.mystery?2:game.level)
}
alternate.onclick=()=>{
 if(mode!=='over')return
 if(game.mystery)openMatch(campaign)
 else{
  campaign=advance(game)
  save('hands.rival',campaign.level)
  openMatch(mystery())
 }
 canvas.focus({preventScroll:true})
}
function play(move){
 unlock()
 if(mode==='over'){openMatch(advance(game));tone(600);return}
 if(mode!=='idle')return
 window.markPlayed?.()
 selected=move
 enter('count')
 tick=0
 announce('Playing '+names[selected])
 tone(160)
}
function showResult(){
 game=throwHand(game,selected)
 enter('reveal')
 if(game.streak>best){best=game.streak;save('hands.streak',best)}
 if(game.champion)save('hands.rival',0)
 const result=game.result===1?'You win':game.result?'You lose':'Tie'
 announce('You played '+names[game.last]+'. '+(game.mystery?'Your rival':rivals[game.level].name)+' played '+names[game.rival]+'. '+result+'. Score '+game.you+' to '+game.them+'.')
 const notes=game.result===1?[494,659,880]:game.result?[280,196,147]:[360,360]
 notes.forEach((hz,i)=>tone(hz,.17,i*.082))
}
let lastFrame=-Infinity
function paint(now){
 requestAnimationFrame(paint)
 // Cap idle work and render high-rate motion only during a throw or gesture.
 if(!w||!h)return
 if(mode==='idle'&&!pressed&&now-lastFrame<40)return
 lastFrame=now
 phase=Math.max(0,(now-since)/1000)
 if(mode==='count'){
  phase/=reduced.matches?.39:.78
  if(phase>=1)showResult()
  else if(Math.floor(phase*3)>tick){
   tick=Math.floor(phase*3);tone(160+tick*44)
  }
 }else if(mode==='reveal'&&phase>(game.over?1.14:.86)){
  if(game.over){
   alternate.textContent=game.mystery?'Return to rivals':'Try a mystery match'
   enter('over')
   const outcome=game.champion?'Champion!':game.you===3?'You won!':'You lost the match.'
   announce(outcome+(game.mystery?' '+rivals[game.level].hint:'')+' Tap or press Enter to continue. Press M to '+alternate.textContent.toLowerCase()+'.')
   if(game.you===3)[392,494,587,784,988].forEach((hz,i)=>tone(hz,.22,i*.1))
  }else enter('idle')
 }else if(mode==='reveal'&&!game.over&&phase>.32&&throws[0].disabled){
  throws.forEach(button=>button.disabled=false)
 }
 ctx.setTransform(scale,0,0,scale,0,0)
 render(ctx,w,h,game,{mode,phase,preview,best,time:reduced.matches?0:now/1000,still:reduced.matches})
}
function resize(){
 w=viewport.clientWidth;h=viewport.clientHeight
 alternate.style.setProperty('--duel-unit',courtScale(w,h)+'px')
 moves.style.setProperty('--duel-unit',courtScale(w,h)+'px')
 scale=Math.min(2,window.devicePixelRatio||1,2450/Math.max(w,h))
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
}
function ready(){
 if(mode==='reveal'&&!game.over&&phase>.32)enter('idle')
 return mode==='idle'||mode==='over'
}
function input(e){return gesture(e.clientX-pressed.x,Math.min(52,Math.max(24,w*.07)))}
canvas.onpointerdown=e=>{
 if(e.button!==0||pressed||!ready())return
 unlock()
 canvas.setPointerCapture(e.pointerId)
 pressed={id:e.pointerId,x:e.clientX}
 if(mode==='idle')preview=1
}
canvas.onpointermove=e=>{
 if(pressed?.id===e.pointerId&&mode==='idle')preview=input(e)
}
canvas.onpointerup=e=>{
 if(pressed?.id!==e.pointerId)return
 const move=input(e)
 pressed=preview=null
 play(move)
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{
 if(pressed?.id===e.pointerId)pressed=preview=null
}
window.addEventListener('keydown',e=>{
 if(e.repeat||pressed||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('a,button,input,summary'))return
 if(mode==='over'&&e.code==='KeyM'){alternate.click();return}
 const move={ArrowLeft:0,Space:1,ArrowRight:2,Digit1:0,Digit2:1,Digit3:2,Enter:1}[e.code]
 if(move!==undefined){e.preventDefault();if(ready())play(move)}
})
mute.onclick=()=>{sound=!sound;saveSound(sound);save('hands.muted',!sound);unlock();tone(620);updateSound();mute.blur()}
actions.querySelector('#duel-reset').onclick=e=>{openMatch(start());e.currentTarget.blur()}
updateSound()
resize()
new ResizeObserver(resize).observe(viewport)
openMatch(game)
requestAnimationFrame(paint)
