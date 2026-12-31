import assert from 'node:assert/strict'
import test from 'node:test'
import {Kitchen} from '../src/games/wok/game.js'
import {round,advance,focusWindow} from '../src/games/toast/toss.js'
import {mystery,throwHand,rivals,advance as nextMatch} from '../src/games/hands/duel.mjs'

function until(g,condition){
 for(let n=0;n<1800;n++){
  if(condition())return
  g.step(1/90)
 }
 assert.fail('Timed out in '+g.stage)
}
function pour(g){
 g.pour()
 until(g,()=>g.dose>=g.goal)
 g.release()
}
function toss(g){
 until(g,()=>g.gold)
 g.toss()
 g.move(g.landing)
 until(g,()=>!g.air)
}
function cook(level){
 const g=new Kitchen(level,()=>.4)
 g.guides.forEach(x=>g.cut(x))
 until(g,()=>g.stage==='oil')
 pour(g)
 return g
}
test('Wok: one rescue restores spilled food and cannot be earned again by seasoning',()=>{
 const g=cook(2)
 assert(!g.rescue())
 const original=structuredClone(g.food)
 until(g,()=>g.gold)
 g.toss()
 g.move(-165)
 until(g,()=>!g.air)
 assert.equal(g.reason,'Too much spilled')
 assert(g.rescue())
 assert.equal(g.stage,'cook')
 assert.equal(g.flame,'low')
 assert.equal(g.tryCount,0)
 assert.equal(g.heat,0)
 assert.deepEqual(g.food,original)
 for(let i=0;i<3;i++)toss(g)
 assert.equal(g.stage,'sauce')
 pour(g)
 until(g,()=>g.stage==='failed')
 assert.equal(g.reason,'Three scorches')
 assert(!g.rescue())
})
test('Wok: rescue after the second pour keeps the earlier progress and score',()=>{
 const g=cook(0)
 toss(g)
 toss(g)
 pour(g)
 const before=[g.turn,g.oil,g.sauce,g.energy,g.sear,g.points]
 toss(g)
 until(g,()=>g.stage==='failed')
 assert(g.rescue())
 assert.equal(g.stage,'finish')
 assert.deepEqual([g.turn,g.oil,g.sauce,g.energy,g.sear,g.points],before)
 toss(g)
 toss(g)
 g.serve()
 until(g,()=>g.stage==='served')
 assert.equal(g.points.total,100)
 assert(!g.rescue())
})
test('Toast: three hits slow one descent while plate controls stay responsive',()=>{
 const g=round(0,0,()=>.5)
 for(const slice of g.slices.slice(0,3)){
  g.target=slice.x
  advance(g,slice.land-g.t+.01)
 }
 const next=g.slices[3]
 assert.equal(g.focus,next)
 advance(g,next.land-g.t-focusWindow+.01)
 const t=g.t
 advance(g,.2,-1)
 assert(Math.abs(g.t-t-.11)<.001)
 assert(g.plate<.64)
 advance(g,.45,-1)
 assert(!next.result)
 advance(g,.5)
 assert.equal(next.result.success,false)
 assert.equal(g.focus,null)
 assert.equal(g.streak,0)
 const after=g.t
 advance(g,.2)
 assert(Math.abs(g.t-after-.2)<.001)
})
test('Hands: mystery rivals retain their rules, record only the last three turns and rematch',()=>{
 for(const [i,rival] of rivals.entries()){
  let g=mystery(0,()=>(i+.5)/rivals.length)
  assert.equal(g.level,i)
  for(let j=0;j<4;j++)g=throwHand(g,rival.move(g))
  assert.equal(g.round,4)
  assert.equal(g.history.length,3)
  for(let j=0;j<3;j++){
   const opponent=rival.move(g),move=(opponent+1)%3
   const next=throwHand(g,move)
   assert.deepEqual(next.history.at(-1),{move,rival:opponent,result:1})
   assert.notEqual(next.history,g.history)
   g=next
  }
  assert(g.over)
  assert(!g.champion)
  const another=nextMatch(g)
  assert(another.mystery)
  assert.equal(another.streak,3)
  assert.deepEqual(another.history,[])
 }
})
