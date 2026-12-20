import {clamp,smooth,aimSpeed,height,snapTime} from './logic.js'
import {drawLand} from './land.js'
import {drawBird} from './bird.js'
import {fork,pocket} from './sling.js'

const tau=2*Math.PI,meter=18,radius=62,origin=height*meter+radius
const ink='#203052',cream='#fffde5'
const labels={boost:'FLAP FLAP!',dive:'DIVE!',glide:'WHOOOSH!',spin:'LOOP!'}
const hash=i=>Math.abs(Math.sin(i*51.32+35.23)*9141.3)%1
function stroke(c,d,color,size){
  c.strokeStyle=color;c.lineWidth=size;c.stroke(d)
}
function oval(c,x,y,w,h,f){
  c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
}
function badge(c,text,x,y,size,fill=cream){
  c.font='900 '+size+'px N, sans-serif'
  c.lineWidth=Math.max(3,size*.235)
  c.textAlign='center';c.textBaseline='middle'
  c.strokeStyle=ink;c.fillStyle=fill
  c.strokeText(text,x,y);c.fillText(text,x,y)
}
export function layout(w,h){
  const base=Math.min(w/485,h/650,1.92)
  const x0=Math.max(.282*w,Math.min(.44*w,245*base))
  const floor=h*.79
  return {base,x0,floor,y0:floor-origin*base,pull:Math.min(166*base,x0-95*base)}
}
function flag(c,x,y,d,record,scale){
  c.save()
  c.translate(x,y);c.scale(scale,scale)
  const col=record?'#ff5332':'#08698d'
  oval(c,0,0,20,4,'#38330d45')
  const bar=new Path2D('M0 0V-84')
  stroke(c,bar,'#50323a',8);stroke(c,bar,'#fff1ac',3)
  const piece=new Path2D('M0 -81Q22 -87 49 -80L85 -79L73 -60L85 -46Q70 -42 40 -47Q12 -50 0 -45Z')
  c.fillStyle=col;c.fill(piece);stroke(c,piece,ink,3)
  oval(c,0,-86,6,6,'#fbcd37')
  c.fillStyle=cream;c.font='900 20px N, sans-serif';c.textAlign='center';c.fillText(record?'BEST':d+'m',37,-57)
  c.restore()
}
function guide(c,L,clock){
  c.save()
  const s=clamp(L.base,.7,1.38)
  c.translate(L.x0-79*L.base,L.y0+58*L.base)
  c.scale(s,s)
  const wiggle=Math.sin(clock*3)*4
  c.translate(-wiggle,wiggle)
  const curve=new Path2D('M-13 -18Q-71 1 -71 63M-87 44L-71 65L-51 48')
  stroke(c,curve,ink,11);stroke(c,curve,cream,5.5)
  c.translate(-54,94);c.rotate(-.09)
  badge(c,'Pull back',0,0,25)
  c.restore()
}
// Show only the start of an ordinary ballistic arc. The chicken takes over after release.
function dots(c,g){
  const speed=aimSpeed(g.power),v=speed*Math.cos(g.angle),u=speed*Math.sin(g.angle)
  for(let i=0;i<10;i++){
    const t=(i+.5)*.062+.032*(g.clock*2%1)
    const x=v*t*meter,y=-(u*t-6.7*t*t)*meter
    if(x<90&&Math.abs(y)<80)continue
    c.globalAlpha=1-i*.071
    oval(c,x,y,9-.55*i,9-.55*i,'#294269aa')
    oval(c,x,y-1,6.5-.43*i,6.5-.43*i,g.power>.975?'#ffec68':cream)
  }
  c.globalAlpha=1
}
function sparkle(c,x,y,r,a,fill){
  c.save();c.translate(x,y);c.rotate(a)
  const path=new Path2D()
  for(let j=0;j<10;j++){
    const b=j*Math.PI/5,R=j%2?r*.52:r
    path.lineTo(Math.sin(b)*R,-Math.cos(b)*R)
  }
  path.closePath()
  c.fillStyle=fill;c.fill(path);stroke(c,path,'#63305a',r*.18)
  c.restore()
}
function dust(c,t,intensity){
  if(t<.75){
    for(let j=0;j<18;j++){
      const r=hash(j),k=t*(1+r*.35)
      const x=(j%2?1:-1)*(15+Math.sqrt(k)*r*210)*intensity
      const y=-(45+145*hash(j+1))*Math.sin(clamp(k*1.34)*Math.PI)*intensity
      c.save()
      c.globalAlpha=clamp(1-k*1.37)
      if(j%3===0)oval(c,x,-13-t*29,18+t*34,14+t*29,'#fff1b4')
      else{
        c.translate(x,y);c.rotate(j+6*t*(r-.5))
        const p=new Path2D('M-13 4Q-14 -8 14 -10Q19 5 -13 4Z')
        c.fillStyle=cream;c.fill(p);stroke(c,p,'#89728a',1.8)
        stroke(c,new Path2D('M-17 7L7 -6'),'#ac8f98',2)
      }
      c.restore()
    }
  }
}
function wind(c,w,h,g,zoom){
  if(g.state!=='fly')return
  c.save()
  const k=clamp(g.speed/47)
  c.globalAlpha=.14+.35*k
  for(let j=0;j<16;j++){
    const x=(1-((hash(j)+g.time*(.65+hash(j+50)))%1))*w
    const y=hash(j+23)*h
    const dir=Math.atan2(-g.vy,g.vx)
    const l=(15+54*hash(j+6))*zoom*k
    const p=new Path2D()
    p.moveTo(x,y);p.lineTo(x+l*Math.cos(dir),y+l*Math.sin(dir))
    stroke(c,p,'#fff',1+2*hash(j+4))
  }
  c.restore()
}

export class Scene {
  constructor(){
    this.trail=[]
    this.travel=this.lastX=0
  }
  paint(c,w,h,g,best,reduced){
    const L=layout(w,h),{base,x0,floor}=L,t=g.clock
    const air=g.state==='fly',down=g.state==='landed'||g.state==='tumble'
    const lift=smooth(g.time/1.25),end=smooth(g.landing/.75)
    const zoom=1-(reduced?.2:.42)*lift*(1-end)
    const s=base*zoom,dx=g.x*meter
    const x=x0+(w*.35-x0)*lift*.6+end*(w*.5-x0-(w*.35-x0)*lift*.6)
    const slingX=x-dx*s
    const offset=(x0-slingX)/s
    const altitude=Math.max(0,g.y*meter+radius-h*.45/s)
    const ground=floor+altitude*s
    const startY=ground-origin*s
    let birdY=ground-(radius+g.y*meter)*s
    this.travel+=Math.max(0,dx-this.lastX)*s
    this.lastX=dx
    c.save()
    c.lineCap=c.lineJoin='round'
    drawLand(c,{w,h,ground,offset,t,scale:s,altitude,travel:this.travel})
    if(ground<h+150*s){
      const spacing=w/s>2100?50:25
      for(let d=spacing*Math.max(1,Math.floor(-slingX/(s*meter*spacing)));d*meter*s+slingX<w;d+=spacing){
        const px=d*meter*s+slingX
        if(Math.abs(best-d)>6&&(!down||Math.abs(d-g.x)>6))flag(c,px,ground,d,false,s)
      }
      if(best>8&&(!down||Math.abs(best-g.x)>6)){
        const px=best*meter*s+slingX
        if(px>-100*s&&px<w)flag(c,px,ground,best,true,s)
      }
    }
    const pulling=g.active||g.state==='snap'
    if(slingX>-200*s||pulling){
      const a=g.angle
      const stretch=pulling?L.pull/base*g.power*(g.state==='snap'?Math.cos(Math.PI*.5*g.time/snapTime):1):0
      const recoil=air?38*Math.sin(g.time*34)*Math.exp(-g.time*9):0
      const px=(recoil-stretch)*Math.cos(a),py=(stretch-recoil)*Math.sin(a)
      c.save()
      c.translate(slingX,startY);c.scale(s,s)
      if(g.state==='aim'&&g.power>.08)dots(c,g)
      fork(c,px,py,t)
      if(pulling){
        c.save()
        const strain=g.state==='aim'&&g.power>.97
        c.translate(px,py+2*Math.sin(t*4)-1)
        if(strain){
          if(!reduced)c.translate(Math.sin(51*t)*1.2,Math.cos(45*t)*1.2)
          c.save()
          c.translate(-40,-64)
          c.rotate(-.29)
          const marks=new Path2D('M-3 -4Q-4 -11 -10 -11 M4 -4Q5 -11 12 -11 M-3 4Q-4 11 -11 11 M4 4Q5 11 12 11')
          stroke(c,marks,'#fff4c5',10)
          stroke(c,marks,'#f52731',5)
          c.restore()
        }
        c.rotate(-g.power*.18+Math.sin(3*t)*.025)
        const blink=clamp(1-Math.abs(t%3.1-2.2)*12)
        drawBird(c,{t,state:g.state,blink,pull:g.power,wind:g.power*.35,flap:0,beak:.16*g.power})
        c.restore()
      }
      pocket(c,px,py)
      c.restore()
    }
    if(g.state==='ready'||g.state==='aim'&&g.power<.07)guide(c,L,reduced?0:t)
    if(pulling){c.restore();return}
    if(!reduced)wind(c,w,h,g,s)
    // The trail is stored in world coordinates, so it follows the changing lens.
    if(air&&(!this.trail.length||g.time-this.trail.at(-1).t>.027)){
      this.trail.push({x:dx,y:g.y*meter,t:g.time})
    }
    const trail=this.trail
    while(trail.length&&trail[0].t<g.time+g.landing-.48)trail.shift()
    for(let j=1;j<trail.length;j++){
      const p=trail[j],b=trail[j-1],size=clamp(1-(g.time+g.landing-p.t)/.48)
      const seg=new Path2D()
      seg.moveTo(slingX+b.x*s,ground-(b.y+radius)*s)
      seg.lineTo(slingX+p.x*s,ground-(p.y+radius)*s)
      c.globalAlpha=.72*size
      stroke(c,seg,g.mode==='boost'?'#ffe072':'#fffce4',size*21*s)
    }
    c.globalAlpha=1
    if(ground<h+16){
      const r=clamp(1-g.y/16)
      oval(c,x,ground+3,62*s*r,9*s*r,'#43372456')
    }
    if(down){
      c.save();c.translate(x,ground);c.scale(s,s);dust(c,g.landing,g.impact);c.restore()
      birdY-=Math.abs(Math.sin(g.landing*9.1))*Math.max(0,1-g.landing/.68)**1.7*118*s*g.impact
    }
    let angle=air?Math.atan2(-g.vy,g.vx)*.68:.38
    if(g.mode==='spin'&&!reduced)angle+=tau*smooth(g.age/g.duration)
    if(down)angle=(reduced?0:tau*smooth(g.landing/.58))+.24*Math.exp(-g.landing*4)*Math.cos(g.landing*20)
    c.save();c.translate(x,birdY);c.scale(s,s);c.rotate(angle)
    const flap=g.mode==='boost'?Math.sin(t*31):g.mode==='glide'?.86:g.mode==='dive'?-.69:Math.sin(t*15)
    const squawk=g.time<.42||g.mode==='dive'||g.mode==='spin'||g.mode==='boost'
    drawBird(c,{t,state:g.state,flap,wind:air?1:0,beak:squawk?.86:.14,blink:clamp(1-Math.abs(t%2.73-1.47)*14)})
    c.restore()
    if(down&&g.landing>.15){
      c.save();c.translate(x,birdY);c.scale(s,s)
      for(let j=0;j<3;j++){
        const a=j*tau/3+t*3
        sparkle(c,Math.sin(a)*61,-90+Math.cos(a)*13,10+Math.cos(a)*2,a,'#ffde25')
      }
      c.restore()
    }
    if(air&&g.mode){
      c.save()
      c.globalAlpha=clamp(Math.sin(Math.PI*g.age/g.duration)*2)
      const sz=clamp(29*base,17,42)
      c.translate(Math.min(x+117*s+sz*2.4,w-sz*3.6),birdY-69*s-45*s*g.age)
      c.rotate(-.11)
      badge(c,labels[g.mode],0,0,sz,g.mode==='boost'?'#ffeb62':cream)
      c.restore()
    }
    c.restore()
  }
}
