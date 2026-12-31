import test from 'node:test'
import assert from 'node:assert/strict'
import {Round,keyboardGrip,nudge} from '../src/games/battery/logic.js'
import {Balloon} from '../src/games/balloon/logic.js'
import {Flight,deg,validPull} from '../src/games/chicken/logic.js'
import {Shift as Door,waitLeft,patience} from '../src/games/door/logic.js'
import {Night} from '../src/games/quiet/logic.js'
import {Delivery,paceAt,skidSpeed} from '../src/games/spill/logic.js'
import {Shift as Heist} from '../src/games/unplug/logic.js'
import {advance,landing,round} from '../src/games/toast/toss.js'

test('1% Battery keyboard grips reach every obstacle, including holds and moving phones',()=>{
  for(let n=0;n<8;n++){
    const g=new Round(n,()=>.5)
    const grip=kind=>{
      g.down(keyboardGrip(g))
      assert.equal(g.drag?.kind,kind)
    }
    if(n===2){
      grip('phone');nudge(g,-144,150);g.up()
      assert(g.reachable)
    }
    if(n===3){
      grip('node');nudge(g,0,-215);g.up()
      assert(g.solved)
    }
    if(n===4){
      grip('block');nudge(g,0,115);g.up()
      grip('adapter');nudge(g,-72,-86);g.up()
      assert(g.power)
    }
    if(n===6){
      for(let i=0;i<2;i++){
        grip('message');nudge(g,-75,0);g.up()
      }
      assert(!g.blocked)
    }
    grip('plug')
    nudge(g,g.phone.x-g.plug.x,g.phone.y-g.plug.y)
    if(n===5){
      assert.equal(g.drag.kind,'angle')
      nudge(g,g.target*124,0)
    }
    for(let i=0;i<100&&g.phase==='live';i++){
      if(n===7)nudge(g,g.phone.x-g.plug.x,g.phone.y-g.plug.y)
      g.step(1/60)
    }
    assert.equal(g.phase,'won','Level '+(n+1))
    assert.equal(g.errors,0)
  }
})

test('Pump release strokes do not add air, a burst invalidates the score',()=>{
  const g=new Balloon(()=>0)
  for(let i=0;i<8;i++){g.move(1);g.move(0)}
  g.move(.995)
  assert.equal(g.points,0)
  assert.equal(g.state,'playing')
  g.move(1);g.bank()
  assert.equal(g.state,'popped')
  assert.equal(g.points,0)
})

test('Only a matching, physically valid chicken launch can be replayed',()=>{
  const saved={score:112,power:.78,angle:47*deg}
  assert(validPull(saved,112))
  assert(!validPull(saved,150))
  for(const bad of [null,[],{...saved,power:2},{...saved,angle:0},{...saved,power:'0.5'}])assert(!validPull(bad,112))
  const bird=new Flight(()=>.4)
  bird.aim(saved.power,saved.angle)
  assert(bird.release())
  assert.equal(bird.score,0)
  bird.advance(20)
  assert.equal(bird.score,Math.floor(bird.x))
})

test('A waiting shopper gets a decreasing grace meter. An animal never does.',()=>{
  const g=new Door(()=>.5)
  g.start()
  assert.equal(waitLeft(g),0)
  g.advance(g.events[0].at+patience*.5,false)
  assert(Math.abs(waitLeft(g)-.5)<1e-6)
  g.advance(.3,true)
  assert.equal(g.customers,1)
  assert.equal(waitLeft(g),0)
  assert.equal(g.events[g.next].bird,true)
})

test('Sleep cues prioritize an impending wake-up over snore cover',()=>{
  const g=new Night()
  assert.equal(g.sleepCue,'Light sleep')
  g.snore=.85
  assert.equal(g.sleepCue,'Snoring')
  g.turn=.35
  assert.equal(g.sleepCue,'Stirring')
  g.alert=.76
  assert.equal(g.sleepCue,'Let go!')
})

test('Spill supports short braking gestures near the screen edge and detects sideways skids',()=>{
  for(const h of [280,620,820]){
    for(const margin of [1,21,24,40,88]){
      assert(paceAt(h-margin,h-1,h)<skidSpeed)
    }
    assert.equal(paceAt(h/2,h/2,h),1.85)
    assert.equal(paceAt(h/2,0,h),3.1)
  }
  const g=new Delivery()
  assert.equal(g.pace,'Still')
  g.advance(1,0,1.05)
  assert.equal(g.pace,'Tiptoe')
  g.vx=1.4
  assert.equal(g.pace,'Walk')
  assert(g.speed>=skidSpeed)
})

test('Wrong plugs stay ruled out for that board only, and are skipped by keyboard navigation',()=>{
  const g=new Heist(()=>.5)
  const good=g.board.sockets.indexOf(g.board.target)
  for(let i=0;i<3;i++){
    if(i===good)continue
    assert.equal(g.pull(i),'wrong')
    g.settle()
    const left=g.misses
    assert(!g.pull(i))
    assert.equal(g.misses,left)
  }
  assert.equal(g.nextPlug(-1,1),good)
  assert.equal(g.nextPlug(-1,-1),good)
  assert.equal(g.pull(good),'correct')
  g.settle()
  assert.equal(g.ruledOut.size,0)
  assert.equal(g.round,1)
})

test('Toast guide classifies catches, misses, perfect and burnt landings exactly as scored',()=>{
  for(const offset of [-.13,-.111,-.035,0,.038,.115]){
    for(const burnt of [false,true]){
      const g=round(0,0,()=>.5),slice=g.slices[0]
      slice.burnt=burnt
      g.target=g.plate=slice.x-offset
      const predicted=landing(g.plate,slice)
      assert.equal(predicted.caught,Math.abs(offset)<.112)
      assert.equal(predicted.center,!burnt&&Math.abs(offset)<.036)
      advance(g,slice.land+.01)
      for(const key of Object.keys(predicted))assert.equal(g.last[key],predicted[key])
    }
  }
})
