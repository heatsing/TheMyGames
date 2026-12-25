import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sizes,burst,frameAt,grade,caption,positions} from '../src/games/smile/logic.js'

test('every group has a playable window after the distractions',()=>{
  assert.equal(sizes.length,8)
  assert.equal(sizes[0],3)
  assert.equal(sizes.at(-1),30)
  let seed=73
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2**32)
  const seen=new Set()
  for(const [level,n] of sizes.entries()){
    if(level)assert.ok(n>sizes[level-1])
    for(let attempt=0;attempt<24;attempt++){
      const plan=burst(level,random)
      assert.equal(plan.n,n)
      assert.ok(plan.period-plan.duration>=.4)
      assert.ok(plan.events.length)
      for(const {id,pose,start,end} of plan.events){
        assert.ok(id>=0&&id<n&&start>=0&&start<end&&end<=plan.duration)
        const frame=frameAt(plan,(start+end)/2)
        assert.equal(frame[id].pose,pose)
        assert.equal(frame[id].miss,true)
        seen.add(pose)
      }
      const shot=grade(frameAt(plan,plan.duration))
      assert.deepEqual(shot,{total:n,smiles:n,misses:[],perfect:true})
      assert.ok(caption(shot))
    }
  }
  for(const pose of ['blink','look','yawn','tongue','pick','sneeze','cat','dog','run']){
    assert.ok(seen.has(pose),pose)
  }
})

test('grading marks the right faces and ignores a pet until it blocks someone',()=>{
  const plan={n:5,events:[
    {id:1,pose:'blink',start:0,end:1},
    {id:3,pose:'cat',start:0,end:1}
  ]}
  const first=grade(frameAt(plan,0))
  assert.equal(first.smiles,4)
  assert.deepEqual(first.misses,[{id:1,pose:'blink'}])
  const middle=grade(frameAt(plan,.5))
  assert.equal(middle.perfect,false)
  assert.equal(middle.smiles,3)
  assert.deepEqual(middle.misses,[{id:1,pose:'blink'},{id:3,pose:'cat'}])
  assert.ok(caption(middle))
  assert.ok(grade(frameAt(plan,1)).perfect)
})

test('all faces fit in narrow, landscape and desktop viewfinders',()=>{
  for(const [w,h] of [[320,520],[390,690],[667,260],[1280,648]]){
    for(const n of sizes){
      const group=positions(n,w,h)
      assert.equal(group.length,n)
      assert.ok(group.at(-1).front)
      for(const {x,y,size} of group){
        assert.ok(size>0&&size/2<=Math.min(x,w-x,y,h-y),n+' faces at '+w+'×'+h)
      }
    }
  }
})
