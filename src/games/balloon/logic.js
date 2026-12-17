// A single hidden breaking point per balloon. Releasing never rerolls it.
// Track real elapsed time, including the fractional frame before pointerup.
export class Balloon {
  constructor(random = Math.random) {
    this.limit = 5800 + random() * 2100
    this.air = 0
    this.state = 'ready'
    this.puffs = 0
    this.atRisk = 0
  }
  get fill() { return Math.min(1, this.air / this.limit) }
  get finished() { return this.state === 'popped' || this.state === 'banked' }
  get potential() {
    if (!this.air || this.state === 'popped') return 0
    return Math.min(9999, Math.max(1, Math.floor(10000 * this.fill)))
  }
  get points() { return this.state === 'banked' ? this.potential : 0 }
  start(time) {
    if (this.finished || this.state === 'blowing') return
    this.atRisk = this.potential
    this.since = time
    this.state = 'blowing'
    this.puffs++
  }
  advance(time) {
    if (this.state !== 'blowing' || time < this.since) return
    this.air = Math.min(this.limit, this.air + time - this.since)
    this.since = time
    if (this.air >= this.limit) this.state = 'popped'
  }
  stop(time) {
    this.advance(time)
    if (this.state === 'blowing') this.state = this.air ? 'paused' : 'ready'
  }
  bank(time) {
    this.stop(time)
    if (this.state === 'paused') this.state = 'banked'
  }
}
