import {test} from 'node:test'
import assert from 'node:assert/strict'
import {outcome,tray,capacity,names,secrets,sizes,recipes,cleanupProgress} from '../src/games/flush/logic.js'

test('discovery cards reload the correct secrets, including repeated ingredients',()=>{
  assert.deepEqual(recipes.map(ids=>outcome(ids).secret),[8,9,10])
})
test('cleaning the bathroom takes a deliberate downward plunge or sideways sweep',()=>{
  assert.equal(cleanupProgress('jam',85,-70),0)
  assert.equal(cleanupProgress('jam',0,31),.5)
  assert.equal(cleanupProgress('jam',0,68),1)
  assert.equal(cleanupProgress('flood',0,94),0)
  assert.equal(cleanupProgress('flood',91,11),1)
  assert.equal(cleanupProgress('flood',-94,-8),1)
  assert.equal(cleanupProgress('idle',145,56),0)
})

test('each object has its own drain behavior and can be collected once',()=>{
  const kinds=['flush','flush','jam','bounce','flush','jam','flood','boom']
  assert.equal(names.length,sizes.length)
  for(const [id,kind] of kinds.entries()){
    assert.equal(outcome([id]).kind,kind)
    assert.deepEqual(outcome([id,id]).finds,[id])
  }
  assert.deepEqual(outcome([]).finds,[])
})

test('overloading, obstructions and explosives interact independent of drop order',()=>{
  assert.equal(outcome([2,3]).kind,'jam')
  assert.equal(outcome([5,5]).kind,'flood')
  assert.equal(outcome([6,0]).kind,'flood')
  assert.equal(outcome(Array(capacity).fill(3)).kind,'flood')
  assert.equal(outcome([6,7,5]).kind,'boom')
  const groups=[[2,1,5],[4,3,6],[5,3,7],[2,3,3,0,7,2]]
  for(const ids of groups) assert.equal(outcome(ids).kind,outcome([...ids].reverse()).kind)
})

test('all 11 finds are reachable including three secret mixes',()=>{
  const discovered=new Set()
  for(const id of names.keys())discovered.add(outcome([id]).finds[0])
  for(const [i,ids] of [[4,0],[0,0,0],[7,5]].entries()){
    const result=outcome(ids)
    assert.equal(result.title,secrets[i]+'!')
    assert.equal(result.secret,names.length+i)
    assert.equal(result.secret,outcome([...ids].reverse()).secret)
    for(const find of result.finds)discovered.add(find)
  }
  assert.equal(discovered.size,11)
})

test('tray centers stay in bounds and apart for touch and desktop',()=>{
  for(const phone of [true,false])for(const i of names.keys()){
    const [x,y]=tray(phone,i)
    assert.ok(x>=50&&x<=(phone?480:900)-50)
    assert.ok(y>=530&&y<=(phone?700:600)-50)
    for(let j=0;j<i;j++){
      const [u,v]=tray(phone,j)
      assert.ok(Math.abs(u-x)>105||Math.abs(v-y)>99)
    }
  }
})
