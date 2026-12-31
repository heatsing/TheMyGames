import test from 'node:test'
import assert from 'node:assert/strict'
import {cast,floors,seats,layout,hit,navigate,ride,reactions,solve,result,flagAlpha,watchTime} from '../src/games/lift/logic.js'

test('Who Farted? the first noses identify exactly one passenger on every seat and fan setting',()=>{
 for(const wind of [-1,0,1]){
  const clues=new Set()
  for(let source=0;source<seats.length;source++){
   const wave=reactions(source,wind)
   const firstAt=Math.min(...wave.map(r=>r.at))
   const noses=wave.flatMap((r,i)=>r.at===firstAt?[i]:[])
   assert.equal(noses.length,wind?1:2)
   assert.ok(!noses.includes(source))
   assert.ok(wave.every((r,i)=>r.first===noses.includes(i)&&r.at<watchTime))
   assert.equal(solve(wind,noses),source)
   clues.add(noses.join(','))
  }
  assert.equal(clues.size,seats.length)
 }
 assert.equal(solve(0,[1,4]),-1)
 assert.equal(solve(1,[]),-1)
 assert.equal(solve(1,[8]),-1)
})

test('five mystery floors always show all eight riders, varied culprits, and late-only decoys',()=>{
 for(let seed=1;seed<=200;seed++){
  let k=seed
  const random=()=>((k=k*16807%2147483647)/2147483647)
  const cases=ride(random)
  assert.equal(cases.length,floors)
  assert.equal(new Set(cases.map(r=>r.riders[r.source])).size,floors)
  assert.equal(new Set(cases.map(r=>r.wind)).size,3)
  for(const [index,round] of cases.entries()){
   const {source,riders,wave,wind}=round
   assert.deepEqual(riders.toSorted((a,b)=>a-b),[0,1,2,3,4,5,6,7])
   const witnesses=wave.flatMap((r,i)=>r.first?[i]:[])
   const seen=wave.filter(r=>r.copyAt!=null)
   assert.equal(seen.length,Math.max(0,index-2))
   assert.ok(seen.every(r=>!r.first&&r.copyAt>=wave[witnesses[0]].at+.8&&r.copyAt<watchTime))
   assert.equal(solve(wind,witnesses),source)
   assert.ok(result(round,source).startsWith('Got it! '+cast[riders[source]]+' was '))
   assert.ok(result(round,witnesses[0]).startsWith('Oops!'))
   for(const i of witnesses)assert.ok(result(round,source).includes(cast[riders[i]]))
  }
 }
})

test('orange clue appears on both playbacks then fades on later floors and returns at reveal',()=>{
 for(let i=0;i<floors;i++){
  assert.equal(flagAlpha(i,-.001,false),0)
  assert.equal(flagAlpha(i,.73,false),1)
  assert.equal(flagAlpha(i,1.8,false),i<=1?1:0)
  assert.equal(flagAlpha(i,1.8,true),1)
 }
})

test('phone and desktop support every seat by tap, name plate or keyboard without overlap',()=>{
 for(const [w,h] of [[480,700],[900,600]]){
  const board=layout(w,h)
  assert.equal(hit(board,board.cx,board.cy),-1)
  const reached=new Set([0])
  for(const i of reached){
   const {x,y}=board.places[i]
   assert.equal(hit(board,x,y),i)
   assert.equal(hit(board,x,y+71*board.k),i)
   for(const dir of ['Left','Right','Up','Down']){
    const j=navigate(i,'Arrow'+dir)
    assert.ok(j>=0&&j!==i)
    reached.add(j)
   }
  }
  assert.equal(reached.size,8)
 }
})
