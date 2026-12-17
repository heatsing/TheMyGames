// One reusable noise buffer. No microphone, sample downloads or audio timers.
export class BalloonSound {
  wake() {
    try {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Context) return
      const ctx = this.ctx ??= new Context()
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
      if (!this.noise) {
        this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const samples = this.noise.getChannelData(0)
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      }
      if (!this.bus) {
        this.bus = ctx.createGain()
        this.bus.connect(ctx.destination)
        this.beat = this.creak = 0
      }
    } catch { this.silence() }
  }

  // A zero starting pitch selects filtered air instead of a pitched sound.
  pulse(from, to, level, duration, delay = 0, wave = 'sine') {
    const ctx = this.ctx, t = ctx.currentTime + delay
    const env = ctx.createGain()
    let src
    if (from) {
      src = ctx.createOscillator()
      src.type = wave
      src.frequency.setValueAtTime(from, t)
      src.frequency.exponentialRampToValueAtTime(to, t + duration)
      src.connect(env)
    } else {
      src = ctx.createBufferSource()
      src.buffer = this.noise
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = to
      src.connect(filter).connect(env)
    }
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level, t + Math.min(.012, duration * .04))
    env.gain.exponentialRampToValueAtTime(.0001, t + duration)
    env.connect(this.bus)
    src.start(t)
    src.stop(t + duration)
  }

  endBreath() {
    if (!this.air) return
    const t = this.ctx.currentTime
    this.air.env.gain.setTargetAtTime(0, t, .012)
    this.air.src.stop(t + .07)
    this.air = null
  }

  update(fill, blowing) {
    if (!this.bus) return
    const ctx = this.ctx, t = ctx.currentTime
    if (!blowing) this.endBreath()
    else if (!this.air) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain()
      src.buffer = this.noise
      src.loop = true
      filter.type = 'bandpass'
      filter.Q.value = 1.1
      env.gain.value = 0
      src.connect(filter).connect(env).connect(this.bus)
      src.start()
      this.air = {src, filter, env, start:t, next:t}
    }
    if (this.air && t >= this.air.next) {
      const phase = (t - this.air.start) * 4.8
      this.air.env.gain.setTargetAtTime(.12 + .03 * Math.cos(phase), t, .028)
      this.air.filter.frequency.setTargetAtTime(750 + 1400 * fill + 100 * Math.sin(phase), t, .04)
      this.air.next = t + .032
    }
    if (blowing && fill > .35 && t >= this.creak) {
      const pitch = 240 + 430 * fill ** 2
      this.pulse(pitch, pitch * 1.48, .022, .16, 0, 'triangle')
      this.creak = t + .95 - .64 * fill
    }
    if (fill > .8 && t >= this.beat) {
      this.pulse(135, 64, .078, .21)
      this.pulse(118, 55, .048, .17, .13)
      this.beat = t + .44 + (1 - fill) * 2.1
    }
  }

  pop() {
    if (!this.bus) return
    this.endBreath()
    this.pulse(0, 5300, .21, .09)
    this.pulse(300, 52, .13, .15)
    this.pulse(0, 1200, .12, .21, .018)
  }

  score(fill) {
    if (!this.bus) return
    this.endBreath()
    const count = fill >= .98 ? 5 : fill >= .9 ? 4 : fill >= .7 ? 3 : 2
    const notes = [392, 494, 587, 784, 988]
    for (let i = 0; i < count; i++) this.pulse(notes[i], notes[i], .082, .48, .08 * i)
  }

  silence() {
    this.endBreath()
    this.bus?.disconnect()
    this.bus = null
  }

  dispose() {
    this.silence()
    this.ctx?.close().catch(() => {})
    this.ctx = this.noise = null
  }
}
