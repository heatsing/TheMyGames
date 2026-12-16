// A quiet stereo rain bed, with nearby sounds mixed at the centre.
export function roomAudio(){
 let ctx,master,noise,draw,breath,muted=true,paused=false,previous
 let nextCrackle=0,nextTap=0,rainOn=false,rainGain
 const active=new Set()
 const rand=Math.random
 const level=x=>Math.min(1,Math.max(0,Number(x)||0))

 function bed(){
  const rate=ctx.sampleRate
  const rain=ctx.createBuffer(2,Math.round(rate*5),rate)
  for(let i=0;i<2;i++){
   const data=rain.getChannelData(i)
   let low=0
   for(let j=0;j<data.length;j++){
    const n=rand()*2-1
    low=.97*low+.03*n
    data[j]=low*.18+n*.007
   }
   // Small, irregular droplet impacts behind the air and paper sounds.
   for(let j=0;j<235;j++){
    const at=Math.floor(rand()*data.length),amp=.016+rand()*.056
    for(let k=0;k<rate*.012;k++)
     data[(at+k)%data.length]+=(rand()*2-1)*amp*Math.exp(-k/(rate*.003))
   }
  }
  const source=ctx.createBufferSource()
  source.buffer=rain
  source.loop=true
  rainGain=ctx.createGain()
  rainGain.gain.value=rainOn?1:0
  source.connect(rainGain).connect(master)
  source.start()
 }

 function air(hz,q,loop=false){
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),volume=ctx.createGain()
  source.buffer=noise
  source.loop=loop
  filter.type='bandpass'
  filter.frequency.value=hz
  filter.Q.value=q
  volume.gain.value=0
  source.connect(filter).connect(volume)
  if(loop){
   // Soften the top of the air noise while keeping short ash sounds crisp.
   const soften=ctx.createBiquadFilter()
   soften.type='lowpass'
   soften.frequency.value=hz*1.65
   soften.Q.value=-3
   volume.connect(soften).connect(master)
   source.start(0,rand())
  }else volume.connect(master)
  return {source,filter,gain:volume.gain}
 }

 function burst(delay,hz,q,volume,duration){
  if(active.size>=24)return
  const {source,gain}=air(hz,q)
  const t=ctx.currentTime+delay
  gain.setValueAtTime(0,t)
  gain.linearRampToValueAtTime(volume,t+Math.min(.006,duration*.08))
  gain.exponentialRampToValueAtTime(.0001,t+duration)
  source.onended=()=>active.delete(source)
  active.add(source)
  source.start(t,rand(),duration)
 }

 // The thin edge of the tray rings briefly under the impact.
 function glass(delay,frequency,level,tail){
  if(active.size>=24)return
  const t=ctx.currentTime+delay
  const source=ctx.createOscillator(),envelope=ctx.createGain()
  source.frequency.value=frequency
  envelope.gain.setValueAtTime(0,t)
  envelope.gain.linearRampToValueAtTime(level,t+.002)
  envelope.gain.exponentialRampToValueAtTime(.0001,t+tail)
  source.connect(envelope).connect(master)
  source.onended=()=>active.delete(source)
  active.add(source)
  source.start(t);source.stop(t+tail)
 }

 function reset(){
  for(const source of active)source.stop()
  active.clear()
  for(const part of [draw,breath]){
   if(!part)continue
   part.gain.cancelScheduledValues(ctx.currentTime)
   part.gain.value=0
  }
  nextCrackle=nextTap=0
  previous=null
 }

 function sync(){
  if(!ctx||ctx.state==='closed')return
  const quiet=muted||paused
  if(quiet)reset()
  master.gain.setTargetAtTime(quiet?0:.72,ctx.currentTime,.025)
  // Always queue the transition even when a prior suspend/resume is pending.
  if(quiet)ctx.suspend().catch(()=>{})
  else ctx.resume().catch(()=>{})
 }

 function unlock(){
  if(muted||paused)return false
  try{
   if(!ctx||ctx.state==='closed'){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Audio)return false
    ctx=new Audio()
    master=ctx.createGain()
    master.gain.value=0
    master.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=rand()*2-1
    bed()
    draw=air(1560,1.22,true)
    breath=air(840,.78,true)
    sync()
   }else if(ctx.state!=='running')sync()
   return true
  }catch{
   ctx?.close?.().catch(()=>{})
   ctx=null
   return false
  }
 }

 function update(g){
  // Queue the first tap even when a mobile browser is still resuming audio.
  if(!ctx||muted||paused||ctx.state==='closed')return
  const t=ctx.currentTime
  if(!previous||previous.game!==g||g.time<previous.time)reset()
  const inhale=g.stopped?0:level(g.inhale),exhale=level(g.exhale)
  draw.gain.setTargetAtTime(inhale*(.245+.019*Math.sin(25*t)),t,.038)
  draw.filter.frequency.setTargetAtTime(1060+inhale*590,t,.06)
  breath.gain.setTargetAtTime(exhale*(.37+.022*Math.sin(18*t)),t,.082)
  breath.filter.frequency.setTargetAtTime(430+exhale*410,t,.09)
  if(previous){
   if(g.stopped&&!previous.stopped){
    burst(0,340,1.5,.4,.12)
    burst(.018,1460,.65,.095,.28)
    glass(0,1260,.038,.19)
    glass(.002,1985,.014,.115)
   }else if(g.knock>previous.knock&&t>=nextTap){
    burst(0,640,1.5,.48,.095)
    burst(.007,2190,1.05,.21,.105)
    glass(.006,1260,.022,.12)
    nextTap=t+.075
   }
   if(g.drops>previous.drops){
    // Allow time for the flecks to fall before the dry taps on glass.
    for(let j=0;j<6;j++)burst(.38+rand()*.24,2560+rand()*2200,8+rand()*7,.135+rand()*.13,.022+rand()*.03)
   }
  }
  if(inhale>.08&&t>=nextCrackle){
   burst(0,2900+rand()*1700,1.3,.038+level(g.heat)*.045,.014+rand()*.034)
   nextCrackle=t+(.065+rand()*.18)/Math.max(.25,inhale)
  }
  previous={game:g,knock:g.knock,drops:g.drops,stopped:g.stopped,time:g.time}
 }

 // When the game iframe is removed, release the buffers and looping sources.
 globalThis.addEventListener?.('pagehide',e=>{
  if(!ctx||e.persisted)return
  reset()
  ctx.close().catch(()=>{})
  ctx=master=noise=draw=breath=rainGain=null
 })
 return {unlock,update,
  setRain(value){
   rainOn=!!value
   if(rainGain&&ctx)rainGain.gain.setTargetAtTime(rainOn?1:0,ctx.currentTime,.09)
  },
  setMuted(value){if(muted!==value){muted=value;sync()}},
  suspend(value){if(paused!==value){paused=value;sync()}}
 }
}
