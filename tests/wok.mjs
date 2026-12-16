import assert from 'node:assert/strict'
import {Kitchen,dishes} from '../src/games/wok/game.js'

const ticks=(g,n)=>{for(let i=0;i<n;i++)g.step(1/90)}
function until(g,fn){
  for(let i=0;i<900;i++){
    if(fn())return
    g.step(1/90)
  }
  assert.fail('Timed out in '+g.stage)
}
function prep(i){
  const g=new Kitchen(i,()=>.4)
  g.cut(370)
  assert.equal(g.cuts.length,0)
  g.cut(g.guides[0]);g.cut(g.guides[0])
  assert.equal(g.cuts.length,1)
  g.guides.slice(1).forEach(x=>g.cut(x))
  assert.equal(g.stage,'sliced')
  ticks(g,51)
  assert.equal(g.stage,'oil')
  return g
}
function pour(g){
  g.pour()
  ticks(g,Math.round(90*g.goal/11))
  g.release()
  assert.ok(g.active)
}
function toss(g){
  g.toss()
  const attempts=g.tryCount
  g.toss()
  assert.equal(g.tryCount,attempts)
  g.move(g.landing)
  until(g,()=>!g.air)
}
for(let i=0;i<dishes.length;i++){
  let g=prep(i)
  g.pour();g.release()
  assert.equal(g.stage,'oil')
  pour(g)
  assert.equal(g.stage,'cook')
  for(let j=0;j<g.dish.turns;j++){
    if(g.stage==='sauce')pour(g)
    until(g,()=>g.gold)
    toss(g)
    assert.equal(g.turn,j+1)
  }
  assert.equal(g.stage,'plate')
  g.serve()
  ticks(g,175)
  assert.equal(g.stage,'served')
  assert.equal(g.points.total,100)
}
let g=prep(0)
g.pour();ticks(g,205)
assert.equal(g.stage,'cook')
assert.equal(g.oil,24)
toss(g)
assert.equal(g.turn,0)
until(g,()=>g.stage==='failed')
assert.equal(g.reason,'Three scorches')
g=prep(2)
pour(g);until(g,()=>g.gold)
g.toss()
g.move(-165)
until(g,()=>!g.air)
assert.equal(g.stage,'failed')
assert.equal(g.reason,'Too much spilled')
console.log('Wok Star passed: 3 dishes, prep, pouring, heat, toss timing, catch, burns, spills and serving')
