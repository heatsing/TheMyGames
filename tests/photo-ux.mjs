import assert from 'node:assert/strict'
import {burst,frameAt,grade,restoreFrame,sizes} from '../src/games/smile/logic.js'
import {BurnField} from '../src/games/sun/fire.js'
import {StrokeHistory} from '../src/games/sun/history.js'
import {packDraft,readDraft} from '../src/games/sun/drafts.js'

// Each saved photo must recreate the same expressions and circles as the
// shutter frame, including a pet just starting to pop up.
for (let level=0;level<sizes.length;level++) {
  const plan=burst(level,()=>.35)
  for (let time=0;time<plan.period;time+=.07) {
    const frame={w:390,h:670,time,level,reduced:false,faces:frameAt(plan,time)}
    const copy=restoreFrame(JSON.parse(JSON.stringify(frame)),level)
    assert.deepEqual(copy,frame)
    assert.deepEqual(grade(copy.faces),grade(frame.faces))
    assert.equal(restoreFrame(frame,level+1),null)
  }
}
const photo={level:0,w:425,h:630,time:1,faces:[null,null,{pose:'cat',phase:.01,miss:true}]}
assert.equal(grade(restoreFrame(photo,0).faces).perfect,true)
for (const face of [{pose:'ghost',phase:.2},{pose:'dog',phase:-1},{pose:'dog',phase:NaN}]) {
  assert.equal(restoreFrame({...photo,faces:[null,null,face]},0),null)
}
assert.equal(restoreFrame({...photo,h:Infinity},0),null)
assert.equal(restoreFrame({...photo,faces:[]},0),null)

const source={data:new Uint8ClampedArray(420*420*4).fill(255)}
const seed=0x01234567
const field=new BurnField(source,'wood',seed,true)
const board={field,seed,marked:false}
const history=new StrokeHistory()
const ink=(x,y)=>field.level[(1+y/4)*108+1+x/4]
history.begin(board)
field.mirror=true
field.step(.024,120,128,1)
field.step(.024,120,288,1)
field.step(0,0,0,0)
board.marked=true
assert.ok(history.commit(board))
assert.ok(ink(120,192)>0)
assert.equal(ink(120,192),ink(300,192))
assert.equal(ink(208,192),0)
const packed=packDraft(board)
const restored=readDraft(JSON.parse(JSON.stringify(packed)),BurnField.cellCount)
assert.equal(restored.seed,seed)
assert.deepEqual(restored.level,field.level)
assert.ok(history.undo(board))
assert.equal(ink(120,192)+ink(300,192),0)
assert.equal(packDraft(board),null)
assert.ok(history.redo(board))
assert.deepEqual(packDraft(board),packed)
history.begin(board)
field.level.fill(0)
board.marked=false
assert.ok(history.commit(board))
assert.equal(packDraft(board),null)
assert.ok(history.undo(board))
assert.deepEqual(field.level,restored.level)
assert.ok(history.redo(board))
assert.equal(board.marked,false)
field.mirror=false
field.step(.024,120,128,1)
assert.ok(ink(120,128)>0)
assert.equal(ink(300,128),0)
assert.equal(readDraft(null,BurnField.cellCount),null)
assert.equal(readDraft({...packed,seed:-1},BurnField.cellCount),null)
assert.equal(readDraft({...packed,ink:'x'},BurnField.cellCount),null)
field.level[3]=NaN
board.marked=true
assert.equal(readDraft(packDraft(board),BurnField.cellCount),null)
console.log('Passed photo reconstruction, mirrored strokes, undo, clear, draft recovery and invalid data checks')
