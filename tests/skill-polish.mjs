import {test} from 'node:test'
import assert from 'node:assert/strict'
import {grow,trim} from '../src/games/trim/logic.js'
import {gear,risks,pressure,maxDepth} from '../src/games/pack/logic.js'
import {state,dishPoints,grade,length} from '../src/games/cloth/logic.js'
import {rooms,blocked,canTurn} from '../src/games/couch/logic.js'
import {Walk,healAt} from '../src/games/walk/logic.js'
import {shopper,pack,leave,swapBags,kg,LIMIT} from '../src/games/bags/rules.js'
import {fall,following,release,advance,holdBand,timingOffset} from '../src/games/egg/rules.js'

test('a detail pass reaches fewer locks and leaves the hair longer',()=>{
  const fine=grow(),wide=grow()
  const hairs=trim(fine,0,-160,8)
  assert(hairs.length>0&&hairs.length<trim(wide,0,-160,17).length)
  assert(fine.every((n,i)=>n>=wide[i]))
})

test('the packing guide distinguishes rigid jams, compressible piles and rotated edges',()=>{
  const camera={...gear[3],x:0,y:0},book={...gear[2],x:0,y:0}
  const stack=[camera,book]
  assert.deepEqual(risks(stack),{hard:false,zones:[]})
  const jeans={...gear[7],x:0,y:0}
  const soft=risks([camera,jeans])
  assert(!soft.hard&&soft.zones.length)
  assert(risks([...stack,book]).hard)
  const other={...camera,turned:true,x:(camera.h+camera.w)/2}
  assert.equal(risks([camera,other]).zones.length,0)
  other.x-=.125
  const {zones,hard}=risks([camera,other])
  assert(hard)
  assert.equal(zones.length,1)
  assert.equal(zones[0].w,.125)
  assert(zones[0].rigid)
})

test('pressure hints agree with zipper physics for mixed loads',()=>{
  for(let n=2;n<=16;n++){
    const items=Array.from({length:n},(_,i)=>({...gear[i%8],turned:!!(i%2),x:i*31%215-105,y:i*45%132-66}))
    const {hard,zones}=risks(items)
    assert.equal(hard,pressure(items,1).peak>maxDepth)
    assert.equal(!!zones.length,pressure(items,0).peak>maxDepth)
  }
})

test('dish review credits exactly the points earned by a completed pull',()=>{
  const m=state()
  m.items[0].tipped=true
  m.items[1].fell=true
  m.items[2].x+=6
  const points=()=>m.items.map(o=>dishPoints(m,o))
  assert.deepEqual(points(),[0,0,0,0,0])
  m.cloth=length
  assert.deepEqual(points(),[0,0,18,20,20])
  assert.equal(points().reduce((sum,n)=>sum+n),grade(m).score)
})

test('turn warning includes corners that only clip a wall partway through the turn',()=>{
  const room=rooms[0]
  assert(!blocked(room,116,400,0))
  assert(!blocked(room,116,400,Math.PI/2))
  assert(!canTurn(room,116,400,0,1))
  assert(canTurn(room,145,400,0,1))
})

test('a bone streak restores one heart, never exceeds three and keeps original bonus points',()=>{
  const dog=new Walk(()=>.5)
  dog.started=true
  const row=(x=dog.x)=>{
    dog.objects=[{type:'bone',x,y:.667}]
    return dog.step(1/120)
  }
  dog.hit('cone')
  row();row()
  row(.86)
  assert.equal(dog.streak,0)
  for(let i=1;i<healAt;i++)assert.equal(row(),'bone')
  assert.equal(row(),'heal')
  assert.equal(dog.hearts,3)
  for(let i=0;i<healAt;i++)row()
  assert.equal(dog.hearts,3)
  assert.equal(dog.bones,2+2*healAt)
  assert.equal(dog.score,Math.floor(dog.distance)+dog.bones*10)
  dog.invulnerable=0;dog.hit('cone');row()
  dog.hit('tug')
  assert.equal(dog.streak,1)
  dog.invulnerable=0;dog.hit('cone')
  assert.equal(dog.streak,0)
})

test('swap works on a full load without duplicating groceries or changing the next undo',()=>{
  const s=shopper()
  for(let i=0;i<LIMIT;i++){pack(s,-1,1);pack(s,1,4)}
  assert(!swapBags(s,0,LIMIT))
  assert(swapBags(s,0,LIMIT-1))
  assert.equal(kg(s.left),LIMIT+3)
  assert.equal(kg(s.right),4*LIMIT-3)
  assert.equal(s.left.at(-1).id,2*LIMIT-1)
  assert.equal(new Set([...s.left,...s.right].map(b=>b.id)).size,2*LIMIT)
  leave(s)
  assert(!swapBags(s,0,0))
})

test('gold line timing is calibrated separately for each of the 11 drops',()=>{
  let count=0
  for(let egg=fall();egg;egg=following(egg)){
    count++
    assert.equal(timingOffset(egg),null)
    release(egg)
    const target=holdBand(egg.floor).ideal
    while(egg.y<target)advance(egg,false,1/120)
    advance(egg,true,1/120)
    assert(Math.abs(timingOffset(egg))<=10)
    assert(timingOffset({...egg,pressY:target-.05})<0)
    assert(timingOffset({...egg,pressY:target+.05})>0)
  }
  assert.equal(count,11)
})
