// All motion is in object space. A single sprite sheet is shared by every item.
const frames = 40, width = 56, height = 88, columns = 8
const smoke = frames, glow = smoke + 3
const unit = x => Math.min(1, Math.max(0, x))
let sheet

function random(seed) {
  let state = seed >>> 0
  return () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
}

function makeSheet(canvas) {
  const w = columns * width, h = Math.ceil((glow + 1) / columns) * height
  const atlas = canvas.ownerDocument?.createElement('canvas') ?? new canvas.constructor(w, h)
  atlas.width = w
  atlas.height = h
  const ctx = atlas.getContext('2d')
  const pixels = ctx.createImageData(w, h)
  const data = pixels.data

  // Advect periodic noise upwards, looping without a seam at the last frame.
  const rng = random(451)
  const field = Float32Array.from({length: 256}, () => rng() * 2 - 1)
  function noise(x, y) {
    const a = Math.floor(x), b = Math.floor(y)
    const i = a & 15, j = (a + 1) & 15, k = (b & 15) * 16, l = ((b + 1) & 15) * 16
    let u = x - a, v = y - b
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    return (field[k + i] * (1 - u) + field[k + j] * u) * (1 - v)
      + (field[l + i] * (1 - u) + field[l + j] * u) * v
  }
  for (let frame = 0; frame <= glow; frame++) {
    const offset = frame % columns * width + Math.floor(frame / columns) * w * height
    const phase = frame * 16 / frames
    for (let row = 0; row < height; row++) {
      const y = 1.06 - (row + .5) / height * 1.2
      const z = 6 * y - phase
      const bend = (.09 + .27 * y) * noise(5, z)
      for (let col = 0; col < width; col++) {
        const x = (col + .5) / width * 2 - 1
        const p = (offset + row * w + col) * 4
        if (frame < frames) {
          const swirl = noise(3 * x, 4.4 * y - phase)
          const dx = x - bend + (.12 + .24 * y) * swirl
          const eddy = noise(7 * dx + 5, 11 * y - phase)
          const envelope = 1 - y * 1.38 - dx * dx * (2.2 + y)
          const heat = envelope + (.18 + .38 * y) * (swirl + .52 * eddy + .22 * noise(17 * x, 24 * y - 2 * phase))
          const foot = unit((y + .11 - x * x * .14 + .06 * eddy) * 6.5)
          data[p] = 255
          data[p + 1] = 53 + 222 * heat
          data[p + 2] = 12 + 240 * Math.max(0, heat - .55)
          data[p + 3] = 246 * unit(heat * 3.8) * foot * unit((1 - y) * 5) * unit((1 - Math.abs(x)) * 6)
        } else {
          const dy = (row + .5) / height * 2 - 1
          const falloff = unit(1 - x * x - dy * dy)
          if (frame === glow) {
            data[p] = 255
            data[p + 1] = 42 + 95 * falloff ** 5
            data[p + 2] = 8
            data[p + 3] = 176 * falloff ** 3
          } else {
            const n = noise(x * 4, dy * 4 + frame * 5) + .55 * noise(x * 11, dy * 11)
            const gray = 46 + 72 * (frame - smoke) + 18 * n
            data[p] = gray
            data[p + 1] = gray - 3
            data[p + 2] = gray - 4
            data[p + 3] = 230 * falloff ** 1.8 * unit(.66 + n * .5)
          }
        }
      }
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return atlas
}

function sprite(ctx, frame, x, y, w, h, alpha) {
  ctx.globalAlpha = unit(alpha)
  ctx.drawImage(sheet, frame % columns * width, Math.floor(frame / columns) * height,
    width, height, x - w / 2, y - h / 2, w, h)
}

export class Embers {
  constructor(seed = 1) {
    this.rand = random(seed)
    this.flames = []
    this.motes = []
    this.time = 0
  }

  step(dt, emitters, wind = 0) {
    dt = Math.min(.1, Math.max(0, dt))
    this.time += dt
    const rand = this.rand, flames = this.flames, motes = this.motes
    // Match nearby points as the glowing edge advances, retaining phase and
    // emission timers. Retire disappearing tips over a few frames.
    for (const f of flames) f.active = false
    for (const {x, y, power} of emitters) {
      if (!(power > 0)) continue
      let hit, best = 18 ** 2
      for (const f of flames) {
        if (f.active) continue
        const distance = (f.x - x) ** 2 + (f.y - y) ** 2
        if (distance < best) {
          best = distance
          hit = f
        }
      }
      if (!hit) {
        hit = {x, y, heat: 0, phase: rand() * frames, flip: rand() < .5 ? -1 : 1,
          puff: 0, spark: rand(), size: .82 + rand() * .36}
        flames.push(hit)
      }
      hit.active = true
      hit.x += (x - hit.x) * unit(dt * 20)
      hit.y += (y - hit.y) * unit(dt * 20)
      const target = power < .26 ? 0 : .16 + (power - .26) * .84 / .74
      hit.heat += (target - hit.heat) * unit(dt * 12)
      hit.puff -= dt
      hit.spark -= dt * target * 3
      if (hit.puff <= 0 && motes.length < 125) {
        hit.puff = (.175 + rand() * .1) / (.52 + power)
        motes.push({kind: 'smoke', x: x + rand() * 7 - 3.5, y: y - target * 12,
          vx: rand() * 15 - 7.5, vy: -38 - 30 * power - rand() * 30,
          age: 0, life: 1.3 + rand() * .86, phase: rand() * 6.28, size: .7 + rand() * .5,
          alpha: .33 + power * .13})
      }
      if (target && hit.spark <= 0 && motes.length < 160) {
        hit.spark = .45 + rand()
        const ash = rand() < .26
        motes.push({kind: ash ? 'ash' : 'spark', x, y: y - target * 5,
          vx: rand() * 54 - 27, vy: -55 - rand() * 92, phase: rand() * 6.28,
          age: 0, life: (ash ? 1 : .32) + rand() * .57, size: .55 + rand() * 1.3})
      }
    }
    for (let i = flames.length - 1; i >= 0; i--) {
      const f = flames[i]
      if (!f.active) f.heat -= dt * 6
      if (!f.active && f.heat <= 0) flames.splice(i, 1)
      f.phase = (f.phase + dt * 30 * f.size) % frames
      f.lean = wind * .4 + Math.sin(this.time * 6 + f.x * .08) * .09
    }
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i]
      m.age += dt
      if (m.age >= m.life) {
        motes[i] = motes[motes.length - 1]
        motes.pop()
        continue
      }
      m.x += dt * (m.vx + wind * 49 + Math.sin(m.phase + m.age * 6) * 18)
      m.y += dt * m.vy
      if (m.kind !== 'smoke') m.vy += dt * 68
    }
  }

  draw(ctx) {
    if (!this.flames.length && !this.motes.length) return
    sheet ??= makeSheet(ctx.canvas)
    ctx.save()
    for (const m of this.motes) {
      if (m.kind !== 'smoke') continue
      const t = m.age / m.life
      const s = (11 + t * 78) * m.size
      const opacity = m.alpha * unit(t * 14) * (1 - t) ** 1.35
      if (opacity < .018) continue
      const shade = Math.floor(t * 3)
      const mix = shade === 2 ? 0 : unit((t * 3 - shade - .7) / .3)
      sprite(ctx, smoke + shade, m.x, m.y, s, s * 1.25, opacity * (1 - mix))
      if (mix > 0) sprite(ctx, smoke + shade + 1, m.x, m.y, s, s * 1.25, opacity * mix)
    }
    for (const f of this.flames) {
      if (f.heat <= .01) continue
      const s = 22 + f.heat * 65
      sprite(ctx, glow, f.x, f.y - s * .1, s * 1.3, s, f.heat * .78)
    }
    for (const f of this.flames) {
      if (f.heat <= .01) continue
      const h = (14 + f.heat * 57) * f.size
      ctx.save()
      ctx.translate(f.x, f.y)
      ctx.transform(f.flip, 0, -f.lean, 1, 0, 0)
      sprite(ctx, Math.floor(f.phase), 0, -h * .38, h * .75, h, unit(f.heat * 3))
      ctx.restore()
    }
    for (const m of this.motes) {
      if (m.kind === 'smoke') continue
      const t = m.age / m.life
      if (m.kind === 'ash') {
        ctx.globalAlpha = .8 * (1 - t)
        ctx.fillStyle = Math.sin(m.phase + m.age * 15) > 0 ? '#49443e' : '#b8aea2'
        ctx.fillRect(m.x, m.y, m.size * 1.8, m.size)
      } else {
        sprite(ctx, glow, m.x, m.y, m.size * 6, m.size * 8, 1 - t)
        ctx.globalAlpha = 1 - t * t
        ctx.fillStyle = t < .55 ? '#fff9a4' : '#ff8424'
        ctx.fillRect(m.x - m.size / 2, m.y, m.size, m.size * 1.8)
      }
    }
    ctx.restore()
  }
}
