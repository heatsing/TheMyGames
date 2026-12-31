import test from 'node:test'
import assert from 'node:assert/strict'
import {balance,catchBag,copyLoad,kg,leave,pack,shopper} from '../src/games/bags/rules.js'
import {capture,state,advance,tug,grade} from '../src/games/cloth/logic.js'
import {care,fishName} from '../src/games/tank/journal.js'
import {layout} from '../src/games/smoke/physics.js'
import {windowPane} from '../src/games/smoke/art.js'

test('a catch can save the last bag on either arm even when tipping the other way',()=>{
 for(const side of [-1,1])for(const tip of [-1,1]){
  const s=shopper()
  pack(s,side,4);leave(s)
  s.angle=tip*.73;s.risk=.16
  const drop={side,bag:balance(s,tip,1/120)}
  assert.equal(s.phase,'done')
  assert.equal(s.lost,1)
  assert.ok(catchBag(s,drop))
  assert.equal(s.phase,'walk')
  assert.equal(kg(side<0?s.left:s.right),4)
  assert.equal(s.lost,0)
  assert.equal(s.angle,0)
  assert.equal(catchBag(s,drop),false)
 }
})

test('same groceries preserves packing order and weights without restoring old progress',()=>{
 const s=shopper()
 for(const [side,weight] of [[-1,1],[1,1],[1,2],[-1,4]])pack(s,side,weight)
 const load=copyLoad(s)
 leave(s)
 s.left.pop();s.right[0].weight=2;s.time=25;s.lost=1
 const retry=copyLoad(load)
 assert.deepEqual(retry.left,[{id:0,weight:1},{id:3,weight:4}])
 assert.equal(kg(retry.right),3)
 assert.equal(retry.phase,'load')
 assert.equal(retry.lost,0)
 assert.equal(retry.time,0)
 retry.left.pop()
 assert.equal(load.left.length,2)
})

test('a catch on the last step counts the bag and still ends the walk',()=>{
 const s=shopper()
 pack(s,1,3);leave(s)
 s.distance=99.999;s.angle=.7;s.risk=.16
 assert.ok(catchBag(s,{side:1,bag:balance(s,1,1/120)}))
 assert.equal(s.phase,'done')
 assert.equal(kg(s.right),3)
})

test('slow-motion frames freeze the actual table, score and debris within a fixed budget',()=>{
 const m=state(),frames=[],parts=[{x:0,y:0}]
 tug(m,500,-120,.17)
 for(let i=0;i<240;i++){
  advance(m,1/60);parts[0].x=i
  capture(frames,m,parts,i/60,false)
 }
 assert.equal(frames.length,180)
 assert.equal(frames[0].parts[0].x,60)
 const last=frames.at(-1)
 assert.deepEqual(grade(last.m),grade(m))
 m.items[0].x=9999;parts.length=0
 assert.notEqual(last.m.items[0].x,9999)
 assert.equal(last.parts[0].x,239)
})

test('fish names support non-Latin scripts, have a length limit and can be cleared',()=>{
 assert.equal(fishName('   蓝  鲤  '),'蓝 鲤')
 assert.equal(fishName('🐟'.repeat(19)),'🐟'.repeat(14))
 assert.equal(fishName('    '),'')
})

test('journal reads legacy saves and distinguishes a near-adult from an adult',()=>{
 assert.deepEqual(care({age:.9999,full:.819}),{stage:'Young',growth:99,fullness:81,hungry:true})
 assert.deepEqual(care({age:1,full:.82}),{stage:'Adult',growth:100,fullness:82,hungry:false})
 assert.equal(care({age:0,full:0,baby:true}).stage,'Fry')
})

test('window sketch coordinates match the window across phone, landscape and high DPI',()=>{
 for(const [w,h] of [[320,540],[660,300],[1080,2150],[3840,2160]]){
  const {ox,oy,scale}=layout(w,h),pane=windowPane(w,h)
  assert.ok(pane.width<=801&&pane.height<=481)
  assert.ok(pane.edge<oy)
  const [x,y]=pane.point(-ox/scale,-oy/scale)
  assert.ok(Math.hypot(x,y)<1e-6)
  const [mid,sill]=pane.point(0,-170)
  assert.ok(Math.abs(mid-pane.width/2)<1&&Math.abs(sill-pane.height)<1)
  assert.ok(pane.point(0,0)[1]>pane.height)
 }
})
