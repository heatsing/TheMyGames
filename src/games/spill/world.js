import * as T from 'three'
import {createRoom} from './room.js'
import {guest} from './guests.js'

export function restaurant(canvas,context){
  const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
  const camera=new T.PerspectiveCamera(63,1,.05,45)
  const scene=new T.Scene()
  scene.background=new T.Color(0xac6133)
  scene.fog=new T.FogExp2(0xf4b879,.021)
  let length,clearRoom,diners=[],walkers=[]
  function add(kind,seed,x,y,facing){
    const model=guest(kind,seed)
    model.root.position.set(x,0,-y)
    model.root.rotation.y=facing
    scene.add(model.root)
    return model
  }
  function build(g){
    clearRoom?.()
    for(const model of [...diners,...walkers])scene.remove(model.root)
    length=g.length
    clearRoom=createRoom(scene,length,g.puddles,g.people)
    diners=[]
    let i=0
    for(let y=3;y<=length-2;y+=4){
      for(const s of [-1,1])for(const d of [1,-1]){
        if(i++%5!==4)diners.push(add('seated',i+1,s*2.41,y+d*1.02,d===1?0:Math.PI))
      }
    }
    diners.push(add('seated',g.index+1,0,length+2.67,0))
    walkers=g.people.map((p,i)=>add(p.kind,i*2+g.index,p.x,p.y,-p.side*1.28))
  }
  function resize(w,h,dpr){
    camera.aspect=w/h
    camera.fov=63+Math.max(0,1.35-camera.aspect)*27
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(dpr)
    renderer.setSize(w,h,false)
  }
  function draw(g,t,serve){
    if(length!==g.length)build(g)
    const bob=g.stride*Math.PI
    camera.position.set((g.x+.018*Math.sin(bob))*(1-serve),1.47+.024*Math.cos(2*bob)+.005*Math.sin(2*t),-g.y)
    const dip=g.lookDown*Math.min(1,camera.aspect)*.185
    const slide=g.skid*Math.sin(Math.PI*g.sliding/.48)
    camera.rotation.set(-.121-.075*g.stun-dip-.1*serve,-.012*g.vx,-.012*g.vx+.016*g.stun+.037*slide)
    for(const d of diners)d.animate(t)
    for(const [i,p] of g.people.entries()){
      const {root,animate}=walkers[i]
      root.visible=Math.abs(p.x)<2.65&&p.y>g.y-.28
      if(!root.visible)continue
      root.position.x=p.x+.32*p.side*(1-p.rise)
      root.rotation.y=-p.side*(p.moving?1.45:1.03)*(1-p.reaction)
      animate(t*Math.max(1,p.speed*1.12),p.moving?1:0,p.reaction,p.rise)
    }
    renderer.render(scene,camera)
  }
  function dispose(){
    clearRoom?.()
    const resources=new Set()
    scene.traverse(o=>{
      if(o.isMesh){
        resources.add(o.geometry);resources.add(o.material)
        if(o.material.map)resources.add(o.material.map)
      }
    })
    resources.forEach(item=>item.dispose())
    renderer.dispose()
  }
  return {draw,resize,dispose}
}
