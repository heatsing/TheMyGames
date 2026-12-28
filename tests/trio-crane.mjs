import {test} from 'node:test'
import assert from 'node:assert/strict'
import {grip,settle} from '../src/games/claw/logic.js'
import {pierce,flavors} from '../src/games/straw/logic.js'

test('a centered claw wins, a loose grip slips, and swing reduces precision',()=>{
  assert.equal(grip(0,40,0),1)
  assert.ok(grip(16,40,0)>.55)
  assert.ok(grip(-16,40,1)<.55)
  assert.ok(grip(36,40,0)<.24)
  assert.equal(grip(-45,40,-2),0)
})

test('dropped toys settle above the floor, collide and leave a carried toy alone',()=>{
  const toy=(x,y,vx=0)=>({x,y,r:19,angle:0,vx,vy:0})
  const a=toy(20,138,-30),b=toy(20,40),c=toy(180,80,120),held=toy(100,40)
  for(let i=0;i<540;i++)settle([a,b,c,held],held,0,200,210,1/120)
  assert.deepEqual(held,toy(100,40))
  for(const t of [a,b,c]){
    assert.ok(t.y<=191.05&&t.x>=19&&t.x<=181)
    assert.ok(Math.abs(t.vy)<1)
  }
  assert.ok(Math.hypot(b.x-a.x,b.y-a.y)>37.9)
})

test('each bubble tea seal can bounce, burst or yield a perfect score',()=>{
  for(const [,,,,resistance] of flavors){
    const ideal=(resistance+.37*.56)**(1/1.55)
    const result=pierce(ideal,0,resistance)
    assert.equal(result.kind,'sip')
    assert.equal(result.points,100)
    assert.ok(pierce(ideal,.32,resistance).points<100)
    assert.deepEqual(pierce(ideal,-.32,resistance),pierce(ideal,.32,resistance))
    assert.equal(pierce(ideal,1,resistance).kind,'miss')
    assert.equal(pierce(.05,0,resistance).kind,'bounce')
    assert.equal(pierce(1,0,resistance).kind,'splash')
  }
})
