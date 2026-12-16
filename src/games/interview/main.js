import './style.css'
import {jobs,topics,start,valid,question,positions,response,choose,advance,result} from './session.js'

const view=document.querySelector('.stage[data-i="4"] .viewport')
const bar=document.querySelector('.gamebar .actions')
const key='interview.v2'
let run=read(key),voice=false,confirm=false
if(!valid(run))run=null
const synth=window.speechSynthesis
const localVoice=()=>synth?.getVoices().find(v=>v.localService&&/^en([_-]|$)/i.test(v.lang))
bar.innerHTML='<button id="iv-voice" hidden>Voice off</button><button id="iv-restart" hidden>Change role</button>'
const [speaker,reset]=bar.children
function checkVoice(){speaker.hidden=!localVoice()}
checkVoice()
synth?.addEventListener('voiceschanged',checkVoice)
view.innerHTML=`<div class="iv">
 <div class="iv-person" aria-hidden="true"><div class="iv-frame"><img src="/interviewer.webp" alt=""></div></div>
 <div class="iv-quote"><b>Morgan Lee <span>Hiring manager</span></b><div aria-live="polite"></div></div>
 <div class="iv-sheet"><div class="iv-body" tabindex="-1"></div></div>
</div>`
const frame=view.querySelector('.iv-frame'),line=view.querySelector('.iv-quote div'),body=view.querySelector('.iv-body')
function talk(){
 if(!voice||!localVoice())return
 synth.cancel()
 const utterance=new SpeechSynthesisUtterance(line.textContent)
 utterance.voice=localVoice()
 utterance.rate=1
 synth.speak(utterance)
}
speaker.onclick=()=>{
 voice=!voice
 speaker.textContent=voice?'Voice on':'Voice off'
 speaker.setAttribute('aria-pressed',String(voice))
 if(voice)talk()
 else synth.cancel()
}
reset.onclick=()=>{confirm=!confirm;draw()}
window.addEventListener('pagehide',()=>{if(voice)synth.cancel()})
function show(pose,speech,html,retain=false){
 frame.dataset.pose=pose
 const updated=line.textContent!==speech
 line.textContent=speech
 body.innerHTML=html
 if(!retain){
  body.parentElement.scrollTop=0
  body.focus({preventScroll:true})
 }
 if(updated)talk()
}
const go=(action,label)=>`<button class="iv-go" data-do="${action}">${label}<span>→</span></button>`
const item=(n,idx,text,sub='',order='')=>`<button class="iv-item" data-n="${n}" ${order?'aria-pressed="true"':''}>
 <span class="iv-key">${idx+1}</span><span>${text}${sub?`<small>${sub}</small>`:''}</span>
 ${order?`<b class="iv-num">${order}</b>`:'<span class="iv-arrow">↗</span>'}</button>`
function draw(retain=false){
 reset.hidden=!run
 reset.textContent=confirm?'Back':'Change role'
 if(!run){
  const scores=read('interview.best')
  return show(1,'Hi, I’m Morgan. Which opening brought you in today?',
   '<div class="iv-tag">North Pier &nbsp; / &nbsp; Hiring day</div><h2>Pick a role</h2><p>Six rounds to earn a job offer.</p>'+
   jobs.map((j,i)=>item(i,i,j.title,j.brief+(scores?.[i]?' · Best '+Number(scores[i])+'/12':''))).join('')+
   '<div class="iv-foot">Choose a card or press 1, 2 or 3.</div>')
 }
 if(confirm)return show(0,'Would you like to try a different position?',
  '<div class="iv-tag">Switch roles</div><h2>Leave this interview?</h2><p>Your current conversation will end. Your best scores stay on this device.</p>'+go('home','Pick another role')+go('back','Keep going'))
 const j=jobs[run.job],i=run.history.length-(run.review?1:0)
 if(i===6){
  const r=result(run)
  const scores=read('interview.best')
  if(Array.isArray(scores)){
   scores[run.job]=Math.max(Number(scores[run.job])||0,r.score)
   save('interview.best',scores)
  }
  return show(r.salary?1:r.score>=6?0:3,r.text,
   `<div class="iv-tag">${j.title} · ${r.score} / 12</div><h2>${r.title}</h2>
    <p>${r.tip}</p><div class="iv-grid">${r.ratings.map((v,k)=>`<div>${topics[k]} <b>${v}/2</b></div>`).join('')}</div>`+
    go('retry','Try again')+go('home','Choose another role'))
 }
 const intro=`<div class="iv-tag">${j.title} <span>0${i+1} / 06</span></div>
   <div class="iv-progress">${topics.map((_,n)=>`<span class="${n<=i?'iv-on':''}"></span>`).join('')}</div>`
 if(run.review){
  const [answer,reply,points]=response(run)
  return show([2,3,1][points],reply,intro+`<h2>${['A concern','Some promise','Strong answer'][points]}</h2>
   <div class="iv-score">${topics[i]} · ${points} / 2</div><div class="iv-answer">${answer}</div>`+
   go('next',i===5?'See decision':'Continue'))
 }
 const [prompt,choices]=question(run),inbox=i===2
 const html=intro+`<h2>${topics[i]}</h2><p>${inbox?'Select in priority order. Tap again to undo.':'What do you say?'}</p>`+
   positions(run).map((n,k)=>item(n,k,inbox?choices[n]:choices[n][0],'',inbox?(run.order.indexOf(n)+1||''):'')).join('')+
   (inbox&&run.order.length===3?go('next','Submit order'):'')
 show(0,prompt,html,retain)
}
body.addEventListener('click',e=>{
 const el=e.target.closest('button')
 if(!el)return
 const n=Number(el.dataset.n)
 let retain=false
 switch(el.dataset.do){
  case 'home':run=null;confirm=false;break
  case 'retry':run=start(run.job);break
  case 'back':confirm=false;break
  case 'next':advance(run);break
  default:
   if(!run)run=start(n)
   else{choose(run,n);retain=run.history.length===2&&!run.review}
 }
 save(key,run||[])
 draw(retain)
 if(retain){
  const button=body.querySelector(`[data-n="${n}"]`)
  button?.focus({preventScroll:true})
  body.querySelector('.iv-go')?.scrollIntoView({block:'nearest'})
 }
})
document.addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 let el
 if(/^[123]$/.test(e.key))el=body.querySelectorAll('.iv-item')[Number(e.key)-1]
 if(e.key==='Enter'&&!confirm&&!e.target.closest('.gamebar'))el=body.querySelector('.iv-go')
 if(e.key==='Escape'&&confirm)el=body.querySelector('[data-do="back"]')
 if(el){e.preventDefault();el.click()}
})
draw()
