import test from 'node:test'
import assert from 'node:assert/strict'
import {guide} from '../src/games/ride/art.js'
import {frameAt,grade,shutterTiming} from '../src/games/smile/logic.js'
import {BurnField} from '../src/games/sun/fire.js'
import {Kitchen,dishes} from '../src/games/wok/game.js'
import {windowPane} from '../src/games/smoke/art.js'
import {layout} from '../src/games/smoke/physics.js'

test('Both GPS displays look through straight intersections to the actual turn',()=>{
 const p={x:0,z:145,yaw:0}
 const straight=[p,{x:0,z:120},{x:0,z:0}]
 assert.match(guide(p,straight),/Straight/)
 assert.match(guide(p,[...straight,{x:30,z:0}]),/Right .*145 m/)
 assert.match(guide(p,[...straight,{x:-30,z:0}]),/Left.*145 m/)
 assert.match(guide({...p,yaw:Math.PI},straight),/Turn around/)
 assert.match(guide(p,[p,{x:0,z:138}]),/Slow down/)
})

test('Shutter feedback finds the first clear frame even with overlapping distractions',()=>{
 const plan={n:3,period:3,events:[
  {id:0,pose:'blink',start:0,end:.65},
  {id:1,pose:'look',start:.5,end:1.25},
  {id:2,pose:'dog',start:.95,end:1.95}
 ]}
 const ahead=shutterTiming(plan,.15)
 assert.ok(ahead>=1.95-.104-.15&&ahead<1.95-.104-.15+1/36)
 assert.equal(grade(frameAt(plan,.15+ahead)).perfect,true)
 assert.equal(shutterTiming(plan,.15,.12),-.12)
 assert.equal(shutterTiming(plan,1.96),0)
})

test('Fine, medium and bold nibs all follow a continuous swipe and stop below ignition',()=>{
 const source={data:new Uint8ClampedArray(420*420*4).fill(255)}
 const counts=[4.3,undefined,13].map(radius=>{
  const field=new BurnField(source,'wood',81,true)
  field.nibRadius=radius
  field.mirror=true
  field.step(.025,120,120,1)
  field.step(.025,120,300,1)
  const ink=(x,y)=>field.level[(1+y/4)*108+1+x/4]
  for(let y=120;y<=300;y+=4){
   assert.ok(ink(120,y)>0&&ink(120,y)<1)
   assert.equal(ink(300,y),ink(120,y))
   assert.equal(ink(208,y),0)
  }
  return field.level.filter(Boolean).length
 })
 assert.ok(counts[0]<counts[1]&&counts[1]<counts[2])
})

test('Wok catch marker stays reachable for every dish and responds to overshooting',()=>{
 for(let i=0;i<dishes.length;i++){
  const kitchen=new Kitchen(i,()=>.9)
  kitchen.loadFood()
  kitchen.advance('cook')
  assert.equal(kitchen.catchGuide,null)
  kitchen.toss()
  assert.match(kitchen.catchGuide.cue,/Right/)
  assert.ok(kitchen.catchGuide.x<=165)
  kitchen.move(kitchen.catchGuide.x)
  for(let j=0;j<20;j++)kitchen.step(1/60)
  const {aligned,zone,cursor}=kitchen.catchGuide
  assert.ok(aligned&&zone[0]<=cursor&&zone[1]>=cursor)
  kitchen.landing=-200
  assert.match(kitchen.catchGuide.cue,/Left/)
  assert.equal(kitchen.catchGuide.x,-165)
 }
})

test('Window sketch covers the whole canvas across orientations and pixel densities',()=>{
 for(const [w,h] of [[320,560],[740,320],[2560,1600]]){
  const pane=windowPane(w,h,true)
  const {ox,oy,scale}=layout(w,h)
  assert.equal(pane.edge,h)
  const [x,y]=pane.point((w-ox)/scale,(h-oy)/scale)
  assert.ok(Math.abs(x-pane.width)<1&&Math.abs(y-pane.height)<1)
  assert.ok(pane.width<=800&&pane.height<=800)
  assert.ok(windowPane(w,h).edge<h)
 }
})
