import test from 'node:test'
import assert from 'node:assert/strict'
import {Cab} from '../src/games/cab/trip.js'
import {Shift,rider,drive,recenter,homes,shops,route,length} from '../src/games/ride/city.js'

function park(g,offset=0,assist=false){
 const q=g.target
 Object.assign(g.p,{x:q.x+(q.vert?3*q.side:offset),z:q.z+(q.vert?offset:3*q.side),yaw:q.vert?0:Math.PI/2})
 if(assist)g.reset()
 g.tick(.02,{},()=>{})
}
function advance(g){
 for(let i=0;i<112;i++)g.tick(.02,{},()=>{})
}
test('Cab pays precision tips once for pickup and drop-off and preserves the passenger request across reloads',()=>{
 let g=new Cab()
 g.accept(g.offers()[0])
 park(g,2.5)
 assert.equal(g.ride.curbTip,.5)
 g.verify(g.ride.id)
 advance(g)
 g.phase='request';g.ride.asked=true;g.reply(true)
 g=Object.assign(new Cab(),JSON.parse(JSON.stringify(g)))
 assert.ok(g.keptPromise)
 g.p.harsh++
 assert.ok(!g.keptPromise)
 park(g,-2)
 advance(g)
 const bill=g.log[0]
 assert.equal(bill.curbTip,1)
 assert.equal(bill.tip,4)
 assert.equal(bill.bonus,0)
 assert.equal(bill.net,bill.fare+bill.tip-bill.cost)
})
test('Cab precision bonus excludes off-center and assisted parking, additional stops and cancellations',()=>{
 const g=new Cab()
 g.accept(g.offers()[0])
 park(g,2.51);assert.equal(g.phase,'verify');assert.ok(!g.ride.curbTip)
 g.verify(g.ride.id);advance(g)
 park(g,0,true);advance(g)
 assert.equal(g.log[0].curbTip,0)
 g.accept(g.offers()[0]);park(g)
 g.finish(true)
 assert.equal(g.log[1].tip,0);assert.equal(g.log[1].curbTip,0)
 g.accept(g.offers()[0]);park(g)
 g.verify(g.ride.id);advance(g)
 g.phase='request';g.ride.asked=true;g.reply(true)
 park(g);advance(g)
 assert.equal(g.ride.curbTip,.5)
 park(g);advance(g)
 assert.equal(g.log[2].bonus,3)
 assert.equal(g.log[2].curbTip,1)
})
test('Route recovery clears stale controls without deleting distance or fines',()=>{
 const p={...rider(),x:126.44,yaw:Math.PI/2,speed:8,km:1,reds:2}
 drive(p,{gas:true},.02,1,false,[],()=>{})
 assert.equal(p.blocked,true)
 recenter(p,shops[0])
 assert.equal(p.yaw,0)
 assert.equal(p.x,120);assert.equal(p.z,274)
 assert.equal(p.speed,0);assert.equal(p.steer,0);assert.equal(p.blocked,false)
 assert.equal(p.km,1);assert.equal(p.reds,2)
 Object.assign(p,{x:95,z:244,steer:1,lean:2,shiftDelay:.3})
 recenter(p,shops[1])
 assert.equal(p.yaw,-Math.PI/2)
 assert.equal(p.x,95);assert.equal(p.z,240)
 assert.equal(p.shiftDelay,0);assert.equal(p.lean,0)
})
test('Scooter braking pauses before reverse in both dry and rainy weather',()=>{
 for(const rain of [false,true]){
  const p={...rider(),speed:.1}
  const brake=()=>drive(p,{brake:true},.02,0,rain,[],()=>{})
  for(let i=0;i<12;i++)brake()
  assert.equal(p.speed,0)
  for(let i=0;i<8;i++)brake()
  assert(p.speed<0)
 }
})
function deliver(g){
 g.stage='offers'
 assert(g.accept(g.offers()[0]))
 Object.assign(g.p,{x:g.o.shop.x,z:g.o.shop.z})
 g.clock(g.readyAt-g.time)
 assert(g.pack(g.o.code));g.clock(7);assert(g.answer())
 Object.assign(g.p,{x:g.target.x,z:g.target.z});g.clock(.1)
 assert(g.enterCode(g.o.gate));assert(g.chooseFloor(g.o.floor))
 g.clock(5);assert(g.knock(g.room))
}
test('Three clean deliveries add $0.75, then $1.50 to the cash handed over and stored balance',()=>{
 let g=new Shift()
 for(let i=0;i<3;i++){
  deliver(g)
  assert.equal(g.streak,i)
  assert(g.handover())
  g=Object.assign(new Shift(),JSON.parse(JSON.stringify(g)))
  assert(g.collect());assert(!g.collect())
  assert.equal(g.streak,i+1)
  assert.equal(g.receipt.streakTip,i*.75)
  assert.equal(g.receipt.tip,3.2+i*.75)
  assert.equal(g.receipt.cash,Number((g.receipt.pay+g.receipt.tip).toFixed(2)))
 }
 assert.equal(g.earn,Number(g.log.reduce((v,q)=>v+q.cash,0).toFixed(2)))
})
test('Each mistake, fine, collision, missed deadline or cancellation breaks the streak',()=>{
 for(const fault of ['mistakes','reds','bumps','late','cancel']){
  const g=new Shift();deliver(g);g.handover();g.collect();deliver(g)
  if(fault==='cancel')g.cancel()
  else{
   if(fault==='mistakes')g.mistakes++
   else if(fault==='late')g.clock(g.left+.01)
   else g.p[fault]++
   assert(!g.clean);g.handover();g.collect()
  }
  assert.equal(g.receipt.streakTip,0)
  assert.equal(g.streak,0)
 }
})
test('GPS address change allowance covers the added route once',()=>{
 for(const home of [homes[2],homes[3]]){
  const g=new Shift()
  g.accept({...g.offers()[0],wrong:true,home})
  g.stage='call';g.target=g.o.home
  Object.assign(g.p,{x:home.x,z:home.z})
  const {next,seconds}=g.relocation,before=g.left
  assert.equal(seconds,Math.max(30,Math.ceil(length(route(g.p,next))/5.1)))
  assert.ok(g.answer());assert.ok(!g.answer())
  assert.equal(g.left,before+seconds)
  assert.equal(g.target,next)
 }
})
