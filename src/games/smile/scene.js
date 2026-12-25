import {portrait} from './people.js'
import {drawPet} from './pets.js'
import {positions} from './logic.js'

export function background(c,w,h,backdrop){
  if(!backdrop.naturalWidth){c.fillStyle='#87d8fa';c.fillRect(0,0,w,h);return}
  // Leave the bunting at the top, even on very wide screens.
  const width=Math.max(w,h*1.17)
  c.drawImage(backdrop,(w-width)/2,0,width,h)
}

// Group portraits have a lot of ink strokes. Keep a small bitmap for each
// resting pose and redraw only the active expressions. Prints always use paths.
function restingPose(c,id,pixels,cache){
  if(!cache){portrait(c,id,null,0);return}
  let image=cache.get(id)
  if(!image){
    image=document.createElement('canvas')
    const scale=Math.min(3,Math.ceil(pixels*1.15)/100)
    image.width=Math.ceil(120*scale)
    image.height=Math.ceil(390*scale)
    const ink=image.getContext('2d')
    ink.scale(image.width/120,image.height/390)
    ink.translate(60,68)
    portrait(ink,id,null,0)
    cache.set(id,image)
  }
  c.drawImage(image,-60,-68,120,390)
}

export function scene(c,w,h,faces,time,reduced=false,cache=null){
  const spots=positions(faces.length,w,h)
  const density=c.canvas.width/w
  let pet
  for(let i=0;i<spots.length;i++){
    const p=spots[i]
    const {pose,phase=0,lift}=faces[i]||{}
    const kid=i===spots.length-1
    const angle=time*(1.85+i%5*.21)+i*9.8
    const sway=reduced?0:.038*Math.sin(angle)
    p.y+=reduced?0:p.size*.014*Math.cos(angle*1.3)
    if(pose==='run'&&!reduced){
      p.x+=Math.sin(phase*Math.PI*2)*Math.min(w*.32,p.x-p.size*.6,w-p.x-p.size*.6)
      p.y+=p.size*(.08*Math.sin(phase*12*Math.PI)+.12)
    }
    c.save()
    c.translate(p.x,p.y)
    c.scale(p.size/100,p.size/100)
    const tilt=pose==='run'&&!reduced?.2*Math.cos(phase*2*Math.PI):sway
    if(faces.length>=8&&!pose){
      c.rotate(tilt*.42)
      restingPose(c,kid?29:i,p.size*density,cache)
    }else portrait(c,kid?29:i,pose,phase,tilt)
    c.restore()
    if(pose==='cat'||pose==='dog'){
      const center=p.y+p.size*(1-lift)*1.16
      pet={pose,x:p.x,y:center,size:p.size*1.1,phase}
      if(faces[i].miss)p.y=center
    }
  }
  if(pet)drawPet(c,pet.pose,pet.x,pet.y,pet.size,pet.phase)
  return spots
}

// An imperfect wax-pencil loop with a cream edge stays visible on all hair colors.
export function circleMisses(c,spots,misses){
  for(const {id} of misses){
    const {x,y,size}=spots[id]
    c.save()
    c.translate(x,y);c.scale(size/100,size/100)
    c.rotate(id%2?-.19:.15)
    const circle=new Path2D('M23 -45C-22 -63 -60 -29 -53 8S-14 59 20 46S67 6 47 -26Q34 -46 7 -51')
    c.lineCap='round'
    c.strokeStyle='#fff8df';c.lineWidth=5.2;c.stroke(circle)
    c.strokeStyle='#f32245';c.lineWidth=3;c.stroke(circle)
    c.restore()
  }
}
