import {test} from 'node:test'
import assert from 'node:assert/strict'
import {angle,root,grow,trim,styles,wanted,match} from '../src/games/trim/logic.js'
import {gear,bin,fits,width,height,worth,pressure,maxDepth,settle} from '../src/games/pack/logic.js'
import {state,tug,advance,grade,length,settled} from '../src/games/cloth/logic.js'

test('clipper intersects only touched locks and cannot regrow them or cut through the scalp',()=>{
  const hair=grow(),before=[...hair]
  assert.equal(trim(hair,0,0).length,0)
  assert.ok(trim(hair,0,-132).length)
  assert.deepEqual(hair.slice(0,25),before.slice(0,25))
  const cut=[...hair]
  trim(hair,0,-170)
  hair.forEach((r,i)=>{
    assert.ok(r>=root(angle(i)))
    assert.ok(r<=cut[i])
  })
})
test('every requested style is a feasible cut, scored by resemblance',()=>{
  const hair=grow()
  styles.forEach((_,style)=>{
    const target=hair.map((_,i)=>wanted(angle(i),style))
    target.forEach((r,i)=>assert.ok(r>=root(angle(i))&&r<=hair[i]))
    assert.equal(match(target,style),100)
    assert.ok(match(hair,style)<50)
    assert.ok(match(hair.map((_,i)=>root(angle(i))),style)<100)
  })
})
test('suitcase checks rotated footprints, values, tiny overlaps, pressure and compression',()=>{
  const book={...gear[2],x:bin.w/2-40,y:0}
  assert.ok(fits(book))
  book.turned=true
  assert.equal(width(book),book.h);assert.equal(height(book),book.w)
  assert.ok(!fits(book))
  const camera={...gear[3],x:0,y:0}
  const pair=[camera,{...camera,x:camera.w}]
  assert.equal(worth(pair),camera.value*2)
  assert.ok(pressure(pair,0).peak<=maxDepth)
  pair[1].x-=.1
  assert.ok(pressure(pair,1).peak>maxDepth)
  const stack=[camera,{...gear[7],x:0,y:0}]
  assert.ok(pressure(stack,0).peak>maxDepth)
  assert.ok(pressure(stack,1).peak<=maxDepth)
})
test('short, level cloth pulls beat slow or angled pulls and leave the dishes on the table',()=>{
  const swipe=(distance,rise,duration)=>{
    const m=state()
    tug(m,distance,rise,duration)
    for(let i=0;i<220;i++)advance(m,1/120)
    return {...grade(m),cloth:m.cloth}
  }
  const fast=swipe(840,0,.1)
  assert.equal(fast.saved,5)
  assert.equal(fast.score,100)
  assert.ok(fast.cloth>=length)
  assert.ok(swipe(840,-240,.18).saved<5)
  assert.ok(swipe(840,0,.3).score<fast.score)
  assert.equal(swipe(120,0,.7).score,0)
})
test('a close drop slides past a hard edge, but a deliberate stack stays risky',()=>{
  const camera={...gear[3],x:-60,y:0}
  const second={...camera,x:36}
  settle(second,[camera])
  assert.equal(second.x-camera.x,camera.w)
  assert.equal(pressure([camera,second],0).peak,camera.bulk)
  second.x=-56
  settle(second,[camera])
  assert.equal(second.x,-56)
  assert.ok(pressure([camera,second],1).peak>maxDepth)
  const corner={...gear[6],x:176,y:128,turned:true}
  settle(corner,[])
  assert.ok(fits(corner))
})
test('cloth results wait for the motion to stop, and a snag resolves promptly',()=>{
  const m=state()
  tug(m,130,0,.66)
  assert.equal(settled(m),false)
  for(let i=0;i<120;i++)advance(m,1/120)
  assert.ok(settled(m))
  assert.equal(grade(m).score,0)
  m.items[0].y=-12
  assert.equal(settled(m),false)
  m.items[0].fell=true
  assert.equal(settled(m),false)
  m.items[0].y=280
  assert.ok(settled(m))
})
