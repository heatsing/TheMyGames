import {test} from 'node:test'
import assert from 'node:assert/strict'
import {expose,inspect,layout,scanSeconds,demo} from '../src/games/copier/scan.js'

test('scanner records every column once, independent of frame rate and partial frames',()=>{
  for(const phone of [false,true]){
    const {w,h,k}=layout(phone)
    const x=w/2,y=h/2
    let previous
    for(const fps of [12,30,60,120]){
      const track={i:0,x,y},points=[]
      for(let frame=0;frame<=Math.ceil(fps*scanSeconds)+1;frame++){
        const to=Math.min(w,Math.floor(frame*w/(fps*scanSeconds)))
        expose(track,to,{x,y},(i,u,v)=>{
          assert.equal(i,points.length)
          points.push([(i+.5-u)/k,v])
        })
      }
      assert.equal(points.length,w)
      assert.equal(inspect(points).seen,1)
      if(previous)assert.deepEqual(points,previous)
      previous=points
    }
  }
})

test('a flick interpolates the subject at each column, leaving all earlier exposures untouched',()=>{
  const track={i:0,x:10,y:30},strips=[]
  expose(track,3,{x:10,y:30},(...v)=>strips.push(v))
  expose(track,5,{x:130,y:10},(...v)=>strips.push(v))
  assert.deepEqual(strips,[[0,10,30],[1,10,30],[2,10,30],[3,40,25],[4,100,15]])
  expose(track,5,{x:0,y:0},()=>assert.fail('duplicate column'))
  assert.equal(track.i,5)
})
test('following the light stretches a print and reversing it can repeat the face',()=>{
  const trace=fn=>Array.from({length:600},(_,i)=>[fn(i),0])
  const straight=inspect(trace(i=>i-300))
  const stretch=inspect(trace(i=>(i-300)*.5-90))
  assert.ok(stretch.span>straight.span)
  assert.equal(stretch.name,'Noodle cat')
  assert.equal(inspect(trace(i=>-90-128*Math.cos(i*Math.PI/200))).seen,3)
  assert.equal(inspect(trace(i=>-90+Math.sin(i))).seen,0)
})

test('the first automatic scan prints a continuous three-faced cat on both scanner sizes',()=>{
  for(const phone of [true,false]){
    const b=layout(phone),points=[]
    for(let i=0;i<b.w;i++){
      const {x,y}=demo(b,i/b.w,1)
      points.push([(i-x)/b.k,y/b.k])
    }
    const {seen,span}=inspect(points)
    assert.equal(seen,3)
    assert.ok(span>b.w*.8)
  }
})
