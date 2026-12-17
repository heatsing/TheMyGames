import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Night,latch} from '../src/games/quiet/logic.js'

function night(offset=0){
  let seed=14
  const g=new Night(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  g.advance(offset)
  g.start()
  return g
}

test('quiet gestures complete all four objects at different refresh rates',()=>{
  const scores=[]
  for(const fps of [20,60,120,144]){
    const g=night(.74),events=[]
    for(let i=0;i<30*fps&&g.state!=='ended';i++){
      assert.equal(g.score,0)
      if(g.active)g.move(g.target+.29/fps)
      events.push(...g.advance(1/fps))
    }
    assert.deepEqual(events,[
      'snap','between','next','snap','between','next','snap','between','next',
      'snap','unlatched','escaped'
    ])
    assert.equal(g.state,'ended')
    assert.equal(g.won,true)
    assert.ok(g.score>0&&g.score<=1000)
    scores.push(g.score)
    g.start()
    g.move(1)
    g.advance(30)
    assert.equal(g.score,scores.at(-1))
  }
  assert.ok(Math.max(...scores)-Math.min(...scores)<20)
})

test('the same fast tear is masked by a snore but wakes him in silence',()=>{
  const masked=night(.7),exposed=night(2.4)
  assert.ok(masked.snore>.9&&exposed.snore<.1)
  for(const g of [masked,exposed]){
    assert.equal(g.elapsed,0)
    g.move(10)
    assert.equal(g.progress,0)
    assert.equal(g.target,1)
  }
  assert.deepEqual(masked.advance(.7),['snap','between'])
  assert.deepEqual(exposed.advance(.7),['caught'])
  assert.ok(exposed.progress<1)
  exposed.advance(1.5)
  assert.equal(exposed.state,'ended')
  assert.equal(exposed.won,false)
  assert.equal(exposed.awake,1)
  assert.equal(exposed.score,0)
})

test('stopping lets the roommate settle without reversing the tear',()=>{
  const g=night(2.4)
  g.move(.35)
  g.move(-1)
  g.move(NaN)
  g.move(Infinity)
  g.advance(.5)
  assert.equal(g.progress,.35)
  assert.ok(g.alert>0)
  const peak=g.peak
  g.advance(3)
  assert.equal(g.progress,.35)
  assert.equal(g.alert,0)
  assert.equal(g.peak,peak)
})

test('pause freezes both the gesture and the change of scene',()=>{
  const g=night(.65)
  g.move(.25)
  g.advance(.05)
  g.pause()
  const p=g.progress,clock=g.t
  g.move(1)
  g.advance(30)
  assert.equal(g.t,clock)
  g.resume()
  g.advance(.25)
  assert.equal(g.progress,p)
  for(let i=0;i<300&&g.active;i++){
    g.move(g.target+.005)
    g.advance(1/60)
  }
  assert.equal(g.state,'between')
  g.pause()
  g.advance(30)
  assert.equal(g.stage,0)
  g.resume()
  assert.deepEqual(g.advance(2),['next'])
  assert.equal(g.stage,1)
  assert.equal(g.progress,0)
})

test('one continuous pull can unlatch the handle but cannot slide the door',()=>{
  const g=night()
  for(let i=0;i<1200&&g.stage<3;i++){
    g.move(g.target+.005)
    g.advance(1/60)
  }
  assert.equal(g.stage,3)
  assert.equal(g.stop,latch)
  for(let i=0;i<70;i++){
    g.move(g.target+.005)
    g.advance(1/60)
  }
  g.move(1)
  assert.equal(g.target,latch)
  assert.deepEqual(g.advance(2),['snap','unlatched'])
  assert.equal(g.progress,latch)
  assert.equal(g.state,'playing')
  assert.equal(g.stop,1)
  assert.equal(g.won,false)
})
