// Friction band, contact resonance, mean ticks per second and high sizzle.
const materials = {
  leaf:  {rub:3460, body:0,   ticks:12, hiss:.023},
  paper: {rub:2570, body:0,   ticks:8,  hiss:.018},
  cloth: {rub:1360, body:0,   ticks:4,  hiss:.013},
  wood:  {rub:980,  body:218, ticks:7,  hiss:.006},
  cork:  {rub:1680, body:328, ticks:5,  hiss:.009},
  bread: {rub:2240, body:292, ticks:9,  hiss:.019},
  sweet: {rub:1120, body:155, ticks:4,  hiss:.025},
  wax:   {rub:760,  body:256, ticks:2,  hiss:.012}
}
const rand = Math.random
const unit = n => Math.max(0, Math.min(1, n || 0))
const vary = () => .88 + .24 * rand()

export class SunSound {
  constructor(enabled = true) {
    this.enabled = enabled
    this.sources = new Set()
    this.material('leaf')
  }

  material(key) {
    this.surface = materials[key] || materials.paper
    this.nextPop = this.nextBrush = 0
  }

  unlock() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!this.enabled || !Context) return
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        this.silence()
        const ctx = this.ctx = new Context()
        this.bus = ctx.createGain()
        this.bus.gain.value = .76
        this.bus.connect(ctx.destination)
        this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2.4), ctx.sampleRate)
        const data = this.noise.getChannelData(0)
        for (let i=0; i<data.length; i++) data[i] = rand()*2-1
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
    } catch { this.dispose() }
  }

  setEnabled(enabled) {
    this.enabled = enabled
    if (enabled) this.unlock()
    else this.silence()
  }

  get ready() {
    return this.enabled && this.ctx && this.ctx.state !== 'closed'
  }

  band(source, hz, q) {
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = q
    source.connect(filter)
    return filter
  }

  track(source) {
    if (!this.bus.gain.value) this.bus.gain.value = .76
    this.sources.add(source)
    source.onended = () => this.sources.delete(source)
  }

  // Short noisy impacts and damped resonances share an attack/decay envelope.
  hit(hz, level, duration, delay = 0, q = 0, attack = .002) {
    if (!this.ready || this.sources.size >= 24 || level <= 0) return
    const ctx = this.ctx, at = ctx.currentTime + delay
    const source = q ? ctx.createBufferSource() : ctx.createOscillator()
    const env = ctx.createGain()
    if (q) {
      source.buffer = this.noise
      this.band(source,hz,q).connect(env)
    } else {
      source.frequency.value = hz
      source.connect(env)
    }
    env.connect(this.bus)
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(level,at+attack)
    env.gain.exponentialRampToValueAtTime(.00001,at+duration)
    if (q) source.start(at,rand()*1.8)
    else source.start(at)
    this.track(source)
    source.stop(at+duration)
  }

  // A common noise source is split into rumble and surface friction. Its stop
  // is renewed only by live input, so stalled animation cannot leave a drone.
  update(activity, focus, motion = 0) {
    if (!this.ready) return
    const ctx = this.ctx, now = ctx.currentTime
    const fire = unit(activity), beam = unit(focus), slide = unit(Math.abs(motion))
    if (!(fire || beam || slide)) {
      if (this.bed) {
        for (const gain of this.bed.gains) gain.setTargetAtTime(0,now,.009)
        this.bed.source.stop(now+.075)
        this.bed = null
      }
      this.nextPop = 0
      return
    }
    const {rub, ticks, hiss} = this.surface
    if (!this.bed || now >= this.bed.until) {
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      source.loop = true
      const bands = [this.band(source,420,.83), this.band(source,rub,.94)]
      const gains = bands.map(filter => {
        const env = ctx.createGain()
        env.gain.value = 0
        filter.connect(env).connect(this.bus)
        return env.gain
      })
      source.start(now,rand())
      this.track(source)
      this.bed = {source, gains, bands}
    }
    const bed = this.bed
    bed.until = now + .45
    bed.source.stop(bed.until)
    bed.bands[0].frequency.setTargetAtTime(290+fire*290+slide*180,now,.06)
    bed.bands[1].frequency.setTargetAtTime(rub*(.79+slide*.37+beam*.21),now,.045)
    bed.gains[0].setTargetAtTime(fire*.112 + beam*.024 + slide*.031,now,.04)
    bed.gains[1].setTargetAtTime(fire*hiss + slide*.027,now,.022)

    // Vary spacing, pitch and grain with the live front, without replaying a loop.
    if (fire > .08 && now >= this.nextPop) {
      this.nextPop = now + .034 - Math.log(1-rand())/(ticks*(.3+.7*fire))
      const snap = fire * (.055 + .26*rand()**3)
      const pitch = rub*(.52+rand())
      this.hit(pitch,snap,.012+rand()*.029,0,1.3,.0006)
      if (rand()<.42) this.hit(pitch*1.37,snap*.57,.018,.006+rand()*.026,1.1)
      if (snap>.17) this.hit(pitch*.43,snap*.2,.026)
    }
  }

  pick() {
    this.hit(580*vary(),.23,.065,0,1.1)
    this.hit(365*vary(),.042,.084)
    this.hit(1520*vary(),.017,.19,.004)
  }

  lift() {
    this.hit(780*vary(),.12,.13,0,.85,.009)
    this.hit(267*vary(),.026,.071,.025)
  }

  switchItem() {
    const {rub,body} = this.surface
    this.hit(rub,.116,.24,0,.95,.042)
    if (body) {
      this.hit(body*vary(),.065,.13,.076)
      this.hit(body*2.6,.22,.067,.077,1.16)
    } else {
      this.hit(rub*.53,.14,.16,.064,.8,.017)
      this.hit(rub*1.1,.055,.12,.101,.98)
    }
  }

  brush(strength = 1) {
    if (!this.ready || this.ctx.currentTime < this.nextBrush) return
    const speed = unit(strength)
    if (!speed) return
    this.nextBrush = this.ctx.currentTime + .052
    const hz = this.surface.rub*vary()
    this.hit(hz*.69,.155*speed,.195,0,.92,.017)
    this.hit(hz*1.18,.083*speed,.089,.018+rand()*.02,1.3)
  }

  win() {
    this.hit(660,.04,.48)
    this.hit(988,.034,.63,.113)
    this.hit(1978,.008,.36,.117)
  }

  charm() {
    this.hit(2100,.09,.085,0,2.9)
    for (const [i,note] of [784,987.77,1318.51].entries()) {
      this.hit(note,.044,.62,i*.082)
      this.hit(note*2.01,.009,.33,i*.082)
    }
  }

  silence() {
    if (this.bus) this.bus.gain.value = 0
    for (const source of this.sources) source.stop()
    this.sources.clear()
    this.bed = null
    this.nextPop = this.nextBrush = 0
  }

  dispose() {
    this.silence()
    this.ctx?.close?.()?.catch?.(() => {})
    this.ctx = this.bus = this.noise = null
  }
}
