import {test} from 'node:test'
import assert from 'node:assert/strict'
import {makeRoom,roomCount,shifts,cascade,maxYawns,layout,seatAt,navigate} from '../src/games/yawn/logic.js'

test('the opening chain branches and reaches the video boss exactly once',()=>{
  const office=makeRoom(0)
  const result=cascade(office,4)
  assert.deepEqual(result.waves,[[4],[3,5],[0,6,2,8],[1,7]])
  const boss=office.seats.find(s=>s.boss)
  assert.equal(result.depth[boss.id],3)
  assert.equal(result.waves.flat().filter(i=>i===boss.id).length,1)
  assert.equal(result.rays.filter(r=>r.to===boss.id).length,2)
  assert.equal(cascade(office,boss.id).count,1)
})

test('each room and reflection admits a complete single-tap solution and a lesser one',()=>{
  for(let v=0;v<shifts;v++){
    let total=0
    for(let i=0;i<roomCount;i++){
      const room=makeRoom(i,v),original=structuredClone(room)
      assert.equal(new Set(room.seats.map(s=>s.character)).size,9)
      const counts=room.seats.map(s=>cascade(room,s.id)?.count).filter(Boolean)
      assert.ok(Math.min(...counts)<room.total)
      assert.equal(Math.max(...counts),room.total)
      total+=Math.max(...counts)
      assert.deepEqual(room,original)
    }
    assert.equal(total,maxYawns)
  }
})

test('a phone cannot start, relay, receive, or count against a perfect chain',()=>{
  const train=makeRoom(1)
  const phone=train.seats.find(s=>s.phone)
  assert.equal(cascade(train,phone.id),null)
  assert.equal(cascade(train,-1),null)
  assert.equal(cascade(train,9),null)
  assert.deepEqual(phone.watching,[])
  assert.deepEqual(phone.followers,[])
  const run=cascade(train,0)
  assert.equal(run.depth[phone.id],-1)
  assert.ok(run.perfect)
})

test('resistance needs two incoming yawns, including two from the same wave',()=>{
  const cinema=makeRoom(2)
  const held=cascade(cinema,5),both=cascade(cinema,8)
  assert.equal(held.depth[4],-1)
  assert.deepEqual(held.rays.filter(r=>r.to===4).map(r=>r.from),[5])
  assert.equal(both.depth[4],2)
  assert.deepEqual(both.rays.filter(r=>r.to===4).map(r=>r.step),[1,1])
  const night=cascade(makeRoom(3),4)
  assert.deepEqual(night.rays.filter(r=>r.to===5).map(r=>r.step),[0,2])
  assert.equal(night.depth[5],3)
})

test('arrows follow unblocked adjacent sight lines and cycles cannot repeat a yawn',()=>{
  for(let i=0;i<roomCount;i++)for(let v=0;v<shifts;v++){
    const room=makeRoom(i,v)
    for(const s of room.seats){
      for(const j of s.followers){
        const distance=Math.abs(s.id%3-j%3)+Math.abs(Math.floor(s.id/3)-Math.floor(j/3))
        assert.equal(distance,1)
        assert.ok(room.seats[j].watching.includes(s.id))
        assert.ok(!room.seats[j].followers.includes(s.id))
        assert.ok(!room.screens.some(pair=>pair.includes(s.id)&&pair.includes(j)))
      }
      const run=cascade(room,s.id)
      if(!run)continue
      assert.equal(new Set(run.waves.flat()).size,run.count)
      assert.equal(run.waves.flat().length,run.count)
      for(const to of room.seats){
        const hits=to.watching.filter(a=>run.depth[a]>=0).map(a=>run.depth[a]).sort((a,b)=>a-b)
        const expected=hits.length<to.need?-1:hits[to.need-1]+1
        assert.equal(run.depth[to.id],s.id===to.id?0:expected)
      }
    }
  }
})

test('all head and desk hit targets are distinct, with wraparound keyboard access',()=>{
  for(const small of [false,true]){
    const p=layout(small)
    for(let i=0;i<p.length;i++){
      const {x,y}=p[i]
      for(const [dx,dy] of [[0,0],[44,59],[-38,-52]])assert.equal(seatAt(p,x+dx,y+dy),i)
      assert.equal(navigate(navigate(i,'ArrowRight'),'ArrowLeft'),i)
      assert.equal(navigate(navigate(i,'ArrowDown'),'ArrowUp'),i)
    }
    assert.equal(seatAt(p,10,10),-1)
  }
})

test('a new shift changes the routes and optimal opening moves rather than just reflecting the room',()=>{
  for(let i=0;i<roomCount;i++){
    const a=makeRoom(i),b=makeRoom(i,1)
    const solutions=r=>r.seats.filter(s=>cascade(r,s.id)?.perfect).map(s=>s.id)
    const topology=r=>r.seats.map(s=>cascade(r,s.id)?.count).sort()
    assert.notDeepEqual(solutions(a),solutions(b))
    assert.notDeepEqual(topology(a),topology(b))
    assert.deepEqual(b,makeRoom(i,1))
  }
})
