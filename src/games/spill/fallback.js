// Canvas-only projection. All props use metres with their local floor at y=0.
export function flatRoom(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  const wood = '#70351f', dark = '#3e1c18', trim = '#af5a29', cream = '#ffe4af', ink = '#30201f'
  const sides = [-1, 1]
  let w, h, scale, focal, horizon, eye, offset, time
  function resize(width, height, dpr = 1) {
    w = width
    h = height
    scale = Math.min(dpr, 1.5)
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
    focal = Math.min(.89 * h, 1.05 * w)
  }
  function rect(color, x, y, dx, dy) {
    c.fillStyle = color
    c.fillRect(x, y, dx, dy)
  }
  function oval(color, x, y, rx, ry) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }
  function poly(color, ...points) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  function plane(x1, y1, x2, y2, near, far, color) {
    const a = focal / Math.max(.15, near), b = focal / far
    const u = x1 - offset, v = x2 - offset
    poly(color, u*a, (eye-y1)*a, v*a, (eye-y2)*a, v*b, (eye-y2)*b, u*b, (eye-y1)*b)
  }
  function prop(x, z, flip, render, arg) {
    if (z < .19) return
    const k = focal / z
    c.save()
    c.translate((x - offset) * k, eye * k)
    c.scale(k * flip, k)
    render(arg)
    c.restore()
  }

  function lantern(red) {
    rect(dark, -.014, -3.56, .028, .8)
    rect(dark, -.14, -2.86, .28, .72)
    const glow = c.createRadialGradient(0, -2.5, .08, 0, -2.5, .66)
    glow.addColorStop(0, '#ffc55688')
    glow.addColorStop(1, '#ffa34200')
    oval(glow, 0, -2.5, .66, .66)
    const colors = red ? ['#ff9253','#ff783b','#f8522b','#e33921','#bc251c'] : ['#fffcd1','#fff5a8','#ffdb74','#ffbd52','#ff9434']
    for (let i = -4; i <= 4; i++) {
      const r = .235 - i * i * .004
      oval(red ? '#a2291a' : '#dc7c26', 0, -2.493+i*.066, r, .085)
      oval(colors[Math.abs(i)], 0, -2.5+i*.066, r, .083)
    }
    oval('#fff3a5', 0, -2.135, .08, .015)
  }
  function back() {
    rect(wood, -4.1, -3.7, 8.2, 3.7)
    for (let i = -19; i <= 19; i++) rect(trim, i*.2, -3.6, .15, 3.6)
    for (const s of sides) {
      rect('#d8dbb5', s*2.8-.68, -2.8, 1.36, 1.9)
      for (let j = -1; j <= 1; j++) rect(dark, s*2.8+j*.34, -2.8, .04, 1.9)
      rect(wood, s*2.8-.68, -1.9, 1.36, .045)
    }
    rect(dark, -1.5, -3, 3, 2.4)
    for (let i = -1; i <= 1; i++) {
      rect('#19414a', i-.48, -3, .96, 1.43)
      oval(i ? '#ff6342' : cream, i, -2.26, .35, .35)
      if (i) {
        poly('#356267', i-.48,-1.8, i,-2.41, i+.48,-1.8)
        poly(cream, i-.17,-2.19, i,-2.41, i+.17,-2.19, i,-2.25)
      } else {
        oval('#19414a', 0, -2.26, .323, .323)
        oval(cream, 0, -2.2, .21, .12)
        rect('#19414a', -.23, -2.35, .46, .15)
        for (let x = -.1; x <= .1; x += .1) rect(cream, x, -2.42, .025, .14)
      }
    }
  }
  function table(goal) {
    const r = goal ? 1.42 : .82
    for (const s of sides) rect(wood, s*(r-.14)-.065, -.8, .13, .8)
    rect(trim, -r, -.81, 2*r, .12)
    rect('#d98b43', -r, -.9, 2*r, .13)
    rect('#203c38', -.42, -.88, .84, .092)
    if (goal) return
    oval(cream, 0, -.946, .195, .126)
    rect('#e0c491', -.2, -1.04, .4, .11)
    oval('#155355', 0, -1.04, .214, .045)
    oval('#c5491f', 0, -1.05, .186, .031)
    rect(cream, .45, -1.015, .134, .195)
    oval(trim, .517, -1.015, .067, .02)
  }
  function bench() {
    rect(dark, -.84, -1, 1.68, 1)
    rect('#903318', -.79, -.966, 1.58, .62)
    rect(trim, -.85, -1.04, 1.7, .064)
    rect('#d35527', -.87, -.43, 1.74, .11)
  }

  function person(p) {
    const cat = p.kind === 'cat', seated = p.kind === 'seated', waiter = p.kind === 'waiter'
    const step = p.moving ? Math.sin(time * (cat ? 14 : 10) + p.y) : 0
    const sit = p.kind==='guest'?1-p.rise:0
    const coat = waiter ? '#16474c' : ['#457782','#9c4140','#657640','#82638c'][Math.floor(p.y) % 4]
    const skin = '#f7be8d'
    oval('#36141455', 0, 0, .41, .087)
    if (cat) {
      const fur = '#f88826'
      for (const s of sides) oval(cream, s*.14+step*.046, -.074, .055, .085)
      c.translate(0, -.22 - .02*Math.abs(step))
      poly(fur, -.1,0, -.38,-.07, -.43,-.28, -.36,-.29, -.32,-.13, -.1,-.12)
      oval(fur, 0, 0, .264, .14)
      c.translate(.18,-.105)
      for (const s of sides) poly(fur, 0,0, s*.14,-.22, s*.15,0)
      oval(fur, 0, 0, .173, .146)
      for (const s of sides) {
        oval(cream, s*.043, .054, .059, .044)
        oval(ink, s*.075, -.014, .017, .025)
      }
      oval(wood, 0, .025, .023, .015)
      return
    }
    if (sit) {
      c.translate(-.32*sit,.285*sit)
      c.rotate(Math.sin(Math.PI*sit)*.14)
    }
    if (!seated) for (const s of sides) {
      const x = s*(.095+.116*step)
      const foot=x+.19*sit,heel=-.065-.285*sit
      poly('#2b323f', s*.16,-.75, 0,-.75, foot-.063,heel, foot+.063,heel)
      oval(ink, foot+.016, heel, .111, .061)
    }
    c.translate(0, (seated ? .31 : 0) - Math.abs(step)*.025)
    oval(coat, 0, -1.073, .231, .304)
    rect(coat, -.219, -1.11, .438, .439)
    poly(cream,-.135,-1.324, .122,-1.324, -.026,-1.115)
    if (waiter) rect('#e4c793', -.224, -.954, .448, .338)
    for (const s of sides) {
      const x = s*(.228+.076*step)
      oval(coat, x, -1.106, .084, .194)
      oval(skin, x, -.912, .073, .089)
    }
    if (waiter) {
      rect(wood, .115, -1.016, .55, .047)
      oval(cream, .395, -1.072, .164, .078)
      oval('#b44322', .395, -1.11, .174, .03)
    }
    c.translate(.032, -1.517+.012*Math.sin(time*3+p.y))
    oval(ink, -.031, -.052, .235, .247)
    oval(skin, .02, .008, .207, .205)
    oval(ink, -.016, -.151, .203, .102)
    if (waiter) rect(cream, -.239, -.173, .447, .068)
    for (const s of sides) {
      oval(ink, .073+s*.079, .016, .016, .026)
      oval('#ed8e72', .065+s*.12, .064, .031, .015)
    }
    oval(ink, .076, .099, .033, p.hit ? .04 : .009)
  }

  function draw(game, t, serve=0) {
    time = t
    offset = game.x*(1-serve)
    eye = 1.55 + .017*Math.sin(game.y*9)
    horizon = h*(.425-.15*game.lookDown-.08*serve)
    const far = game.length + 4 - game.y
    c.setTransform(scale, 0, 0, scale, w*scale/2, horizon*scale)
    rect('#69301b', -w, -h, 2*w, h+1)
    const floor = c.createLinearGradient(0, 0, 0, h*.54)
    floor.addColorStop(0, '#784128')
    floor.addColorStop(1, '#c8894f')
    rect(floor, -w, 0, 2*w, h)
    for (let i = -14; i <= 14; i++) {
      const x = i*.27
      plane(x,0,x+.263,0,.15,far,['#ffde9333','#58221321','#f6c67c22'][Math.abs(i)%3])
      plane(x,3.6,x+(i%6 ? .014 : .15),3.6,.15,far,dark)
    }
    for (const s of sides) {
      const x = 3.8*s
      plane(x,0,x,3.6,.15,far,wood)
      plane(x,1,x,2.8,.15,far,s<0?'#ffe6bd':dark)
      if (s<0) {
        plane(x,1.53,x,2.46,.15,far,'#a4bca2')
        plane(x,1.58,x,1.89,.15,far,'#f7dcc0')
      }
      for (const y of [1,1.49,2.42,2.74,3]) plane(x,y,x,y+.065,.15,far,y===3?'#ffd879':trim)
    }
    for (let z = far; z > .2; z -= 2) {
      plane(-4,0,4,0,z-.51,z,'#561d182f')
      plane(-4,3.5,4,3.5,z-.15,z,dark)
      for (const s of sides) plane(s*3.79,0,s*3.79,3.6,z-.13,z,dark)
      if (z > 2) for (let i = 0; i < 4; i++) {
        const a = z-i*.47
        const col = ['#b57246','#45726b','#d9bc85','#764138'][i]
        for (const y of [1.02,1.55,2.45]) {
          plane(3.78,y,3.78,y+.26,a-.31,a,col)
          plane(3.78,y+.26,3.78,y+.35,a-.23,a-.08,col)
          plane(3.78,y+.07,3.78,y+.17,a-.31,a,cream)
        }
      }
    }
    for(const p of game.puddles){
      const d=p.y-game.y
      if(d<=.5)continue
      const k=focal/d,x=(p.x-offset)*k,y=eye*k,rx=k*p.rx,ry=k*p.ry*eye/d
      oval('#a4effc',x,y,rx,ry)
      oval('#4795ad',x,y,rx*.96,ry*.95)
      oval('#ddfcff',x-rx*.3,y-ry*.38,rx*.3,ry*.085)
      oval('#ddfcff',x+rx*.35,y+ry*.31,rx*.2,ry*.09)
    }
    prop(0, far, 1, back)
    for (const s of sides) prop(s*1.57, far-.95, 1, lantern, true)
    prop(0, far-2.35, 1, table, true)
    for (let y = game.length - 4; y >= -1; y -= 4) {
      const z = y-game.y
      if (z < -1.12) break
      for (const s of sides) {
        const x = 2.47*s
        prop(x, z+1.1, s, bench)
        prop(x, z+.74, -s, person, {kind:'seated',y:y+2+s})
        prop(x, z-.13, s, table)
        prop(x, z-1.07, s, bench)
        prop(1.91*s, z-.62, s, lantern, y%8===3)
      }
    }
    for (const p of game.people) if(p.kind==='guest'){
      prop(p.seat,p.y-game.y,1,()=>{
        rect(wood,-.14,-.32,.28,.32)
        oval('#963324',0,-.34,.26,.07)
      })
    }
    const people = game.people.filter(p => Math.abs(p.x)<=2.2 && p.y > game.y)
    people.sort((a,b) => b.y-a.y)
    for (const p of people) prop(p.x, p.y-game.y, -p.side, person, p)
  }
  return {resize, draw, dispose() { c.reset?.() }}
}
