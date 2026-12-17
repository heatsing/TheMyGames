import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Shift,shiftSize} from '../src/games/door/logic.js'

test('idle and paused doors do not run the clock or move',()=>{
  const g=new Shift()
  g.advance(20,true)
  assert.equal(g.time,0)
  g.start()
  g.advance(.12,true)
  g.pause()
  const t=g.time,gap=g.gap
  g.advance(120,false)
  assert.equal(g.time,t)
  assert.equal(g.gap,gap)
  g.start()
  g.advance(.5,false)
  assert.equal(g.gap,0)
})
test('doors stay clear while a late customer enters',()=>{
  const g=new Shift(()=>.3)
  g.start()
  g.advance(1.5,false)
  assert.equal(g.customers,0)
  g.advance(.22,true)
  assert.equal(g.customers,1)
  g.advance(.15,false)
  assert.ok(g.gap>.9)
  g.advance(1.25,false)
  assert.equal(g.blocked,1)
})
test('holding or never opening eventually ends the shift and freezes results',()=>{
  for(const held of [true,false]){
    const g=new Shift(()=>.5)
    g.start();g.advance(60,held)
    assert.equal(g.lives,0);assert.equal(g.state,'ended')
    const t=g.time
    g.advance(10,!held)
    assert.equal(g.time,t)
  }
})
test('each generated sequence can be cleared with time to react',()=>{
  const total=new Shift(()=>.99).events.length
  for(let seed=1;seed<=15;seed++){
    let rng=seed
    const g=new Shift(()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296))
    g.start()
    while(g.state==='playing'&&g.time<90){
      const e=g.events[g.next]
      g.advance(1/(seed%2?30:90),e&&!e.bird&&g.time>e.at-.36)
    }
    assert.equal(g.lives,3)
    assert.equal(g.customers,shiftSize)
    assert.equal(g.blocked+g.customers,g.events.length)
    assert.equal(g.events.length,total)
    assert.equal(g.state,'ended')
    assert.ok(g.events.some(e=>e.tail&&e.bird))
  }
})
