import {drawCharm} from './charms.js'

// These positions fit entirely beneath the opaque parts of each thin cutout.
// The first charm is right in the middle. Subsequent ones take some looking.
const hidingPlaces = {
  0:[210,210], 1:[164,240], 2:[220,228], 4:[176,228], 5:[148,180],
  6:[260,240], 9:[244,172], 12:[236,176], 14:[156,268]
}
export const charmIds = Object.keys(hidingPlaces).map(Number)

export class Treasure {
  constructor(index) {
    this.index=index
    ;[this.x,this.y]=hidingPlaces[index]
    this.found=false
  }

  // Require a real brush mark through the hiding place. Burning the whole
  // object or brushing somewhere else cannot claim a charm.
  collect(ash) {
    if (this.found || !ash.mask) return false
    let cleared=0
    for(let y=-20;y<=20;y+=4) {
      for(let x=-20;x<=20;x+=4) {
        if (x*x+y*y<=400 && ash.mask[(this.y+y)*420+this.x+x]>=100) cleared++
      }
    }
    if (cleared<36) return false
    this.found=true
    return true
  }

  draw(c) {
    if (!this.found) drawCharm(c,this.index,this.x,this.y,70)
  }

  glint(c,t) {
    if (this.found || !this.visible) return
    const r=this.still ? 8 : 5+Math.pow(.5+.5*Math.cos(5*t),3)*10
    c.save()
    c.translate(this.x,this.y)
    const glow=c.createRadialGradient(0,0,0,0,0,r*2.2)
    glow.addColorStop(0,'#fff8abdd')
    glow.addColorStop(.35,'#ffbc2388')
    glow.addColorStop(1,'#ff991000')
    c.fillStyle=glow
    c.fillRect(-r*2.2,-r*2.2,r*4.4,r*4.4)
    c.fillStyle='#fffed4'
    c.beginPath()
    for (let i=0;i<4;i++) {
      c.moveTo(0,0)
      c.lineTo(0,-r)
      c.quadraticCurveTo(1,-1,r,0)
      c.closePath()
      c.rotate(Math.PI/2)
    }
    c.fill()
    c.restore()
  }
}
