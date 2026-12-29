import {test} from 'node:test'
import assert from 'node:assert/strict'
import {rooms,slide,blocked,canTurn,delivered} from '../src/games/couch/logic.js'
import {outline,area,split,foodNames} from '../src/games/half/logic.js'
import {Walk} from '../src/games/walk/logic.js'

test('the couch fits all five routes and cannot rotate or tunnel through a doorway',()=>{
  // Each waypoint is a single drag. A null waypoint turns the couch.
  const routes=[
    [[182,300],[704,300],[704,185]],
    [[177,202],[656,202],null,[656,468]],
    [null,[143,183],[444,183],[444,411],[750,411],null,[750,166]],
    [[161,148],[448,148],null,[448,442],null,[738,442],null,[738,163]],
    [null,[138,459],[138,145],null,[464,145],null,[464,455],null,[772,455],null,[772,163],null,[736,163]]
  ]
  for(const [i,room] of rooms.entries()){
    let [x,y,a]=room.start
    assert.ok(!blocked(room,x,y,a))
    for(const point of routes[i]){
      if(!point){
        assert.ok(canTurn(room,x,y,a,1),'Blocked rotation in room '+i)
        a+=Math.PI/2
      }else{
        const pos=slide(room,x,y,a,point[0]-x,point[1]-y)
        x=pos.x;y=pos.y
        assert.ok(Math.hypot(x-point[0],y-point[1])<.01,'Blocked slide in room '+i)
      }
    }
    assert.ok(delivered(room,x,y,a))
  }
  assert.ok(!canTurn(rooms[0],450,300,0,1))
  const fling=slide(rooms[0],182,417,0,2000,0)
  assert.ok(fling.hitX&&fling.x<433)
})

test('all food areas are conserved, and slivers, misses and perfect cuts score correctly',()=>{
  for(const [id] of foodNames.entries()){
    const p=outline(id)
    for(let i=0;i<60;i++){
      const y=i*.02-.6
      const cut=split(p,[-2,y],[2,y])
      assert.ok(cut&&cut.score>=0&&cut.score<=100)
      const [a,b]=cut.parts
      assert.ok(Math.abs(area(a)+area(b)-area(p))<1e-8)
      assert.equal(cut.score,split(p,[2,y],[-2,y]).score)
    }
    assert.equal(split(p,[2,2],[3,3]),null)
    assert.equal(split(p,[0,0],[.04,0]),null)
  }
  const pizza=outline(0)
  assert.equal(split(pizza,[-1,0],[1,0]).score,100)
  assert.ok(split(pizza,[-1,.88],[1,.88]).score<10)
})

test('a retry traces the actual cut up to both food edges, even after a short swipe',()=>{
  for(const [id] of foodNames.entries()){
    const p=outline(id)
    const {chord,parts}=split(p,[-.2,-.1],[.2,.1])
    const reversed=split(p,[.2,.1],[-.2,-.1]).chord.reverse()
    for(const [i,[x,y]] of chord.entries()){
      assert.ok(Math.abs(y-x/2)<1e-8)
      assert.ok(Math.hypot(x-reversed[i][0],y-reversed[i][1])<1e-8)
      for(const part of parts)assert.ok(part.some(([u,v])=>Math.hypot(x-u,y-v)<1e-8))
    }
  }
})

test('a tap between frames steers briefly and a fresh command overrides it',()=>{
  const dog=new Walk(()=>.4)
  dog.steer(.66);dog.stop(true)
  for(let i=0;i<26;i++)dog.step(1/120)
  assert.ok(dog.x>.4)
  dog.steer(-.7)
  for(let i=0;i<16;i++)dog.step(1/120)
  assert.equal(dog.target,-.7)
  dog.stop()
  assert.equal(dog.target,null)
  dog.steer(.7);dog.stop(true)
  for(let i=0;i<36;i++)dog.step(1/120)
  assert.equal(dog.target,null)
})

test('the leash warning prioritizes a real tug over an upcoming squirrel',()=>{
  const dog=new Walk()
  dog.side=1;dog.squirreltime=2
  assert.equal(dog.rescueDirection,-1)
  dog.strain=.8;dog.x=-.6;dog.owner=.1
  assert.equal(dog.rescueDirection,1)
  dog.invulnerable=1
  assert.equal(dog.rescueDirection,0)
})

test('dog walk waits for input, rewards bones, chases squirrels and respects hit immunity',()=>{
  const m=new Walk(()=>.4)
  m.step(1)
  assert.equal(m.score,0)
  m.steer(0)
  for(let i=0;i<120;i++)m.step(1/120)
  assert.equal(m.bones,1)
  assert.equal(m.score,Math.floor(m.distance)+10)
  m.objects=[{x:0,y:.667,type:'cone'}]
  assert.equal(m.step(1/120),'cone')
  assert.equal(m.hearts,2)
  m.hit('tug')
  assert.equal(m.hearts,2)
  m.squirrelIn=.001
  assert.equal(m.step(1/120),'squirrel')
  m.target=null
  for(let i=0;i<165;i++)m.step(1/120)
  assert.ok(m.x>.75)
  m.invulnerable=0;m.hit('cone')
  m.invulnerable=0;m.hit('tug')
  const final=m.score
  m.step(.5)
  assert.equal(m.score,final)
})

test('a full-width squirrel chase strains the leash unless the player steers',()=>{
  for(const steer of [true,false]){
    const dog=new Walk(()=>.7)
    dog.started=true
    dog.objects=[]
    dog.x=dog.owner=-.87
    dog.side=1;dog.squirreltime=1.54
    if(steer)dog.steer(-.65)
    const events=[]
    for(let i=0;i<120;i++){
      const event=dog.step(1/120)
      if(event)events.push(event)
    }
    assert.deepEqual(events,steer?[]:['tug'])
    assert.equal(dog.hearts,steer?3:2)
  }
})
