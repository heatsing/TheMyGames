// The first three slots correspond to the original local best scores.
export const dishes = [
  {
    name: 'Golden fried rice', summary: 'Egg, peas & scallions', difficulty: 'Easy',
    prep: 'scallions', cuts: 4, oil: 15, sauce: 'Light soy', sauceLabel: 'SOY', dose: 12,
    turns: 4, heat: .42, width: .34, drift: 64, tolerance: 3,
    pieces: 146, kinds: [0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 7, 8],
    finish: 'The grains are golden and separate, with soft curds of egg.'
  },
  {
    name: 'Chili garlic prawns', summary: 'Garlic, peppers & chili oil', difficulty: 'Medium',
    prep: 'peppers', cuts: 5, oil: 12, sauce: 'Chili oil', sauceLabel: 'CHILI', dose: 8,
    turns: 5, heat: .48, width: .30, drift: 134, tolerance: 2.5,
    pieces: 80, kinds: [9, 18, 7, 9, 6, 7, 9, 10, 7, 10, 18, 9],
    finish: 'The plump prawns glisten with chili oil and toasted garlic.'
  },
  {
    name: 'Sesame lo mein', summary: 'Noodles, carrot & sesame oil', difficulty: 'Hard',
    prep: 'carrots', cuts: 6, oil: 10, sauce: 'Dark soy', sauceLabel: 'SOY', dose: 16,
    turns: 6, heat: .51, width: .27, drift: 222, tolerance: 2.2,
    pieces: 103, kinds: [11, 11, 6, 11, 11, 7, 11, 10, 11, 11, 7, 11],
    finish: 'The noodles are springy, with a thin, glossy coat of soy.'
  },
  {
    name: 'Tomato & egg', summary: 'Juicy tomatoes & soft eggs', difficulty: 'Easy',
    prep: 'tomatoes', cuts: 4, oil: 14, sauce: 'Ketchup', sauceLabel: 'KETCHUP', dose: 10,
    turns: 4, heat: .38, width: .36, drift: 82, tolerance: 3,
    pieces: 78, kinds: [12, 8, 8, 7, 12, 8, 12, 8, 7, 12, 8, 8],
    finish: 'Tender folds of egg soak up the sweet tomato juices.'
  },
  {
    name: 'Beef & broccoli', summary: 'Beef, broccoli & oyster sauce', difficulty: 'Medium',
    prep: 'broccoli', cuts: 5, oil: 13, sauce: 'Oyster sauce', sauceLabel: 'OYSTER', dose: 14,
    turns: 5, heat: .46, width: .30, drift: 152, tolerance: 2.5,
    pieces: 70, kinds: [14, 13, 14, 13, 18, 13, 14, 13, 18, 13, 14, 13],
    finish: 'The beef has a caramelized crust and the broccoli still snaps.'
  },
  {
    name: 'Kung pao chicken', summary: 'Chicken, peanuts & dried chilies', difficulty: 'Hard',
    prep: 'scallions', cuts: 6, oil: 11, sauce: 'Kung pao sauce', sauceLabel: 'SAUCE', dose: 18,
    turns: 6, heat: .53, width: .26, drift: 195, tolerance: 2.2,
    pieces: 95, kinds: [15, 16, 17, 7, 15, 15, 16, 15, 7, 18, 15, 17],
    finish: 'The tangy glaze clings to the chicken and the peanuts stay crisp.'
  }
]
const {min, max, abs, round, sin, cos} = Math
export const clamp = (x, a, b) => min(b, max(a, x))
const flames = {
  low:    {rate: .70, sear: .58},
  medium: {rate: 1,   sear: 1},
  high:   {rate: 1.3, sear: 1.5}
}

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
    this.checkpoint = null
    this.rescued = false
    this.flame = 'medium'
    this.energy = this.sear = 0
    this.notice = ''
    this.until = 0
    this.event = () => {}
  }
  advance(stage) {
    this.stage = stage
    this.age = 0
    this.pan = this.target = this.lift = this.slide = 0
    this.pouring = false
    // Each pour locks in the seasoning. A rescue replays only the tosses after it.
    if (this.active && !this.rescued) {
      const {turn, tryCount, burns, spills, energy, sear} = this
      this.checkpoint = {stage, turn, tryCount, burns, spills, energy, sear,
        food: this.food.map(piece => ({...piece}))}
    }
    this.event(stage)
  }
  get canRescue() { return this.stage === 'failed' && !!this.checkpoint }
  rescue() {
    if (!this.canRescue) return false
    Object.assign(this, this.checkpoint)
    this.rescued = true
    this.checkpoint = null
    this.heat = this.air = 0
    this.reason = ''
    this.setFlame('low')
    this.tip('Back on low heat')
    this.advance(this.stage)
    return true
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
  setFlame(value) {
    if (!Object.hasOwn(flames, value)) return false
    this.flame = value
    return true
  }
  // Heat already absorbed stays in the food while the pan cools on each toss.
  get doneness() {
    return max(this.turn / this.dish.turns, min(.98, this.energy / (.65 * this.dish.turns)))
  }
  get finishProfile() {
    const d = this.dish
    const browning = min(1, this.sear / (1.3 * d.turns) + this.burns * .06)
    const char = min(1, this.burns / 3 + max(0, browning - .8) * .5)
    const oil = min(1, (this.stage === 'oil' ? this.dose : this.oil) / (2 * d.oil))
    const glaze = min(1, (this.stage === 'sauce' ? this.dose : this.sauce) / (2 * d.dose))
    const portion = this.kept
    let title = 'Just right', note = d.finish
    if (this.burns >= 3) {
      title = 'Burnt'
      note = 'Blackened edges and a bitter aftertaste overpower the dish.'
    } else if (portion < .68) {
      title = 'Spilled'
      note = 'Only a small scattering of food made it back into the wok.'
    } else if (this.burns) {
      title = this.burns > 1 ? 'Heavily charred' : 'A little scorched'
      note = this.burns > 1 ? 'The darkest bits taste bitter and dry.' : 'A few crisp edges have started to blacken.'
    } else if (glaze > .5 + d.tolerance / (2 * d.dose)) {
      title = 'Heavy on sauce'
      note = d.sauce + ' pools around the edges of the plate.'
    } else if (glaze < .5 - d.tolerance / (2 * d.dose)) {
      title = 'Light on sauce'
      note = 'A thin coat of sauce leaves some bites almost bare.'
    } else if (oil > .5 + d.tolerance / (2 * d.oil)) {
      title = 'A little oily'
      note = 'A glossy film of oil collects beneath the food.'
    } else if (oil < .5 - d.tolerance / (2 * d.oil)) {
      title = 'Dry finish'
      note = 'The edges are dry and a few pieces stuck to the wok.'
    } else if (portion < .90) {
      title = 'Small serving'
      note = 'The food is evenly glazed, but some of it missed the wok.'
    } else if (browning > .73) {
      title = 'Deeply seared'
      note = 'Deep brown edges give each bite a smoky, toasted flavor.'
    } else if (browning < .35) {
      title = 'Gently cooked'
      note = 'A gentle heat left the surface soft and lightly colored.'
    }
    return {browning, char, glaze, oil, portion, title, note}
  }
  get pouringStage() { return this.stage === 'oil' || this.stage === 'sauce' }
  get goal() { return this.stage === 'oil' ? this.dish.oil : this.dish.dose }
  get tolerance() { return this.dish.tolerance }
  get catchGuide() {
    if (!this.air) return null
    // Use the same limits as move(). Difficult tosses can drift past the
    // end of the stove, but the player can still center the nearest edge.
    const x = clamp(this.landing, -165, 165)
    const aligned = abs(x - this.pan) <= 40
    const rail = v => clamp((v + 165) / 330, 0, 1)
    return {x, aligned, zone:[rail(x - 40), rail(x + 40)], cursor:rail(this.pan),
      cue:aligned ? 'Hold steady' : this.pan < x ? 'Right →' : '← Left'}
  }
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
    const {kinds, pieces} = this.dish
    this.food = Array.from({length:pieces}, (_, i) => {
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
      if (this.age > .65) {
        const flame = flames[this.flame]
        const heat = min(1 - this.heat, dt * this.dish.heat * flame.rate)
        this.heat += heat
        this.energy += heat
        this.sear += heat * flame.sear
      }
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
