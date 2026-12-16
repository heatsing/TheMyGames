import {swim,flee,spawnFish} from '../src/games/tank/motion.js'
import assert from 'node:assert/strict'
let seed=201
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(const W of [460,1100]){
 const actors=Array.from({length:6},(_,i)=>spawnFish(i,W,4*i))
 const fish=actors.map(f=>({i:f.i,age:.62,baby:false,full:0}))
 const food=actors.map((_,i)=>({x:W*.46+i*12,y:38,z:35-i*12,base:482}))
 let speed=new Set(),time=0
 function tick(interest){
  time+=1/60
  for(const p of food)p.y+=.34
  for(const f of actors){
   swim(f,actors,fish[f.i],food,interest,W,time,1/60,false,p=>{food.splice(food.indexOf(p),1);fish[f.i].full+=.34})
   speed.add(Math.round(f.speed))
   assert.ok(f.x>=0&&f.x<=W&&f.y>0&&f.y<570&&Math.abs(f.z)<=175)
   assert.ok(Number.isFinite(f.yaw+f.turn+f.pitch+f.effort))
  }
 }
 for(let i=0;i<1200;i++)tick(null)
 assert.ok(food.length<3)
 for(let i=0;i<360;i++)tick({x:W/2,y:227})
 assert.ok(actors.some(f=>f.z>100))
 flee(actors,{x:W/2,y:235},W)
 assert.ok(actors.some(f=>f.panic>0))
 for(let i=0;i<700;i++)tick(null)
 assert.ok(actors.every(f=>!f.panic))
 assert.ok(speed.size>100)
 console.log(W,'ate',6-food.length,'speed variation',speed.size)
}
