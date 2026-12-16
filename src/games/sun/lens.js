// The metalwork is painted once per handedness. All distances are relative to
// a 100-unit lens so the same artwork works on both phone and desktop canvases.
const TAU = Math.PI * 2
const angle = .733
const frames = new Map()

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
  ring(c, 100, 90, '#452a19', 3.2)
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

function frame(c, side, scale) {
  c.save()
  c.shadowColor = '#23120994'
  c.shadowBlur = 11 * scale
  c.shadowOffsetX = 8 * scale
  c.shadowOffsetY = 14 * scale
  ring(c,100,90,'#231309')
  c.scale(side,1)
  c.rotate(angle)
  c.beginPath()
  c.roundRect(100,-8,64,16,7)
  c.roundRect(132,-12,180,24,11)
  c.fillStyle = '#2e1c0f'
  c.fill()
  c.restore()
  rim(c)
  handle(c, side)
}

function drawFrame(c, side, radius) {
  const scale = Math.max(2, Math.min(4, Math.ceil(radius / 100)))
  const left = side > 0 ? -129 : -275
  const cached = frames.get(side)
  if (!cached || cached.scale < scale) {
    const surface = typeof OffscreenCanvas === 'function'
      ? new OffscreenCanvas(415 * scale, 401 * scale)
      : globalThis.document?.createElement('canvas')
    if (!surface) return frame(c, side, radius / 100)
    surface.width = 415 * scale
    surface.height = 401 * scale
    const brush = surface.getContext('2d')
    brush.scale(scale, scale)
    brush.translate(-left, 129)
    frame(brush, side, scale)
    frames.set(side, { surface, scale })
  }
  c.drawImage(frames.get(side).surface, left, -129, 415, 401)
}

function glass(c, scene, x, y, r, focus, t) {
  const zoom = 1.36 + .21 * focus
  // Thin annuli compress the reflected scene near the edge of the convex glass.
  for (const radius of [90, 86, 81, 74]) {
    const src = r * radius / (100 * zoom - (radius-74)**2 * .024)
    c.save()
    c.beginPath()
    c.arc(0,0,radius,0,TAU)
    c.clip()
    c.drawImage(scene,x-src,y-src,src*2,src*2,-radius,-radius,radius*2,radius*2)
    c.restore()
  }
  circle(c,0,0,89.5,ramp(c.createRadialGradient(0,0,36,0,0,90),[
    [0,'#a1fff900'],[.53,'#9fdedc0b'],[.8,'#4997902e'],[.91,'#2c585c57'],
    [.97,'#8ffffa60'],[1,'#113835c4']
  ]))
  c.save()
  c.rotate(.04 * Math.sin(t*.97) + .17 * (x/scene.width-y/scene.height))
  c.beginPath()
  c.arc(0,0,86,3.14,5.21)
  c.bezierCurveTo(-30,-81,-57,-21,-86,0)
  c.fillStyle = ramp(c.createLinearGradient(-72,-66,-21,-8),[
    [0,'#f3ffffb3'],[.46,'#e3ffff3a'],[1,'#f0ffff00']
  ])
  c.fill()
  arc(c,84,3.38,4.49,1.3,'#efffffaf')
  arc(c,81,3.72,4.28,2.2,'#fffffbb2')
  arc(c,85,.04,1.21,1,'#fff6bd93')
  arc(c,82,.39,.78,2.1,'#fffffbb7')
  c.restore()
}

function sunlight(c, focus, heat, t) {
  const blur = 1 - focus
  const core = 2.1 + 12 * blur**1.7
  const glow = 19 + blur*26 + heat*20 + heat*Math.sin(t*13)
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = .42 + .29*focus + .29*heat
  circle(c,0,0,glow,ramp(c.createRadialGradient(0,0,0,0,0,glow),[
    [0,'#ffda65'],[.24,'#ff8d252f'],[.53,'#f9791116'],[1,'#ff791000']
  ]))
  c.globalAlpha = .53 + .47 * focus
  circle(c,0,0,core*2,ramp(c.createRadialGradient(0,0,0,0,0,core*2),[
    [0,'#ffffff'],[.28,'#fffadf'],[.49,'#ffd15ba0'],[1,'#ffbe3400']
  ]))
  c.globalAlpha = focus*.78
  c.rotate(-.22)
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI/2)
    const w = (i%2 ? 18 : 11) * (.55 + focus*.45)
    c.beginPath()
    c.moveTo(0,-.87)
    c.lineTo(w,0)
    c.lineTo(0,.87)
    c.fillStyle = ramp(c.createLinearGradient(0,0,w,0),[[0,'#fffdef'],[1,'#fff4c200']])
    c.fill()
  }
  c.restore()
}

export function drawLens(ctx, scene, x, y, r, focus, heat, t, side = 1) {
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r/100,r/100)
  glass(ctx, scene, x, y, r, focus, t)
  drawFrame(ctx, side, r)
  sunlight(ctx, focus, heat, t)
  ctx.restore()
}
