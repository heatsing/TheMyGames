import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Night} from '../src/games/quiet/logic.js'
import {layout,hit} from '../src/games/quiet/props.js'
import {Delivery,orders} from '../src/games/spill/logic.js'

test('a full night adds the alarm and keys before the two separate door gestures',()=>{
  for(const fps of [20,60,120]){
    const g=new Night(()=>.5,true),tasks=new Set(),snaps=[]
    let glanced=false,turned=false
    g.start()
    for(let i=0;i<fps*42&&g.state!=='ended';i++){
      if(g.active){
        tasks.add(g.task)
        if(g.stage===4||g.stage===5){
          for(const [w,h] of [[320,510],[390,798],[1200,700],[680,270]]){
            const pos=layout(w,h,g)
            assert.ok(pos.x>0&&pos.y>0&&pos.x<w&&pos.y<h)
            assert.ok(hit(w,h,g,pos,pos.x,pos.y))
            if(g.stage===4)assert.ok(pos.dx>0)
            else assert.ok(pos.dy<0)
          }
        }
        g.move(g.target+.29/fps)
      }
      if(g.advance(1/fps).includes('snap'))snaps.push(g.stage)
      if(g.peek>.6&&g.peek<1.25){
        assert.equal(g.snore,0)
        assert.ok(g.blink>.94)
        glanced=true
      }
      if(g.turnTime>.5&&g.turnTime<.9)turned=true
    }
    assert.deepEqual([...tasks],[0,1,5,2,6,3,4])
    assert.deepEqual(snaps,[0,1,4,2,5,3])
    assert.ok(glanced&&turned&&g.won&&g.score>0)
  }
})

test('a fake wake freezes on pause and letting go reduces suspicion',()=>{
  const g=new Night(()=>.5,true)
  g.start()
  for(let i=0;i<900&&!g.peek;i++){
    g.move(g.target+.006)
    g.advance(1/60)
  }
  assert.ok(g.peek>0)
  // Keep tugging for a moment while the eye opens, then freeze.
  g.move(g.target+.14)
  g.advance(.3)
  const peek=g.peek
  g.pause();g.advance(10)
  assert.equal(g.peek,peek)
  g.resume()
  const before=g.alert
  g.advance(2)
  assert.ok(before>g.alert)
  assert.equal(g.peek,0)
  assert.ok(!g.won&&g.state!=='caught')
})

test('each diner gets up once and each wet patch can only cause one skid',()=>{
  for(let index=0;index<orders;index++){
    const g=new Delivery(index)
    let stood=0,slipped=0
    for(let i=0;i<2000&&!g.over;i++){
      const event=g.advance(1/60,0,1.85)
      if(event.stood)stood++
      if(event.slipped)slipped++
      if(g.sliding)assert.ok(g.sliding<=.48)
    }
    assert.ok(g.over)
    assert.equal(stood,g.people.filter(p=>p.kind==='guest').length)
    assert.equal(slipped,g.puddles.length)
    assert.equal(slipped,g.slips)
  }
})

test('slowing or steering around a spill works, releasing a skid restores traction',()=>{
  const enter=(x,speed)=>{
    const g=new Delivery()
    const first=g.puddles[0]
    g.y=first.y-first.ry-.05
    g.x=x;g.vy=speed
    g.people=[]
    g.advance(.16,x,speed)
    return g
  }
  assert.equal(enter(0,1.05).slips,0)
  assert.equal(enter(1,1.85).slips,0)
  const brake=enter(0,1.85),hold=enter(0,1.85)
  assert.equal(hold.slips,1)
  brake.advance(.27,0,0)
  hold.advance(.27,0,1.85)
  assert.equal(brake.sliding,0)
  assert.ok(hold.sliding>0&&hold.y>brake.y&&hold.x>brake.x)
})
