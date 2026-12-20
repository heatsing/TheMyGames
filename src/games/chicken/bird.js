// Artwork is in local coordinates. The caller controls orientation and scale.
const shapes = new Map()
const ink = '#301c38', ruby = '#f22b39', white = '#fffdf2'
const tau = Math.PI * 2
function path(d) {
  if (!shapes.has(d)) shapes.set(d, new Path2D(d))
  return shapes.get(d)
}

export function drawBird(c, p = {}) {
  const {t=0, state='ready', pull=0, flap=0, wind=0, beak=0, blink=0} = p
  const fly = state === 'fly', dizzy = state === 'tumble' || state === 'landed'
  const air = fly || state === 'tumble'
  const open = Math.min(1, Math.max(beak, dizzy ? .28 : 0))
  const flutter = (1-wind)*Math.sin(t*5)+wind*Math.sin(t*18)
  c.save()
  c.lineCap = c.lineJoin = 'round'
  function paint(shape, fill, line, width) {
    if (fill) { c.fillStyle = fill; c.fill(shape) }
    if (line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(shape) }
  }
  function draw(d, fill, line, width=4) { paint(path(d), fill, line, width) }
  function line(d, color=ink, width=3) { draw(d,null,color,width) }
  function oval(x,y,rx,ry,fill,edge,width=3,angle=0) {
    c.beginPath()
    c.ellipse(x,y,rx,ry,angle,0,tau)
    if (fill) { c.fillStyle=fill; c.fill() }
    if (edge) { c.strokeStyle=edge; c.lineWidth=width; c.stroke() }
  }
  function grad(y0,y1,...colors) {
    const g=c.createLinearGradient(0,y0,0,y1)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }

  // Feet tuck back when airborne and kick independently.
  for (const far of [1,0]) {
    c.save()
    c.translate(far?16:-16,43)
    c.rotate(air ? (far?.78:1.16)+.26*Math.sin(t*14+far*3) : (far?-.1:.1))
    if (far) c.scale(.88,.88)
    draw('M-4 0H4V10Q17 7 18 13Q19 18 10 18Q9 23 2 20L-4 18Q-9 17 -8 13L-5 10Z',
      far?'#f29623':'#ffbe28',ink,3.8)
    line('M10 17L6 15','#c66b27',2)
    c.restore()
  }

  // Fanned tail, then the farther wing.
  c.save()
  c.translate(-38,21)
  c.rotate(.09*Math.sin(t*5)+wind*.22)
  draw('M8 -11C-3 -42 -30 -44 -25 -23C-45 -33 -48 -11 -27 -9C-43 -6 -30 10 -9 11L8 9Z',
    grad(-36,11,white,'#e7e6f7','#afacd4'),ink)
  line('M-25 -23Q-17 -20 -14 -15M-27 -9L-19 -7','#9d87ae',2.6)
  c.restore()

  function wing(far) {
    c.save()
    c.translate(far?25:-16,far?22:24)
    if (far) c.scale(-.83,.82)
    if (air) {
      c.rotate(.29+flap*.85)
      c.scale(.95+.08*flap,1)
    } else {
      c.rotate(-.07 + pull*.46 + .035*Math.sin(5*t))
      c.scale(.65+pull*.07,.84)
    }
    const feathers='M4 -10C-11 -20 -29 -9 -56 -22C-65 -27 -68 -16 -53 -5C-68 -8 -63 5 -43 8C-53 17 -27 21 -14 15C2 14 11 5 8 -2'
    draw(feathers,grad(-18,16,white,far?'#d7d6ee':'#fff7dd',far?'#aaa6d5':'#dcc8e0'),ink,4.3)
    draw('M-59 -15Q-52 -6 -36 -4Q-50 -2 -59 -15M-55 0Q-45 5 -32 5Q-45 10 -55 0M-39 13Q-17 13 -9 6Q-18 17 -39 13','#c3b8d9')
    line('M-33 -9Q-31 -3 -22 -1M-30 1Q-24 6 -17 6','#b8a4c5',2.4)
    c.restore()
  }
  if (air) wing(true)
  // A forked silk scarf streams from the knot.
  c.save()
  c.translate(-30,13)
  c.rotate(.24+.12*flutter+.23*wind)
  c.scale(.86+.14*wind,1)
  draw('M0 -6C-24 -18 -33 6 -69 -7L-60 4L-73 12C-31 26 -24 4 -5 10Z',
    grad(-10,16,'#ff6733',ruby,'#b60d3e'),ink)
  line('M-57 1Q-42 5 -30 0','#ffb05a',3)
  c.restore()

  // Feathered belly and the rim shadow of the scarf.
  draw('M-21 -4C-43 -1 -57 14 -48 34C-40 52 -14 56 8 52C37 50 50 28 32 8Q9 -2 -21 -4Z',
    grad(7,54,'#fff8de',white,'#e9d5e1'),ink,4.6)
  draw('M-46 16Q-31 46 5 48Q-38 56 -46 16','#b3adcf')
  draw('M-6 27Q15 40 31 25L27 20L-4 21Z','#d7bfd2')
  line('M12 37Q16 41 18 35M23 31Q25 34 27 30','#d4b6b8',2.5)
  draw('M-36 1Q-10 -5 33 5L34 15Q36 22 24 25Q-1 32 -32 20Q-41 15 -36 1Z',
    grad(8,25,'#b51037',ruby,'#e31935'),ink)
  line('M-21 16Q-4 23 11 21','#ff8145',3)
  draw('M-30 3C-45 -3 -51 13 -39 18Q-29 25 -26 12Z','#fd3440',ink,3.7)
  line('M-40 8Q-37 5 -35 7','#ff9455',2.5)

  // The head leans into launch, independent of the body.
  c.save()
  c.translate(2*pull,2*pull)
  c.rotate(.055*pull + (dizzy?.08*Math.sin(8*t):0))
  c.save()
  c.translate(4,-46)
  c.rotate(-.18*wind+.05*flutter)
  draw('M-22 2C-35 -21 -24 -31 -12 -17C-12 -39 10 -39 11 -18C23 -34 38 -15 20 -2Z',
    grad(-31,0,'#ff6646','#f52c37','#bb143c'),ink,4.6)
  line('M-5 -24Q-1 -32 5 -25M-23 -17L-21 -15','#ffa66e',3)
  c.restore()
  draw('M-30 -27C-24 -52 3 -55 24 -49Q50 -44 52 -15Q56 5 33 14C17 22 -21 19 -34 5Q-43 -5 -34 -12Q-46 -21 -30 -27Z',
    grad(-30,18,'#fff1c9','#fffef6','#fff0d4'),ink,4.7)
  draw('M-30 -26Q-27 -13 -20 -8L-29 -9Q-19 8 8 12Q-15 17 -28 7Q-40 0 -31 -10Q-40 -19 -30 -26','#cfcae5')
  draw('M-20 -11Q-17 -4 -9 -1Q-17 1 -22 -5L-26 -3Q-27 -11 -20 -11','#faf6fa')
  oval(-10,2,9,5,'#ffb298')
  line('M-14 3L-11 0M-8 4L-5 1','#ee785e',2.1)
  // Leather strap and glass flight goggles.
  draw('M-37 -26Q-35 -36 -22 -39L34 -47L50 -37L51 -23L27 -29L-26 -19L-36 -17Z',
    '#8b4842',ink,3.6)
  line('M-31 -28L-16 -34','#dfa05e',3)
  draw('M-25 -37L-18 -40L-13 -22L-20 -21Z','#edaa53',ink,2.6)
  line('M12 -38Q22 -44 30 -38',ink,9)
  line('M12 -38Q22 -44 30 -38','#edaa53',3)
  function lens(x,y,k) {
    c.save()
    c.translate(x,y)
    c.scale(k,1)
    oval(0,0,16,15.5,grad(-14,13,'#fff38c','#fcad4a','#ad572c'),ink,3.7)
    oval(0,0,11.6,11.2,grad(-11,11,'#22315f','#216293','#65e8e5'),ink,2.8)
    line('M-7 2Q-9 -5 -2 -7','#d8ffff',3.5)
    oval(4,-4,1.7,1.8,'#a2faff')
    line('M1 7Q6 6 7 2','#7dffff',1.8)
    c.restore()
  }
  lens(37,-40,.84)
  lens(2,-40,1.1)

  // An open squawk widens the eyes. Each eyebrow follows its own eyelid.
  function eye(x,side,s) {
    c.save()
    c.translate(x,-8)
    c.scale(s,1)
    if (dizzy) {
      line('M-7 -7L7 7M7 -7L-7 7',ink,4.8)
    } else {
      const squint=.6*pull-.8*open
      if (blink>.7) {
        line('M-10 1Q0 6 10 1',ink,3.7)
      } else {
        c.save()
        c.scale(1,(1-blink)*(1-.22*squint))
        oval(0,0,12.5,12.4,'#fff',ink,3.2)
        oval(4.4,-.6,5.6,7.8,ink)
        oval(5.6,-3.7,2.3,2.4,'#fff')
        c.restore()
      }
      c.scale(side,1)
      c.translate(0,-10-6*open+2*pull)
      c.rotate(.09*pull-.19*open)
      draw('M-16 -9Q-4 -6 12 2Q15 5 10 9Q6 9 -11 1Q-16 -1 -16 -9Z',ink)
    }
    c.restore()
  }
  eye(40.5,-1,.77)
  eye(11,1,1.06)
  // Wattle and hinged beak.
  c.save()
  c.translate(34,7)
  c.rotate(.13*flutter+wind*.31)
  draw('M3 0C21 3 10 27 -1 18C-13 22 -15 8 -6 2Z',grad(3,20,'#b61539',ruby),ink,3.5)
  line('M-6 11Q-7 15 -4 15','#ff8c56',2.5)
  c.restore()
  c.save()
  c.translate(30,4)
  c.scale(1,.15+open)
  draw('M0 0Q19 -11 30 -2Q18 28 0 0Z','#701837',ink,3)
  oval(13,5,7,3,'#ff6b6d')
  c.restore()
  c.save()
  c.translate(29,4)
  c.rotate(open*.5)
  draw('M0 -1Q8 17 29 5L32 -2Z','#f48b18',ink,3.4)
  c.restore()
  draw('M25 2Q33 -10 45 -7Q58 -5 67 4Q50 10 25 4Z',grad(-7,6,'#ffed62','#ffb31e'),ink,3.6)
  line('M37 -2Q42 -5 48 -2','#fffcaf',2.8)
  oval(51,0,1.7,1.4,'#93441c')
  c.restore()

  wing(false)
  c.restore()
}
