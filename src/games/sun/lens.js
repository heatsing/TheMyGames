// The metalwork is painted once per handedness. All distances are relative to
// a 100-unit lens so the same artwork works on both phone and desktop canvases.
const TAU = Math.PI * 2
const angle = .733
const frames = new Map()
let reflection, compression

function canvas(w, h) {
  if (typeof OffscreenCanvas === 'function') return new OffscreenCanvas(w, h)
  const node = globalThis.document?.createElement('canvas')
  if (node) { node.width = w; node.height = h }
  return node
}

function random(seed) {
  return () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296
}

function ramp(gradient, stops) {
  for (const [at, color] of stops) gradient.addColorStop(at, color)
  return gradient
}

function circle(c, x, y, r, color) {
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fillStyle = color
  c.fill()
}

function arc(c, radius, start, end, width, color, y = 0) {
  c.beginPath()
  c.arc(0, y, radius, start, end)
  c.lineWidth = width
  c.strokeStyle = color
  c.stroke()
}

function ring(c, outer, inner, color, y = 0) {
  c.beginPath()
  c.arc(0, y, outer, 0, TAU)
  c.arc(0, y, inner, TAU, 0, true)
  c.fillStyle = color
  c.fill()
}

// Bright sky, deep shadows and the warm tabletop reflected in polished brass.
const brass = [
  [0,'#92602e'],[.04,'#56381e'],[.08,'#daa05c'],[.14,'#ffe6a1'],
  [.19,'#a46331'],[.28,'#4c2718'],[.39,'#ad7035'],[.42,'#f8d58c'],
  [.49,'#fff3bb'],[.53,'#a36e34'],[.62,'#764526'],[.66,'#b17a3c'],
  [.71,'#fff3ba'],[.76,'#f4bc68'],[.81,'#b57237'],[.87,'#83572d'],
  [.9,'#f1ca81'],[.94,'#ffefb9'],[1,'#92602e']
]

function screw(c, x, y, size, rotation) {
  c.save()
  c.translate(x, y)
  c.rotate(rotation)
  circle(c, 0, .4, size + .6, '#54351e')
  circle(c, 0, 0, size, ramp(c.createLinearGradient(0,-size,0,size), brass))
  c.fillStyle = '#fff2c3'
  c.fillRect(-size, -.14, 2 * size, .86)
  c.fillStyle = '#462b18'
  c.fillRect(-size, -.53, 2 * size, .93)
  c.restore()
}

function rim(c) {
  const polish = tilt => ramp(c.createConicGradient
    ? c.createConicGradient(tilt, 0, 0)
    : c.createLinearGradient(-100, -tilt * 24, 100, tilt * 24), brass)
  const face = polish(.22)
  const bevel = polish(1.94)
  const wall = polish(-.54)
  ring(c, 100, 90, '#321a0f', 5.6)
  ring(c, 99.8, 90, wall, 4.7)
  ring(c, 99.8, 90, '#44291598', 4.45)
  arc(c,99.7,.12,2.8,.45,'#ffedbe7d',4)
  ring(c, 99.7, 90, wall, 2.5)
  ring(c, 99.4, 90, '#29150e88', 2)
  ring(c, 100.2, 88.7, '#3c2319')
  ring(c, 99.7, 89, bevel)
  ring(c, 98.6, 90, '#51321d')
  ring(c, 98.1, 91, face)
  ring(c, 96.9, 96.5, '#fff1c294')
  ring(c, 92.3, 91.9, '#5132179c')
  ring(c, 91.4, 88.8, bevel)
  ring(c, 90.6, 88.5, '#321e13')
  ring(c, 90.1, 88.7, wall)
  arc(c, 99.2, 3.34, 4.56, .8, '#fffbda')
  arc(c, 97.7, 3.58, 4.1, .8, '#fffce2')
  arc(c, 89.6, .06, 1.14, .9, '#fff4ad')
  // Very fine concentric turning marks break up the hand-polished metal.
  const rand = random(28)
  for (let i = 0; i < 400; i++) {
    const a = rand() * TAU
    arc(c, 91.7 + 6*rand(),a,a+.025+rand()*.45,.17+rand()*.34,i%3?'#45251124':'#fff8e641')
  }
  for (let i = 0; i < 4; i++) {
    const a = .048 + i * Math.PI / 2
    screw(c, 94.6 * Math.cos(a), 94.6 * Math.sin(a), 1.92, i * .87 + .44)
  }
}

function collar(c, x, width, radius, knurl = false) {
  c.fillStyle = ramp(c.createLinearGradient(0,-radius,0,radius), [
    [0,'#442412'],[.055,'#b17736'],[.16,'#ffe3a0'],[.23,'#fffbce'],
    [.3,'#efc682'],[.44,'#c48b43'],[.63,'#7b401a'],[.74,'#482515'],
    [.87,'#7f4b25'],[.95,'#e6a559'],[1,'#4a2410']
  ])
  c.beginPath()
  c.roundRect(x,-radius,width,radius*2,Math.min(1.7,width/2))
  c.fill()
  c.fillStyle = '#fff2c27d'
  c.fillRect(x+.4,1-radius,.7,radius*2-2)
  c.fillStyle = '#2814049e'
  c.fillRect(x+width-.9,1-radius,.94,radius*2-2)
  if (knurl) {
    for (let dy = -radius+.8; dy < radius; dy += 1.53) {
      c.fillStyle = '#4b260f77'
      c.fillRect(x+.4,dy,width-.8,.72)
    }
  }
}

function handle(c, side) {
  c.save()
  c.scale(side,1)
  c.rotate(angle)
  // Shaped walnut grip with a long reflected highlight and fine curved grain.
  c.beginPath()
  c.moveTo(129,-12)
  c.bezierCurveTo(151,-20,172,-21,195,-19)
  c.bezierCurveTo(231,-16,245,-14,274,-19)
  c.bezierCurveTo(298,-23,315,-19,315,0)
  c.bezierCurveTo(315,19,298,23,274,19)
  c.bezierCurveTo(245,14,231,16,195,19)
  c.bezierCurveTo(172,21,151,20,129,12)
  c.closePath()
  c.fillStyle = ramp(c.createLinearGradient(0,-20,0,20), [
    [0,'#170c0a'],[.09,'#4c2116'],[.18,'#8f4422'],[.265,'#a45b30'],
    [.31,'#8c4322'],[.45,'#6a301a'],[.62,'#421b12'],[.81,'#261010'],
    [.91,'#472014'],[1,'#190c0c']
  ])
  c.fill()
  c.save()
  c.clip()
  for (let i=0; i<83; i++) {
    const y = i*.51 - 21
    c.beginPath()
    c.moveTo(132,y)
    c.bezierCurveTo(186,y*1.32+Math.cos(i*15)*3,221,y*.62+Math.sin(i*51)*5,286,y+Math.sin(i*24)*1.3)
    c.lineWidth = .26 + .52 * Math.abs(Math.sin(i*44))
    c.strokeStyle = i%4 ? '#280d0955' : '#f0a7706b'
    c.stroke()
  }
  c.fillStyle = ramp(c.createLinearGradient(132,0,315,0), [
    [0,'#160507ed'],[.09,'#2a0a0444'],[.18,'#fac38e12'],[.43,'#28080833'],
    [.72,'#330c0440'],[.83,'#c8783826'],[.91,'#14070822'],[1,'#0f0505e8']
  ])
  c.fillRect(129,-22,188,44)
  c.beginPath()
  c.moveTo(144,-9)
  c.bezierCurveTo(173,-14,213,-10,255,-8)
  c.bezierCurveTo(191,-8,175,-5,144,-9)
  c.fillStyle = '#ffddad3b'
  c.fill()
  c.fillStyle = ramp(c.createRadialGradient(297,-11,0,298,-7,25), [
    [0,'#fff8d87a'],[.19,'#ffdcac4b'],[.52,'#ffdcc714'],[.86,'#12090822'],[1,'#0d050444']
  ])
  c.fillRect(291,-22,28,44)
  c.restore()
  collar(c,279,2,19.9)
  collar(c,282,7,20.4,true)
  collar(c,289,2,20.45)
  collar(c,102,31,8.8)
  collar(c,98,6,17)
  collar(c,103,4.3,14.4)
  collar(c,107,2.4,11)
  collar(c,113,3.2,10.4)
  collar(c,118,4,11.5)
  collar(c,122,21,14.8)
  collar(c,124,2,15.4)
  collar(c,134,6,15.45,true)
  collar(c,140,3.7,15.8)
  c.restore()
}

// Cache the projected silhouette separately. Its offset changes as the glass
// tilts, while the contact shadow stays attached to the ferrule and grip.
function silhouette(c, side) {
  ring(c,100,88,'#20130d')
  c.save()
  c.scale(side,1)
  c.rotate(angle)
  c.beginPath()
  c.roundRect(98,-10,52,20,7)
  c.roundRect(130,-17,184,34,15)
  c.fillStyle = '#21110b'
  c.fill()
  c.restore()
}

function hardware(c, side, scale) {
  c.save()
  c.shadowColor = '#301b12a1'
  c.shadowBlur = 6*scale
  c.shadowOffsetX = 2*scale
  c.shadowOffsetY = 5*scale
  silhouette(c,side)
  c.restore()
  circle(c,0,0,90,ramp(c.createRadialGradient(0,0,28,0,0,90),[
    [0,'#90fff900'],[.5,'#9ce1f50c'],[.78,'#256b742e'],[.89,'#1b41485f'],
    [.954,'#80ddd574'],[.975,'#c5fffc55'],[1,'#0d262bde']
  ]))
  // Shading from the lip of the brass seat, strongest opposite the sun.
  arc(c,86,2.48,5.83,6,ramp(c.createLinearGradient(-40,-88,10,8),[
    [0,'#181613bb'],[1,'#18161300']
  ]))
  rim(c)
  handle(c,side)
}

function metalwork(side, radius) {
  const scale = Math.max(2, Math.min(4, Math.ceil(radius/100)))
  const cached = frames.get(side)
  if (cached && cached.scale >= scale) return cached
  const left = side > 0 ? -129 : -275
  const surface = canvas(415*scale,401*scale)
  if (!surface) return
  const brush = surface.getContext('2d')
  brush.scale(scale,scale)
  brush.translate(-left,129)
  hardware(brush,side,scale)
  const shadow = canvas(415,401)
  const cast = shadow.getContext('2d')
  cast.translate(-left,129)
  cast.save()
  cast.translate(-430,0)
  cast.shadowColor = '#190c04e0'
  cast.shadowBlur = 11
  cast.shadowOffsetX = 430
  silhouette(cast,side)
  cast.restore()
  caustic(cast)
  const frame = {surface,shadow,left,scale}
  frames.set(side,frame)
  return frame
}

function glow(c, x, y, r, stops) {
  circle(c,x,y,r,ramp(c.createRadialGradient(x,y,0,x,y,r),stops))
}

function projection(c, frame, tilt, focus) {
  const dx = 11 + 4*focus + 7*tilt
  const dy = 15 + 6*focus
  c.save()
  c.globalAlpha = .72 - .16*focus
  c.drawImage(frame.shadow,frame.left+dx,-129+dy,415,401)
  c.restore()
}

function caustic(c) {
  glow(c,0,0,100,[[0,'#37160950'],[.82,'#34120939'],[1,'#32150900']])
  // Feather the ends of the crescent refracted by the lower edge.
  c.globalAlpha = .075
  const light = ramp(c.createRadialGradient(0,0,75,0,0,96),[
    [0,'#fff0bf00'],[.5,'#ffe38548'],[.69,'#fff3bb9b'],[1,'#ffb33b00']
  ])
  for (let i=0; i<11; i++) arc(c,84,.04+i*.054,1.77-i*.054,23,light)
}

// A small shared sky texture suggests trees reflected in the glass. The
// periphery drifts over the surface as the player's viewing angle changes.
function sky() {
  if (reflection) return reflection
  reflection = canvas(440,440)
  if (!reflection) return
  const c = reflection.getContext('2d')
  c.scale(2,2)
  c.translate(110,110)
  const rand = random(379)
  glow(c,-49,-64,86,[[0,'#b4defcaa'],[.4,'#a4d5ff75'],[.78,'#d5f7fc17'],[1,'#e6f3ff00']])
  for (let i=0; i<74; i++) {
    const a = 2.68+rand()*2.45, d = 63+rand()*39
    const x = Math.cos(a)*d, y = Math.sin(a)*d
    glow(c,x,y,5+rand()*16,[[0,'#123e3982'],[.56,'#2346425b'],[1,'#485a4d00']])
  }
  for (let i=0; i<115; i++) {
    const a = 3.13+rand()*1.98, d = 55+rand()*40
    const x = Math.cos(a)*d, y = Math.sin(a)*d
    c.globalAlpha = .12 + rand()*.52
    glow(c,x,y,1+rand()*5,[[0,'#fffef6a4'],[.63,'#f6feea9e'],[.82,'#cffcf872'],[1,'#d7f7ff00']])
  }
  c.globalAlpha = 1
  return reflection
}

function glass(c, scene, x, y, r, focus, tilt, view, t, offset) {
  const zoom = offset ? 2.08 : 1.32 + .25*focus
  const dx = offset ? 0 : tilt*r*.034*(1-focus)
  c.save()
  c.beginPath()
  c.arc(0,0,90,0,TAU)
  c.clip()
  const reach = r*.91/zoom
  if (offset && (x<reach || y<reach || x>scene.width-reach || y>scene.height-reach)) {
    c.fillStyle = '#492f20'
    c.fillRect(-91,-91,182,182)
  }
  c.drawImage(scene,x+dx-reach,y-reach,reach*2,reach*2,-91,-91,182,182)
  // Fade in a wider field near the edge. The feathered radial mask avoids
  // abrupt jumps in straight lines crossing the curved sides of the glass.
  if (!compression) compression = canvas(256,256)
  if (compression) {
    const edge = compression.getContext('2d')
    const src = reach*1.112
    edge.clearRect(0,0,256,256)
    edge.drawImage(scene,x+dx-src,y-src,src*2,src*2,0,0,256,256)
    edge.globalCompositeOperation = 'destination-in'
    edge.fillStyle = ramp(edge.createRadialGradient(128,128,85,128,128,128),[
      [0,'#fff0'],[.41,'#ffffff14'],[.78,'#ffffff72'],[1,'#ffffffde']
    ])
    edge.fillRect(0,0,256,256)
    edge.globalCompositeOperation = 'source-over'
    c.drawImage(compression,-91,-91,182,182)
  }
  c.rotate(.12*view+.28*tilt+.022*Math.sin(t*.89))
  if (sky()) {
    c.globalAlpha = .46 + .09*tilt
    c.drawImage(reflection,-110+tilt*12,-110+view*8,220,220)
    c.globalAlpha = 1
  }
  c.beginPath()
  c.arc(0,0,86,3.02,5.25)
  c.bezierCurveTo(-32,-88,-72,-14,-85,10)
  c.fillStyle = ramp(c.createLinearGradient(-72,-66,-21,-8),[
    [0,'#f3ffffae'],[.46,'#e3ffff3a'],[1,'#f0ffff00']
  ])
  c.fill()
  arc(c,84,3.38,4.49,1.3,'#efffffaf')
  arc(c,81,3.72,4.28,2.2,'#fffffbb2')
  arc(c,85,.04,1.21,1,'#fff6bd99')
  arc(c,82,.39,.78,2.1,'#fffffbd7')
  arc(c,79,.47,.63,.75,'#fffffbb0')
  c.restore()
}

function glints(c, tilt, view, focus, heat, t, side) {
  const yaw = tilt*.44+view*.26+Math.sin(t*.86)*.035
  c.save()
  c.globalCompositeOperation = 'lighter'
  // Sun reflected off the convex front surface, with two faint internal ghosts.
  c.save()
  c.rotate(yaw)
  const shift = 8*tilt-4*focus
  const x = -51+shift, y = -48-shift*.35
  c.globalAlpha = .72-.2*focus
  glow(c,x,y,24,[[0,'#fffff7e0'],[.24,'#fffde764'],[.63,'#ebe7b31f'],[1,'#fff5c500']])
  glow(c,x,y,5,[[0,'#fffffff5'],[.6,'#fffffccf'],[1,'#fffff500']])
  glow(c,-x*.81,-y*.81,7,[[0,'#b0f7ec2f'],[.64,'#bffaf52a'],[1,'#9ce3ef00']])
  glow(c,-x*1.12,-y*1.12,3,[[0,'#ffd0aa4c'],[1,'#ffa66200']])
  c.globalAlpha = .6
  glow(c,-57,-76,11,[[0,'#fff8d0be'],[.34,'#fffad56f'],[1,'#fff8c800']])
  glow(c,75,57,8,[[0,'#fff9cb92'],[1,'#fff7c200']])
  c.restore()
  if (heat > .1) {
    c.globalAlpha = heat*(.42+.08*Math.sin(t*17))
    arc(c,91,.22+tilt*.21,2.68+tilt*.21,7,ramp(c.createLinearGradient(0,0,0,95),[
      [0,'#ff6f0000'],[.64,'#ff3f002b'],[1,'#ff6000b9']
    ]))
  }
  c.scale(side,1)
  c.rotate(angle)
  c.translate(191+tilt*26+view*12,-9+tilt*3)
  c.scale(1,.058)
  glow(c,0,0,55,[[0,'#fff6d57a'],[.38,'#ffdbac47'],[1,'#ffdea900']])
  c.restore()
}

function sunlight(c, focus, heat, t) {
  const blur = 1-focus
  const core = 2.6+10*blur*blur
  const glowSize = 19+blur*24+heat*(19+Math.sin(t*13))
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = .08+.65*focus*focus+.26*heat
  glow(c,0,0,glowSize,[[0,'#ffdc70de'],[.24,'#ff9e2a4e'],[.56,'#ff8c1620'],[1,'#ff731000']])
  c.globalAlpha = .08+.92*focus*focus
  glow(c,0,0,core*1.8,[[0,'#ffffff'],[.22,'#fffadfdd'],[.51,'#ffcd5d75'],[1,'#ffbe3400']])
  if (focus > .5) {
    c.globalAlpha = (focus-.5)*1.66
    c.rotate(-.27)
    for (let i=0; i<4; i++) {
      c.rotate(Math.PI/2)
      const w = (i%2 ? 21 : 12)*(.55+focus*.45)
      c.beginPath()
      c.moveTo(0,-.81)
      c.lineTo(w,0)
      c.lineTo(0,.81)
      c.fillStyle = ramp(c.createLinearGradient(0,0,w,0),[[0,'#fffdef'],[1,'#fff4c200']])
      c.fill()
    }
  }
  c.restore()
}

export function drawLens(ctx, scene, x, y, r, focus, heat, t, side = 1, tilt = 0, sample = null) {
  if (!(r > 0)) return
  if (sample) {
    ctx.save()
    ctx.translate(sample.x,sample.y)
    ctx.scale(r/135,r/135)
    sunlight(ctx,focus,heat,t)
    circle(ctx,0,0,3,'#fff9da')
    ctx.restore()
  }
  tilt = Math.min(1,Math.max(-1,tilt))
  const view = x/scene.width-y/scene.height
  const frame = metalwork(side,r)
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r/100,r/100)
  ctx.scale(1-.028*tilt*tilt,1)
  if (frame) projection(ctx,frame,tilt,focus)
  glass(ctx,scene,sample?.x??x,sample?.y??y,r,focus,tilt,view,t,!!sample)
  if (frame) ctx.drawImage(frame.surface,frame.left,-129,415,401)
  else hardware(ctx,side,r/100)
  glints(ctx,tilt,view,focus,heat,t,side)
  sunlight(ctx,focus,heat,t)
  ctx.restore()
}
