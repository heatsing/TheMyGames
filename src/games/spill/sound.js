export class ServiceAudio {
  wake() {
    try {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      const ctx = this.ctx ??= new Context()
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (this.bus) return
      if (!this.noise) {
        this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .3), ctx.sampleRate)
        const data = this.noise.getChannelData(0)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
      this.bus = ctx.createGain()
      this.bus.connect(ctx.destination)
      this.nextSpill = 0
    } catch { this.mute() }
  }

  // Noise sweeps the filter frequency, pitched voices sweep the oscillator.
  voice(from, to, volume, duration, delay = 0, type = 'sine') {
    const ctx = this.ctx
    if (!this.bus || ctx.state !== 'running') return
    const t = ctx.currentTime + delay, env = ctx.createGain()
    let source, pitch
    if (type === 'noise') {
      source = ctx.createBufferSource()
      source.buffer = this.noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      pitch = filter.frequency
      source.connect(filter).connect(env)
    } else {
      source = ctx.createOscillator()
      source.type = type
      pitch = source.frequency
      source.connect(env)
    }
    const mew = type === 'triangle'
    pitch.setValueAtTime(from, t)
    if (mew) pitch.exponentialRampToValueAtTime(from * 1.45, t + .09)
    pitch.exponentialRampToValueAtTime(to, t + duration)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(volume, t + (mew ? .09 : .004))
    env.gain.exponentialRampToValueAtTime(.0001, t + duration)
    env.connect(this.bus)
    source.start(t)
    source.stop(t + duration)
  }

  step(speed) {
    const weight = .45 + Math.min(3, Math.abs(speed)) * .18
    const wood = 148 + Math.random() * 22
    this.voice(wood, wood * .67, .085 * weight, .135)
    this.voice(1200, 410, .055 * weight, .09, .012, 'noise')
    this.voice(wood * 2.5, wood * 2.3, .017 * weight, .074, .018)
  }

  spill(amount) {
    if (!this.bus || !(amount > 0) || this.ctx.currentTime < this.nextSpill) return
    this.nextSpill = this.ctx.currentTime + .105
    const strength = Math.sqrt(Math.min(1, amount))
    this.voice(2900, 650, .026 + .06 * strength, .18, 0, 'noise')
    for (let i = 0; i < 2 + Math.floor(3 * strength); i++) {
      const f = 430 + Math.random() * 620
      this.voice(f, f * 1.9, .009 + .014 * strength, .065, i * .026)
    }
  }

  chair() {
    this.voice(227,118,.048,.23,0,'noise')
    this.voice(153,91,.047,.11,.16)
  }

  skid() {
    this.voice(1200,257,.067,.34,0,'noise')
    this.voice(740,192,.034,.22,.025)
  }

  bump(kind) {
    if (kind === 'cat') return this.voice(540, 305, .047, .43, 0, 'triangle')
    const f = kind === 'waiter' ? 1280 : 870
    this.voice(f, f, .036, .36)
    this.voice(f * 2.65, f * 2.65, .013, .18)
    this.voice(f * .89, f * .89, .027, .25, .06)
  }

  done(won) {
    if (!won) return this.voice(238, 104, .061, .42)
    for (const [i, f] of [659, 880, 1175].entries()) {
      this.voice(f, f, .045, .78, i * .115)
      this.voice(f * 2.02, f * 2.02, .012, .36, i * .115)
    }
  }

  mute() {
    this.bus?.disconnect()
    this.bus = null
  }

  dispose() {
    this.mute()
    this.ctx?.close().catch(() => {})
    this.ctx = this.noise = null
  }
}
