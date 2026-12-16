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
function pour(g,ml=g.goal){
  g.pour()
  ticks(g,Math.round(90*ml/11))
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
function checkProfile(g){
  const profile=g.finishProfile
  for(const key of ['browning','char','oil','glaze','portion']){
    assert(profile[key]>=0&&profile[key]<=1, key+' out of range')
  }
  assert(profile.title&&profile.note)
}
assert.deepEqual(dishes.map(d=>d.name),[
  'Golden fried rice','Chili garlic prawns','Sesame lo mein',
  'Tomato & egg','Beef & broccoli','Kung pao chicken'
])
for(let i=0;i<dishes.length;i++){
  let g=prep(i)
  assert(g.dish.summary&&g.dish.sauceLabel&&g.dish.difficulty)
  assert.equal(g.flame,'medium')
  assert.equal(g.doneness,0)
  assert(g.tolerance*2/11>.39,'pour window should allow time for touch release')
  g.pour();g.release()
  assert.equal(g.stage,'oil')
  pour(g)
  assert.equal(g.stage,'cook')
  assert(g.food.some(p=>p.kind===[0,9,11,12,13,15][i]))
  assert(g.dish.width/g.dish.heat>.48,'medium heat needs a forgiving toss window')
  for(let j=0;j<g.dish.turns;j++){
    if(g.stage==='sauce')pour(g)
    until(g,()=>g.gold)
    const before=g.doneness
    assert(before>0&&before<=1)
    toss(g)
    assert(g.doneness>=before)
    checkProfile(g)
    assert.equal(g.turn,j+1)
  }
  assert.equal(g.stage,'plate')
  g.serve()
  ticks(g,175)
  assert.equal(g.stage,'served')
  assert.equal(g.points.total,100)
  assert.equal(g.doneness,1)
  assert.equal(g.finishProfile.note,g.dish.finish)
  assert.equal(g.finishProfile.char,0)
  assert.equal(g.finishProfile.portion,1)
}
let g=prep(0)
g.pour();ticks(g,205)
assert.equal(g.stage,'cook')
assert.equal(g.oil,24)
toss(g)
assert.equal(g.turn,0)
until(g,()=>g.stage==='failed')
assert.equal(g.reason,'Three scorches')
assert.equal(g.finishProfile.char,1)
assert.equal(g.finishProfile.title,'Burnt')
checkProfile(g)
g=prep(2)
pour(g);until(g,()=>g.gold)
g.toss()
g.move(-165)
until(g,()=>!g.air)
assert.equal(g.stage,'failed')
assert.equal(g.reason,'Too much spilled')
assert(g.finishProfile.portion<.68)
assert.equal(g.finishProfile.title,'Spilled')
checkProfile(g)

// Heat must change the finished food even if the final knob position is identical.
function cook({flame='medium',oil=15,sauce=12,scorch=false}={}){
  const g=prep(0)
  assert(!g.setFlame('missing'))
  assert.equal(g.flame,'medium')
  assert(g.setFlame(flame))
  pour(g,oil)
  if(scorch)until(g,()=>g.burns===1)
  for(let i=0;i<g.dish.turns;i++){
    if(g.stage==='sauce')pour(g,sauce)
    until(g,()=>g.heat>=.65)
    toss(g)
  }
  assert.equal(g.stage,'plate')
  g.setFlame('medium')
  g.serve()
  ticks(g,175)
  assert.equal(g.stage,'served')
  checkProfile(g)
  return {time:g.time,score:g.points.total,...g.finishProfile}
}
const low=cook({flame:'low'}),med=cook(),high=cook({flame:'high'})
assert(low.time>med.time&&med.time>high.time)
assert(low.browning<med.browning&&med.browning<high.browning)
assert.notEqual(low.title,high.title)
const dry=cook({oil:6}),oily=cook({oil:23})
assert(dry.oil<med.oil&&oily.oil>med.oil&&dry.note!==oily.note)
const light=cook({sauce:4}),heavy=cook({sauce:22})
assert(light.glaze<med.glaze&&heavy.glaze>med.glaze&&light.note!==heavy.note)
const scorched=cook({scorch:true})
assert(scorched.char>0&&scorched.score<med.score)
assert(scorched.browning>med.browning)
console.log('Wok Star passed all 6 recipes, cuts, pouring, flame, catch, browning, glaze, burns, spills and plating')
