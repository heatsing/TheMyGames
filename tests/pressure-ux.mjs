import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Round} from '../src/games/battery/logic.js'
import {cues} from '../src/games/battery/cues.js'
import {layout,hose} from '../src/games/balloon/pump.js'
function render(g){
 const labels=[],dots=[]
 const ctx={
   fillText(t){labels.push(t)},arc(...args){dots.push(args)},beginPath(){},save(){},restore(){},fill(){},stroke(){},moveTo(){},lineTo(){},roundRect(){}
 }
 cues(ctx,g,.1,0)
 return {labels,dots}
}
test('No on-screen alignment in lights out, even inside flashlight',()=>{
 const g=new Round(1,()=>.5)
 g.down(g.plug);g.move({x:g.phone.x+37,y:g.phone.y+48})
 assert.deepEqual(render(g),{labels:[],dots:[]})
})
test('Alignment dot tracks the plug horizontally while within sight',()=>{
 const g=new Round(0);g.down(g.plug)
 g.move({x:-48,y:g.phone.y+40})
 const left=render(g).dots.at(-1)[0]
 g.move({x:48,y:g.phone.y+40})
 const right=render(g).dots.at(-1)[0]
 assert.ok(left<g.phone.x && right>g.phone.x)
 g.move({x:0,y:g.phone.y})
 assert.equal(render(g).dots.length,0)
})
test('Loose contact countdown matches hold completion, including canceled input',()=>{
 const g=new Round(5,()=>.9)
 g.down(g.plug);g.move(g.phone)
 assert.deepEqual(render(g).labels,['1.5s'])
 g.move({x:59,y:524});g.step(.4)
 assert.deepEqual(render(g).labels,['Hold 1.1s'])
 g.up(true)
 assert.deepEqual(render(g).labels,['1.5s'])
 g.down({x:59,y:524});g.step(1.5)
 assert.equal(g.phase,'won')
 assert.deepEqual(render(g).labels,[])
})
test('Bumpy ride countdown stops while off target',()=>{
 const g=new Round(7)
 g.down(g.plug);g.move(g.phone);g.step(.1)
 assert.deepEqual(render(g).labels,['Hold 0.9s'])
 g.move({x:-120,y:580});g.step(.08)
 assert.deepEqual(render(g).labels,['0.9s'])
})
test('Hose only pulses during compression and while still connected',()=>{
 let pulses=0
 const g={addColorStop(){}}
 const ctx={setLineDash(){pulses++},createLinearGradient(){return g},createRadialGradient(){return g},beginPath(){},save(){},restore(){},fill(){},stroke(){},moveTo(){},bezierCurveTo(){},translate(){},scale(){},ellipse(){},roundRect(){}}
 const L=layout(320,568)
 hose(ctx,L,0,[],0,0)
 hose(ctx,L,.5,null,.2,.4)
 assert.equal(pulses,0)
 hose(ctx,L,.3,[],.4,.2)
 assert.equal(pulses,1)
})
