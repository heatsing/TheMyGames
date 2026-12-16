// A board can outlive its renderer. Keep only changes to the engraving
// lattice and trace, never the source image, a canvas or a BurnField.
const MAX_STROKES = 24
const MAX_BYTES = 192 * 1024

function capture({marked,guide}) {
  if (!guide) return {marked}
  const {score,coverage,stray,nearest,visited} = guide
  return {marked,score,coverage,stray,nearest:nearest.slice(),count:visited.size}
}

function apply(board,step,forward) {
  const {field,guide} = board
  const state = field.snapshot()
  const values = forward ? step.to : step.from
  for (let i=0; i<step.cells.length; i++) state.level[step.cells[i]] = values[i]
  field.restore(state)
  const point = forward ? step.after : step.before
  board.marked = point.marked
  if (guide) {
    for (const id of step.added) {
      if (forward) guide.visited.add(id)
      else guide.visited.delete(id)
    }
    guide.nearest.set(point.nearest)
    guide.score = point.score
    guide.coverage = point.coverage
    guide.stray = point.stray
    guide.lift()
  }
}

export class StrokeHistory {
  constructor() {
    this.steps = []
    this.cursor = 0
    this.pending = null
  }

  get canUndo() { return this.cursor > 0 }
  get canRedo() { return this.cursor < this.steps.length }

  begin(board) {
    if (!board.field.etch || this.pending) return
    this.pending = {level:board.field.level.slice(),before:capture(board)}
  }

  commit(board) {
    if (!this.pending) return false
    const {level,before} = this.pending
    this.pending = null
    const current = board.field.level
    const changed = []
    for (let i=0; i<level.length; i++) if (level[i] !== current[i]) changed.push(i)

    // Each trace cell is inserted at most once. Its insertion order tells
    // us exactly which cells this stroke contributed, even on self-crossings.
    const guide = board.guide
    if (!changed.length && (!guide || guide.visited.size === before.count)) return false
    const added = guide ? Uint16Array.from([...guide.visited].slice(before.count)) : null
    const cells = Uint16Array.from(changed)
    const from = Float32Array.from(changed,i=>level[i])
    const to = Float32Array.from(changed,i=>current[i])
    const after = capture(board)
    const bytes = cells.byteLength + from.byteLength + to.byteLength
      + (guide ? added.byteLength + before.nearest.byteLength + after.nearest.byteLength : 0)

    // Pinches, taps outside the object and retracing an identical mark
    // must not discard the redo branch.
    this.steps.length = this.cursor
    this.steps.push({cells,from,to,before,after,added,bytes})
    let total = this.steps.reduce((sum,step)=>sum+step.bytes,0)
    while (this.steps.length > 1 && (this.steps.length > MAX_STROKES || total > MAX_BYTES)) {
      total -= this.steps.shift().bytes
    }
    this.cursor = this.steps.length
    return true
  }

  undo(board) {
    if (this.pending || !this.canUndo) return false
    apply(board,this.steps[--this.cursor],false)
    return true
  }

  redo(board) {
    if (this.pending || !this.canRedo) return false
    apply(board,this.steps[this.cursor++],true)
    return true
  }
}
