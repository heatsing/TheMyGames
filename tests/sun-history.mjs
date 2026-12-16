import test from 'node:test'
import assert from 'node:assert/strict'
import {BurnField} from '../src/games/sun/fire.js'
import {PrintGuide} from '../src/games/sun/prints.js'
import {StrokeHistory} from '../src/games/sun/history.js'

const source = {data:new Uint8ClampedArray(420*420*4).fill(255)}
function createBoard(trace=false) {
  return {
    field:new BurnField(source,'leaf',29,true), marked:false,
    guide:trace ? new PrintGuide(0,source) : null,
    history:new StrokeHistory()
  }
}

function stroke(board,points) {
  const {history,field,guide} = board
  history.begin(board)
  for (const [x,y] of points) {
    field.step(.024,x,y,1)
    guide?.stroke(x,y)
    if (field.heat) board.marked = true
  }
  field.step(0,0,0,0)
  guide?.lift()
  return history.commit(board)
}

function snapshot({field,guide,marked}) {
  field.paint({
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(){}
  })
  const trace = guide && {
    nearest:guide.nearest.slice(), visited:[...guide.visited],
    score:guide.score, coverage:guide.coverage, stray:guide.stray, complete:guide.complete
  }
  return {level:field.level.slice(),pixels:field.image.data.slice(),marked,trace}
}

test('undo and redo restore overlapping strokes and blank paper pixel for pixel', () => {
  const board = createBoard()
  const {history} = board
  const blank = snapshot(board)
  assert.equal(history.undo(board),false)
  assert.ok(stroke(board,[[135,155],[300,275]]))
  const one = snapshot(board)
  assert.ok(stroke(board,[[300,155],[135,275]]))
  const two = snapshot(board)
  assert.ok(history.undo(board))
  assert.deepEqual(snapshot(board),one)
  assert.ok(history.undo(board))
  assert.deepEqual(snapshot(board),blank)
  assert.equal(history.canUndo,false)
  assert.equal(history.canRedo,true)

  // A new renderer can take over when an object is brought back from the tray.
  board.field = new BurnField(source,'leaf',29,true).restore(board.field.snapshot())
  assert.ok(history.redo(board))
  assert.deepEqual(snapshot(board),one)
  assert.ok(history.redo(board))
  assert.deepEqual(snapshot(board),two)
  assert.equal(history.redo(board),false)
})

test('undo restores dotted guide, score and cell credit, including after a stray line', () => {
  const board = createBoard(true)
  const {history,guide} = board
  const blank = snapshot(board)
  const first = guide.points.slice(0,50)
  const rest = guide.points.slice(49)
  stroke(board,first)
  const partial = snapshot(board)
  stroke(board,rest)
  assert.equal(guide.score,100)
  const complete = snapshot(board)
  stroke(board,[[15,15],[405,15]])
  assert.ok(guide.stray>0)
  assert.equal(guide.complete,false)
  const stray = snapshot(board)
  history.undo(board)
  assert.deepEqual(snapshot(board),complete)
  history.redo(board)
  assert.deepEqual(snapshot(board),stray)
  history.undo(board)
  history.undo(board)
  assert.deepEqual(snapshot(board),partial)
  history.undo(board)
  assert.deepEqual(snapshot(board),blank)
  history.redo(board)
  stroke(board,rest)
  assert.deepEqual(snapshot(board),complete)
  assert.equal(history.canRedo,false)
})

test('empty gestures and identical strokes preserve redo, a new stroke replaces it', () => {
  const board = createBoard(true)
  const {history} = board
  const path = [[150,220],[215,255]]
  stroke(board,path)
  stroke(board,[[80,180]])
  history.undo(board)
  assert.equal(stroke(board,[]),false)
  assert.equal(stroke(board,[[-12,155],[500,500]]),false)
  assert.equal(stroke(board,path),false)
  assert.equal(history.canRedo,true)
  history.begin(board)
  assert.equal(history.undo(board),false)
  assert.equal(history.redo(board),false)
  assert.equal(history.commit(board),false)
  assert.ok(stroke(board,[[330,300]]))
  assert.equal(history.canRedo,false)
  assert.equal(history.commit(board),false)
})

test('each board keeps up to 24 recent strokes and never rewinds burning', () => {
  const board = createBoard()
  const {history} = board
  stroke(board,[[20,200]])
  const oldest = snapshot(board)
  for (let i=1;i<=24;i++) assert.ok(stroke(board,[[20+15*i,200]]))
  for (let i=0;i<24;i++) assert.ok(history.undo(board))
  assert.equal(history.canUndo,false)
  assert.deepEqual(snapshot(board),oldest)
  const burn = {field:new BurnField(source,'leaf',29),history:new StrokeHistory()}
  assert.equal(stroke(burn,[[200,200]]),false)
  assert.equal(burn.history.canUndo,false)
})
