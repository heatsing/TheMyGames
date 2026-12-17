import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Balloon} from '../src/games/balloon/logic.js'

test('closer is better right up to the bursting point',()=>{
  let last=0
  for(const fraction of [.1,.5,.8,.95,.99,.99999,1,1.1]){
    const b=new Balloon(()=>.5)
    b.start(0)
    b.bank(b.limit*fraction)
    if(fraction<1){
      assert.equal(b.state,'banked')
      assert.ok(b.points>last && b.points<=9999)
    }else{
      assert.equal(b.state,'popped')
      assert.equal(b.points,0)
    }
    last=b.points
  }
})
test('identical total blowing time scores equally after pausing or changing frame rate',()=>{
  const b=new Balloon(()=>.25), direct=new Balloon(()=>.25)
  b.bank(0)
  assert.equal(b.state,'ready')
  b.start(10);b.start(90);b.advance(100);b.advance(95);b.stop(1010)
  b.advance(100000)
  assert.equal(b.air,1000)
  b.start(100000);b.stop(102500);b.bank(103000)
  direct.start(0);direct.bank(3500)
  assert.equal(b.points,direct.points)
  assert.equal(b.puffs,2)
  b.start(103100);b.advance(200000)
  assert.equal(b.state,'banked')
  assert.equal(b.points,direct.points)
})
test('burst is terminal even on release or bank in the same frame',()=>{
  for(const method of ['advance','stop','bank']){
    const b=new Balloon(()=>0)
    b.start(100);b[method](100+b.limit)
    b.stop(6010);b.bank(6020);b.start(6030)
    assert.equal(b.state,'popped')
    assert.equal(b.points,0)
  }
  assert.ok(new Balloon(()=>.95).limit>new Balloon(()=>.05).limit)
})
test('only the last safe score is shown as missed after an extra puff',()=>{
  const b=new Balloon(()=>0)
  b.start(0);b.stop(2900);b.start(4000);b.stop(5220)
  const safe=b.potential
  assert.ok(safe>5000)
  b.start(6000);b.stop(8100)
  assert.equal(b.state,'popped')
  assert.equal(b.atRisk,safe)
  assert.equal(b.points,0)
})
