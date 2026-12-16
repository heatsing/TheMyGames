// One continuous design per surface in the 420-unit object coordinate system.
// Each segment is an endpoint, optionally preceded by two cubic control points.
const designs = [
  ['Heart', [214,299], [154,265,107,231,139,194], [157,177,190,181,214,209],
    [242,180,268,177,289,198], [318,233,269,269,214,299]],
  ['Cloud', [137,150], [96,146,101,100,140,104], [148,56,220,47,234,100],
    [257,75,285,91,285,108], [330,103,335,150,295,150], [137,150]],
  ['Lightning', [237,192], [160,260], [201,260], [172,321], [271,236], [221,236], [237,192]],
  ['Cat', [109,209], [102,155,110,115,118,92], [176,142], [192,136,228,136,244,142],
    [302,92], [310,115,318,155,311,209], [348,342,72,342,109,209]],
  ['Acorn', [133,194], [135,137,264,137,267,194], [133,194], [142,252,189,253,200,275],
    [210,253,258,252,267,194]],
  ['Peaks', [72,286], [168,136], [231,231], [266,182], [341,286], [72,286]],
  ['Blossom', [172,148], [167,61,253,61,248,148], [319,89,365,175,283,210],
    [365,245,319,331,248,272], [253,359,167,359,172,272], [101,331,55,245,137,210],
    [55,175,101,89,172,148]],
  ['Pine', [210,83], [144,171], [178,171], [122,232], [158,232], [100,296], [187,296],
    [187,332], [233,332], [233,296], [320,296], [262,232], [298,232], [242,171], [276,171], [210,83]],
  ['Ghost', [116,301], [116,193], [116,70,304,70,304,193], [304,301],
    [266,237,247,342,210,287], [173,232,153,346,116,301]],
  ['Paper plane', [150,212], [75,180], [338,115], [274,305], [207,245], [151,282], [150,212], [338,115], [207,245]],
  ['Fish', [312,207], [258,123,185,132,139,189], [84,153], [99,209], [84,268],
    [139,228], [193,290,266,287,312,207]],
  ['Crescent', [247,91], [139,155,212,292,321,243], [270,399,75,333,98,190], [109,119,179,74,247,91]],
  ['Gull', [75,162], [118,95,172,117,201,158], [229,108,284,92,335,139],
    [270,128,238,174,209,206], [169,163,133,132,75,162]],
  ['Flame', [215,120], [223,171,165,185,192,222], [200,235,224,219,234,191],
    [302,243,246,314,196,288], [107,236,193,173,215,120]],
  ['Butterfly', [210,249], [281,355,357,275,294,229], [398,92,247,75,210,197],
    [173,75,22,92,126,229], [63,275,139,355,210,249]],
  ['Crown', [145,259], [104,143], [175,192], [210,125], [245,192], [316,143], [275,259], [145,259]]
]

// Uniform spacing gives a curved section the same weight as a straight one.
function samples([start, ...segments]) {
  const points = [start]
  let [x,y] = start
  let step = 4
  function line(a,b) {
    const length = Math.hypot(a-x,b-y)
    for (; step<=length; step+=4) {
      points.push([x+(a-x)*step/length, y+(b-y)*step/length])
    }
    step -= length
    x=a
    y=b
  }
  for (const segment of segments) {
    if (segment.length === 2) { line(...segment); continue }
    const [ax,ay,bx,by,cx,cy] = segment
    const u=x, v=y
    for (let j=1; j<=24; j++) {
      const t=j/24, s=1-t
      line(s**3*u+3*s*t*(s*ax+t*bx)+t**3*cx, s**3*v+3*s*t*(s*ay+t*by)+t**3*cy)
    }
  }
  return points
}

export class PrintGuide {
  constructor(index, original) {
    const [name, ...path] = designs[index]
    this.name = name
    this.points = samples(path)
    this.source = original.data
    this.nearest = new Float32Array(this.points.length).fill(25)
    this.visited = new Set()
    this.stray = this.score = this.coverage = 0
    this.lift()
  }

  get complete() { return this.score >= 85 }

  lift() { this.last = null }

  stroke(x, y) {
    if (!(x >= 0 && x < 420 && y >= 0 && y < 420) || this.source[4*(Math.floor(y)*420+Math.floor(x))+3] < 80) {
      this.lift()
      return
    }
    const [a,b] = this.last || [x,y]
    this.last = [x,y]
    // Sweep the same line as the pen, even with widely spaced touch events.
    // Count each touched cell once, so a stationary finger never adds credit.
    const steps = Math.max(1, Math.ceil(Math.hypot(x-a,y-b)/3))
    let changed = false
    for (let step=1; step<=steps; step++) {
      const px = a+(x-a)*step/steps, py = b+(y-b)*step/steps
      const cell = Math.floor(px/4)+105*Math.floor(py/4)
      if (this.visited.has(cell)) continue
      this.visited.add(cell)
      changed = true
      let nearest = Infinity
      for (let i=0; i<this.points.length; i++) {
        const [u,v] = this.points[i]
        const d2 = (px-u)**2+(py-v)**2
        if (d2 < this.nearest[i]**2) this.nearest[i] = Math.sqrt(d2)
        if (d2 < nearest) nearest = d2
      }
      if (nearest > 20*20) this.stray++
    }
    if (!changed) return
    // Full credit inside a five-unit radius. Give fingers some leeway at
    // the edges, and penalize stray marks so filling the surface won't win.
    let hits=0, credit=0
    for (const d of this.nearest) {
      if (d <= 18) hits++
      credit += Math.min(1,(25-d)/10) * (1-Math.max(0,d-5)*.012)
    }
    this.coverage = hits/this.points.length
    this.score = Math.round(100*credit/(this.points.length+this.stray*.8))
  }

  draw(ctx) {
    if (this.complete && !this.last) return
    ctx.save()
    ctx.lineCap = ctx.lineJoin = 'round'
    ctx.setLineDash([6,6])
    ctx.beginPath()
    let start, gap=true
    for (let i=0; i<this.points.length; i++) {
      if (this.nearest[i] <= 10) { gap=true; continue }
      const pt = this.points[i]
      if (!start) start=pt
      if (gap) ctx.moveTo(...pt)
      else ctx.lineTo(...pt)
      gap=false
    }
    ctx.strokeStyle = '#2f1c12b0'
    ctx.lineWidth = 4.5
    ctx.stroke()
    ctx.strokeStyle = '#fffbe6'
    ctx.lineWidth = 2.3
    ctx.stroke()
    if (start && !this.last) {
      ctx.setLineDash([])
      ctx.beginPath()
      ctx.arc(...start,6,0,Math.PI*2)
      ctx.strokeStyle = '#381c10'
      ctx.stroke()
      ctx.fillStyle = '#ffd456'
      ctx.fill()
    }
    ctx.restore()
  }
}
