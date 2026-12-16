// Mono kitchen foley. The continuous sounds share small, locally generated loops.
let ctx, bus, noise, fire, frying, stream, muted=false, level=0
const shots=new Set(), targets=new WeakMap()
const random=Math.random
function buffer(seconds){
  return ctx.createBuffer(1,Math.ceil(seconds*ctx.sampleRate),ctx.sampleRate)
}
function loop(data,type,hz){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  src.buffer=data;src.loop=true
  filter.type=type;filter.frequency.value=hz
  gain.gain.value=0
  src.connect(filter).connect(gain).connect(bus)
  src.start()
  return gain.gain
}
function textures(){
  noise=buffer(2)
  const crackle=buffer(3.7),liquid=buffer(2.9)
  const air=noise.getChannelData(0),oil=crackle.getChannelData(0),water=liquid.getChannelData(0)
  const rate=ctx.sampleRate
  for(let i=0;i<air.length;i++)air[i]=random()*2-1
  // Frying oil has a steady hiss beneath clusters of short, irregular pops.
  for(let i=0;i<oil.length;i++)oil[i]=.08*(random()*2-1)
  for(let i=0;i<850;i++){
    const start=Math.floor(random()*oil.length),strength=.06+.69*random()**3
    const n=Math.floor(rate*(.0006+random()*.007))
    for(let j=0;j<n;j++)oil[(start+j)%oil.length]+=(random()*2-1)*strength*(1-j/n)**3
  }
  // Bubbles in the stream ring at different pitches as they collapse.
  for(let i=0;i<180;i++){
    const start=Math.floor(random()*water.length),hz=230+1450*random()**2
    const n=Math.floor(rate*(.011+random()*.04)),gain=.08+.24*random()
    for(let j=0;j<n;j++){
      const v=j/n
      water[(start+j)%water.length]+=gain*(1-v)**3*Math.sin(2*Math.PI*hz*(1+.3*v)*j/rate)
    }
  }
  fire=loop(noise,'lowpass',370)
  frying=loop(crackle,'highpass',1470)
  stream=loop(liquid,'lowpass',2100)
}

export function startAudio(){
  const Context=globalThis.window?.AudioContext||globalThis.window?.webkitAudioContext
  if(!Context)return
  try{
    if(!ctx||ctx.state==='closed'){
      ctx=new Context()
      bus=ctx.createGain()
      bus.gain.value=muted?0:.8
      bus.connect(ctx.destination)
      textures()
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  }catch{
    ctx?.close?.().catch(()=>{})
    ctx=null
  }
}
function set(param,value,fade=.025){
  if(targets.get(param)===value)return
  targets.set(param,value)
  param.cancelScheduledValues(ctx.currentTime)
  param.setTargetAtTime(value,ctx.currentTime,fade)
}
export function mix(g,silent){
  const switched=muted!==!!silent
  muted=!!silent
  if(!ctx||ctx.state==='closed')return
  if(switched){
    set(bus.gain,muted?0:.8,.003)
    if(muted){
      // Stop scheduled transients too, so a quick resume cannot replay them.
      for(const src of shots)src.stop(ctx.currentTime+.012)
      shots.clear()
    }
  }
  level=g?.level||0
  const hot=!muted&&(g?.active||g?.pouringStage)
  const flame=g?.flame==='high' ? 1.42 : g?.flame==='low' ? .66 : 1
  const inPan=hot&&g.stage!=='oil'&&!g.air
  const hiss=inPan?(.24+.55*g.heat)*flame*(level===3?1.21:1):0
  set(fire,hot ? .105*flame : 0)
  set(frying,Math.round(hiss*100)/100)
  set(stream,hot&&g.pouring ? (g.stage==='oil' ? .56 : .43) : 0,.012)
}

// Short damped resonances for the board, metal wok and ceramic dinnerware.
function hit(t,hz,vol,len,end=hz,noiseBand=false,attack=.002){
  const source=noiseBand?ctx.createBufferSource():ctx.createOscillator()
  const gain=ctx.createGain()
  let pitch
  if(noiseBand){
    source.buffer=noise
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass';filter.Q.value=.9
    source.connect(filter).connect(gain)
    pitch=filter.frequency
  }else{
    source.connect(gain)
    pitch=source.frequency
  }
  pitch.setValueAtTime(hz,t)
  if(hz!==end)pitch.exponentialRampToValueAtTime(end,t+len)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(vol,t+attack)
  gain.gain.exponentialRampToValueAtTime(.0001,t+len)
  gain.connect(bus)
  shots.add(source)
  source.onended=()=>shots.delete(source)
  if(noiseBand)source.start(t,random(),len)
  else{source.start(t);source.stop(t+len)}
}
export function effect(type){
  if(!ctx||muted||ctx.state==='closed')return
  const t=ctx.currentTime
  if(type==='chop'){
    const f=186+random()*42
    hit(t,level===3?1000:3600,.31,.06,920,true)
    hit(t+.014,f,.22,.092,f*.64)
    hit(t+.014,f*3.2,.08,.048,f*2.8)
    hit(t+.015,1700,.36,.058,530,true)
  }else if(type==='sliced'){
    hit(t+.14,2600,.13,.28,680,true,.04)
  }else if(type==='toss'){
    hit(t,560,.13,.17,265,true)
    hit(t+.025,1300,.23,.34,4200,true,.075)
    hit(t,849,.043,.21)
  }else if(type==='land'){
    hit(t,266,.14,.13,172)
    hit(t,966,.047,.22)
    hit(t,3200,.22,.4,1000,true,.024)
  }else if(type==='burn'){
    hit(t,1300,.34,.41,6100,true,.04)
    hit(t,245,.25,.4,136,true,.06)
  }else if(type==='cook'||type==='finish'){
    const at=t+(type==='cook' ? .32 : 0)
    hit(at,920,.18,.29,402,true,.03)
    hit(at,5100,.23,.81,2100,true,.065)
  }else if(type==='pour'||type==='stopPour'){
    hit(t,338+random()*220,.064,.072,790)
  }else if(type==='flame'){
    hit(t,1580,.18,.032,750,true)
    hit(t+.015,260,.21,.28,590,true,.027)
  }else if(type==='serving'){
    hit(t,810,.23,.42,1900,true,.075)
    hit(t+.31,380,.25,.28,220,true,.019)
    hit(t+.36,1189,.067,.33)
    hit(t+.36,2462,.03,.19)
  }else if(type==='served'){
    hit(t,1520,.069,.65)
    hit(t,2342,.03,.33)
  }else if(type==='failed'){
    hit(t,286,.16,.44,172)
    hit(t,726,.06,.37)
  }
}
