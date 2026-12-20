const unit=x=>Math.max(0,Math.min(1,x||0))
const vary=()=>.93+Math.random()*.14

export class FlightAudio {
  wake(){
    if(this.closed)return
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Context)return
    try{
      const c=this.ctx??=new Context()
      if(c.state==='closed')return
      if(!this.noise){
        const buffer=c.createBuffer(1,Math.floor(1.7*c.sampleRate),c.sampleRate)
        const data=buffer.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
        this.noise=buffer
      }
      if(!this.bus){
        this.bus=c.createGain()
        this.bus.gain.value=.44
        this.bus.connect(c.destination)
        this.sources=new Set()
        this.lastFlap=this.lastCreak=this.lastHit=-1
        this.pull=0
      }
      if(c.state!=='running'&&!this.resuming){
        this.resuming=c.resume().catch(()=>this.mute()).finally(()=>{this.resuming=null})
      }
    }catch{this.mute()}
  }

  mute(){
    if(!this.bus)return
    const now=this.ctx.currentTime
    this.bus.gain.setTargetAtTime(0,now,.004)
    // Retire scheduled sounds too. A new gesture gets its own output bus.
    for(const source of this.sources)source.stop(now+.024)
    this.sources.clear()
    this.bus=this.air=null
  }

  dispose(){
    this.mute()
    this.closed=true
    if(this.ctx&&this.ctx.state!=='closed')this.ctx.close().catch(()=>{})
    this.noise=null
  }

  // Every voice has a finite lifetime, except the air stream while flying.
  play(source,amp,start,duration){
    const active=this.sources
    active.add(source)
    source.onended=()=>{
      active.delete(source)
      source.disconnect()
      amp.disconnect()
    }
    if(source.buffer)source.start(start,Math.random()*this.noise.duration)
    else source.start(start)
    if(duration)source.stop(start+duration+.005)
  }

  breeze(){
    const c=this.ctx,source=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain()
    source.buffer=this.noise
    source.loop=true
    filter.type='bandpass'
    filter.Q.value=.68
    filter.frequency.value=380
    amp.gain.value=0
    source.connect(filter).connect(amp).connect(this.bus)
    this.play(source,amp,c.currentTime)
    this.air={source,filter,amp}
  }

  update(dt,{state,pull,speed,height}){
    if(!this.bus)return
    const now=this.ctx.currentTime
    if(state==='fly'&&speed>2){
      if(!this.air)this.breeze()
      const {amp,filter}=this.air
      const v=unit(speed/55),h=unit(height/45)
      const gust=1+.08*Math.sin(now*5)+.05*Math.sin(now*7.3)
      amp.gain.setTargetAtTime((.035+.28*v)*v*gust,now,.08)
      filter.frequency.setTargetAtTime(260+750*v+290*h,now,.1)
    }else if(this.air){
      this.air.amp.gain.setTargetAtTime(0,now,.045)
      this.air.source.stop(now+.2)
      this.air=null
    }
    if(state!=='aim'){this.pull=0;return}
    const tension=unit(pull)
    if(Math.abs(tension-this.pull)>.045&&now-this.lastCreak>.069){
      const pitch=(104+225*tension)*vary()
      const sign=tension>this.pull?1:-1
      this.voice('noise',[[0,720],[.06,1750]],.23)
      this.voice('triangle',[[0,pitch],[.025,pitch*(1+.18*sign)],[.075,pitch]],.055+.052*tension)
      this.lastCreak=now
      this.pull=tension
    }
  }

  // A pitch contour also doubles as a moving band-pass for air, wood and feathers.
  voice(type,curve,level,delay=0,attack=.006){
    if(!this.bus)return
    const c=this.ctx,start=c.currentTime+delay,len=curve[curve.length-1][0]
    const amp=c.createGain()
    let source,pitch
    if(type==='noise'){
      const band=c.createBiquadFilter()
      band.type='bandpass'
      band.Q.value=.85
      pitch=band.frequency
      source=c.createBufferSource()
      source.buffer=this.noise
      source.loop=true
      source.connect(band).connect(amp)
    }else{
      source=c.createOscillator()
      source.type=type
      pitch=source.frequency
      source.connect(amp)
    }
    pitch.setValueAtTime(curve[0][1],start)
    for(let i=1;i<curve.length;i++)pitch.exponentialRampToValueAtTime(curve[i][1],start+curve[i][0])
    amp.gain.setValueAtTime(0,start)
    amp.gain.linearRampToValueAtTime(level,start+attack)
    amp.gain.linearRampToValueAtTime(level*.73,start+attack+(len-attack)*.37)
    amp.gain.exponentialRampToValueAtTime(.0001,start+len)
    amp.connect(this.bus)
    this.play(source,amp,start,len)
  }

  cluck(delay,pitch,stretch=1){
    const f=pitch*vary()
    this.voice('noise',[[0,2550],[.038,780]],.32,delay,.002)
    // A raspy octave follows the pitch break at the back of the squawk.
    const line=[[0,.6],[.014,1.08],[.036,1.27],[.056,1],[.068,1.1],[.085,.88],[.136,.58]]
    for(const [harmonic,level] of [[1,.175],[2.02,.056]]){
      this.voice('triangle',line.map(([t,r])=>[t*stretch,f*r*harmonic]),level,delay,.011)
    }
  }

  grab(){
    this.cluck(0,405,.74)
    this.cluck(.103,490,.84)
  }

  launch(power){
    const p=unit(power)
    this.voice('noise',[[0,2300],[.047,490],[.235,250]],.54)
    this.voice('triangle',[[0,210+175*p],[.055,88],[.083,133],[.154,71],[.23,105]],.29)
    this.cluck(.08,495+115*p,1.8+p)
  }

  flap(){
    if(!this.bus||this.ctx.currentTime-this.lastFlap<.094)return
    this.lastFlap=this.ctx.currentTime
    this.voice('noise',[[0,960],[.05,380],[.15,190]],.39,0,.026)
    this.voice('sine',[[0,147],[.084,76]],.066)
  }

  event(type){
    if(type==='boost'){
      this.cluck(0,555,.83)
      this.cluck(.105,695,1.35)
      for(let i=0;i<3;i++)this.voice('noise',[[0,420],[.079,980],[.17,290]],.39,.103*i,.03)
    }else if(type==='glide'){
      this.voice('noise',[[0,340],[.28,1420],[.89,510]],.225,0,.23)
      this.voice('sine',[[0,585],[.24,950],[.5,1330]],.068,0,.15)
    }else if(type==='dive'){
      this.voice('sine',[[0,1180],[.085,1400],[.48,510],[.67,280]],.093,0,.047)
      this.voice('noise',[[0,1540],[.49,510]],.28,0,.15)
    }else if(type==='spin'){
      this.voice('triangle',[[0,370],[.1,880],[.22,410],[.36,960],[.61,260]],.072,0,.054)
      this.cluck(.27,485,1.15)
    }
  }

  impact(intensity){
    if(!this.bus||this.ctx.currentTime-this.lastHit<.056)return
    this.lastHit=this.ctx.currentTime
    const n=unit(intensity)
    this.voice('sine',[[0,158+90*n],[.035,95],[.19,47]],.12+.37*n)
    this.voice('noise',[[0,1430],[.056,510],[.26,170]],.19+.38*n)
    if(n>.53)this.cluck(.037,325,1.15)
  }

  end(record){
    const notes=record?[523,659,784,1047]:[523,659]
    notes.forEach((f,i)=>{
      const delay=.066+i*.087
      this.voice('sine',[[0,f],[.35,f]],.148,delay)
      this.voice('sine',[[0,f*2],[.115,f*2]],.047,delay)
    })
  }
}
