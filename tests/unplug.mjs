import {test} from 'node:test'
import assert from 'node:assert/strict'
import {puzzle,rounds,Shift} from '../src/games/unplug/logic.js'
test('unplug routes are continuous permutations with traceable target sockets',()=>{
  let seed=16
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const rng of [()=>0,()=>.999,random])for(let r=0;r<rounds;r++)for(let t=0;t<64;t++){
    const {items,routes,sockets,target}=puzzle(r,rng)
    assert.equal(items.length,3+Math.floor(r/2))
    assert.ok(items[target])
    assert.equal(new Set(items).size,items.length)
    for(let j=0;j<routes[0].length;j++)assert.equal(new Set(routes.map(p=>p[j])).size,items.length)
    routes.forEach((path,i)=>{
      assert.equal(path[0],i)
      assert.equal(sockets[path.at(-1)],i)
      assert.ok(path.slice(1).every((n,j)=>Math.abs(n-path[j])<=1))
    })
  }
})
test('only one pull counts at a time and a perfect game is winnable',()=>{
  const run=new Shift()
  for(let r=0;r<rounds;r++){
    assert.equal(run.pull(-1),undefined)
    assert.equal(run.pull(run.board.sockets.indexOf(run.board.target)),'correct')
    assert.equal(run.pull(0),undefined)
    run.settle()
  }
  assert.equal(run.solved,rounds);assert.equal(run.state,'won');assert.equal(run.misses,0)
})
test('a miss keeps the same puzzle until the third strike',()=>{
  const run=new Shift(),first=run.board
  for(let i=1;i<=3;i++){
    assert.equal(run.pull(first.sockets.findIndex(i=>i!==first.target)),'wrong')
    assert.equal(run.misses,i);run.settle()
    assert.equal(run.board,first)
  }
  assert.equal(run.state,'tripped');assert.equal(run.pull(0),undefined)
})
