import assert from 'node:assert/strict'
import {jobs,start,valid,question,positions,response,choose,advance,result} from '../src/games/interview/session.js'
let decisions=0
for(let j=0;j<3;j++){
 const run=start(j,4)
 const outcomes=new Set()
 const followUps=new Set([0,1,2].map(n=>question({...run,history:[n]})[0]))
 assert.equal(followUps.size,3)
 function complete(seed){
  assert(valid(seed))
  if(seed.history.length===6){
   const {title,score,salary}=result(seed)
   assert.equal(score,seed.history.reduce((s,_,i)=>s+response(seed,i)[2],0))
   if(seed.history[4]===2)assert.equal(title,'Pay mismatch')
   if(salary)assert(salary>=jobs[j].base&&salary<=jobs[j].top)
   if(score===12)assert.equal(salary,jobs[j].top)
   outcomes.add(title)
   decisions++
   return
  }
  assert.deepEqual(positions(seed).sort(),[0,1,2])
  assert.equal(question(seed)[1].length,3)
  const inbox=seed.history.length===2
  for(const input of inbox?['012','021','102','120','201','210']:['0','1','2']){
   const child=structuredClone(seed)
   if(inbox){
    choose(child,0);choose(child,0)
    assert.deepEqual(child.order,[])
    advance(child);assert.equal(child.history.length,2)
   }
   for(const c of input)choose(child,Number(c))
   if(inbox)advance(child)
   assert(child.review)
   assert(response(child)[1])
   choose(child,1)
   assert.equal(child.history.length,seed.history.length+1)
   advance(child)
   complete(child)
  }
 }
 complete(run)
 assert.equal(outcomes.size,4)
}
assert(!valid({job:42}));assert(!valid([]));assert(!valid({...start(0),history:[0,0,'010']}))
console.log(decisions+' interviews passed across all three jobs, all inbox permutations and four outcomes')
