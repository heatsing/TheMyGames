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
test('a miss keeps the same puzzle until the third distinct strike',()=>{
  const run=new Shift()
  // The third board is the first with three different wrong plugs.
  for(let i=0;i<2;i++){
    assert.equal(run.pull(run.board.sockets.indexOf(run.board.target)),'correct')
    run.settle()
  }
  const board=run.board
  const wrong=board.sockets.map((_,i)=>i).filter(i=>board.sockets[i]!==board.target)
  assert.equal(wrong.length,3)
  for(const [i,plug] of wrong.entries()){
    assert.equal(run.pull(plug),'wrong')
    assert.equal(run.misses,i+1)
    run.settle()
    assert.equal(run.board,board)
    assert.equal(run.pull(plug),undefined)
    assert.equal(run.misses,i+1)
    assert.equal(run.state,i<2?'playing':'tripped')
  }
  assert.equal(run.state,'tripped');assert.equal(run.pull(0),undefined)
  assert.equal(run.solved,2)
})

test('strikes carry across boards but a plug is locked only on its own board',()=>{
  const run=new Shift(()=>.4)
  for(let i=0;i<3;i++){
    const {target,sockets}=run.board
    assert.equal(run.ruledOut.size,0)
    assert.equal(run.pull(sockets.findIndex(d=>d!==target)),'wrong')
    run.settle()
    assert.equal(run.misses,i+1)
    if(i<2){
      assert.equal(run.pull(sockets.indexOf(target)),'correct')
      run.settle()
    }
  }
  assert.equal(run.state,'tripped')
})
