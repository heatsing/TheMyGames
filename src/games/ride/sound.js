import {soundEnabled,saveSound} from '../sound.js'

// Both city games share one motor and a noise buffer, unlocked by a gesture.
let audio,motor,volume,wind,noise
let enabled
const last = new Map()
export function soundControl(sheet){
 enabled??=soundEnabled()
 const button=document.createElement('button')
 button.id='city-sound'
 button.type='button'
 function label(){
  button.textContent=enabled?'Sound on':'Sound off'
  button.setAttribute('aria-pressed',String(enabled))
 }
 label()
 button.onclick=()=>{
  enabled=!enabled
  saveSound(enabled)
  if(enabled)startAudio()
  else if(audio){
   // Stop the engine, rain and any queued notification tones immediately.
   audio.close().catch(()=>{})
   audio=motor=volume=wind=noise=null
  }
  label()
  button.blur()
 }
 sheet.querySelector('h2').append(button)
}
export function startAudio(){
 if(!(enabled??=soundEnabled()))return
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 if(audio&&audio.state!=='closed'){
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
  return
 }
 try{
  audio=new Context()
  last.clear()
  motor=audio.createOscillator();motor.type='triangle'
  volume=audio.createGain();volume.gain.value=0
  motor.connect(volume).connect(audio.destination);motor.start()
  noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const channel=noise.getChannelData(0)
  for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
  filter.frequency.value=1120;wind=audio.createGain();wind.gain.value=0
  src.buffer=noise;src.loop=true;src.connect(filter).connect(wind).connect(audio.destination);src.start()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{
  audio?.close?.().catch(()=>{})
  audio=null
 }
}
export function hum(speed,rain){
 if(!enabled||!audio)return
 const t=audio.currentTime,v=Math.abs(speed)/15
 motor.frequency.setTargetAtTime(64+v*136,t,.07)
 volume.gain.setTargetAtTime(v*.032,t,.09)
 wind.gain.setTargetAtTime(v*v*.09+(rain?.105:0),t,.1)
}

// Small overlapping transients create paper, cloth, wood and metal textures.
function envelope(node,t,peak,length,attack){
 const gain=audio.createGain()
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(peak,t+attack)
 gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 node.connect(gain).connect(audio.destination)
}
function ring(t,hz,level,length,end=hz,attack=.003){
 const tone=audio.createOscillator()
 tone.frequency.setValueAtTime(hz,t)
 if(end!==hz)tone.frequency.exponentialRampToValueAtTime(end,t+length)
 envelope(tone,t,level,length,attack)
 tone.start(t);tone.stop(t+length)
}
function rustle(t,hz,level,length,end=hz,attack=.002){
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 src.buffer=noise
 filter.type='bandpass'
 filter.frequency.setValueAtTime(hz,t)
 filter.frequency.exponentialRampToValueAtTime(end,t+length)
 filter.Q.value=1.2
 src.connect(filter)
 envelope(filter,t,level,length,attack)
 src.start(t,Math.random(),length)
}
function paper(t,level){
 rustle(t,750,.11*level,.22,1900,.035)
 for(let i=0;i<7;i++){
  const f=1800+Math.random()*2000
  rustle(t+i*.018+Math.random()*.012,f,level*(.045+Math.random()*.062),.022+Math.random()*.036,f*.6)
 }
}
const chimes={call:[690,880,690,880],counter:[440,660],ready:[784,1047],receipt:[440,554,659,880],hall:[740,554],drop:[540,740]}
export function ding(stage){
 if(!enabled||!audio||audio.state==='closed')return
 const t=audio.currentTime
 const notes=chimes[stage]
 if(notes){
  // Allow the coins to hit the wallet before the usual receipt chime.
  const paid=stage==='receipt'&&t-(last.get('cash')??-Infinity)<.15
  notes.forEach((n,i)=>ring(t+i*.13+(paid ? .24 : 0),n,paid ? .023 : .045,.28))
  return
 }
 if(!['bag','packed','rising','handoff','payment','cash','miss'].includes(stage))return
 if(t-(last.get(stage)??-Infinity)<.12)return
 last.set(stage,t)
 if(stage==='bag')paper(t,1)
 if(stage==='packed'){
  // A quick zipper sweep with individual teeth and a clasp at the end.
  rustle(t,940,.105,.29,3800,.1)
  for(let i=0;i<12;i++)rustle(t+i*.015,1500+i*165,.069,.012)
  rustle(t+.2,850,.164,.07,430)
  ring(t+.2,360,.046,.09,154)
 }
 if(stage==='rising'){
  ring(t,89,.045,.85,157,.17)
  rustle(t,190,.12,.8,460,.12)
  ring(t+.25,784,.036,.59)
  ring(t+.25,1585,.008,.28)
 }
 if(stage==='handoff'){
  const pitch=169+Math.random()*19
  for(const hit of [t,t+.17+Math.random()*.024]){
   rustle(hit,870,.22,.057,530)
   ring(hit,pitch,.092,.135,pitch*.79)
   ring(hit,pitch*2.32,.034,.075)
  }
 }
 if(stage==='payment'){
  rustle(t,1000,.12,.31,510,.043)
  paper(t+.075,.78)
 }
 if(stage==='cash'){
  paper(t,.48)
  for(let i=0;i<2;i++){
   const hit=t+.076+i*.083,hz=1770+i*434+Math.random()*83
   rustle(hit,2970,.092,.029)
   ring(hit,hz,.024,.205)
   ring(hit,hz*1.67,.009,.112)
  }
 }
 if(stage==='miss'){
  ring(t,297,.047,.22,181,.011)
  ring(t+.11,209,.032,.19,137,.01)
 }
}
