import {test} from 'node:test'
import assert from 'node:assert/strict'
import {angle,grow,styles,wanted,root,reaction} from '../src/games/trim/logic.js'
import {gear,pressure,zipperLimit,maxDepth,scatter,bounce} from '../src/games/pack/logic.js'
import {collection,rareSlot,swingStep,valueOfToy} from '../src/games/claw/logic.js'

test('customers respond to close cuts, overcut patches and a restored style',()=>{
  for(const i of styles.keys()){
    const hair=grow(),plan=hair.map((_,n)=>wanted(angle(n),i))
    assert.equal(reaction(hair,plan),'smile')
    assert.equal(reaction(plan,plan),'delight')
    const bad=hair.map((r,n)=>n>=46&&n<52?root(angle(n)):r)
    assert.equal(reaction(bad,plan),'worry')
    const bald=hair.map((r,n)=>root(angle(n)))
    assert.equal(reaction(bald,plan),'panic')
    assert.equal(reaction(hair,plan),'smile')
  }
})

test('sitting on soft gear opens the complete zipper path, rigid overloads jam earlier',()=>{
  const cam={...gear[3],x:0,y:0}
  const stack=[cam,{...gear[7],x:0,y:0}]
  assert.ok(zipperLimit(pressure(stack,0).peak)<1)
  assert.equal(zipperLimit(pressure(stack,1).peak),1)
  assert.equal(zipperLimit(maxDepth),1)
  const jam=zipperLimit(pressure([cam,cam],1).peak)
  assert.ok(jam>0&&jam<zipperLimit(pressure(stack,0).peak))
  assert.ok(zipperLimit(pressure([cam,cam,cam],1).peak)<jam)
})

test('stacked items burst apart and bounce inside the portrait and landscape rooms',()=>{
  const cam={...gear[3],x:0,y:0}
  for(const room of [{left:-240,right:240,top:-220,bottom:480},{left:-239,right:522,top:-256,bottom:251}]){
    const items=[cam,cam]
    const bits=scatter(items,pressure(items,0).spot)
    assert.ok(bits[0].vx*bits[1].vx<0)
    for(let i=0;i<240;i++)for(const p of bits){
      bounce(p,1/120,room)
      assert.ok(p.x>room.left&&p.x<room.right)
      assert.ok(p.y>room.top&&p.y<room.bottom)
    }
    assert.equal(cam.x,0);assert.equal(cam.y,0)
  }
})

test('collection handles unexpected local saves and rare variants stay reachable',()=>{
  assert.deepEqual(collection(null),[0,0,0,0,0,0,0])
  assert.deepEqual(collection([1,2,null,'oops',-1,.3,4,99]),[1,2,0,0,0,0,4])
  assert.equal(valueOfToy(4),2*valueOfToy(1))
  assert.equal(valueOfToy(6),3*valueOfToy(1))
  for(const n of [4,6]){
    const slots=new Set(Array.from({length:100},(_,i)=>rareSlot(n,i/100)))
    assert.deepEqual([...slots],[...Array(n).keys(),-1])
  }
})

test('the claw lags a moving carriage and settles more slowly on a longer cable',()=>{
  const reversal=length=>{
    let [x,v]=swingStep(0,0,1850,length,1/120)
    assert.ok(x<0)
    let first
    for(let i=1;i<=720;i++){
      ;[x,v]=swingStep(x,v,0,length,1/120)
      if(x>0&&!first)first=i
    }
    assert.ok(Math.abs(x)<.01&&first>0)
    return first
  }
  assert.ok(reversal(290)>reversal(52))
})
