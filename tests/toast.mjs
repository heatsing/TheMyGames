import assert from 'node:assert/strict'
import {advance,levels,round} from '../src/games/toast/toss.js'
function play(index,fps,win,seed){
 let state=seed
 const g=round(index,0,()=>((state=state*16807%2147483647)/2147483647))
 for(let i=0;i<fps*35&&!g.done;i++){
   const s=g.slices.find(s=>!s.result)
   if(s)g.target=win!==s.burnt?s.x:(s.x>.5?.14:.86)
   advance(g,1/fps)
   assert(g.plate>=.09&&g.plate<=.91)
   assert(g.stack.length<=4)
 }
 assert(g.done)
 assert.equal(g.hits+g.misses,g.level.total)
 assert.equal(g.hits,win?g.level.total:0)
 const score=g.points
 advance(g,1)
 assert.equal(g.points,score)
 return g
}
for(let i=0;i<levels.length;i++){
 for(const seed of [123,1234,42432,9907,3425]){
  const smooth=play(i,60,true,seed),slow=play(i,15,true,seed),miss=play(i,30,false,seed)
  assert.equal(smooth.points,slow.points)
  assert.equal(miss.points,0)
  assert.equal(smooth.caught,smooth.level.total-smooth.level.burnt.length)
  assert.equal(smooth.longest,smooth.hits)
  assert(smooth.hits>=smooth.level.goal)
  assert.equal(round(i,smooth.points).initial,smooth.points)
 }
}
const g=round()
advance(g,.6,1)
assert(g.plate>=.89)
advance(g,.95,-1)
assert(g.plate<=.11)
console.log('Toast Rescue: four rounds, combos, doubles, misses, burnt and golden slices, keyboard and timing passed')
