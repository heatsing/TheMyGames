import {mount} from '../mini/shell.js'
import {label,line,rect,poly,path} from '../mini/art.js'
import {Walk,healAt} from './logic.js'
import {park,cone,bone,jogger,puppy,squirrel} from './art.js'

mount(api=>{
  const {w,h,portrait}=api
  const road=portrait?188:298,half=road*.87,scale=portrait?.92:1.12
  const ink='#33223e',cream='#fff8d9'
  let dog,time,flash,message,delay,touch
  function reset(){
    dog=new Walk()
    time=flash=delay=0;message='';touch=null
    api.score('0 m')
    api.hint('Steer the dog. Dodge cones, grab bones, keep the leash loose!')
    api.buttons('Go!')
  }
  function begin(){
    if(dog.started)return
    api.buttons()
    dog.started=true
    api.hint('Tap to dodge or drag to steer. Follow the arrow on a tug!')
    api.tone(480,.08,'triangle',.1,795)
  }
  function steer(x){
    begin()
    dog.steer((x-w/2)/half)
  }
  function down(x){touch=time;steer(x)}
  function release(x){
    if(touch!==null){
      const tap=time-touch<.17
      if(tap)steer(x)
      dog.stop(tap)
    }
    touch=null
  }
  function stop(){touch=null;dog.stop()}
  function key(code,on){
    if(code!=='ArrowLeft'&&code!=='ArrowRight')return
    if(on)begin()
    dog[code==='ArrowLeft'?'left':'right']=on
    if(!dog.left&&!dog.right)stop()
  }
  function step(dt){
    time+=dt
    flash=Math.max(0,flash-dt)
    if(!dog.hearts){
      delay+=dt
      if(delay>.68&&delay-dt<=.68)api.end('Walkies over!',Math.floor(dog.distance)+' m and '+dog.bones+' '+(dog.bones===1?'bone':'bones')+'. Each bone earns 10 bonus points.',dog.score)
      return
    }
    const event=dog.step(dt)
    if(event==='squirrel'){
      message='Squirrel!'
      flash=1.1
      api.tone(810,.115,'triangle',.065,1650)
    }
    if(event==='tug'||event==='cone'){
      message=event==='cone'?'Bonk!':'Too tight!'
      flash=1
      if(dog.hearts)api.hint('Collect '+healAt+' bones in a row to restore a heart!')
      api.tone(195,.22,'triangle',.13,46)
    }
    if(event==='heal'){
      message='+1 heart!'
      flash=1.1
      if(dog.hearts===3)api.hint('Full health! Dodge cones and keep the leash loose.')
      api.tone(590,.25,'triangle',.11,1420)
    }
    if(event==='bone'&&flash<.45){
      message='+10'
      flash=.66
      api.tone(830,.12,'sine',.09,1210)
    }
    api.score(Math.floor(dog.distance)+' m')
  }
  function draw(c){
    park(c,w,h,road,dog.offset)
    const x=w/2+dog.x*half,y=h*.666
    const origin=w/2+dog.owner*half,oy=h*.34
    const lean=dog.x-dog.owner
    const moving=dog.started&&dog.hearts>0
    const chase=dog.squirreltime>0
    const jammed=dog.strain>.87
    const ouch=dog.invulnerable>.91
    for(const obj of dog.objects){
      const cx=w/2+obj.x*half
      c.save()
      if(obj.y<.535)c.globalAlpha=Math.max(0,(obj.y-.365)*5.9)
      if(obj.type==='cone')cone(c,cx+(obj.kicked?Math.sign(obj.x||1)*(y-obj.y*h)*.55:0),obj.y*h,scale,obj.kicked)
      else bone(c,cx,obj.y*h,scale,time)
      c.restore()
    }
    if(chase){
      const side=dog.side
      const sy=h*.51+Math.sin(dog.squirreltime*3.7)*h*.21
      squirrel(c,w/2+side*(road-8),sy,-side,time)
      if(dog.squirreltime>1.4)label(c,'!',w/2+side*(road-8),sy-56,42,'#ff4f3b','center',cream,6)
    }
    jogger(c,origin,oy,scale, time,lean,chase||jammed||ouch,moving)
    c.beginPath()
    c.moveTo(origin+39*scale,oy+28*scale)
    c.quadraticCurveTo((x+origin)*.5+25,(oy+y)*.5+72*(1-dog.strain),x,y-55*scale)
    c.lineWidth=9*scale;c.strokeStyle=ink;c.stroke()
    c.lineWidth=4*scale;c.strokeStyle=jammed?'#fb423a':'#e66d3c';c.stroke()
    puppy(c,x,y,scale,time,Math.max(-1,Math.min(1,dog.velocity*.2)),moving,ouch)
    if(moving&&dog.rescueDirection){
      const side=dog.rescueDirection
      const px=Math.max(37,Math.min(w-37,x+side*(92+5*Math.sin(time*15))))
      c.save();c.translate(px,y-64);c.scale(side,1)
      poly(c,[-24,-9,0,-9,0,-20,26,0,0,20,0,9,-24,9],jammed?'#ff7360':'#ffde47',ink,4)
      c.restore()
    }
    if(!dog.started){
      for(const side of [-1,1]){
        const dx=x+side*(115+6*Math.sin(time*4))
        poly(c,[dx,y-31,dx-side*18,y-46,dx-side*18,y-37,dx-side*36,y-37,dx-side*36,y-25,dx-side*18,y-25,dx-side*18,y-16],cream,ink,3)
      }
    }
    if(flash>0){
      c.save()
      c.globalAlpha=Math.min(1,flash*5)
      label(c,message,w/2,portrait?89:37,37,message==='+10'?'#ffdf43':cream,'center',ink,8)
      c.restore()
    }
    rect(c,15,14,125,44,ink,null,0,22)
    for(let i=0;i<3;i++){
      c.save();c.translate(39+i*38,36)
      path(c,'M0 13C-35 -9 -11 -23 0 -10C11 -23 35 -9 0 13Z',i<dog.hearts?'#ff5169':'#70516a',i<dog.hearts?cream:'#87647b',2.2)
      c.restore()
    }
    if(dog.hearts>0&&dog.hearts<3){
      rect(c,19,61,117,30,ink,null,0,15)
      for(let i=0;i<healAt;i++){
        c.save();c.globalAlpha=i<dog.streak?1:.38
        bone(c,40+i*38,83,.45,0);c.restore()
      }
    }
    rect(c,w-137,14,122,44,ink,null,0,22)
    bone(c,w-112,44,.48,0)
    label(c,'× '+dog.bones,w-64,36,22,cream)
    if(dog.started){
      const mx=w/2-81,my=h-32
      rect(c,mx-8,my-10,178,33,ink,null,0,17)
      rect(c,mx,my,162,13,'#6d4b64',null,0,7)
      rect(c,mx,my,Math.max(10,dog.strain*162),13,jammed?'#ff5262':dog.strain>.62?'#ffd447':'#55edb6',null,0,7)
      line(c,mx+146,my-3,mx+146,my+15,cream,2)
    }
  }
  return {reset,draw,step,down,move:steer,up:release,cancel:stop,action:begin,key}
})
