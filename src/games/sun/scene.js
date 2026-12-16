import {drawLens} from './lens.js'

function layer(size = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d')
}

export function drawTable(c, table) {
  const {width:w, height:h} = c.canvas
  const zoom = Math.max(w/table.width, h/table.height)
  const sw = table.width*zoom, sh = table.height*zoom
  c.drawImage(table, (w-sw)/2, (h-sh)/2, sw, sh)
  const shade = c.createRadialGradient(w*.47,h*.43,0,w*.5,h*.5,Math.hypot(w,h)*.56)
  shade.addColorStop(0, '#fffacd18')
  shade.addColorStop(.56, '#5a210d21')
  shade.addColorStop(1, '#260d09a3')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
}

export class Scene {
  constructor(canvas, table) {
    this.screen = canvas.getContext('2d', {alpha:false})
    this.table = table
    this.base = layer()
    this.scene = layer()
    this.surface = layer(420)
  }

  resize() {
    const screen = this.screen.canvas
    const ratio = Math.min(devicePixelRatio || 1, 2, 1850/Math.max(screen.clientWidth, screen.clientHeight))
    const w = Math.max(1, Math.round(screen.clientWidth * ratio))
    const h = Math.max(1, Math.round(screen.clientHeight * ratio))
    for (const c of [screen, this.base.canvas, this.scene.canvas]) {
      c.width = w
      c.height = h
    }
    // Reserve room for the HUD in portrait and let the object fill short screens.
    const side = Math.min(w*.99, h*(h/ratio < 460 ? .97 : .84))
    this.scale = side/420
    this.left = (w-side)/2
    this.top = (h-side)/2
    this.radius = side * (w < h ? .18 : .207)
    this.backdrop()
  }

  backdrop() {
    const c = this.base, s = this.scale
    drawTable(c, this.table)
    // Bake contact and soft shadows once per object, leaving the surface dynamic.
    c.save()
    c.translate(this.left, this.top)
    c.scale(s, s)
    for (const [blur, depth, opacity] of [[11,9,.45],[2,2,.55]]) {
      c.shadowColor = 'rgba(45,15,2,' + opacity + ')'
      c.shadowBlur = blur*s
      c.shadowOffsetX = depth*s*.72 + c.canvas.width
      c.shadowOffsetY = depth*s
      c.drawImage(this.surface.canvas,-c.canvas.width/s,0)
    }
    c.restore()
  }

  toLocal(x, y) {
    const rect = this.screen.canvas.getBoundingClientRect()
    return {
      x: ((x-rect.left)*this.screen.canvas.width/rect.width - this.left)/this.scale,
      y: ((y-rect.top)*this.screen.canvas.height/rect.height - this.top)/this.scale
    }
  }

  draw(embers, lens, t) {
    const c = this.scene
    c.drawImage(this.base.canvas,0,0)
    c.save()
    c.translate(this.left, this.top)
    c.scale(this.scale, this.scale)
    c.drawImage(this.surface.canvas,0,0)
    embers.draw(c)
    c.restore()
    this.screen.drawImage(c.canvas,0,0)
    const x = this.left + this.scale*lens.x, y = this.top + this.scale*lens.y
    drawLens(this.screen, c.canvas, x, y, this.radius, lens.focus, lens.heat, t, lens.side)
  }

  postcard() {
    const c = layer(960)
    drawTable(c, this.table)
    c.shadowColor = '#30110599'
    c.shadowOffsetX = 6
    c.shadowOffsetY = 10
    c.shadowBlur = 16
    c.drawImage(this.surface.canvas, 60, 60, 840, 840)
    return c.canvas.toDataURL('image/png')
  }
}
