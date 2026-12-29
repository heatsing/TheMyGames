import {oval,rect,line,glow} from './art.js'

const ink='#241c35',cream='#fff6d9'
const clamp=n=>Math.max(0,Math.min(1,n))
export const captions={
  Lamp:'Who’s in the dark?',
  Monitor:'The cat escaped!',
  Fan:'Even the fan is sweating!',
  Radio:'The notes fell out!',
  Toaster:'Breakfast is airborne!'
}

// Follow the unplugged object even after a resize. Leave the bottom third
// of the board clear, so the player can still inspect the selected plug.
export function accident(c,L,id,index,elapsed,reduced){
  const t=reduced?.61:elapsed
  const x=L.deviceX(index),dir=x>L.w/2?-1:1
  c.save()
  c.globalAlpha=reduced?1:clamp((1.45-t)*5)
  c.translate(x,L.shelf)
  c.scale(dir*L.unit/180,L.unit/180)
  if(id==='Lamp'){
    // The bulb goes out. Someone else is watching in the dark.
    for(let i=0;i<3;i++){
      const a=t-i*.145
      if(a<=0)continue
      c.save();c.translate([0,143,58][i],[68,-89,138][i])
      const blink=1-.93*clamp(1-13*Math.abs(a-.73))
      c.scale(1,blink*clamp(a*10))
      for(const side of [-1,1]){
        glow(c,side*21,0,42,'#ffe15661')
        oval(c,side*21,0,21,25,ink)
        oval(c,side*21,0,18,22,cream)
        const u=side*21+Math.sin(a*7)*8
        oval(c,u,-4,8,13,ink);oval(c,u-2,-9,3,4,cream)
      }
      c.restore()
    }
  }else if(id==='Monitor'){
    // The pixel cat jumps out of the screensaver and runs across the desk.
    const p=clamp(t/.69)
    c.translate(-12+132*p+Math.max(0,t-.69)*137,-70+171*p-94*Math.sin(Math.PI*p))
    c.scale(.67+p,.67+p)
    const pixel=(x,y,w,h,col=cream)=>rect(c,x*6,y*6,w*6,h*6,0,col)
    pixel(-6,-4,9,5,ink);pixel(0,-7,7,7,ink)
    pixel(-5,-3,7,3);pixel(1,-6,5,5)
    for(const x of [0,5]){
      pixel(x,-9,2,3,ink);pixel(x+.5,-8,1,3)
    }
    pixel(4,-5,1,1,ink);pixel(5,-3,1,1,'#fa7d86')
    pixel(-8,-6,3,5,ink);pixel(-7,-5,1,3)
    const gait=Math.sin(t*19)
    for(const i of [-1,1])pixel(-2+i*(2.5+gait),0,2,1.6)
    for(let i=0;i<3;i++)pixel(-10-3*i,-3+i,2,1,'#ffdd73')
  }else if(id==='Fan'){
    // Even the fan gets hot. Cool blue drops run down the grille.
    const face=clamp(t*4.9)
    oval(c,0,-90,53*face,52*face,'#ff8b54')
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(s*34,-112);c.lineTo(s*13,-102);c.lineTo(s*34,-96);line(c,ink,6)
      for(let i=0;i<3;i++){
        const p=clamp((t-i*.21)*1.2)
        if(!p||p===1)continue
        c.save();c.translate(s*(42+p*51),-94+210*p*p-44*p)
        c.rotate(s*.44)
        c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(35,10,0,22,-9,10)
        c.quadraticCurveTo(-19,1,0,-24)
        c.fillStyle='#70e6ff';c.fill();line(c,ink,3)
        oval(c,-4,0,3,5,cream);c.restore()
      }
    }
    oval(c,0,-73,17,9,ink)
    rect(c,-11,-74,23,24+4*Math.sin(t*16),10,'#e73565')
  }else if(id==='Radio'){
    for(let j=0;j<5;j++){
      const p=clamp((t-.09*j)/.69)
      if(!p)continue
      c.save();c.translate((j%2?47:-47)+(j*44+36)*p,-53+160*p-128*Math.sin(Math.PI*p))
      c.rotate(.28+Math.sin(p*4+j)*.58+p*1.27)
      for(const edge of [true,false]){
        const color=edge?ink:['#64ffc3','#ffdd57','#ff93b8'][j%3]
        c.beginPath();c.moveTo(6,3);c.lineTo(6,-34);c.lineTo(22,-26);line(c,color,edge?15:8)
        oval(c,-2,4,edge?15:12,edge?12:9,color,-.35)
      }
      c.restore()
    }
  }else if(id==='Toaster'){
    const p=clamp(t/.85)
    const hop=Math.sin(p*Math.PI)
    c.translate(135*p,-103+213*p-135*hop)
    c.rotate(p*5.97)
    c.scale(1+.34*hop,1+.34*hop)
    for(const n of [0,7]){
      const col=n?'#ffe4ac':'#913a29'
      rect(c,-40+n,-25,80-2*n,66-n,8,col)
      rect(c,-47+n,-43+n,94-2*n,34,14,col)
    }
    for(const side of [-1,1]){
      oval(c,side*16,-8,6,8,ink);oval(c,side*16-1,-10,2,3,cream)
      oval(c,side*22,2,6,3,'#ff9877')
    }
    oval(c,0,10,8,10,ink)
    for(let j=0;j<10;j++){
      const r=54+j*3*hop
      oval(c,Math.sin(j*7)*r,Math.cos(j*7)*r,4,3,'#ffe27b')
    }
  }
  c.restore()
}
