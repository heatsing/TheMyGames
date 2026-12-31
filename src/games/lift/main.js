import {mount} from '../mini/shell.js'
import {floors,hit,layout,navigate,onset,result,ride,watchTime} from './logic.js'
import {scene} from './scene.js'

// Short rubbery buzz. Synthesise only when a user has sound enabled.
function raspberry(api,floor){
 const a=api.audio()
 if(!a)return
 const t=a.currentTime,len=.42+floor*.036
 const sound=a.createBuffer(1,Math.round(a.sampleRate*len),a.sampleRate)
 const data=sound.getChannelData(0)
 let voice=0
 for(let i=0;i<data.length;i++){
  const x=i/a.sampleRate,p=x/len
  const env=Math.min(1,p*30,(1-p)*7)*(.75+.25*Math.cos(94*x))
  voice+=2*Math.PI*(156-94*p+25*Math.sin(56*x))/a.sampleRate
  data[i]=env*(.14*Math.tanh(3*Math.sin(voice))+.033*Math.sin(2*voice)+.02*(2*Math.random()-1))
 }
 const source=a.createBufferSource()
 source.buffer=sound;source.connect(a.destination);source.start(t)
}

mount(api=>{
 const board=layout(api.w,api.h)
 let rounds,s,misses,review
 function reset(){
  rounds=ride();misses=[];review=null
  s={index:0,round:rounds[0],time:0,clock:0,phase:'ready',slow:false,guess:-1,focus:-1,solved:0}
  api.buttons('Ride up')
  api.hint('Who dealt it? Watch their faces!')
 }
 function watch(slow){
  s.phase='watch';s.round=rounds[s.index]
  s.clock=0;s.slow=slow;s.guess=s.focus=-1
  api.buttons()
  api.hint(review?'Practice · Follow the first reaction in slow motion.':s.index>=3?'Watch closely. Some noses are copycats!':s.round.wind?'Fan on! Watch which way the air blows.':'Watch who pinches their nose first.')
  api.tone(710,.18,'sine',.065,920)
 }
 function choose(){
  s.phase='choose'
  const clue=s.round.wind?'Look one arrow back from the first pinch.':'Tap the neighbor between the first two pinches.'
  api.hint(s.index<2||s.slow?clue:'Who farted? Tap your suspect.')
  api.buttons('Slow replay')
 }
 function accuse(i){
  if(i<0||i>7||s.phase!=='choose')return
  s.guess=i;s.phase='truth';s.clock=0
  if(!review){
   if(i===s.round.source)s.solved++
   else misses.push(s.index)
  }
  api.hint('Rewinding the evidence…')
  api.buttons()
  api.tone(920,.45,'triangle',.07,160)
 }
 function action(){
  if(s.phase==='ready')watch(false)
  else if(s.phase==='choose')watch(true)
  else if(s.phase==='truth'&&s.clock>=1.65){
   if(review){
    if(review.remaining.length){s.index=review.remaining.shift();watch(true)}
    else{
     const {done,last}=review
     s=last;review=null;api.hint('');api.buttons();done()
    }
   }else if(s.index===floors-1){
    const title=s.solved===floors?'Super sniffer!':s.solved>=3?'On the scent!':'Fresh air at last!'
    api.hint('')
    api.end(title,'You solved '+s.solved+' of '+floors+' elevator mysteries.',s.solved*100,misses.length?{
     label:'Practice missed floors ('+misses.length+')',
     start(done){
      review={remaining:misses.slice(1),last:s,done}
      s={...s,index:misses[0]};watch(true)
     }
    }:null)
   }else{s.index++;watch(false)}
  }
 }
 function down(x,y){
  if(s.phase==='ready')watch(false)
  else if(s.phase==='choose')accuse(hit(board,x,y))
 }
 function key(code,pressed){
  if(!pressed)return
  if(s.phase==='choose'){
   if(/^Digit[1-8]$/.test(code))accuse(Number(code.slice(-1))-1)
   else if(code.startsWith('Arrow'))s.focus=s.focus<0?0:navigate(s.focus,code)
   else if(code==='Enter')accuse(s.focus<0?0:s.focus)
  }else if(code==='Enter')action()
 }
 function step(dt){
  s.time+=dt
  const before=s.clock
  s.clock+=s.phase==='watch'&&s.slow?dt*.58:dt
  const crossed=t=>before<t&&s.clock>=t
  if(s.phase==='watch'){
   if(crossed(onset))raspberry(api,s.index)
   if(crossed(onset+.35))api.tone(510,.13,'sine',.077,970)
   if(s.clock>=watchTime)choose()
  }else if(s.phase==='truth'){
   if(crossed(.48)){
    raspberry(api,s.index)
    api.hint(result(s.round,s.guess))
   }
   if(crossed(1.12)){
    if(s.guess===s.round.source)api.tone(560,.26,'sine',.11,1130)
    else api.tone(300,.31,'triangle',.09,100)
   }
   if(crossed(1.65))api.buttons(review?(review.remaining.length?'Next miss':'Back to results'):s.index===floors-1?'Results':'Next floor')
  }
 }
 return {reset,key,action,down,step,accepts:k=>/^(Arrow|Enter|Digit[1-8])/.test(k),draw:c=>scene(c,board,s)}
})
