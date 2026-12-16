// Game-space units. The source sprite never changes. A padded lattice drives
// both the coarse simulation and the full-resolution, textured burn surface.
const SIZE = 420
const CELL = 4
const STRIDE = SIZE / CELL + 3
const COUNT = STRIDE * STRIDE
const TICK = 1 / 60
const clamp = n => Math.max(0, Math.min(1, n))
const cx = i => (i % STRIDE - 1) * CELL
const cy = i => (Math.floor(i / STRIDE) - 1) * CELL
const cellAt = (x, y) => (Math.round(y / CELL) + 1) * STRIDE + Math.round(x / CELL) + 1

// Arcade pacing and palettes. Fibres stretch the texture along the grain.
const styles = {
  paper: { pace: 1.02, tint: 1,    holes: .45, fibre: 1.2 },
  leaf:  { pace: 1.09, tint: .84,  holes: .43, fibre: .8 },
  wood:  { pace: .83,  tint: .65,  holes: .22, fibre: 3.6 },
  cloth: { pace: .97,  tint: .78,  holes: .39, fibre: 1.7 },
  sweet: { pace: .88,  tint: .71,  holes: .28, fibre: 1 },
  wax:   { pace: .96,  tint: 1.12, holes: .35, fibre: 1 },
  cork:  { pace: .91,  tint: .77,  holes: .31, fibre: .9 },
  bread: { pace: 1,    tint: .68,  holes: .27, fibre: 1.1 },
}

function noise(random, width, height) {
  const stride = Math.ceil(SIZE / width) + 1
  const knots = Float32Array.from({length: stride * (Math.ceil(SIZE / height) + 1)}, random)
  return (x, y) => {
    const u = x / width, v = y / height
    const col = Math.floor(u), row = Math.floor(v)
    const p = col + row * stride
    const dx = u - col, dy = v - row
    return (knots[p] * (1 - dx) + knots[p + 1] * dx) * (1 - dy)
      + (knots[p + stride] * (1 - dx) + knots[p + stride + 1] * dx) * dy
  }
}

export class BurnField {
  constructor(sourceImageData, material, seed = 1, etch = false) {
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    this.etch = etch
    this.style = styles[material] || styles.paper
    this.source = sourceImageData.data
    this.progress = this.activity = this.heat = 0
    this.ignited = this.complete = this.active = false
    this.emitters = []
    this.elapsed = this.energy = this.burned = this.total = 0

    // 0..1 is reversible warmth, 1..2 is the permanent char and ash phase.
    this.level = new Float32Array(COUNT)
    this.next = new Float32Array(COUNT)
    this.weight = new Uint8Array(COUNT)
    this.speed = new Float32Array(COUNT)
    this.dirty = new Uint8Array(COUNT)
    this.grain = new Uint8Array(SIZE * SIZE)
    this.flakes = new Uint8Array(SIZE * SIZE)
    this.texture = new Uint8Array(SIZE * SIZE)
    const { fibre } = this.style
    const islands = noise(random, 42 * fibre, 45)
    const coarse = noise(random, 19 * fibre, 19)
    const medium = noise(random, 6 * fibre, 5)
    const fine = noise(random, 2.3 * fibre, 2.3)
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const p = y * SIZE + x
        const alpha = this.source[p * 4 + 3]
        if (!alpha) continue
        if (alpha >= 80) {
          this.weight[cellAt(x, y)]++
          this.total++
        }
        this.texture[p] = coarse(x, y) * 110 + medium(x, y) * 83 + fine(x, y) * 62
        this.grain[p] = random() * 256
        this.flakes[p] = islands(x, y) * 186 + this.texture[p] * .27
      }
    }
    // A random but repeatable traversal also distributes the particle origins
    // among separate burning edges without sorting them each frame.
    this.spread = new Float32Array(COUNT)
    const cells = []
    for (let i = 0; i < COUNT; i++) {
      if (!this.weight[i]) continue
      this.speed[i] = .75 + random() * .50
      this.spread[i] = .35 + 1.3 * coarse(cx(i), cy(i))
      const j = Math.floor(random() * (cells.length + 1))
      cells.push(cells[j])
      cells[j] = i
    }
    this.cells = Uint16Array.from(cells)
    this.scale = Math.max(.45, Math.min(1.35, Math.sqrt(this.total / 82000)))
  }

  step(dt, x, y, power) {
    const hit = x >= 0 && x < SIZE && y >= 0 && y < SIZE && this.weight[cellAt(x, y)]
    power = hit ? clamp(power) : 0
    dt = Math.max(0, Math.min(1, dt))
    if (this.etch) return this.drawStroke(dt, x, y, power)
    if (!power && !this.active) {
      this.heat = 0
      return
    }
    this.elapsed += dt
    while (this.elapsed >= TICK - 1e-9) {
      this.tick(x, y, power)
      this.elapsed -= TICK
    }
    const h = hit ? this.level[cellAt(x, y)] : 0
    this.heat = h < 1 ? h : Math.max(power, ember(h))
    this.progress = this.burned / (this.total || 1)
    this.complete = this.progress >= .70
    this.updateEmitters(x, y, h)
  }

  drawStroke(dt, x, y, power) {
    this.emitters.length = 0
    if (!power) {
      this.heat = 0
      this.penDown = false
      return
    }
    // Sweep a soft nib between samples so fast swipes on phones leave
    // uninterrupted lines. Etched marks stay below the ignition threshold.
    const ax = this.penDown ? this.penX : x, ay = this.penDown ? this.penY : y
    const dx = x - ax, dy = y - ay, length2 = dx * dx + dy * dy
    const {level, dirty, weight} = this
    const radius = 12
    const startX = Math.max(0, Math.ceil((Math.min(ax, x) - radius) / CELL))
    const startY = Math.max(0, Math.ceil((Math.min(ay, y) - radius) / CELL))
    const endX = Math.min(SIZE / CELL, Math.floor((Math.max(ax, x) + radius) / CELL))
    const endY = Math.min(SIZE / CELL, Math.floor((Math.max(ay, y) + radius) / CELL))
    for (let row = startY; row <= endY; row++) {
      for (let col = startX; col <= endX; col++) {
        const i = (row + 1) * STRIDE + col + 1
        if (!weight[i]) continue
        const px = col * CELL - ax, py = row * CELL - ay
        const t = clamp((dx * px + dy * py) / (length2 || 1))
        const d2 = (px - t * dx) ** 2 + (py - t * dy) ** 2
        const target = .99 * clamp((1 - d2 / (radius * radius)) * 1.48)
        if (target <= level[i]) continue
        level[i] = Math.min(target, level[i] + target * dt * power * 43)
        dirty[i] = dirty[i-1] = dirty[i-STRIDE] = dirty[i-STRIDE-1] = 1
      }
    }
    this.penDown = true
    this.penX = x
    this.penY = y
    this.heat = level[cellAt(x, y)]
    this.emitters.push({x, y, power:this.heat * .21})
  }

  tick(x, y, power) {
    const {level, next, cells, speed, dirty, weight, scale} = this
    // Releasing the beam lets the glow run out without clearing the board.
    this.energy = Math.max(power, this.energy - TICK * 1.25)
    this.active = this.energy > 0
    const spent = power && level[cellAt(x, y)] > 1.74
    const spread = (spent ? 3.05 : 3.85) * this.energy * this.style.pace * scale
    const beam = power * this.style.pace * (this.ignited ? 1.82 : 1.12)
    const radius2 = (54 * scale) ** 2
    const hot = k => level[k] >= 1 && level[k] < 1.7 ? 1 : 0
    for (let j = 0; j < cells.length; j++) {
      const i = cells[j]
      const h = level[i]
      if (h === 2) {
        next[i] = 2
        continue
      }
      if (h >= 1) {
        next[i] = Math.min(2, h + TICK * .57 * speed[i])
      } else {
        const dx = cx(i) - x, dy = cy(i) - y
        const focus = power && Math.max(0, 1 - (dx * dx + dy * dy) / radius2)
        let incoming = beam * focus * focus
        if (spread && this.ignited) {
          // Orthogonal neighbours contribute more strongly. Averaging the
          // diagonals into the front avoids a grid-shaped expanding diamond.
          const straight = hot(i - 1) + hot(i + 1) + hot(i - STRIDE) + hot(i + STRIDE)
          const diagonal = hot(i - STRIDE - 1) + hot(i - STRIDE + 1)
            + hot(i + STRIDE - 1) + hot(i + STRIDE + 1)
          incoming += spread * this.spread[i] * (straight * .68 + diagonal * .24)
        }
        if (!incoming && !h) {
          next[i] = 0
          continue
        }
        const cooling = incoming ? .23 * h : .86
        next[i] = Math.max(0, h + TICK * (incoming * speed[i] - cooling))
        if (next[i] >= 1) this.burned += weight[i]
      }
      if (next[i] !== h) {
        this.active = true
        dirty[i] = dirty[i-1] = dirty[i-STRIDE] = dirty[i-STRIDE-1] = 1
      }
    }
    this.ignited = this.burned > 0
    this.level = next
    this.next = level
  }

  updateEmitters(x, y, localHeat) {
    const {emitters, level, cells} = this
    let count = 0, strongest = 0
    // Keep a point for most of its flame's lifetime to prevent jumping.
    for (let j = 0; j < emitters.length; j++) {
      const point = emitters[j]
      const h = level[cellAt(point.x, point.y)]
      if (h < 1 || h > 1.54) continue
      point.power = clamp((1.69 - h) * 1.65)
      emitters[count++] = point
      strongest = Math.max(strongest, point.power)
    }
    emitters.length = count
    if (this.ignited) {
      candidate: for (let j = 0; j < cells.length && emitters.length < 14; j++) {
        const i = cells[j], h = level[i]
        if (h < 1 || h > 1.43) continue
        const px = cx(i), py = cy(i)
        for (const point of emitters) {
          if ((px - point.x) ** 2 + (py - point.y) ** 2 < 24 * 24) continue candidate
        }
        const power = clamp((1.69 - h) * 1.65)
        emitters.push({x:px, y:py, power})
        strongest = Math.max(strongest, power)
      }
    }
    this.activity = strongest * Math.min(1, .22 + Math.sqrt(emitters.length) * .23)
    if (localHeat > .43 && localHeat < 1 && emitters.length < 14) {
      emitters.push({x, y, power:this.heat * .24})
    }
  }

  paint(ctx) {
    if (!this.image) {
      this.image = ctx.createImageData(SIZE, SIZE)
      this.image.data.set(this.source)
    }
    const {dirty, level, weight} = this
    for (let y = 0; y < SIZE; y += CELL) {
      let i = (y / CELL + 1) * STRIDE + 1
      for (let x = 0; x < SIZE; x += CELL, i++) {
        if (!dirty[i]) continue
        dirty[i] = 0
        // Missing neighbours are outside the sprite. Extend across them to
        // keep the effect aligned with antialiased edges and narrow pieces.
        const a = level[i], b = level[i+1], c = level[i+STRIDE], d = level[i+STRIDE+1]
        const fill = (a + b + c + d) / ((weight[i] > 0) + (weight[i+1] > 0)
          + (weight[i+STRIDE] > 0) + (weight[i+STRIDE+1] > 0))
        this.paintTile(y * SIZE + x, weight[i] ? a : fill, weight[i+1] ? b : fill,
          weight[i+STRIDE] ? c : fill, weight[i+STRIDE+1] ? d : fill)
      }
    }
    ctx.putImageData(this.image, 0, 0)
  }

  paintTile(start, a, b, c, d) {
    const {grain, texture, flakes, source, style} = this
    const dst = this.image.data
    // Interpolate live embers separately: a cold char/clean boundary should
    // never look like an active flame just because its average level is 1.
    const la = ember(a), lb = ember(b), lc = ember(c), ld = ember(d)
    for (let row = 0; row < CELL; row++) {
      const t = row / CELL, left = a + (c - a) * t, right = b + (d - b) * t
      const l = la + (lc - la) * t, r = lb + (ld - lb) * t
      for (let col = 0; col < CELL; col++) {
        const p = start + row * SIZE + col, k = p * 4
        if (!source[k+3]) continue
        const u = col / CELL
        const level = left + (right - left) * u
        const grit = grain[p] / 255, rough = texture[p] / 255
        const h = level * (.74 + .40 * rough + .12 * grit)
        const toast = clamp((h - .07) * 1.4)
        const soot = clamp((h - .47) * 2)
        const ash = clamp((level - 1.32) * 1.6)
        const light = l + (r - l) * u
        const glow = light * clamp(1.65 - Math.abs(h - 1.08) * 5) * (.58 + .47 * grit + .7 * (rough - .5))
        const bright = glow * glow
        const fleck = clamp((rough + grit * .15 - .67) * 6)
        const luma = (source[k] + source[k+1] + source[k+2]) / 765
        const edge = (flakes[p] / 255 - style.holes) + (.08 * grit - .04)
        const rim = clamp(1 - Math.abs(edge - .034) * 18)
        const gray = 5 + grit * 9 + luma * 11 + ash * style.tint *
          (13 + 35 * luma + 102 * fleck + rim * 56 - 29 * clamp(1 - Math.abs(edge - .1) * 13))
        const keep = 1 - soot
        dst[k]   = source[k]   * keep * (1 - toast * .32) + soot * (gray + 6) + glow * 390
        dst[k+1] = source[k+1] * keep * (1 - toast * .70) + soot * gray + bright * 173
        dst[k+2] = source[k+2] * keep * (1 - toast * .95) + soot * (gray - 2) + bright * bright * 54
        // Ragged holes reveal the surface underneath, leaving a visible ash
        // silhouette even when every patch of the original has been touched.
        const hole = clamp(.5 - edge * 30)
        dst[k+3] = source[k+3] * (1 - ash * (.085 + .88 * hole))
      }
    }
  }
}

function ember(h) {
  return h >= 1 ? clamp((1.58 - h) * 3.4) : 0
}
