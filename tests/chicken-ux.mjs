import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Flight,deg,minimumPower,recordGap,repeatPull} from '../src/games/chicken/logic.js'

test('the pull meter and sling use the same launch threshold',()=>{
  const g=new Flight()
  g.aim(minimumPower-.001,36*deg)
  assert.equal(g.release(),false)
  assert.equal(g.state,'ready')
  g.aim(minimumPower,36*deg)
  assert.equal(g.release(),true)
})

test('same pull preserves the exact launch, then rolls fresh flight conditions',()=>{
  let seed=42
  const g=new Flight(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  assert.equal(repeatPull(g),null)
  g.aim(.8147,43.125*deg)
  g.release()
  const {power,angle,vx,vy}=g
  g.advance(.3)
  assert.equal(repeatPull(g),null)
  g.advance(20)
  const replay=repeatPull(g)
  assert.equal(g.state,'landed')
  assert.equal(replay.score,0)
  assert.ok(replay.release())
  assert.deepEqual([replay.power,replay.angle,replay.vx,replay.vy],[power,angle,vx,vy])
  assert.notEqual(replay.breeze,g.breeze)
  replay.advance(20)
  assert.equal(replay.state,'landed')
  assert.notEqual(replay.score,g.score)
})

test('distance compares against the best from before launch',()=>{
  assert.equal(recordGap(50,0),'')
  assert.equal(recordGap(41,50),'9 m to best')
  assert.equal(recordGap(50,50),'Best matched!')
  assert.equal(recordGap(51,50),'+1 m over best')
})
