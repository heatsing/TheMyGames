import {mount} from '../mini/shell.js'
import {label,rect} from '../mini/art.js'
import {rooms,slide,canTurn,delivered} from './logic.js'
import {roomArt,target,couch,bumpEffect} from './art.js'

mount(api=>{
  const {w,h,portrait}=api
  const scale=Math.min(w/(portrait?600:900),h/(portrait?900:600))
  const keys=new Set(),ink='#392545',paper='#fff8df'
  let index,total,room,x,y,a,vx,vy,spin,drag,hit,bangs,wait,complete,points,time,elapsed,active
  let floor
  const transform=(u,v)=>portrait?[450+(v-h/2)/scale,300-(u-w/2)/scale]:[450+(u-w/2)/scale,300+(v-h/2)/scale]
  function hint(){api.hint('Drag the sofa onto HERE. Rotate in open space.')}
  function load(){
    room=rooms[index];[x,y,a]=room.start
    vx=vy=bangs=wait=time=elapsed=points=0;spin=hit=drag=null
    active=complete=false
    keys.clear();hint()
    api.score((portrait?'':'Room ')+(index+1)+'/5')
    api.buttons('Rotate','Reset')
    floor=document.createElement('canvas')
    floor.width=1800;floor.height=1200
    const f=floor.getContext('2d')
    f.scale(2,2)
    roomArt(f,room,index)
  }
  function reset(){index=total=0;load()}
  function bonk(px,py,why){
    if(wait>0)return
    wait=.62;bangs++
    hit={x:px,y:py,life:1}
    api.tone(148,.13,'triangle',.15,42)
    api.hint(why)
  }
  function rotate(dir=1){
    if(complete||spin)return
    active=true
    if(!canTurn(room,x,y,a,dir)){
      bonk(x,y,'Too tight! Move away from the wall before turning.')
      return
    }
    spin={from:a,dir,t:0}
    vx=vy=0
    api.tone(180,.15,'triangle',.07,365)
  }
  function action(i){
    if(complete){
      if(i!==0)return
      if(index===rooms.length-1)api.end('Move complete!',bangs===0?'Final room without a scratch!':'All five rooms delivered.',total)
      else {index++;load()}
      return
    }
    if(i===0)rotate()
    else load()
  }
  function down(u,v){
    if(complete)return
    const [xx,yy]=transform(u,v)
    active=true
    const near=Math.hypot(xx-x,yy-y)<110
    drag={x:xx,y:yy,dx:near?xx-x:0,dy:near?yy-y:0}
  }
  function move(u,v){
    if(drag)[drag.x,drag.y]=transform(u,v)
  }
  function stop(){
    drag=null;vx=vy=0
  }
  function drop(u,v){
    if(drag&&!spin&&!complete){
      // Include the last pointer sample even on a fast touch flick.
      const [xx,yy]=transform(u,v)
      const out=slide(room,x,y,a,xx-drag.dx-x,yy-drag.dy-y)
      x=out.x;y=out.y
    }
    stop()
  }
  function cancel(){stop();keys.clear()}
  function key(code,on){
    if(on&&(code==='KeyQ'||code==='KeyE'))rotate(code==='KeyQ'?-1:1)
    if(!code.startsWith('Arrow'))return
    if(on)keys.add(code)
    else keys.delete(code)
  }
  function step(dt){
    time+=dt
    if(complete)return
    if(wait>0){wait-=dt;if(wait<=0)hint()}
    if(hit)hit.life=Math.max(0,hit.life-dt*3.4)
    if(active)elapsed+=dt
    if(spin){
      spin.t+=dt
      const t=Math.min(1,spin.t/.21)
      a=spin.from+spin.dir*Math.PI/2*t*t*(3-2*t)
      if(t===1)spin=null
      return
    }
    if(drag){
      vx=(drag.x-drag.dx-x)*19
      vy=(drag.y-drag.dy-y)*19
      const scale=Math.max(1,Math.hypot(vx,vy)/930)
      vx/=scale;vy/=scale
    }else{
      const dx=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*210
      const dy=(+keys.has('ArrowDown')-keys.has('ArrowUp'))*210
      vx=portrait?dy:dx;vy=portrait?-dx:dy
      if(vx||vy)active=true
    }
    const out=slide(room,x,y,a,vx*dt,vy*dt)
    if(out.hitX||out.hitY){
      const ox=out.hitX?Math.sign(vx)*(Math.abs(Math.cos(a))>.5?92:42):0
      const oy=out.hitY?Math.sign(vy)*(Math.abs(Math.sin(a))>.5?92:42):0
      if(Math.hypot(vx,vy)>120)bonk(x+ox,y+oy,'Ouch! Line up the narrow end with the doorway.')
      if(drag){
        if(out.hitX)drag.dx=drag.x-out.x
        if(out.hitY)drag.dy=drag.y-out.y
      }
    }
    x=out.x;y=out.y
    if(delivered(room,x,y,a)){
      complete=true;cancel()
      ;[x,y]=room.goal
      points=Math.max(10,100-bangs*3-Math.floor(Math.max(0,elapsed-18)))
      total+=points
      api.hint((bangs?'Delivered with '+bangs+' bump'+(bangs===1?'':'s'):'Spotless delivery')+'!  +'+points+' points.')
      api.buttons(index===rooms.length-1?'Results':'Next room')
      api.tone(380,.21,'sine',.085,710)
      api.score(total+' pts')
    }
  }
  function draw(c){
    c.save();c.translate(w/2,h/2);c.scale(scale,scale)
    if(portrait)c.rotate(Math.PI/2)
    c.translate(-450,-300)
    c.drawImage(floor,0,0,900,600)
    target(c,room,time,portrait,complete)
    couch(c,index,x,y,a,hit?.life||0,drag||spin)
    if(hit?.life)bumpEffect(c,hit.x,hit.y,hit.life)
    c.restore()
    const title=complete?'Delivered!':room.name
    const size=portrait?16:18,tw=title.length*size*.61+40
    rect(c,w/2-tw/2,2,tw,31,ink,paper,1.5,16)
    label(c,title,w/2,17,size,paper)
  }
  return {reset,step,draw,down,move,up:drop,cancel,key,action}
})
