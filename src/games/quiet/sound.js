// One synthetic noise bed and two voiced sources. No recordings or microphone.
const random = (a,b) => a+(b-a)*Math.random()
const clamp = x => Math.min(1,Math.max(0,x))
const tau = 2*Math.PI

// A pulse train with a leaky closure models a throat. For a snore, longer
// irregular soft-palate flutters modulate the voiced and unvoiced parts together.
function throat(ctx,startled) {
  const length = Math.floor(ctx.sampleRate*(startled ? .53 : 2))
  const buffer = ctx.createBuffer(1,length,ctx.sampleRate)
  const data = buffer.getChannelData(0)
  let phase = 0, flutter = 0
  for(let i=0;i<length;i++){
    const t=i/ctx.sampleRate, u=i/length
    const f=startled
      ? 109+116*Math.exp(-((u-.5)**2)*18)+29*u
      : 87+5*Math.sin(tau*t*2)+2*Math.sin(tau*t*8.5)
    phase=(phase+f*random(.98,1.02)/ctx.sampleRate)%1
    flutter+=tau*(24+4*Math.sin(9*t)+2*Math.sin(31*t))/ctx.sampleRate
    const pulse=phase<.34 ? Math.sin(Math.PI*phase/.34)**2 : 0
    const rough=startled ? .85 : .16+.76*(.5+.5*Math.sin(flutter))**2
    const airy=startled ? .04+.45*Math.exp(-15*u) : .18
    // Fade both edges to avoid a click where the snore loops.
    data[i]=((pulse-.17)*.94+random(-airy,airy))*rough*Math.min(1,i/150,(length-i)/150)
  }
  return buffer
}

export class QuietAudio {
  wake() {
    try {
      const Context=globalThis.AudioContext || globalThis.webkitAudioContext
      if(!Context)return
      const ctx=this.ctx??=new Context()
      if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()?.catch(()=>{})
      if(this.bus&&this.ended)this.mute()
      if(this.bus)return
      if(!this.noise){
        this.noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
        const data=this.noise.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=random(-1,1)
        this.rumble=throat(ctx,false)
        this.gasp=throat(ctx,true)
      }
      this.bus=ctx.createGain()
      this.bus.gain.value=.78
      this.bus.connect(ctx.destination)
      this.loops=[]
      this.air=this.loop(this.noise,780,.9)
      this.nose=this.loop(this.rumble,310,1.9)
      this.throat=this.loop(this.rumble,780,3)
      this.rub=this.loop(this.noise,510,1.4)
      this.nextGrip=this.nextGrain=0
      this.ended=false
    } catch { this.mute() }
  }

  loop(buffer,hz,q){
    const ctx=this.ctx,source=ctx.createBufferSource(),env=ctx.createGain()
    const filter=ctx.createBiquadFilter()
    source.buffer=buffer
    source.loop=true
    filter.type='bandpass'
    filter.frequency.value=hz
    filter.Q.value=q
    env.gain.value=0
    source.connect(filter).connect(env).connect(this.bus)
    source.start(0,buffer===this.noise ? random(0,1.98) : 0)
    this.loops.push(source)
    return (volume,frequency,rate=1)=>{
      const t=ctx.currentTime
      env.gain.setTargetAtTime(volume,t,.032)
      filter.frequency.setTargetAtTime(frequency,t,.04)
      source.playbackRate.setTargetAtTime(rate,t,.035)
    }
  }

  // Short transients, either struck resonances or filtered bursts of air.
  hit(from,to,level,duration,delay=0,type='noise',attack=.002){
    const ctx=this.ctx,at=ctx.currentTime+delay
    const env=ctx.createGain()
    let source,frequency
    if(type==='noise'||type==='voice'){
      source=ctx.createBufferSource()
      source.buffer=type==='noise'?this.noise:this.gasp
      const filter=ctx.createBiquadFilter()
      filter.type='bandpass'
      filter.Q.value=type==='noise'?1.35:3
      frequency=filter.frequency
      source.connect(filter).connect(env)
    }else{
      source=ctx.createOscillator()
      source.type=type
      frequency=source.frequency
      source.connect(env)
    }
    frequency.setValueAtTime(from,at)
    frequency.exponentialRampToValueAtTime(to,at+duration)
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(level,at+attack)
    env.gain.exponentialRampToValueAtTime(.0001,at+duration)
    env.connect(this.bus)
    if(type==='noise')source.start(at,random(0,.8))
    else source.start(at)
    source.stop(at+duration)
  }

  crackle(count,volume){
    for(let i=0;i<count;i++){
      const pitch=random(2000,7300)
      this.hit(pitch,pitch*.68,volume*random(.4,1),random(.014,.045),i*.008)
    }
  }

  click(stage){
    if(!this.bus)return
    this.ended=false
    if(this.ctx.currentTime<this.nextGrip)return
    this.nextGrip=this.ctx.currentTime+.06
    if(stage===0)return this.crackle(5,.094)
    const pitch=[0,1250,154,654,447,1760][stage]
    this.hit(900,530,.08,.08)
    this.hit(pitch,pitch*.95,.036,.105,.005,'sine')
    this.hit(pitch*2.49,pitch*2.46,.012,.08,.01,'sine')
  }

  snap(stage){
    if(!this.bus)return
    if(stage===0){
      this.crackle(16,.16)
      this.hit(4300,560,.13,.195)
    }else if(stage===1){
      // Puncture, ring of the lid, then pressure escaping.
      this.hit(1810,1830,.066,.15,0,'sine')
      this.hit(3230,3000,.025,.1,0,'sine')
      this.hit(680,192,.078,.15,.024,'triangle')
      this.hit(6100,3010,.22,1.1,.033,'noise',.024)
      this.hit(2820,4320,.078,.63,.14,'noise',.08)
    }else if(stage===4){
      this.hit(154,69,.086,.14,0,'triangle')
    }else if(stage===5){
      for(const [i,hz] of [1790,2410,3020].entries())this.hit(hz,hz*.98,.054,.21,.038*i,'sine')
    }else if(stage===2){
      for(const delay of [0,.081]){
        this.hit(353,160,.13,.15,delay)
        this.hit(133,91,.088,.195,delay,'sine')
      }
    }else{
      this.hit(2740,1280,.16,.12)
      this.hit(661,506,.053,.14,.017,'triangle')
      this.hit(196,112,.071,.23,.05,'sine')
    }
  }

  update(dt,{t,breath,snore,turn,alert,stage,speed,progress}){
    if(!this.bus||!(dt>0))return
    if(this.ended)return
    const now=this.ctx.currentTime
    const air=Math.sin(Math.PI*clamp(breath))
    const voice=clamp(snore)
    const rate=.92+.12*breath+.05*alert+.018*Math.sin(8*t)
    this.air((.011+.077*air+.037*voice)*(1-.6*alert),610+440*breath+120*alert)
    this.nose(.54*voice,289+84*breath,rate)
    this.throat(.22*voice,762+220*breath,rate)

    const motion=Math.sqrt(clamp(Math.abs(speed)/1.7))
    const texture=[3890,2110,418,731,420,2760][stage]??700
    this.rub((.022+.056*motion)*motion+.082*turn,turn>.1?680:texture*(.76+.38*motion))
    if(motion<.028||now<this.nextGrain)return
    this.nextGrain=now+random(.028,.07)/(.42+motion)
    if(stage===0){
      this.crackle(2+Math.round(4*motion),.039+.135*motion)
    }else if(stage===1){
      const hz=820+progress*570
      this.hit(hz,hz*1.11,.023*motion,.083,0,'triangle')
      this.hit(4300,2300,.053*motion,.061,.011)
    }else if(stage===4){
      this.hit(133,86,.046*motion,.07,0,'triangle')
    }else if(stage===5){
      const key=random(1890,2540)
      this.hit(key,key*.96,.039*motion,.14,0,'sine')
    }else{
      // Slip-stick vibration: pitch follows the load and position of the joint.
      const wood=stage===2
      const pitch=(wood?147:379)*(.89+.21*Math.sin(progress*(wood?34:23))+.32*motion)*random(.954,1.048)
      const volume=(.014+.054*motion)*(.67+.33*Math.cos(progress*53))
      this.hit(pitch,pitch*(wood?.8:1.16),volume,.13,0,'triangle',.012)
      this.hit(pitch*2.13,pitch*2.01,volume*.42,.11,.005,'sine',.009)
      this.hit(pitch*3.5,pitch*1.8,.105*motion,.128)
    }
  }

  finish(won){
    if(!this.bus||this.ended)return
    this.ended=true
    for(const layer of [this.nose,this.throat,this.air,this.rub])layer(0,500)
    if(won){
      for(const [i,note] of [523.25,659.26,783.99,1174.66].entries()){
        this.hit(note,note,.053,.97,i*.118,'sine',.017)
        this.hit(note*2.004,note*2,.01,.56,i*.118,'sine',.016)
      }
    }else{
      // Quick intake of breath and a startled, rising "huh?" vowel.
      this.hit(610,1710,.26,.32,0,'noise',.055)
      this.hit(287,178,.15,.175,.028,'triangle')
      this.hit(392,810,.88,.52,.127,'voice',.134)
      this.hit(1110,1360,.58,.52,.127,'voice',.138)
      this.hit(2130,2540,.21,.52,.127,'voice',.14)
    }
  }

  mute(){
    this.bus?.disconnect()
    for(const source of this.loops??[])source.stop()
    this.loops=[]
    this.bus=null
  }

  dispose(){
    this.mute()
    this.ctx?.close()?.catch(()=>{})
    this.ctx=this.noise=this.rumble=this.gasp=null
    this.air=this.nose=this.throat=this.rub=null
  }
}
