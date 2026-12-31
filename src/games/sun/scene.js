import {drawLens} from './lens.js'
import {paintSprite} from './items.js'

function layer(size = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  return canvas.getContext('2d')
}

export function drawTable(c, table) {
  const {width:w, height:h} = c.canvas
  const zoom = Math.max(w/table.width, h/table.height)
  const sw = table.width*zoom, sh = table.height*zoom
  c.drawImage(table,(w-sw)/2,(h-sh)/2,sw,sh)
  const shade = c.createRadialGradient(w*.47,h*.43,0,w*.5,h*.5,Math.hypot(w,h)*.56)
  shade.addColorStop(0,'#fffacd0d')
  shade.addColorStop(.63,'#5a210d0a')
  shade.addColorStop(1,'#260d0966')
  c.fillStyle = shade
  c.fillRect(0,0,w,h)
}

export class Scene {
  constructor(canvas, table) {
    this.screen = canvas.getContext('2d', {alpha:false})
    this.table = table
    this.base = layer()
    this.scene = layer()
    this.surface = layer(420)
    this.shadow = layer(240)
    this.mask = layer(420)
    this.maskData = this.mask.createImageData(420,420)
    this.zoom = 1
    this.drop = 0
  }

  resize() {
    const screen = this.screen.canvas
    const ratio = Math.min(devicePixelRatio || 1, 2, 1850/Math.max(screen.clientWidth,screen.clientHeight))
    this.ratio = ratio
    this.touchSide = 0
    this.w = Math.max(1,Math.round(screen.clientWidth * ratio))
    this.h = Math.max(1,Math.round(screen.clientHeight * ratio))
    for (const c of [screen, this.base.canvas, this.scene.canvas]) {
      c.width = this.w
      c.height = this.h
    }
    // Leave space for the tray in portrait. A macro view can fill that space.
    const side = Math.min(this.w*.99,this.h*(this.h/ratio < 460 ? .94 : .84))
    this.unit = side/420
    this.camera(1)
    drawTable(this.base,this.table)
  }

  camera(zoom, anchor={x:210,y:210}, destination=anchor) {
    const contain = (pos, shift) => Math.max(-shift, Math.min(shift, pos))
    this.zoom = Math.min(2.5,Math.max(1,zoom))
    this.scale = this.unit*this.zoom
    const range = 210*(this.scale - this.unit)
    this.panX = contain((destination.x-210)*this.unit-(anchor.x-210)*this.scale,range)
    this.panY = contain((destination.y-210)*this.unit-(anchor.y-210)*this.scale,range)
    this.left = this.w/2+this.panX-this.scale*210
    this.top = this.h/2+this.panY-this.scale*210
    this.radius = this.unit*(this.w<this.h ? 74 : 84)*Math.sqrt(this.zoom)
  }

  toLocal(x, y, neutral = false) {
    const rect = this.screen.canvas.getBoundingClientRect()
    const u = (x-rect.left)*this.w/rect.width
    const v = (y-rect.top)*this.h/rect.height
    return neutral ? {x:(u-this.w/2)/this.unit+210,y:(v-this.h/2)/this.unit+210} :
      {x:(u-this.left)/this.scale,y:(v-this.top)/this.scale}
  }

  select(index, atlas, maple) {
    this.camera(1)
    // The first object has its own macro photograph. Retain the original
    // high-frequency veins wherever the simulation has not marked the leaf.
    if (index === 0) {
      this.photo ??= layer(1120)
      this.detail ??= layer(1120)
      if (!this.ready) paintSprite(this.photo,atlas,0,maple)
      this.ready = true
    }
    this.macro = index===0
    this.depth = [5,3,12,14,5,7,5,17,24,4,8,12,4,11,5,10][index]
    this.nextShadow = 0
    return paintSprite(this.surface,atlas,index,maple)
  }

  finishSurface(board,force=false) {
    const {field,ash} = board
    const brushed = ash.changed
    ash.apply(field.image,this.surface)
    if (!field.surfaceChange && !brushed && !force) return
    if (this.macro) {
      const source = new Uint32Array(field.source.buffer,field.source.byteOffset,420*420)
      const current = new Uint32Array(field.image.data.buffer,field.image.data.byteOffset,420*420)
      const mask = this.maskData.data
      for(let i=0;i<source.length;i++) {
        mask[4*i+3] = source[i]===current[i] && !ash.mask?.[i] ? 0 : 255
      }
      this.mask.putImageData(this.maskData,0,0)
      const d = this.detail
      d.clearRect(0,0,1120,1120)
      d.drawImage(this.photo.canvas,0,0)
      d.globalCompositeOperation='destination-out'
      d.drawImage(this.mask.canvas,0,0,1120,1120)
      d.globalCompositeOperation='source-over'
    }
    this.shadowDirty = true
  }

  castShadow() {
    // Recompute the silhouette as the holes open up. The unmarked wood
    // underneath then catches the same sunlight as the rest of the table.
    const c = this.shadow
    c.clearRect(0,0,240,240)
    c.save()
    for(const [blur,offset,alpha] of [[this.depth*.67,this.depth*.52,.51],[1.4,1,.56]]) {
      c.shadowColor = 'rgba(39,19,9,'+alpha+')'
      c.shadowBlur = blur
      c.shadowOffsetX = 240+offset*.72
      c.shadowOffsetY = offset
      c.drawImage(this.surface.canvas,-225,15,210,210)
    }
    c.restore()
    this.shadowDirty=false
  }

  artwork(c) {
    c.drawImage(this.surface.canvas,0,0)
    if(this.macro) c.drawImage(this.detail.canvas,0,0,420,420)
  }

  draw(board,lens,t) {
    const c = this.scene
    const z = this.zoom
    c.drawImage(this.base.canvas,this.w*(1-z)/2+this.panX,this.h*(1-z)/2+this.panY,this.w*z,this.h*z)
    c.save()
    c.translate(this.left,this.top)
    c.scale(this.scale,this.scale)
    if (this.shadowDirty && t>=this.nextShadow) {
      this.castShadow()
      this.nextShadow = t+.09
    }
    const drop = this.drop
    if (drop) {
      c.translate(210+drop*22,210-drop*22)
      c.rotate(drop*.09)
      c.translate(-210,-210)
    }
    c.globalAlpha = 1-drop*.45
    c.drawImage(this.shadow.canvas,-30+drop*8,-30+drop*22,480,480)
    if(drop) c.translate(0,-drop*12)
    c.globalAlpha = 1
    board.treasure?.draw(c,t)
    this.artwork(c)
    if (board.field.mirror && (!board.marked || board.field.penDown)) {
      c.save()
      c.setLineDash([5,6])
      c.beginPath()
      c.moveTo(210,20)
      c.lineTo(210,400)
      c.lineWidth=3
      c.strokeStyle='#562e1688'
      c.stroke()
      c.lineWidth=1.5
      c.strokeStyle='#fff6cb'
      c.stroke()
      c.restore()
    }
    board.guide?.draw(c)
    board.embers.draw(c)
    board.ash.draw(c)
    board.treasure?.glint(c,t)
    c.restore()
    this.screen.drawImage(c.canvas,0,0)
    const x = this.left + this.scale*lens.x, y = this.top + this.scale*lens.y
    if (lens.touch) return this.drawTouchLens(x,y,lens,t)
    this.touchSide = 0
    drawLens(this.screen,c.canvas,x,y,this.radius,lens.focus,lens.heat,t,1,lens.tilt)
  }

  drawTouchLens(x,y,lens,t) {
    // Keep the loupe at a fixed screen size while the artwork is zoomed.
    // The finger still works directly on the surface, including near edges.
    const {w,h,ratio} = this
    if (!this.touchSide) {
      this.touchSide = x<w/2 ? 1 : -1
      const label = this.screen.canvas.parentElement?.querySelector('.ps-label')
      this.touchTop = (label ? label.getBoundingClientRect().bottom-this.screen.canvas.getBoundingClientRect().top+4 : 0)*ratio
    }
    const tall = h>w*.88
    const size = Math.min(w*.19,h*.205,(h-this.touchTop)*.40,ratio*110)
    const r = tall ? Math.min(size,Math.max(size*.64,(y-this.touchTop)/2.64)) : size
    if (r<=0) {
      this.touchSide = 0
      return
    }
    const margin = r*1.11
    const top = Math.min(h-margin,Math.max(this.touchTop+margin,y-r*(tall?2.12:.63)))
    // Ease sideways only near the top. On short screens, keep the glass
    // beside the object for the whole stroke, clear of the upcoming line.
    const gap = tall ? Math.min(1.7*r,Math.max(0,(r*1.7-y+top)*1.8)) : r*2.68
    const place = side => {
      const rail = w/2+side*(this.unit*210+margin)
      const pos = x+side*gap
      const target = tall ? pos : side<0 ? Math.min(rail,pos) : Math.max(rail,pos)
      return Math.min(w-margin,Math.max(margin,target))
    }
    let left = place(this.touchSide)
    if (Math.hypot(left-x,top-y)<r*1.31 && Math.abs(place(-this.touchSide)-x)>Math.abs(left-x)+r*.28) {
      this.touchSide *= -1
      left = place(this.touchSide)
    }
    this.touchX = (left-this.left)/this.scale
    this.touchY = (top-this.top)/this.scale
    drawLens(this.screen,this.scene.canvas,left,top,r,lens.focus,lens.heat,t,1,lens.tilt,{x,y})
  }

  releaseTouch(lens) {
    // Lift from the visible loupe instead of jumping back onto the fingertip.
    if (!lens.touch) return
    if (this.touchSide) {
      lens.x = this.touchX
      lens.y = this.touchY
      lens.heat = lens.focus = 0
    }
    this.touchSide = 0
    lens.touch = false
  }

  postcard() {
    const c = layer(1200)
    drawTable(c,this.table)
    c.translate(75,75)
    c.scale(2.5,2.5)
    if(this.shadowDirty) this.castShadow()
    c.drawImage(this.shadow.canvas,-30,-30,480,480)
    this.artwork(c)
    return c.canvas.toDataURL('image/png')
  }
}
