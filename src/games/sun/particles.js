// Flame sprites sample a periodic field carried upward by the draft.
const frames = 40, width = 56, height = 88, columns = 8
const smoke = frames, glow = smoke + 7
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
      const y = 1.05 - (row + .5) / height * 1.15
      const z = 5 * y - phase
      const bend = (.033 + .51 * y) * noise(5.9, z)
      const plume = .72 + noise(12, z) * .18
      for (let col = 0; col < width; col++) {
        const x = (col + .5) / width * 2 - 1
        const p = (offset + row * w + col) * 4
        if (frame < frames) {
          if (Math.abs(x-bend) > .91 - .24*y) continue
          const swirl = noise(2.8 * x + 8, z - .5 * x)
          const dx = x - bend + (.08 + .32 * y) * swirl
          if (Math.abs(dx) > .84 - .27*y) continue
          const roll = noise(5 * dx + 11, z * 2 + swirl)
          const wisp = noise(12 * dx + roll + 3, z * 3 - swirl)
          const across = dx + (.075 + .093*y) * (roll + .3 * wisp)
          const taper = .55 * (1 - y / plume)
          const inside = taper - Math.abs(across) + (.065 + .104*y) * (swirl + roll + .6*wisp)
          if (inside < -.032) continue
          const depth = unit(inside * 6)
          const root = unit((y + .08 - x*x*.14 + .05*roll)*6)
          const heat = unit(.77 - 1.03*y + .25*swirl + .18*roll + .08*wisp)
          const edge = unit(1 - Math.abs(inside-.06)*18)
          const brightness = unit((heat*.81 + .15*depth + .22*edge)*(.47+.53*root))
          data[p] = 255
          data[p+1] = 33 + brightness*242
          data[p+2] = 4 + 239*unit((brightness-.45)*1.72)**2
          const opacity = unit((inside+.032)*12) * (.38 + .58*brightness + edge*.3)
          data[p+3] = 254 * opacity * root * unit((1-y)*5) * unit((1-Math.abs(x))*10)
        } else {
          const v = (row + .5) / height * 2 - 1
          const falloff = unit(1 - x * x - v * v)
          if (!falloff) continue
          if (frame === glow) {
            data[p] = 255
            data[p + 1] = 50 + 104 * falloff ** 6
            data[p + 2] = 17
            data[p + 3] = 172 * falloff ** 3
          } else {
            const a = frame - smoke
            const nx = noise(x*1.57 + 3*a, v*1.6 + a)
            const ny = noise(x*1.7 + a, v*1.7 - a)
            const u = x + .34 * ny, b = v + .27 * nx
            const roll = noise(u*2.65-a, b*3+a)
            const n = noise(5*u + roll + a, 5*b - a + ny)
            const fine = noise(13*u + .4*n,13*b)
            const filament = unit(1-Math.abs(roll+.25*n-.25)*6)
            const density = unit(.4 + .38*nx + .09*n + .09*fine + .25*roll + .30*filament)
            const gray = (a<3 ? 106 : 238) + 20 * n
            data[p] = gray - 6
            data[p+1] = gray
            data[p+2] = gray + 8
            data[p+3] = unit(falloff*2) * falloff * density * 238
          }
        }
      }
    }
  }
  ctx.putImageData(pixels,0,0)
  return atlas
}

function sprite(ctx, frame, x, y, w, h, alpha) {
  ctx.globalAlpha = unit(alpha)
  ctx.drawImage(sheet, frame % columns * width, Math.floor(frame / columns) * height,
    width, height, x - w / 2, y - h / 2, w, h)
}

// Plume height, visible smoke and escaping flecks.
const reactions = {
  paper: [1, 1, 1], leaf: [1, 1, 1.2], cloth: [.88, 1.24, .77],
  cork: [.69, 1.32, .57], wood: [.72, 1.4, .63], bread: [.33, .98, .12],
  sweet: [.26, 1.04, 0], wax: [0, .59, 0]
}

export class Embers {
  constructor(seed = 1, material = 'paper') {
    this.rand = random(seed)
    this.flames = []
    this.motes = []
    this.time = 0
    const [height, smoke, flecks] = reactions[material] || reactions.paper
    this.height = height
    this.smoke = smoke
    this.flecks = flecks
  }

  step(dt, emitters, wind = 0) {
    dt = Math.min(.1, Math.max(0, dt))
    this.time += dt
    const rand = this.rand, flames = this.flames, motes = this.motes
    // Track the same tongue across simulation cells to keep its phase continuous.
    for (const f of flames) f.active = false
    for (const {x, y, power, dx = 0, dy = 0} of emitters) {
      if (!(power > 0)) continue
      let hit, best = 20 ** 2
      for (const f of flames) {
        if (f.active) continue
        const distance = (f.x - x) ** 2 + (f.y - y) ** 2
        if (distance < best) {
          best = distance
          hit = f
        }
      }
      if (!hit) {
        hit = {x, y, heat:0, peak:power, phase:rand()*frames, flip:rand()<.5 ? -1 : 1,
          size:.64 + rand()*.66, speed:.73 + rand()*.55, puff:0, spark:rand()}
        flames.push(hit)
      }
      hit.active = true
      hit.dx = dx
      hit.dy = dy
      hit.peak = Math.max(power, hit.peak)
      const advance = 11 * (1 - power / hit.peak)
      hit.x += (x + dx * advance - hit.x) * unit(dt * 22)
      hit.y += (y + dy * advance - hit.y) * unit(dt * 22)
      const target = power < .26 ? 0 : .18 + (power - .26) * .82 / .74
      // Neighbouring tongues alternately rise into a shared plume, then subside.
      const breeze = Math.sin(this.time*7 + x*.064 + y*.051)
      const angle = hit.phase * 8 * Math.PI / frames
      const pulse = Math.sin(angle) + Math.sin(angle*2)*.46
      const crest = unit(.53 + .5*breeze + .38*pulse + (hit.size-.87)*.9)
      const strength = this.height < .4 ? unit(crest*2.4-1.58)*.65 : .13+.87*crest
      hit.heat += (target*strength - hit.heat) * unit(dt * 15)
      hit.puff -= dt
      hit.spark -= dt * target * 2.2 * this.flecks
      if (hit.puff <= 0 && motes.length < 74) {
        hit.puff = (.16 + rand() * .1) * (target ? 2.10 : .68)
        const lift = target * this.height
        motes.push({kind:'smoke', x:hit.x, y:hit.y - lift*16, vx:rand()*12-6,
          vy:-52 - 26*lift - rand()*21, phase:rand()*6.28,
          variant:smoke+(target ? Math.floor(rand()*7) : 3+Math.floor(rand()*4)),
          age:0, life:1.27 + rand()*.77, size:.7 + rand()*.55, alpha:this.smoke * (target ? .62 : .68)})
      }
      if (target && this.flecks && hit.spark <= 0 && motes.length < 120) {
        hit.spark = .6 + rand()
        const ash = rand() < .39
        motes.push({kind:ash ? 'ash' : 'spark', x, y:y-target*5, vx:rand()*54-27,
          vy:-53-rand()*(ash ? 42 : 143), phase:rand()*6.28, age:0,
          life:(ash ? .87 : .26)+rand()*.59, size:.61+rand()*.94})
      }
    }
    for (let i = flames.length - 1; i >= 0; i--) {
      const f = flames[i]
      if (!f.active) f.heat -= dt * 6
      if (!f.active && f.heat <= 0) {
        flames.splice(i, 1)
        continue
      }
      f.phase = (f.phase + dt * 32 * f.speed) % frames
      f.lean = wind * .44 + Math.sin(this.time*5.3 + f.x*.032 + f.y*.009)*.123
    }
    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i]
      m.age += dt
      if (m.age >= m.life) {
        motes[i] = motes[motes.length - 1]
        motes.pop()
        continue
      }
      // The larger drift is shared across the object. Smaller eddies widen as
      // smoke lifts off, so adjacent wisps stay together before dispersing.
      const curl = Math.sin(this.time*3.24 + m.y*.066 + m.x*.019)
      const drift = wind * 52 + curl * Math.min(38, m.age*57)
      m.sway = drift*.009
      m.x += dt * (m.vx + drift + Math.sin(m.phase + m.age*6) * 8)
      m.y += dt * m.vy
      if (m.kind !== 'smoke') m.vy += dt * (m.kind === 'ash' ? 110 : 64)
    }
  }

  draw(ctx) {
    if (!this.flames.length && !this.motes.length) return
    sheet ??= makeSheet(ctx.canvas)
    ctx.save()
    for (const m of this.motes) {
      if (m.kind !== 'smoke') continue
      const t = m.age / m.life
      const alpha = m.alpha * unit(t*13) * (1-t)**1.5
      if (alpha < .025) continue
      const s = (7 + 83*t) * m.size
      const h = Math.min(s*3.5,22+s*1.15)
      if (m.age < .24 || alpha < .09) {
        sprite(ctx,m.variant,m.x,m.y,s,h,alpha)
      } else {
        ctx.save()
        ctx.translate(m.x, m.y)
        const fade = unit((m.age-.24)*4) * unit((alpha-.09)*9)
        ctx.rotate(fade*(m.sway + t*.88*Math.sin(m.phase+t*3)))
        sprite(ctx,m.variant,0,0,s,h,alpha)
        ctx.restore()
      }
    }
    for (const f of this.flames) {
      if (f.heat <= .09 || !this.height) continue
      const s = (25 + f.heat * 49) * this.height
      sprite(ctx,glow,f.x,f.y-s*.09,s*1.32,s,f.heat*.73)
    }
    for (const f of this.flames) {
      if (f.heat <= .09 || !this.height) continue
      const lick = 1 + .16*Math.sin(f.phase*6.28/frames*5) + .09*Math.sin(7*this.time + f.x*.12)
      const h = (8 + f.heat*87*this.height)*f.size*lick
      const w = (12 + f.heat*36*this.height)*(.71 + .28*f.size)
      // A narrow hot seam follows the tangent, even where a burnt hole curves.
      ctx.save()
      ctx.translate(f.x,f.y)
      ctx.rotate(Math.atan2(-f.dx,f.dy))
      sprite(ctx,glow,0,0,w*1.29,14,unit(f.heat*1.45))
      ctx.restore()
      ctx.save()
      ctx.translate(f.x,f.y)
      ctx.transform(f.flip,0,-f.lean,1,0,0)
      const phase = Math.floor(f.phase)
      if (f.heat > .42) {
        sprite(ctx,(phase+13)%frames,w*.24,-h*.203,w*.67,h*.49,unit(f.heat*1.45)*.9)
      }
      sprite(ctx,phase,0,-h*.413,w,h,unit(f.heat*1.94))
      ctx.restore()
    }
    for (const m of this.motes) {
      if (m.kind === 'smoke') continue
      const t = m.age/m.life
      if (m.kind === 'ash') {
        const roll = Math.sin(m.phase + m.age*13)
        ctx.globalAlpha = .7 * (1-t)
        ctx.fillStyle = roll < 0 ? '#453932' : '#d1cbc3'
        ctx.beginPath()
        ctx.ellipse(m.x,m.y,m.size*1.7,m.size*(.15+.53*Math.abs(roll)),roll*.95,0,Math.PI*2)
        ctx.fill()
      } else {
        sprite(ctx,glow,m.x,m.y,m.size*7,m.size*10,1-t)
        ctx.globalAlpha = 1-t*t
        ctx.strokeStyle = t < .44 ? '#fffbd4' : '#ff9432'
        ctx.lineWidth = m.size
        ctx.beginPath()
        ctx.moveTo(m.x,m.y)
        ctx.lineTo(m.x-m.vx*.016,m.y-m.vy*.016)
        ctx.stroke()
      }
    }
    ctx.restore()
  }
}
