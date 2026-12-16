// Short mono textures keep the audio thread independent of the render loop.
function texture(ctx, bus, fire) {
  const rate = ctx.sampleRate, random = Math.random
  const buffer = ctx.createBuffer(1, Math.floor(rate * (fire ? 5.8 : 2.3)), rate)
  const data = buffer.getChannelData(0)
  let air = 0
  for (let i = 0; i < data.length; i++) {
    air += ((random() * 2 - 1) - air) * (fire ? .045 : .14)
    data[i] = air * (fire ? .17 : .046)
  }
  // Small groups of dry ticks with a quieter, resonant tail.
  if (fire) for (let n = 0; n < 75; n++) {
    const start = Math.floor(random() * data.length)
    const level = .04 + random() ** 3 * .22
    for (let k = 0; k < 1 + n % 3; k++) {
      const offset = start + Math.floor(rate * k * (.006 + random() * .023))
      const length = rate * (.009 + random() * .04)
      const pitch = 2 * Math.PI * (350 + random() * 1700) / rate
      for (let i = 0; i < length; i++) {
        const decay = (1 - i / length) ** 4
        data[(offset + i) % data.length] += level * decay / (1 + k) *
          (Math.sin(i * pitch) * .55 + (random() * 2 - 1) * decay)
      }
    }
  }
  const source = ctx.createBufferSource(), volume = ctx.createGain()
  source.buffer = buffer
  source.loop = true
  volume.gain.value = 0
  source.connect(volume).connect(bus)
  source.start()
  return volume.gain
}

export class SunSound {
  constructor(enabled = true) { this.enabled = enabled }

  unlock() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!this.enabled || !Context) return
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const ctx = this.ctx = new Context()
        this.bus = ctx.createGain()
        this.bus.connect(ctx.destination)
        this.fire = texture(ctx, this.bus, true)
        this.air = texture(ctx, this.bus, false)
        this.activity = this.focus = 0
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
    } catch { this.dispose() }
  }

  setEnabled(enabled) {
    this.enabled = enabled
    if (enabled) this.unlock()
    if (this.ctx) this.bus.gain.setTargetAtTime(enabled ? 1 : 0, this.ctx.currentTime, .006)
  }

  update(activity, focus) {
    if (!this.ctx) return
    const now = this.ctx.currentTime
    if (activity !== this.activity) this.fire.setTargetAtTime(activity, now, .056)
    if (focus !== this.focus) this.air.setTargetAtTime(focus, now, .075)
    this.activity = activity
    this.focus = focus
  }

  tone(hz, level, duration, delay = 0) {
    const ctx = this.ctx
    if (!ctx || !this.enabled) return
    const osc = ctx.createOscillator(), env = ctx.createGain(), at = ctx.currentTime + delay
    osc.frequency.value = hz
    env.gain.setValueAtTime(0, at)
    env.gain.linearRampToValueAtTime(level, at + .004)
    env.gain.exponentialRampToValueAtTime(.0001, at + duration)
    osc.connect(env).connect(this.bus)
    osc.start(at)
    osc.stop(at + duration)
  }

  pick() {
    this.tone(395, .05, .079)
    this.tone(1530, .032, .29)
    this.tone(3480, .009, .14)
  }

  win() {
    this.tone(784, .06, .51)
    this.tone(988, .05, .59, .095)
    this.tone(1319, .05, .8, .19)
  }

  dispose() {
    this.ctx?.close?.()?.catch?.(() => {})
    this.ctx = null
  }
}
