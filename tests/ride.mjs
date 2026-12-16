import assert from 'node:assert/strict'
import {drive,rider,Shift,route,shops,homes,playable,traffic,moveTraffic,dist} from '../src/games/ride/city.js'
for(const a of [...shops,...homes,rider()])for(const b of [...shops,...homes]){
 const path=route(a,b)
 assert.equal(dist(path.at(-1),b),0)
 for(let i=1;i<path.length;i++){
  const u=path[i-1],v=path[i]
  assert(u.x===v.x||u.z===v.z)
  for(let k=0;k<=60;k++)assert(playable(u.x+(v.x-u.x)*k/60,u.z+(v.z-u.z)*k/60))
 }
}
const p=rider()
function step(input,n){
 for(let i=0;i<n;i++)drive(p,input,.02,i*.02,false,[],()=>{})
}
step({gas:true},90);assert(p.z<270);step({brake:true},90);assert(p.speed<0)
step({},90);step({right:true},39);step({},40);assert(Math.abs(p.yaw-Math.PI/2)<.03)
step({gas:true},100);assert(p.x<126.46&&p.bumps>0)
let cars=traffic(0)
for(let i=0;i<1200;i++){
 const old=structuredClone(cars)
 moveTraffic(cars,.05,i*.05)
 cars.forEach((a,k)=>{const d=dist(a,old[k]);assert(d<.401||d>359)})
}
let g=new Shift()
for(let i=0;i<3;i++){
 const o=g.offers()[0];assert(o.shop.meal)
 g.accept(o);assert.equal(g.rain,i===1)
 g.p.x=g.target.x;g.p.z=g.target.z;g.clock(.1);assert.equal(g.stage,'counter')
 g.pack();assert.equal(g.stage,'counter')
 g.clock(20);g.pack();assert.equal(g.stage,'drop')
 g.clock(7);assert.equal(g.stage,'call')
 g=Object.assign(new Shift(),JSON.parse(JSON.stringify(g)))
 g.answer();assert.equal(g.o.home.name!==o.home.name,i===1)
 g.p.x=g.target.x;g.p.z=g.target.z;g.clock(1);assert.equal(g.stage,'gate')
 assert.equal(g.room,o.floor*100+o.unit)
 if(i===2){g.clock(400);g.p.reds++}
 g.finish()
 assert.equal(g.stage,'receipt');assert.equal(g.receipt.tip>0,i!==2)
}
assert.equal(g.shiftTime,480)
assert.equal(g.earn,g.log.reduce((n,r)=>n+r.net,0))
console.log('Routes, steering, braking, traffic, three orders, reload, rain, new address and earnings passed')
