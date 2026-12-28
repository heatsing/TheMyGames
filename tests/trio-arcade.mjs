import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shopper,pack,balance,leave,kg,LIMIT} from '../src/games/bags/rules.js'
import {fall,release,advance,floors,holdBand} from '../src/games/egg/rules.js'
import {bug,buzz,swat,windowTime} from '../src/games/mosquito/rules.js'

test('grocery load respects capacity and can be carried home by countersteering',()=>{
  const full=shopper()
  for(let i=0;i<LIMIT;i++){
    assert.ok(pack(full,-1,2))
    assert.ok(pack(full,1,2))
  }
  assert.equal(pack(full,1,3),false)
  leave(full)
  assert.equal(pack(full,-1,2),false)
  for(let i=0;i<2000;i++){
    const steer=Math.abs(full.angle)>.12?-Math.sign(full.angle):0
    balance(full,steer,1/120)
  }
  assert.equal(full.phase,'done')
  assert.equal(full.distance,100)
  assert.equal(full.lost,0)
  assert.equal(kg(full.left)+kg(full.right),4*LIMIT)
  const still=shopper()
  pack(still,1,1)
  leave(still)
  for(let i=0;i<500;i++)balance(still,0,1/120)
  assert.equal(still.lost,1)
  assert.equal(still.phase,'done')
})

test('every egg can land softly, too soon or too late',()=>{
  for(let floor=1;floor<=floors;floor++){
    function simulate(trigger){
      const s=fall(floor)
      release(s)
      for(let i=0;i<300;i++)advance(s,s.y>=trigger,1/120)
      return s
    }
    assert.equal(simulate(0).phase,'early')
    assert.equal(simulate(1).phase,'late')
    const good=simulate(.58)
    assert.equal(good.phase,'safe')
    assert.ok(good.quality>70&&good.quality<=100)
    assert.ok(good.basket<.913)
    assert.equal(good.speed,0)
  }
})

test('the visible green band gives safe catches and the gold line gives high scores',()=>{
  for(let floor=1;floor<=floors;floor++){
    const {start,end,ideal}=holdBand(floor)
    const flight=fall(floor)
    release(flight)
    let attempts=0
    while(flight.phase==='fall'&&flight.y<=end){
      if(flight.y>=start){
        const attempt={...flight}
        for(let i=0;i<200;i++)advance(attempt,true,1/120)
        assert.equal(attempt.phase,'safe')
        assert.equal(attempt.pressY,flight.y)
        if(Math.abs(flight.y-ideal)<.006)assert.ok(attempt.quality>=90)
        attempts++
      }
      advance(flight,false,1/120)
    }
    assert.ok(attempts>=10)
  }
})

test('mosquito stays reachable and precise early swats score best',()=>{
  for(const [w,h] of [[900,600],[480,700]]){
    const p=bug(w,h,()=>.64)
    for(let i=0;i<2400;i++){
      buzz(p,1/120,w,h,7,i<1200)
      assert.ok(p.x>=56&&p.x<=w-56&&p.y>=113&&p.y<=h-74)
    }
    assert.equal(swat(p,p.x,p.y,0),0)
    assert.equal(swat(p,p.x+65,p.y,1),0)
    assert.ok(swat(p,p.x,p.y,1)>swat(p,p.x,p.y+45,1))
    assert.ok(swat(p,p.x,p.y,1)>swat(p,p.x,p.y,.2))
    assert.ok(windowTime(0)>windowTime(7)&&windowTime(7)>1)
  }
})
