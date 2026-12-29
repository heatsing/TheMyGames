import {test} from 'node:test'
import assert from 'node:assert/strict'
import {flavors,pierce,response,windowFor,spillStep} from '../src/games/straw/logic.js'
import {fall,release,advance,holdBand,following,ledge} from '../src/games/egg/rules.js'
import {goal,swarm,hitBug,flyby} from '../src/games/mosquito/rules.js'

test('tea dial tracks the moving tip and each lid has its own give and delay',()=>{
  for(const [,,,,seal] of flavors){
    for(const offset of [-.89,0,.45]){
      const {start,sweet,end}=windowFor(offset,seal)
      assert.equal(pierce(start-.001,offset,seal).kind,'bounce')
      assert.equal(pierce(sweet,offset,seal).kind,'sip')
      assert.equal(pierce(end+.001,offset,seal).kind,'splash')
      assert.ok(start<sweet&&sweet<end)
    }
  }
  assert.ok(response(.38).delay>response(.16).delay)
  assert.ok(response(.38).flex<response(.16).flex)
})
test('spilled pearls bounce, settle, and stay on the counter while liquid sticks',()=>{
  for(const boba of [true,false]){
    const p={x:0,y:0,vx:560,vy:-620,floor:298,boba}
    let bounces=0
    for(let i=0;i<720;i++){
      if(spillStep(p,1/120,230))bounces++
      if(boba)assert.ok(Math.abs(p.x)<=230)
      assert.ok(p.y<=298)
    }
    assert.equal(bounces>0,boba)
    assert.equal(p.y,298)
    assert.equal(p.vy,0)
  }
})
test('an unbroken run saves 11 eggs on eight floors, with three staggered doubles',()=>{
  let count=0,pairs=0
  for(let s=fall();s;s=following(s)){
    assert.equal(s.y,ledge(s.floor,s.slot))
    if(s.slot){
      assert.notEqual(s.y,ledge(s.floor))
      pairs++
    }
    count++
    release(s)
    const band=holdBand(s.floor)
    let safe=0
    for(let i=0;i<300&&s.phase==='fall';i++){
      if(s.y>=band.start&&s.y<=band.end){
        const attempt={...s}
        for(let j=0;j<220;j++)advance(attempt,true,1/120)
        assert.equal(attempt.phase,'safe')
        safe++
      }
      advance(s,false,1/120)
    }
    assert.ok(safe>=10)
  }
  assert.equal(count,11)
  assert.equal(pairs,3)
})
test('swarm sizes respect remaining targets, feints only score on the second tap',()=>{
  let hits=0
  const groups=[]
  while(hits<goal){
    const bugs=swarm(480,700,hits,()=>.5)
    groups.push(bugs.length)
    for(const p of bugs){
      const {x,y}=p
      if(p.bluff){
        assert.equal(hitBug(bugs,x,y,1).score,0)
        assert.equal(p.out,false)
        assert.ok(p.stunned>0)
      }
      assert.ok(hitBug(bugs,x,y,1).score>0)
      assert.equal(hitBug(bugs,x,y,1),null)
      hits++
    }
  }
  assert.deepEqual(groups,[1,1,2,1,3])
  for(let n=0;n<=goal;n++)assert.ok(swarm(900,600,n).length<=goal-n)
})
test('a crowded swat hits only the nearest live insect before time expires',()=>{
  const bugs=swarm(480,700,2)
  const [a,b]=bugs
  b.x=a.x+7;b.y=a.y
  assert.equal(hitBug(bugs,b.x,b.y,0),null)
  assert.equal(hitBug(bugs,b.x,b.y,1).target,b)
  assert.equal(hitBug(bugs,b.x,b.y,1).target,a)
})
test('the three voices pan independently and get louder on a close pass',()=>{
  const [a,b,c]=swarm(900,600,5,()=>.5).map(p=>flyby(p,900,600,1))
  assert.ok(a.pan<0&&b.pan===0&&c.pan>0)
  assert.ok(b.volume>a.volume&&b.volume>c.volume)
  assert.notEqual(a.frequency,c.frequency)
})
