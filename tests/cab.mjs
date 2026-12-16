import assert from 'node:assert/strict'
import {Cab,stops,parkable,meters} from '../src/games/cab/trip.js'
import {route,playable} from '../src/games/ride/city.js'
let g=new Cab()
const run=(seconds,input={})=>{
 for(let i=0;i<Math.round(seconds*50);i++)g.tick(.02,input,()=>{})
}
for(const a of stops)for(const b of stops){
 const path=route(a,b)
 assert(Number.isFinite(meters(a,b)))
 for(let j=1;j<path.length;j++){
  const x=path[j-1],y=path[j]
  for(let k=0;k<=60;k++)assert(playable(x.x+(y.x-x.x)*k/60,x.z+(y.z-x.z)*k/60))
 }
}
const gas={gas:true}
g.accept(g.offers()[0])
run(5.4,gas);run(1.5)
assert.equal(g.phase,'verify')
assert.equal(g.verify(g.ride.id),true)
run(2.3);run(3.12,gas);run(1.04,{...gas,turn:1});run(2,gas)
assert.equal(g.phase,'request')
g.reply(true);run(5.24,gas);run(4)
assert.equal(g.phase,'receipt')
assert(g.log[0].reds>0&&g.log[0].stars<5&&g.p.km>.17)
console.log('Hotel to station driven with acceleration, right turn, braking & light penalties')
function stop(){
 const q=g.target
 g.p.x=q.x-(q.vert?3*q.side:0);g.p.z=q.z-(q.vert?0:3*q.side)
 assert(!parkable(g.p,q))
 g.p.x=q.x+(q.vert?3*q.side:0);g.p.z=q.z+(q.vert?0:3*q.side)
 assert(parkable(g.p,q));run(.05)
}
for(let i=1;i<4;i++){
 const o=g.offers()[i%2]
 g.accept(o);assert.equal(g.rain,i===1)
 stop();assert.equal(g.phase,'verify')
 if(i===1)assert(!g.verify(-1))
 g.verify(o.id);run(2.4)
 g=Object.assign(new Cab(),JSON.parse(JSON.stringify(g)))
 assert.equal(g.phase,'trip');run(5.3)
 assert.equal(g.phase,'request')
 g.reply(i!==3)
 if(i===2){
  assert.equal(g.phase,'via')
  stop();assert.equal(g.phase,'waiting');run(2.4)
 }
 assert.equal(g.target.name,o.to.name)
 stop();run(2.5);assert.equal(g.phase,'receipt')
 if(i===2)assert.equal(g.log[i].fare,o.price+3)
}
assert.equal(g.log.length,4);assert(g.total>0)
g=new Cab();g.phase='free';run(1,{brake:true});assert(g.p.z>274)
g.reset();assert.equal(g.p.speed,0)
g.accept(g.offers()[1]);g.finish(true);assert(g.log[0].cancel)
console.log('Routes, four trips, rainy shift, wrong curb, save, extra stop, cancel & free drive passed')

// The approach assist works on both side streets and avenues, without
// treating the opposite side of the centre line as a valid pickup.
for(const stop of stops){
 g=new Cab();g.target=stop
 g.p.x=stop.x+(stop.vert?3*stop.side:-18)
 g.p.z=stop.z+(stop.vert?18:3*stop.side)
 g.p.yaw=stop.vert?0:Math.PI/2
 assert.equal(g.approach.ahead,18)
 assert.equal(g.approach.side,stop.side===1?'right':'left')
 assert(g.approach.correct)
 g.p.yaw+=Math.PI
 assert.equal(g.approach.ahead,-18)
 assert.equal(g.approach.side,stop.side===1?'left':'right')
 if(stop.vert)g.p.x=stop.x-3*stop.side;else g.p.z=stop.z-3*stop.side
 assert(!g.approach.correct)
}
g=new Cab();g.accept(g.offers()[0]);run(5.8,gas)
assert(g.near&&g.p.speed>0&&g.p.speed<8)
const startZ=g.p.z
run(.02,{park:true})
assert(g.p.speed>0&&g.phase==='pickup')
run(1)
assert.equal(g.phase,'verify')
assert(g.p.z<startZ&&g.near)
const left=g.left
g.verify(g.ride.id);run(1)
assert(Math.abs(g.left-left)<.001,'Boarding does not penalize the driver')
g=new Cab();g.accept(g.offers()[0]);g.cars=[]
run(8.6,gas)
assert.equal(g.phase,'pickup')
assert(g.approach.ahead<0,'Can continue through pickup without stopping')
console.log('Signed approach cues, gradual parking, boarding clock and manual override passed')

// Braking on wet roads takes longer. The pedal pauses at zero before reversing.
for(const wet of [false,true]){
 g=new Cab();g.phase='free';g.rain=wet;g.cars=[];g.p.speed=10
 run(1.08,{brake:true})
 if(wet)assert(g.p.speed>1)
 else assert.equal(g.p.speed,0)
 run(.85,{brake:true});assert(g.p.speed<0)
}
// Red phase and countdown use exactly the lights seen by the renderer.
g=new Cab();g.phase='free';g.cars=[]
assert.equal(g.light.red,false)
assert.equal(g.light.distance,26)
run(g.light.seconds)
assert(g.light.red)
g.p.z=249;g.p.speed=5
run(.3,gas)
assert.equal(g.p.reds,1)
assert.equal(g.light,null)
// A queue at a red light should block the lane, then release when it turns green.
g=new Cab();g.phase='free';g.t=6
g.cars=[{x:122.9,z:251,v:true,dir:-1}]
run(3.4,gas)
assert.equal(g.p.bumps,1)
assert(g.p.z>=254&&g.p.speed===0)
run(5)
assert(g.cars[0].z<250)
run(1,gas);assert(g.p.z<254)
g=new Cab();g.phase='free';g.cars=[]
Object.assign(g.p,{x:125.8,z:271,speed:7,yaw:.22})
run(.6,gas)
assert(g.p.z<270&&g.p.x<=125.85&&Math.abs(g.p.yaw)<.1)
console.log('Wet braking, reverse interlock, light changes, traffic queue and curb release passed')
g=new Cab();g.accept(g.offers()[0]);g.cars=[]
Object.assign(g.p,{x:123,z:201.01,speed:6})
run(.02,{park:true})
assert.equal(g.phase,'verify')

g=new Cab();g.accept(g.offers()[0]);g.cars=[]
Object.assign(g.p,{x:124,z:210,yaw:1.31})
run(.04);g.verify(g.ride.id);run(2.3)
assert.equal(g.phase,'trip')
assert(Math.abs(g.p.yaw)<.01)
run(.8,gas);assert(g.p.z<209&&g.p.bumps===0)
const {chasePose}=await import('../src/games/cab/camera.js')
for(const [w,h] of [[390,760],[1363,896],[844,350]])for(const q of stops){
 for(let j=0;j<16;j++){
  const p={x:q.x+(q.vert?q.side*5:0),z:q.z+(q.vert?0:q.side*5),yaw:j*Math.PI/8}
  const cam=chasePose(p,w,h)
  const d=Math.hypot(cam.x-p.x,cam.z-p.z)
  assert(d>=3.79&&d<=8.31)
  const rear=cam.hz+cam.eye*cam.f/(d-2.29)
  assert(Number.isFinite(rear)&&rear>h*.6&&rear<h)
 }
}
console.log('Curb departure and camera projections passed')
