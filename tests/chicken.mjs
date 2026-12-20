import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Flight,deg,height} from '../src/games/chicken/logic.js'

function launch(seed,power=1,angle=37){
  const g=new Flight(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  g.aim(power,angle*deg)
  assert.ok(g.release())
  return g
}

test('a tap or cancelled pull leaves the chicken in the sling',()=>{
  const g=new Flight()
  assert.equal(g.release(),false)
  g.aim(.01,30*deg)
  assert.equal(g.release(),false)
  g.aim(1,60*deg)
  g.cancel()
  assert.equal(g.release(),false)
  assert.deepEqual(g.advance(3),[])
  assert.deepEqual([g.state,g.x,g.y,g.score],['ready',0,height,0])
})

test('pull and angle determine launch speed and direction only until release',()=>{
  const low=launch(1,.3,30),full=launch(1,1,30),high=launch(1,1,70)
  assert.ok(low.speed<full.speed)
  assert.ok(full.vx>high.vx&&full.vy<high.vy)
  full.advance(.25)
  assert.equal(full.state,'fly')
  const before=[full.power,full.angle,full.vx,full.vy]
  full.aim(.1,75*deg)
  full.cancel()
  assert.equal(full.release(),false)
  assert.deepEqual([full.power,full.angle,full.vx,full.vy],before)
})

test('horizontal meters at first ground contact are the entire score',()=>{
  const g=launch(15)
  for(let i=0;i<20*120;i++){
    const x=g.x,events=g.advance(1/120)
    assert.ok(g.y>=0&&g.x>=x)
    if(events.includes('impact'))break
  }
  assert.equal(g.state,'tumble')
  const distance=g.x
  assert.ok(distance>0)
  assert.equal(g.y,0)
  assert.equal(g.score,Math.floor(distance))
  assert.deepEqual(g.advance(5),['end'])
  assert.deepEqual(g.advance(5),[])
  assert.deepEqual([g.state,g.x,g.score],['landed',distance,Math.floor(distance)])
})

test('identical pulls allow different maneuvers and distances but always land',()=>{
  const moves=new Set(),scores=new Set()
  for(let seed=0;seed<32;seed++){
    for(const [power,angle] of [[.1,4],[1,37],[1,83]]){
      const g=launch(seed,power,angle)
      const events=g.advance(20)
      assert.equal(g.state,'landed')
      assert.deepEqual(events.slice(-2),['impact','end'])
      assert.ok(Number.isFinite(g.x)&&g.x>0&&g.y===0)
      if(angle===37){
        for(const move of events.slice(0,-2))moves.add(move)
        scores.add(g.score)
      }
    }
  }
  assert.deepEqual(moves,new Set(['boost','glide','dive','spin']))
  assert.ok(scores.size>1)
})

test('the same flight has the same path and result across refresh rates',()=>{
  function run(fps){
    const g=launch(42),events=[],points=[]
    for(let i=1;i<=20*fps&&g.state!=='landed';i++){
      events.push(...g.advance(1/fps))
      if(i%fps===0&&g.state==='fly')points.push([g.x,g.y])
    }
    assert.equal(g.state,'landed')
    return {events,points,x:g.x,score:g.score}
  }
  const expected=run(60)
  for(const fps of [20,30,120,144])assert.deepEqual(run(fps),expected)
})
