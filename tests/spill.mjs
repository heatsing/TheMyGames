import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Delivery,orders} from '../src/games/spill/logic.js'

test('a gentle start keeps a full bowl, opposite turns rock and spill it',()=>{
  const g=new Delivery()
  g.advance(.6,0,1.85)
  assert.equal(g.soup,1)
  assert.ok(g.advance(.45,1.16,1.85).lost>0)
  assert.ok(g.advance(.45,-1.16,1.85).lost>0)
  const remaining=g.soup
  g.advance(3,g.x,0)
  assert.ok(g.soup<=remaining)
  assert.ok(Math.hypot(g.roll,g.pitch)<.01)
})
test('all orders can be served full at a careful pace at different refresh rates',()=>{
  for(let level=0;level<orders;level++)for(const fps of [20,60,120]){
    const g=new Delivery(level)
    let meows=0
    while(!g.over && g.time<30){
      assert.equal(g.score,0)
      if(g.advance(1/fps,0,1.05).meow)meows++
    }
    assert.equal(meows,g.people.filter(p=>p.kind==='cat').length)
    assert.equal(g.y,g.length)
    assert.equal(g.hits,0)
    assert.equal(g.soup,1)
    assert.ok(g.served&&g.score>=900&&g.score<=1000)
    const t=g.time
    g.advance(6,1,3)
    assert.equal(g.time,t)
  }
})
test('straight through rush hour loses, each obstruction hits at most once',()=>{
  const g=new Delivery()
  const bumps=[]
  for(let i=0;i<360&&!g.over;i++){
    const event=g.advance(.05,0,1.85)
    if(event.bump)bumps.push(event.bump)
    assert.ok(g.soup>=0&&g.soup<=1)
  }
  assert.deepEqual(bumps,['guest','waiter','cat'])
  assert.equal(g.over,true)
  assert.equal(g.served,false)
  assert.equal(g.score,0)
})
test('stopping lets the diner pass and saves the first delivery',()=>{
  const g=new Delivery()
  g.advance(1.4,0,1.85)
  g.advance(2,0,0)
  assert.equal(g.hits,0)
  assert.ok(g.people[0].x>.6)
  g.advance(18,0,1.85)
  assert.ok(g.served)
  assert.ok(g.score>0)
})
