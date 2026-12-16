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
const cents=n=>Math.round(n*100)
function reload(g){
 return Object.assign(new Shift(),JSON.parse(JSON.stringify(g)))
}
function park(g,stage){
 const {x,z}=g.target
 Object.assign(g.p,{x,z,speed:3})
 g.clock(.1)
 assert(g.onRoad,'Passing a marker without stopping must not advance an order')
 g.p.speed=0
 g.clock(.1)
 assert.equal(g.stage,stage)
}
function notPaid(g,stage){
 const {earn,log,mistakes}=g
 const count=log.length
 assert(!g.collect())
 assert.equal(g.earn,earn)
 assert.equal(g.log.length,count)
 assert.equal(g.stage,stage)
 assert.equal(g.mistakes,mistakes)
}

// Physically drive the first leg and coast to a stop without jumping to the shop.
const first=new Shift()
first.accept(first.offers()[0])
for(let i=0;i<500&&first.onRoad;i++){
 drive(first.p,{gas:i<212},.02,first.time,first.rain,[],()=>{})
 first.clock(.02)
}
assert.equal(first.stage,'counter')
assert(first.p.km>.05&&first.p.speed===0)

let g=new Shift()
g.salt=17
for(let i=0;i<3;i++){
 g.stage='offers'
 const o=g.offers()[i%2]
 const previous=g.earn
 assert(o.shop.meal)
 g.accept(o)
 assert.equal(g.rain,i===1)
 assert.equal(g.target.name,o.shop.name)
 assert(!g.pack(o.code)&&!g.knock(g.room)&&!g.handover())
 assert.equal(g.mistakes,0)
 notPaid(g,'pickup')

 park(g,'counter')
 assert(!g.pack(o.code))
 assert.equal(g.mistakes,0)
 notPaid(g,'counter')
 g.clock(20)
 if(i===2){
  assert(!g.pack(String(+o.code+7)))
  assert.equal(g.mistakes,1)
  assert.equal(g.stage,'counter')
 }
 assert(g.pack(o.code))
 assert(!g.pack(o.code))
 assert.equal(g.target.name,o.home.name)
 assert(!g.enterCode(o.gate)&&!g.handover())
 notPaid(g,'drop')

 g.clock(7)
 notPaid(g,'call')
 g=reload(g)
 g.answer()
 assert.equal(g.o.home.name!==o.home.name,i===1)
 assert.equal(g.target.name,g.o.home.name)
 park(g,'gate')
 assert.equal(g.room,o.floor*100+o.unit)
 assert(!g.chooseFloor(o.floor)&&!g.handover())
 if(i===2){
  assert(!g.enterCode('0000'))
  assert.equal(g.mistakes,2)
  assert.equal(g.stage,'gate')
 }
 assert(g.enterCode(o.gate))
 notPaid(g,'lift')
 if(i===2){
  assert(!g.chooseFloor(o.floor===8?7:8))
  assert.equal(g.mistakes,3)
  assert.equal(g.stage,'lift')
 }
 assert(g.chooseFloor(o.floor))
 notPaid(g,'rising')
 assert(!g.knock(g.room))
 g=reload(g)
 g.clock(5)
 notPaid(g,'hall')
 assert(!g.handover())
 if(i===2){
  g.clock(400)
  g.p.reds++
  assert(!g.knock(g.room+1))
  assert.equal(g.mistakes,4)
  assert.equal(g.stage,'hall')
 }
 assert(g.knock(g.room))
 g=reload(g)
 notPaid(g,'handoff')
 assert(g.handover())
 assert.equal(g.stage,'payment')
 assert.equal(g.log.length,i)
 assert.equal(g.earn,previous)
 const quote=structuredClone(g.pending)
 assert.equal(quote.pay,cents(o.pay)/100)
 assert.equal(quote.cash,(cents(quote.pay)+cents(quote.tip))/100)
 assert.equal(quote.reds,i===2?1:0)
 assert.equal(quote.net,(cents(quote.cash)-100*quote.reds)/100)
 assert.equal(quote.tip>0,i!==2)
 if(i===2)assert(quote.late>0&&quote.stars<4)
 else assert.equal(quote.stars,5)

 // The delivery is complete, but cash has not yet changed hands.
 assert(!g.cancel()&&!g.handover())
 g.clock(500)
 g=reload(g)
 assert.equal(g.stage,'payment')
 assert.deepEqual(g.pending,quote)
 assert.equal(g.earn,previous)
 assert(g.collect())
 assert.equal(g.stage,'receipt')
 assert.equal(g.log.length,i+1)
 assert.equal(g.receipt.net,quote.net)
 assert.equal(g.earn,(cents(previous)+cents(quote.net))/100)
 notPaid(g,'receipt')
 g=reload(g)
 notPaid(g,'receipt')
}
assert.equal(g.shiftTime,480)
assert.equal(g.earn,g.log.reduce((n,r)=>n+cents(r.net),0)/100)

const canceled=new Shift()
canceled.accept(canceled.offers()[0])
canceled.p.reds++
assert(canceled.cancel())
assert(canceled.receipt.cancel)
assert.equal(canceled.receipt.tip,0)
assert.equal(canceled.earn,-1)
assert(!canceled.cancel())
notPaid(canceled,'receipt')

// Pre-handoff local saves only stored this order, trip and stage data.
const legacy=Object.assign(new Shift(),{
 p:rider(),time:32,log:[],stage:'hall',earn:0,turn:0,salt:17,
 o:{shop:shops[0],home:homes[0],client:'Theo',pay:7.426,code:'121',gate:'1319',
    floor:5,unit:3,limit:80,urgent:false,wrong:false},
 oldHits:0,oldReds:0,start:0,depart:12,called:true,mistakes:0,rain:false,target:homes[0]
})
assert(legacy.knock(503)&&legacy.handover())
assert.equal(legacy.pending.pay,7.43)
assert(legacy.collect())
assert.equal(legacy.earn,legacy.receipt.net)
console.log('Routes, driving, pickup, rain, new address, door handoff, cash, saves and cancellation passed')
