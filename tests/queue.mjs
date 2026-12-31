import test from 'node:test'
import assert from 'node:assert/strict'
import {deal,round,choose,tick,receipt,waiting,schedule,checkout,WALK,PAY,RATE} from '../src/games/queue/logic.js'

function seeded(seed=46){
  return ()=>((seed=seed*16807%2147483647)/2147483647)
}
const sample=()=>[schedule([{arrival:0,scan:10,extra:29}]),
  schedule([{arrival:0,scan:9,extra:3},{arrival:14,scan:10,extra:0}])]

test('a switch reserves a place behind arrivals during the walk and only works once',()=>{
  const s=round(sample())
  assert.equal(choose(s,6),false)
  assert.ok(choose(s,0))
  assert.equal(choose(s,1),false)
  tick(s,2)
  assert.equal(choose(s,0),false)
  assert.ok(choose(s,1))
  assert.equal(s.join,10+WALK)
  assert.equal(s.till,24)
  assert.equal(choose(s,0),false)
  tick(s,50)
  assert.equal(s.phase,'done')
  assert.deepEqual(receipt(s),{actual:29,stayed:44,best:17,fastest:1,saved:15,score:586})
})

test('a customer joining after you cannot delay your purchase and a paid order cannot move',()=>{
  const s=round(sample())
  choose(s,1)
  tick(s,13/RATE)
  assert.equal(s.phase,'pay')
  assert.equal(choose(s,0),false)
  assert.deepEqual(waiting(s,1),[])
  tick(s,10)
  assert.equal(receipt(s).actual,17)
  assert.equal(receipt(s).score,1000)
  const fail=round(sample())
  choose(fail,1);tick(fail,1);choose(fail,0)
  assert.equal(receipt(fail).saved,-27)
  assert.equal(checkout([],44),44)
})

test('the same shoppers keep every incident and checkout time, even after fast-forward',()=>{
  const rand=seeded()
  for(let n=0;n<100;n++){
    const lanes=deal(rand),snapshot=structuredClone(lanes)
    assert.equal(lanes.length,6)
    assert.deepEqual(lanes.map(l=>l.length-1).sort(),[1,1,2,2,2,3])
    assert.ok(lanes.some(l=>l[0].kind==='deals'))
    assert.ok(lanes.some(l=>l[0].kind==='cans'))
    for(const [i,line] of lanes.entries()){
      const s=round(lanes)
      choose(s,i)
      for(let t=0;t<line.at(-1).end+1;t++){
        const present=line.filter(p=>p.arrival<=t&&p.end>t)
        assert.ok(present.length<=3)
        assert.ok(present.filter(p=>p.start<=t).length<=1)
      }
      const fast=round(lanes)
      choose(fast,i);fast.locked=true
      while(s.phase!=='done')tick(s,.1)
      while(fast.phase!=='done')tick(fast,.07)
      assert.deepEqual(receipt(s),receipt(fast))
      assert.equal(s.time,checkout(line)+PAY)
      assert.equal(receipt(s).saved,0)
    }
    assert.deepEqual(lanes,snapshot)
  }
})
