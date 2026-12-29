import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Shift,approach,distanceToDoor,turnAway,shiftSize} from '../src/games/door/logic.js'
import {devices} from '../src/games/unplug/logic.js'
import {accident,captions} from '../src/games/unplug/accidents.js'
import {layout} from '../src/games/unplug/cords.js'

test('couriers sprint and each animal type gets a turn without changing the score ceiling',()=>{
  for(const chance of [0,.27,.5,.999]){
    const game=new Shift(()=>chance)
    const guests=game.events.filter(e=>!e.bird)
    const animals=game.events.filter(e=>e.bird)
    assert.equal(guests.length,shiftSize)
    assert.equal(animals.length,17)
    assert.deepEqual(new Set(animals.map(e=>e.animal)),new Set(['cat','dog','pigeon']))
    const runners=guests.filter(e=>e.express)
    assert.ok(runners.length>=3)
    for(const runner of runners){
      assert.equal(distanceToDoor(runner,runner.at),0)
      assert.ok(distanceToDoor(runner,runner.at-1)>1.5)
      assert.ok(distanceToDoor(runner,runner.at-2)<approach)
    }
  }
})

test('window shoppers turn back in time to keep an animal out, even after opening for them',()=>{
  const g=new Shift(()=>.6)
  const tricks=g.events.filter(e=>e.decoy)
  assert.ok(tricks.length>=3)
  for(const e of tricks){
    assert.ok(e.bird)
    assert.equal(e.side,-e.decoy.side)
    assert.equal(turnAway(e,e.at),null)
    assert.ok(turnAway(e,e.at-.55).turn>0)
    assert.equal(turnAway(e,e.at-1).turn,0)
  }
  g.start()
  while(g.state==='playing'&&g.time<80){
    const e=g.events[g.next]
    const opening=e&&(e.decoy?e.at-g.time>.52:!e.bird&&g.time>=e.at)
    g.advance(1/24,opening)
  }
  assert.equal(g.lives,3)
  assert.equal(g.bestStreak,35)
})

function scene(name,elapsed,reduced=false){
  const ops=[]
  const ctx=new Proxy({},{
    get:(_,key)=>(...args)=>{
      ops.push([key,...args])
      if(key==='createRadialGradient')return {addColorStop(){}}
    }
  })
  const desk=layout(320,500,{items:devices})
  accident(ctx,desk,name,devices.indexOf(name),elapsed,reduced)
  assert.equal(ops.filter(([k])=>k==='save').length,ops.filter(([k])=>k==='restore').length)
  assert.ok(ops.every(row=>row.every(v=>typeof v!=='number'||Number.isFinite(v))))
  return ops
}
test('all five misfires have their own animation and a stable reduced-motion frame',()=>{
  assert.deepEqual(new Set(Object.keys(captions)),new Set(devices))
  assert.equal(new Set(Object.values(captions)).size,devices.length)
  for(const name of devices){
    assert.notDeepEqual(scene(name,.25),scene(name,.61))
    const reduced=scene(name,.25,true)
    assert.deepEqual(reduced,scene(name,1.3,true))
    assert.ok(reduced.some(([op])=>op==='fill'||op==='stroke'))
  }
})
