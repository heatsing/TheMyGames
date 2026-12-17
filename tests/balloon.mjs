import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Balloon} from '../src/games/balloon/logic.js'

test('only downward piston travel pumps air, with a hard stop at both ends',()=>{
  const b=new Balloon()
  b.bank();b.move(-3);b.move(0)
  assert.equal(b.state,'ready')
  b.move(.6);b.move(.6);b.move(.1)
  assert.equal(b.air,.6)
  b.move(.3)
  assert.ok(Math.abs(b.air-.8)<1e-9)
  b.move(2);b.move(3);b.move(-2)
  assert.equal(b.position,0)
  assert.equal(b.air,1.5)
  assert.equal(b.points,0)
})
test('moving slowly, quickly and making partial strokes deliver the same volume',()=>{
  const trials=[[1],[.1,.4,.55,.85,1],[.25,0,.75],[.5,0,.5]]
  for(const positions of trials){
    const b=new Balloon(()=>0)
    for(const p of positions)b.move(p)
    b.bank()
    assert.equal(b.points,1111)
    b.move(0);b.move(1)
    assert.equal(b.air,1)
  }
})
test('balloons with different limits look identical with the same amount of air',()=>{
  const low=new Balloon(()=>0),high=new Balloon(()=>.99)
  assert.notEqual(low.limit,high.limit)
  for(let i=0;i<8;i++){
    for(const b of [low,high]){b.move(1);b.move(0)}
    assert.equal(low.size,high.size)
    assert.equal(low.points,0)
  }
})
test('closer to bursting scores higher and the exact limit is terminal',()=>{
  let last=0
  for(const final of [.01,.55,.94,.99999,1]){
    const b=new Balloon(()=>0)
    for(let i=0;i<8;i++){b.move(1);b.move(0)}
    b.move(final);b.bank()
    if(final<1){
      assert.ok(b.points>last&&b.points<=9999)
      last=b.points
    }else{
      b.move(0);b.bank()
      assert.equal(b.state,'popped')
      assert.equal(b.points,0)
    }
  }
})
