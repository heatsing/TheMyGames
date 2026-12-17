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
        this.lastStop = -1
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

  stopAir() {
    if (!this.air) return
    const t = this.ctx.currentTime
    this.air.env.gain.setTargetAtTime(0, t, .012)
    this.air.src.stop(t + .07)
    this.air = null
  }

  // Signed pump strokes per second. Airflow depends only on handle motion.
  update(speed) {
    if (!this.bus) return
    if (!Number.isFinite(speed) || Math.abs(speed) < .01) return this.stopAir()
    const ctx = this.ctx, t = ctx.currentTime
    const push = speed > 0, strength = Math.min(1, Math.sqrt(Math.abs(speed) / 4))
    if (!this.air) {
      const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), env = ctx.createGain()
      src.buffer = this.noise
      src.loop = true
      filter.type = 'bandpass'
      filter.Q.value = .9
      env.gain.value = 0
      src.connect(filter).connect(env).connect(this.bus)
      src.start()
      this.air = {src, filter, env, next:t}
    }
    const air = this.air
    if (t >= air.next || air.push !== push) {
      const gain = air.env.gain
      gain.cancelScheduledValues(t)
      gain.setTargetAtTime((push ? .17 : .103) * strength, t, .009)
      gain.setTargetAtTime(0, t + .065, .014)
      air.filter.frequency.setTargetAtTime(push ? 1100 + 1550 * strength : 540 + 620 * strength, t, .012)
      air.next = t + .018
      air.push = push
    }
  }

  stopper(bottom) {
    if (!this.bus || this.ctx.currentTime - this.lastStop < .06) return
    this.lastStop = this.ctx.currentTime
    this.pulse(bottom ? 192 : 275, bottom ? 83 : 138, .067, .12, 0, 'triangle')
    this.pulse(0, bottom ? 1240 : 1960, .108, .063)
  }

  pop() {
    if (!this.bus) return
    this.stopAir()
    this.pulse(0, 5300, .21, .09)
    this.pulse(300, 52, .13, .15)
    this.pulse(0, 1200, .12, .21, .018)
  }

  score(fill) {
    if (!this.bus) return
    this.stopAir()
    const count = fill >= .98 ? 5 : fill >= .9 ? 4 : fill >= .7 ? 3 : 2
    const notes = [392, 494, 587, 784, 988]
    for (let i = 0; i < count; i++) this.pulse(notes[i], notes[i], .082, .48, .08 * i)
  }

  silence() {
    this.stopAir()
    this.bus?.disconnect()
    this.bus = null
  }

  dispose() {
    this.silence()
    this.ctx?.close().catch(() => {})
    this.ctx = this.noise = null
  }
}
