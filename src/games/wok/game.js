export const dishes = [
  { name: 'Golden fried rice', prep: 'scallions', cuts: 4, oil: 15, sauce: 'Light soy', dose: 12, turns: 4, heat: .42, width: .34, drift: 64 },
  { name: 'Chili garlic prawns', prep: 'peppers', cuts: 5, oil: 12, sauce: 'Chili oil', dose: 8, turns: 5, heat: .48, width: .28, drift: 140 },
  { name: 'Sesame lo mein', prep: 'carrots', cuts: 6, oil: 10, sauce: 'Dark soy', dose: 16, turns: 6, heat: .56, width: .24, drift: 222 }
]
const {min, max, abs, round, sin, cos} = Math
export const clamp = (x, a, b) => min(b, max(a, x))
const groups = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 7, 8],
  [9, 5, 7, 9, 6, 7, 9, 10, 7, 10, 6, 9],
  [11, 11, 6, 11, 11, 7, 11, 10, 11, 11, 7, 11]
]

export class Kitchen {
  constructor(level = 0, random = Math.random) {
    this.level = level
    this.dish = dishes[level]
    this.random = random
    this.stage = 'prep'
    this.time = this.age = 0
    this.guides = Array.from({length: this.dish.cuts}, (_, i) => 600 * (i + 1) / (this.dish.cuts + 1) - 300)
    this.cuts = []
    this.pan = this.target = this.lift = this.air = this.heat = this.turn = this.tryCount = this.burns = this.spills = 0
    this.dose = this.oil = this.sauce = this.slide = 0
    this.pouring = false
    this.food = []
    this.notice = ''
    this.until = 0
    this.event = () => {}
  }
  advance(stage) {
    this.stage = stage
    this.age = 0
    this.pan = this.target = this.lift = this.slide = 0
    this.pouring = false
    this.event(stage)
  }
  tip(text, duration = 1.1) {
    this.notice = text
    this.until = this.time + duration
  }
  cut(x) {
    if (this.stage !== 'prep') return
    const guide = this.guides.find(v => abs(v - x) < 41)
    if (guide == null || this.cuts.some(c => c.guide === guide)) {
      this.tip('Aim for the dotted lines')
      return
    }
    this.cuts.push({guide, x: guide + (x - guide) * .6, time: this.time, error: abs(x - guide)})
    this.until = 0
    this.event('chop')
    if (this.cuts.length === this.guides.length) this.advance('sliced')
  }
  get pouringStage() { return this.stage === 'oil' || this.stage === 'sauce' }
  get goal() { return this.stage === 'oil' ? this.dish.oil : this.dish.dose }
  get tolerance() { return 3 - this.level * .5 }
  get zone() {
    if (this.pouringStage) return [(this.goal - this.tolerance) / 24, (this.goal + this.tolerance) / 24]
    return [.65 - this.dish.width / 2, .65 + this.dish.width / 2]
  }
  get kept() { return this.food.length ? 1 - this.spills / this.food.length : 1 }
  get active() { return this.stage === 'cook' || this.stage === 'finish' }
  get gold() {
    const [a, b] = this.zone
    return this.heat >= a && this.heat <= b
  }
  loadFood() {
    const kinds = groups[this.level]
    this.food = Array.from({length:[146, 80, 103][this.level]}, (_, i) => {
      const a = this.random() * 6.28, r = Math.sqrt(this.random()) * 168
      return { kind:kinds[i % kinds.length], phase:this.random() * 6.28,
        x:r * cos(a), z:r * sin(a), h:5 + this.random() * 21,
        y:0, rot:this.random() * 6.28, air:false, lost:false }
    }).sort((a,b)=>a.z-b.z)
  }
  pour() {
    if (this.pouringStage) this.pouring = true
  }
  release() {
    if (!this.pouringStage || !this.pouring) return
    this.pouring = false
    if (this.dose < 1) {
      this.tip('Keep holding to pour')
      return
    }
    const oil = this.stage === 'oil'
    const off = this.dose - this.goal
    this.tip(abs(off) <= this.tolerance ? 'Perfect pour!' : off > 0 ? 'A little heavy' : 'A little light')
    this[this.stage] = this.dose
    this.dose = 0
    this.heat = 0
    if (oil) this.loadFood()
    this.advance(oil ? 'cook' : 'finish')
  }
  move(x) {
    if (this.active) this.target = clamp(x, -165, 165)
  }
  toss(power = 1) {
    if (!this.active || this.air) return
    this.tryCount++
    this.onTime = this.gold
    if (this.heat > this.zone[1]) this.burns++
    this.tip(this.gold ? 'Catch!' : this.heat < this.zone[0] ? 'Too early' : 'Scorched!', .7)
    const speed = clamp(power, .83, 1.17)
    const offset = (this.tryCount % 2 ? 1 : -1) * this.dish.drift * (.75 + this.random() * .25)
    this.landing = clamp(this.pan + offset, -200, 200)
    this.startPan = this.pan
    this.heat = 0
    this.flightAge = 0
    this.before = this.spills
    for (const p of this.food) if (!p.lost) {
      p.air = true
      p.x += this.pan
      p.vy = (700 + this.random() * 230) * speed
      // Horizontal velocity aims for a common landing patch at each morsel's own flight time.
      p.vx = (this.landing - this.pan + (this.random() - .5) * 115) * 835 / p.vy
      p.vz = (this.random() - .5) * 130
      p.spin = (this.random() - .5) * 10
      this.air++
    }
    this.event('toss')
  }
  land() {
    const dropped = this.spills - this.before
    if (this.kept < .68 || this.burns >= 3) return this.fail()
    if (this.onTime) {
      this.turn++
      this.tip(dropped ? 'Nice toss · ' + dropped + ' spilled' : 'Perfect catch!', .85)
    }
    this.event('land')
    if (this.stage === 'cook' && this.turn >= Math.ceil(this.dish.turns / 2)) this.advance('sauce')
    if (this.turn === this.dish.turns) this.advance('plate')
  }
  fail() {
    this.reason = this.burns >= 3 ? 'Three scorches' : 'Too much spilled'
    this.advance('failed')
  }
  serve() {
    if (this.stage === 'plate') this.advance('serving')
  }
  get points() {
    const knife = round(20 * this.cuts.reduce((v, cut) => v + 1 - max(0, cut.error - 12) / 44, 0) / this.dish.cuts)
    const pour = (n, goal) => round(max(0, 15 - max(0, abs(n - goal) - this.tolerance) * 2))
    const flavor = pour(this.oil, this.dish.oil) + pour(this.sauce, this.dish.dose)
    const wok = round(max(0, 50 * this.kept - this.burns * 7 - max(0, this.tryCount - this.turn) * 2))
    return {knife, flavor, wok, total: knife + flavor + wok}
  }
  step(dt) {
    this.time += dt
    this.age += dt
    if (this.stage === 'sliced' && this.age > .53) this.advance('oil')
    if (this.stage === 'serving' && this.age >= 1.9) this.advance('served')
    if (this.pouring) {
      this.dose = min(24, this.dose + 11 * dt)
      if (this.dose >= 24) this.release()
    }
    if (!this.active) return
    this.pan += (this.target - this.pan) * min(1, dt * 17)
    if (!this.air) {
      this.lift = 0
      if (this.age > .65) this.heat += dt * this.dish.heat
      if (this.heat >= 1) {
        this.heat = 0
        this.burns++
        this.event('burn')
        if (this.burns >= 3) this.fail()
        else this.tip('Scorched!  ' + this.burns + ' / 3')
      }
      return
    }
    this.flightAge += dt
    this.lift = 52 * sin(Math.PI * min(1, this.flightAge / .42))
    for (const p of this.food) if (p.air) {
      p.x += dt * p.vx
      p.z += dt * p.vz
      p.y += dt * (p.vy - 835 * dt)
      p.vy -= 1670 * dt
      p.rot += p.spin * dt
      if (p.y > 0) continue
      p.air = false
      this.air--
      p.y = 0
      if (Math.hypot(p.x - this.pan, p.z * .96) > 257) {
        p.lost = true
        this.spills++
      } else {
        p.x = (p.x - this.pan) * .68 + (this.random() - .5) * 75
        p.z = p.z * .77 + (this.random() - .5) * 56
      }
    }
    if (!this.air) this.land()
  }
}
