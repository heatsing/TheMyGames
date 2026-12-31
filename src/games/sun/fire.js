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

// Each surface keeps a different kind of residue. The texture maps are built
// once, so the hot path only mixes a few layers under the spreading edge.
const styles = {
  paper: { pace: 1.02, flame: 1,   glow: 1,   grain: 1.1, cells: 21 },
  leaf:  { pace: 1.09, flame: .93, glow: .96, grain: .8,  cells: 15 },
  wood:  { pace: .83,  flame: .64, glow: .68, grain: 2,   cells: 12 },
  cloth: { pace: .97,  flame: .81, glow: .83, grain: 1.3, cells: 16 },
  sweet: { pace: .88,  flame: .52, glow: .06, grain: 1,   cells: 8 },
  wax:   { pace: .96,  flame: .38, glow: 0,   grain: 1,   cells: 24 },
  cork:  { pace: .91,  flame: .67, glow: .66, grain: .9,  cells: 7 },
  bread: { pace: 1,    flame: .59, glow: .08, grain: 1,   cells: 6 },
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

// Irregular pits for blisters and convex platelets for charcoal. A shared
// bent coordinate system breaks up the straight borders of the cells.
function relief(random, size, stretch) {
  const stride = Math.ceil(SIZE / size / stretch) + 6
  const length = stride * (Math.ceil(SIZE / size) + 6)
  const xs = Float32Array.from({length}, () => .1 + random() * .8)
  const ys = Float32Array.from({length}, () => .1 + random() * .8)
  const relief = {}
  return (x, y) => {
    x = x / (size * stretch) + 2
    y = y / size + 2
    const i = Math.floor(x), j = Math.floor(y)
    let nearest = 10, second = 10
    for (let yy = j-1; yy <= j+1; yy++) {
      for (let xx = i-1; xx <= i+1; xx++) {
        const p = xx + yy * stride
        const u = xx + xs[p] - x, v = yy + ys[p] - y
        const d = u*u + v*v
        if (d < nearest) {
          second = nearest
          nearest = d
          relief.light = u*.53 + v*.85
          relief.seed = xs[p]
        } else if (d < second) second = d
      }
    }
    relief.radius = Math.sqrt(nearest)
    relief.ridge = Math.sqrt(second) - relief.radius
    return relief
  }
}

function prepareSurface(field, random) {
  const {style, material, source, etch, weight} = field
  const count = SIZE * SIZE
  field.residue = etch ? source : new Uint8ClampedArray(count * 4)
  field.texture = new Uint8Array(count)
  field.uv = new Uint16Array(count)
  const islands = noise(random, 37 * style.grain, 46)
  const coarse = noise(random, 19 * style.grain, 16)
  const medium = noise(random, 6 * style.grain, 5)
  const fine = noise(random, 2.3 * style.grain, 2.3)
  const detail = etch ? null : relief(random, style.cells, style.grain)
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const p = y * SIZE + x, k = p * 4
      if (!source[k+3]) continue
      if (source[k+3] >= 80) {
        weight[cellAt(x,y)]++
        field.total++
      }
      const a = islands(x,y)-.5, b = coarse(x,y)-.5, c = medium(x,y)-.5
      const d = fine(x,y)-.5, grit = random()-.5
      const rough = b*.38 + c*.28 + d*.21 + grit*.13
      field.texture[p] = 128 + rough*253

      // Pack the two local sampling coordinates into a single word. 64 units
      // equal one simulation cell. Displace only the texture, not the hit test.
      const bendX = a*4 + c*2.6 + d
      const bendY = b*4 - d*2.6 + c
      const u = 64 + (x%CELL)*16 + (etch ? 0 : Math.round(16*bendX))
      const v = 64 + (y%CELL)*16 + (etch ? 0 : Math.round(16*bendY))
      field.uv[p] = u | (v << 8)
      if (etch) continue
      residue(field,k,x,y,a,rough,grit,bendX,bendY,detail(x+bendX,y+bendY))
    }
  }
  return coarse
}

function residue(field, k, x, y, a, rough, grit, dx, dy, detail) {
  const {material, source, residue:out} = field
  const {light,seed,radius,ridge} = detail
  const luma = (source[k]*.28 + source[k+1]*.60 + source[k+2]*.12)/255
  let r, g, b, alpha = 1
  if (material === 'wood' || material === 'cork') {
    // A dark fissure with one bright bevel. The wood grain still shows through.
    const cut = clamp(ridge*14)
    const lip = clamp(1 - Math.abs(ridge-.105)*11) * clamp(light*2+.45)
    const streak = Math.sin(y*2 + dy*1.8 + dx*.5)
    const charcoal = 7 + cut * (10 + seed*24 + light*19 + lip*52 + rough*38
      + grit*11 + (material === 'wood' ? 7*streak + 26*luma : 40*luma))
    r = charcoal*1.04 + 3
    g = charcoal*.98
    b = charcoal*.92
  } else if (material === 'bread' || material === 'sweet') {
    // The original crumbs and chips stay visible through the browned crust.
    const sugar = material === 'sweet'
    const blister = clamp((seed*.42 - radius + .085)*15)
    const glint = clamp((light-.08)*8) * blister
    const brown = clamp((luma-.46)*.95 + rough*.86 + .32 + a*.63 + (sugar ? .15 : 0))
    const relief = 9*grit + 30*light + glint*(sugar ? 120 : 59) - blister*22
    r = 32 + brown*(sugar ? 209 : 149) + relief
    g = 14 + brown*brown*(sugar ? 164 : 106) + relief
    b = 9 + brown*brown*(sugar ? 83 : 40) + relief
  } else if (material === 'wax') {
    // Glossy amber pools with raised rims and small reflected bubbles.
    const meniscus = a + rough*.25
    const rim = clamp(1 - Math.abs(meniscus-.08)*20)
    const bubble = clamp(1-Math.abs(radius-.094)*42) * clamp(1.3-seed*1.8)
    const shine = clamp(rim*clamp(light*2+.4) + bubble*clamp(light*6+.56))
    const depth = clamp(.50 - meniscus*1.15 + rough*.13)
    const v = light*14 + shine*118 - bubble*35 + grit*3
    r = 248 - depth*36 + v*.28
    g = 221 - depth*89 + v*.72
    b = 155 - depth*108 + v
    alpha = .83 + shine*.17
  } else {
    // Thin materials open out into the backdrop. Reproduce the actual leaf's
    // veins from local image contrast, plus a network of smaller filaments.
    let fibres = 0
    if (material === 'leaf') {
      const i = k+1
      const contrast = x<4 || x>=SIZE-4 || y<4 || y>=SIZE-4 ? 0 :
        Math.abs(source[i]*4 - source[i-16] - source[i+16]
          - source[i-16*SIZE] - source[i+16*SIZE])
      const vein = clamp((contrast-32)/74)
      fibres = Math.max(vein*1.43, clamp(1-ridge*13)*.78)
    } else if (material === 'cloth') {
      const warp = Math.cos((x + dx*.27)*1.61)
      const weft = Math.cos((y + dy*.26)*1.49)
      fibres = clamp((Math.max(warp,weft)-.69)*3.15)
    }
    const edge = a*.79 + rough*.61 + fibres*.23
      + (material === 'paper' ? -.018 : material === 'cloth' ? -.12 : -.076)
    const rim = clamp(1 - Math.abs(edge-.055)*16)
    const ash = clamp((rough + seed*.25 - .104)*4)
    const coal = 18 + grit*19 + luma*15 + ash*(material === 'paper' ? 136 : 66)
      + rim*62 + fibres*22 + light*12
    r = coal*1.05 + 5
    g = coal*.98
    b = coal*.89
    alpha = clamp(edge*18+.6)
  }
  out[k] = r
  out[k+1] = g
  out[k+2] = b
  out[k+3] = alpha*255
}

// Engraving stains the surface instead of replacing it. Light fibres rise at
// the shoulder of each stroke, especially on navy cloth and folded paper.
function engrave(src, dst, k, h, grain, material) {
  const r = src[k], g = src[k+1], b = src[k+2]
  const fibre = clamp((b-r)/27) * clamp((142-r)/60)
  const brown = material === 'bread' || material === 'sweet' || material === 'wax'
  const tone = grain*88 + (brown ? 17 : 0)
  const depth = clamp(h * (1.24 + grain*.45))
  const lip = clamp(1-Math.abs(h-.45)*2.6)
  const tint = 11 + Math.min(78,r*.19 + tone)
  dst[k] = mix(r, tint + fibre*120, depth) + lip*(31+fibre*52)
  dst[k+1] = mix(g, 7 + g*.105 + tone*.68 + fibre*91, depth) + lip*fibre*61
  dst[k+2] = mix(b, 5 + b*.08 + tone*.46 + fibre*46, depth) + lip*fibre*34
}

export class BurnField {
  static cellCount = COUNT
  constructor(sourceImageData, material, seed = 1, etch = false) {
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    this.etch = etch
    this.material = material
    this.style = styles[material] || styles.paper
    this.source = sourceImageData.data
    this.progress = this.activity = this.heat = 0
    this.surfaceChange = true
    this.ignited = this.complete = this.active = false
    this.emitters = []
    this.elapsed = this.energy = this.burned = this.total = 0

    // 0..1 is reversible warmth, 1..2 is the permanent char and ash phase.
    this.level = new Float32Array(COUNT)
    this.next = new Float32Array(COUNT)
    this.weight = new Uint8Array(COUNT)
    this.speed = new Float32Array(COUNT)
    this.dirty = new Uint8Array(COUNT)
    const coarse = prepareSurface(this, random)
    // A random but repeatable traversal also distributes the particle origins
    // among separate burning edges without sorting them each frame.
    this.spread = new Float32Array(COUNT)
    const cells = []
    for (let i = 0; i < COUNT; i++) {
      if (!this.weight[i]) continue
      this.speed[i] = .75 + random() * .50
      this.spread[i] = .27 + 1.46 * coarse(cx(i), cy(i))
      const j = Math.floor(random() * (cells.length + 1))
      cells.push(cells[j])
      cells[j] = i
    }
    this.cells = Uint16Array.from(cells)
    this.scale = Math.max(.45, Math.min(1.35, Math.sqrt(this.total / 82000)))
  }

  // Inactive objects only need the lattice and clock. The original sprite
  // and seed reproduce the detailed surface when the player returns.
  snapshot() {
    const {level, burned, progress, ignited, complete, active, energy, elapsed} = this
    return {level:level.slice(), burned, progress, ignited, complete, active, energy, elapsed}
  }

  restore({level, burned, progress, ignited, complete, active, energy, elapsed}) {
    this.level.set(level)
    Object.assign(this, {burned, progress, ignited, complete, active, energy, elapsed})
    this.penDown = false
    this.heat = this.activity = 0
    this.emitters.length = 0
    if (active && ignited) this.updateEmitters(0,0,0)
    this.dirty.fill(1)
    this.surfaceChange = true
    return this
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
    this.drawLine(ax,ay,x,y,dt,power)
    // Reflect the endpoints together. Neither pen ever connects across the
    // center, and the two lines form a single undoable gesture.
    if (this.mirror) this.drawLine(SIZE-ax,ay,SIZE-x,y,dt,power)
    this.penDown = true
    this.penX = x
    this.penY = y
    this.heat = this.level[cellAt(x, y)]
    this.emitters.push({x, y, power:this.heat * .21})
    if (this.mirror && this.weight[cellAt(SIZE-x,y)]) {
      this.emitters.push({x:SIZE-x,y,power:this.heat * .21})
    }
  }

  drawLine(ax,ay,x,y,dt,power) {
    const dx = x - ax, dy = y - ay, length2 = dx * dx + dy * dy
    const {level, dirty, weight} = this
    const radius = this.nibRadius ?? 7.2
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
  }

  tick(x, y, power) {
    const {level, next, cells, speed, dirty, weight, scale} = this
    // Releasing the beam lets the glow run out without clearing the board.
    this.energy = Math.max(power, this.energy - TICK * 1.25)
    this.active = this.energy > 0
    const spent = power && level[cellAt(x, y)] > 1.74
    const spread = (spent ? 3.5 : 4) * this.energy * this.style.pace * scale
    const beam = power * this.style.pace * (this.ignited ? 1.86 : 1.18)
    const radius2 = (29 * scale) ** 2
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
    // Pin each origin to the active front for most of its life. The outward
    // normal lets the particles follow an irregular rim rather than a circle.
    for (const point of emitters) {
      const h = level[cellAt(point.x, point.y)]
      if (h < 1 || h > 1.38 || point.dx === undefined) continue
      emitters[count++] = point
    }
    emitters.length = count
    if (this.ignited) {
      candidate: for (let j = 0; j < cells.length && emitters.length < 14; j++) {
        const i = cells[j], h = level[i]
        if (h < 1 || h > 1.24) continue
        const px = cx(i), py = cy(i)
        for (const point of emitters) {
          if ((px - point.x) ** 2 + (py - point.y) ** 2 < 23 * 23) continue candidate
        }
        emitters.push({x:px, y:py, power:0, dx:0, dy:0})
      }
      for (const point of emitters) {
        const i = cellAt(point.x,point.y)
        const dx = level[i-1] - level[i+1]
        const dy = level[i-STRIDE] - level[i+STRIDE]
        const len = Math.hypot(dx,dy) || 1
        point.dx = dx/len
        point.dy = dy/len
        point.power = this.style.flame*clamp((1.55 - level[i]) * 2.46)
        strongest = Math.max(strongest, point.power)
      }
    }
    this.activity = strongest * Math.min(1, .22 + Math.sqrt(emitters.length) * .23)
    if (localHeat > .34 && localHeat < 1 && emitters.length < 14) {
      emitters.push({x, y, power:this.heat * .24})
    }
  }

  // Return the visible residue, ignoring empty space and fresh hot edges.
  charAt(x, y) {
    if (this.etch || !(x >= 0 && x < SIZE && y >= 0 && y < SIZE)) return 0
    const p = Math.floor(y)*SIZE + Math.floor(x)
    if (!this.source[p*4+3]) return 0
    const pos = this.uv[p], u = (pos & 63)/64, v = ((pos >> 8) & 63)/64
    const i = (Math.floor(y/CELL)+(pos >> 14))*STRIDE + Math.floor(x/CELL) + ((pos >> 6) & 3)
    const h = mix(mix(this.level[i], this.level[i+1], u),
      mix(this.level[i+STRIDE],this.level[i+STRIDE+1],u),v)
    return clamp((h*(1 + (this.texture[p]/255-.5)*.38)-1.23)*2.1)
  }

  paint(ctx) {
    this.surfaceChange = !this.image || this.lastTarget !== ctx
    this.lastTarget = ctx
    if (!this.image) {
      this.image = ctx.createImageData(SIZE, SIZE)
      this.image.data.set(this.source)
    }
    // The fine displaced sample may borrow up to one tile on each side.
    const {dirty} = this
    for (let y = 0; y < SIZE; y += CELL) {
      let i = (y / CELL + 1) * STRIDE + 1
      for (let x = 0; x < SIZE; x += CELL, i++) {
        if (!dirty[i] && !dirty[i-1] && !dirty[i+1]
          && !dirty[i-STRIDE-1] && !dirty[i-STRIDE] && !dirty[i-STRIDE+1]
          && !dirty[i+STRIDE-1] && !dirty[i+STRIDE] && !dirty[i+STRIDE+1]) continue
        this.surfaceChange = true
        this.paintTile(y*SIZE+x, i)
      }
    }
    dirty.fill(0)
    ctx.putImageData(this.image, 0, 0)
  }

  paintTile(start, tile) {
    const {level, texture, source, residue, uv, style, etch} = this
    const dst = this.image.data
    const wax = this.material === 'wax'
    const food = this.material === 'bread' || this.material === 'sweet'
    for (let row = 0; row < CELL; row++) {
      for (let col = 0; col < CELL; col++) {
        const p = start + row * SIZE + col, k = p * 4
        if (!source[k+3]) continue
        const pos = uv[p], u = (pos & 63) / 64, v = ((pos >> 8) & 63) / 64
        const i = tile + ((pos >> 6) & 3) - 1 + ((pos >> 14)-1) * STRIDE
        const a = level[i], b = level[i+1], c = level[i+STRIDE], d = level[i+STRIDE+1]
        const h = mix(mix(a,b,u),mix(c,d,u),v)
        if (!h) {
          dst[k] = source[k]
          dst[k+1] = source[k+1]
          dst[k+2] = source[k+2]
          dst[k+3] = source[k+3]
          continue
        }
        const rough = texture[p]/255-.5
        if (etch) {
          engrave(source,dst,k,h,rough,this.material)
          continue
        }
        const hot = h*(1 + rough*.38)
        const toast = clamp((hot-.06)*1.35)*(wax ? .22 : 1)
        const soot = clamp((hot-.48)*2.32)
        const ash = wax || food ? clamp((hot-.60)*1.25) : clamp((hot-1.23)*2.1)
        const light = mix(mix(ember(a),ember(b),u),mix(ember(c),ember(d),u),v)
        const seam = clamp(1-Math.abs(hot-1.06)*8)
        const glow = light * (.1+.95*seam) * (.96+rough*1.8) * style.glow
        const flare = glow*glow
        // A fine bevel along the changing slope catches the top-left light.
        const slope = clamp(.5 + (a-d)*.65) - .5
        const bevel = slope * clamp(1-Math.abs(hot-.68)*1.6)
        const shade = bevel*52 + rough*26
        const dark = mix(1, .15, ash)
        const tint = food ? 117 : wax ? 243 : 23
        const keep = (1-soot)*(1-ash)
        const under = soot*(1-ash)
        const red = tint + shade
        const green = (food ? 47 : wax ? 195 : 14) + shade
        const blue = (wax ? 107 : 9) + shade
        dst[k]   = source[k]   * keep * (1-toast*.23) + under*red   + ash*residue[k]   + glow*412 + bevel*38*dark
        dst[k+1] = source[k+1] * keep * (1-toast*.54) + under*green + ash*residue[k+1] + flare*190 + bevel*32*dark
        dst[k+2] = source[k+2] * keep * (1-toast*.86) + under*blue  + ash*residue[k+2] + flare*flare*71 + bevel*17*dark
        dst[k+3] = source[k+3] * mix(1, residue[k+3]/255, ash)
      }
    }
  }
}

function mix(a,b,t) {
  return a + (b-a)*t
}

function ember(h) {
  return h >= 1 ? clamp((1.58 - h) * 3.4) : 0
}
