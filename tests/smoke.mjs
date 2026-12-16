import assert from 'node:assert/strict'
import {Study,layout,HOLD,LIMIT} from '../src/games/smoke/physics.js'

function advance(g,seconds,fps=60){
 const frames=Math.round(seconds*fps)
 for(let i=0;i<frames;i++)g.step(1/fps)
}
function checkWind(g,p){
 const vx=p.vx
 g.blow(p.x,p.y,-850,0)
 assert.ok(p.vx<vx-95)
}
function checkPicking(g){
 for(const [width,height] of [[320,534],[360,650],[900,350],[1500,830]]){
  const {scale,ox,oy}=layout(width,height)
  const {ex,ey,x,y}=g.stick
  for(const [u,v] of [[ex,ey],[x,y],[(x+ex)/2,(y+ey)/2]]){
   assert.ok(ox+u*scale>0&&ox+u*scale<width)
   assert.ok(oy+v*scale>0&&oy+v*scale<height)
   assert.ok(g.hit(u,v))
  }
  assert.ok(!g.hit(ex,ey-125))
 }
}

const g=new Study()
assert.equal(g.age,0)
assert.equal(g.life,1)
assert.ok(g.puffs.length>120)
checkPicking(g)
checkWind(g,g.puffs[50])
// Opening the page, waiting or tapping the unspent stick never starts a draw.
advance(g,12)
assert.equal(g.swirls.length,0)
assert.equal(g.burn,0)
g.begin()
advance(g,HOLD/2)
assert.equal(g.inhale,0)
g.release(true)
g.tap()
assert.ok(g.flecks.length>0&&g.ash<3)
assert.equal(g.drops,1)
const initialPile=g.flecks.length
g.tap()
assert.equal(g.flecks.length,initialPile)
assert.equal(g.drops,1)
advance(g,1.25)
assert.ok(g.flecks.every(f=>f.bounced&&f.rest&&f.y===f.endY))
assert.equal(g.started,false)
assert.equal(g.burn,0)
assert.equal(g.cloud.length,0)

// Consumption is gradual, follows draw duration, and falls back to a slow
// smoulder on release. The exhaled cloud appears after a short delay.
function draw(seconds,fps){
 const s=new Study()
 s.begin()
 advance(s,.4,fps)
 const partial=s.burn
 assert.ok(partial>0&&s.inhale>0)
 advance(s,seconds-.4,fps)
 assert.ok(s.burn>partial&&s.ash>16&&s.lift>.8)
 assert.equal(s.exhale,0)
 assert.equal(s.cloud.length,0)
 const burned=s.burn,ash=s.ash
 s.release()
 assert.equal(s.inhale,0)
 advance(s,1/15,fps)
 assert.equal(s.cloud.length,0)
 assert.equal(s.exhale,0)
 advance(s,1/3,fps)
 assert.ok(s.exhale>0&&s.cloud.length>0)
 assert.equal(s.lift,0)
 checkWind(s,s.cloud[0])
 const duration=s.breathDuration
 advance(s,6,fps)
 assert.ok(s.burn>burned&&s.burn-burned<5)
 assert.equal(s.exhale,0)
 assert.equal(s.cloud.length,0)
 return {burned,ash,duration}
}
const short=draw(.6,60),long=draw(1.6,60)
assert.ok(long.burned>short.burned*2&&long.ash>short.ash&&long.duration>short.duration)
for(const fps of [15,30,120]){
 const other=draw(1.6,fps)
 assert.ok(Math.abs(other.burned-long.burned)<.25)
 assert.ok(Math.abs(other.duration-long.duration)<.02)
}

// Holding indefinitely gives only one draw and one exhale.
const held=new Study()
held.begin()
advance(held,HOLD+LIMIT+.5)
assert.ok(held.held&&held.spent&&held.exhale>0)
assert.equal(held.inhale,0)
const afterDraw=held.burn
held.begin()
advance(held,7)
assert.ok(held.burn-afterDraw<5&&held.inhale===0)
held.release()
advance(held,.7)
assert.equal(held.cloud.length,0)
assert.equal(held.exhale,0)

// Losing a pointer after the draw began does not exhale, scatter, or snuff.
g.begin()
advance(g,1)
assert.ok(g.heat>.95&&g.inhale>0&&g.stick.paper<335)
g.release(true)
advance(g,.75)
assert.ok(!g.held&&!g.inhale&&!g.stopped&&!g.lift)
assert.equal(g.cloud.length,0)
assert.equal(g.drops,1)
const beforeTap=g.burn
g.tap()
assert.equal(g.drops,2)
assert.ok(g.ash<3)
assert.equal(g.burn,beforeTap)
g.pull=.95
advance(g,.5)
assert.ok(g.tilt>.9)
const life=g.life
g.extinguish()
assert.ok(g.stopped&&!g.finished&&!g.automatic)
advance(g,7)
assert.ok(g.finished&&g.heat<.001)
assert.equal(g.puffs.length,0)
assert.equal(g.life,life)
const pile=g.flecks.length
g.begin();g.tap();g.blow(0,0,1,2);g.extinguish()
assert.ok(!g.held)
assert.equal(g.flecks.length,pile)
assert.equal(g.swirls.length,0)

// Complete an entire session without tapping: long ash falls on its own.
const full=new Study()
let count=0
while(!full.stopped&&count<30){
 checkPicking(full)
 const paper=full.stick.paper
 full.begin()
 advance(full,1.6)
 full.release()
 advance(full,2.5)
 assert.ok(full.stick.paper<paper)
 count++
}
assert.ok(count>1&&full.automatic&&full.stopped)
assert.equal(full.life,0)
assert.ok(full.drops>1&&full.flecks.length>0&&full.flecks.length<=240)
advance(full,7)
assert.ok(full.finished&&full.puffs.length===0&&full.cloud.length===0)
// Leaving an already started session unattended eventually cools the ember.
const idle=new Study()
idle.begin();advance(idle,1);idle.release()
for(let i=0;i<1000&&!idle.finished;i++)advance(idle,1,15)
assert.ok(idle.finished&&idle.automatic&&idle.life===0)

const restart=new Study()
assert.ok(!restart.started&&!restart.stopped&&!restart.finished)
assert.equal(restart.life,1)
assert.equal(restart.flecks.length+restart.drops+restart.cloud.length,0)
console.log('Smoke Break passed picking, airflow, tap, draw timing at 15–120 Hz, exhale, cancellation, ash, both endings and replay.')
