// A quick brush across cooled residue scuffs the surface. Thin materials
// crumble, leaving holes. Solid materials shed a dusting of loose charcoal.
const clamp = v => Math.min(1, Math.max(0, v))
export class Ash {
  constructor(material) {
    this.thin = ['leaf','paper','cloth'].includes(material)
    this.solid = ['wood','bread','sweet','cork'].includes(material)
    this.bits = []
  }

  canBrush(field,x,y) {
    return (this.thin || this.solid) && field.charAt(x,y) > .22
  }

  sweep(field, ax, ay, x, y) {
    const dx = x-ax, dy = y-ay
    const dist = Math.hypot(dx,dy)
    if (!dist || !(this.thin || this.solid)) return 0
    const steps = Math.min(100,Math.ceil(dist/7))
    let dust = 0
    for (let j=0;j<=steps;j++) {
      const u=ax+dx*j/steps, v=ay+dy*j/steps
      if (u < -24 || v < -24 || u>444 || v>444) continue
      let loosened=0
      for (let py=Math.max(0,Math.floor(v-24));py<=Math.min(419,v+24);py++) {
        for (let px=Math.max(0,Math.floor(u-24));px<=Math.min(419,u+24);px++) {
          const radius2 = (px-u)**2+(py-v)**2
          if (radius2>576) continue
          const h = field.charAt(px,py)
          if (h<.18) continue
          const p=py*420+px
          const grit=field.texture[p]/255
          const strength = clamp((h-.18)*2.2)*clamp((1-radius2/576)*2.3 + grit-.8)
          const n = Math.round(strength*255)
          if (!n) continue
          this.mask ??= new Uint8Array(420*420)
          if (this.mask[p]>=n) continue
          loosened += (n-this.mask[p])/255
          this.mask[p]=n
        }
      }
      if (loosened<1) continue
      dust += loosened
      for (let m=0;m<Math.min(12,loosened/28) && this.bits.length<130;m++) {
        const z=42+Math.random()*125
        const shade = Math.floor(40+Math.random()*120)
        this.bits.push({
          x:u+Math.random()*22-11,y:v+Math.random()*22-11,z:1,
          vx:(dx/dist)*z*2+Math.random()*120-60, vy:(dy/dist)*z*2+Math.random()*90-45,
          vz:z, size:.5+Math.random()**2*(this.thin?3.3:1.6), life:1.2+Math.random()*.8,
          spin:Math.random()*15-7, tone:'rgb('+shade+','+(shade-7)+','+(shade-14)+')'
        })
      }
    }
    if (dust) this.changed=true
    return clamp(dust/500)
  }

  apply(image, ctx) {
    if (!this.mask) return
    const result=this.output ??= ctx.createImageData(420,420)
    const data=result.data
    data.set(image.data)
    for(let p=0;p<this.mask.length;p++) {
      if (!this.mask[p]) continue
      const n=this.mask[p]/255
      const i=p*4
      if (this.thin) data[i+3]*=1-n
      else {
        data[i]   = data[i]*(1-.42*n)+n*25
        data[i+1] = data[i+1]*(1-.42*n)+n*10
        data[i+2] = data[i+2]*(1-.42*n)+n*5
      }
    }
    ctx.putImageData(result,0,0)
    this.changed=false
  }

  step(dt) {
    for(const b of this.bits) {
      b.life-=dt
      const drag=Math.exp(-(b.z>0 ? 2.1 : 13)*dt)
      b.x+=b.vx*dt
      b.y+=b.vy*dt
      b.vx*=drag
      b.vy*=drag
      b.vz-=dt*390
      b.z=Math.max(0,b.z+b.vz*dt)
    }
    if(this.bits.length) this.bits=this.bits.filter(b=>b.life>0)
  }

  draw(c) {
    for(const b of this.bits) {
      c.save()
      c.globalAlpha=Math.min(.9,b.life*2.3)
      c.translate(b.x,b.y)
      c.fillStyle='#2a0c0055'
      c.fillRect(b.z*.16,b.z*.17,b.size*1.3,b.size)
      c.translate(0,-b.z)
      c.rotate(b.spin*Math.max(b.life,.4))
      c.fillStyle=b.tone
      c.beginPath()
      c.moveTo(-b.size,0)
      c.lineTo(0,-b.size*.7)
      c.lineTo(b.size,.2*b.size)
      c.lineTo(b.size*.4,b.size)
      c.fill()
      c.restore()
    }
  }
}
