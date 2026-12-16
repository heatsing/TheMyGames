import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BurnField} from '../src/games/sun/fire.js'

const size = 420
const offset = (x, y) => 4 * (y * size + x)
function cutout(contains = (x, y) => Math.hypot(x - 210, y - 210) < 156) {
  const data = new Uint8ClampedArray(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (contains(x, y)) data.set([230, 215, 167, 255], offset(x, y))
    }
  }
  return {data}
}

function render(field) {
  let data
  field.paint({
    createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
    putImageData: image => { data = image.data.slice() },
  })
  return data
}

function hold(field, seconds, x = 210, y = 210, power = 1) {
  for (let i = 0; i < seconds * 30; i++) field.step(1/30, x, y, power)
}

test('the light only warms the sprite, and a short touch cools without damage', () => {
  const source = cutout()
  const field = new BurnField(source, 'paper')
  hold(field, 3, 30, 30)
  assert.equal(field.heat, 0)
  assert.deepEqual(render(field), source.data)
  hold(field, .5)
  assert.ok(field.heat > .2 && field.heat < 1)
  assert.ok(render(field)[offset(210, 210)] < source.data[offset(210, 210)])
  hold(field, 3, 210, 210, 0)
  assert.equal(field.heat, 0)
  assert.equal(field.ignited, false)
  assert.equal(field.progress, 0)
  assert.deepEqual(render(field), source.data)
})

test('every material has a warm-up, visible flames, and limited spread on release', () => {
  const source = cutout()
  for (const material of ['paper','wood','sweet','cloth','leaf','wax','cork','bread']) {
    const field = new BurnField(source, material, 42)
    hold(field, .6)
    assert.equal(field.ignited, false)
    hold(field, 1)
    assert.equal(field.ignited, true)
    assert.ok(field.activity > 0 && field.activity <= 1)
    assert.ok(field.emitters.length > 0 && field.emitters.length <= 14)
    assert.ok(field.emitters.some(e => e.power > .26))
    for (const {x, y, power} of field.emitters) {
      assert.ok(x >= 0 && x <= size && y >= 0 && y <= size)
      assert.ok(power > 0 && power <= 1)
    }
    hold(field, 4, 210, 210, 0)
    assert.equal(field.ignited, true)
    assert.ok(field.progress > 0 && field.progress < .35)
    assert.equal(field.heat, 0)
    assert.equal(field.activity, 0)
    assert.equal(field.emitters.length, 0)
    const stopped = field.progress
    hold(field, 3, -5, 210)
    assert.equal(field.progress, stopped)
  }
})

test('progress tracks burned pixels across frame rates and leaves a porous ash silhouette', () => {
  const source = cutout()
  const copy = source.data.slice()
  const field = new BurnField(source, 'paper', 17)
  const twin = new BurnField(source, 'paper', 17)
  let previous = 0, seconds = 0
  while (!field.complete && seconds < 13) {
    field.step(1/30, 210, 210, 1)
    twin.step(1/60, 210, 210, 1)
    twin.step(1/60, 210, 210, 1)
    assert.equal(field.progress, twin.progress)
    assert.ok(field.progress >= previous && field.progress <= 1)
    assert.equal(field.complete, field.progress >= .70)
    previous = field.progress
    seconds += 1/30
  }
  assert.ok(seconds > 5 && seconds < 12 && field.complete)
  const burned = render(field)
  assert.deepEqual(burned, render(twin))
  assert.ok(burned.some((r, p) => p % 4 === 0 && r > 240 && burned[p+1] < 160))
  hold(field, 4, 210, 210, 0)
  const ash = render(field)
  let holes = 0, soot = 0
  for (let i = 0; i < ash.length; i += 4) {
    if (!copy[i+3]) assert.equal(ash[i+3], 0)
    else if (ash[i+3] < 70) holes++
    else if (ash[i] < 100) soot++
  }
  assert.ok(soot > 3000 && holes > 3000)
  assert.deepEqual(source.data, copy)
})

test('a gap stops propagation and both disconnected pieces can be targeted', () => {
  const source = cutout((x,y) => Math.hypot(Math.abs(x - 210) - 116, y - 210) < 72)
  const field = new BurnField(source, 'cloth')
  hold(field, 11, 94)
  assert.ok(field.progress > .47 && field.progress <= .50)
  assert.equal(field.complete, false)
  assert.equal(render(field)[offset(326, 210)], 230)
  hold(field, 9, 326)
  assert.equal(field.complete, true)
})

test('etch sweeps a continuous nib, lifts between strokes, and keeps marks', () => {
  const source = cutout()
  const field = new BurnField(source, 'wood', 1, true)
  field.step(1/30, 104, 200, 1)
  field.step(1/30, 304, 200, 1)
  assert.ok(field.emitters.every(e => e.power < .26))
  field.step(1/30, 304, 200, 0)
  field.step(1/30, 104, 248, 1)
  const etched = render(field)
  for (let x = 104; x <= 304; x++) {
    assert.ok(etched[offset(x, 200)] < 100)
    assert.equal(etched[offset(x, 217)], 230)
  }
  assert.equal(etched[offset(204, 224)], 230)
  hold(field, 10, 210, 210, 0)
  assert.deepEqual(render(field), etched)
  assert.equal(field.ignited, false)
  assert.equal(field.progress, 0)
  assert.equal(field.emitters.length, 0)
})

test('cooled edges fracture paper and fabric, brown food and leave wood and wax intact', () => {
  const source = cutout()
  const samples = {}
  for (const name of ['paper','leaf','cloth','wood','cork','sweet','bread','wax']) {
    const field = new BurnField(source, name, 43)
    assert.equal(field.charAt(210,210),0)
    hold(field, 4.5)
    hold(field, 4, 210, 210, 0)
    assert.ok(field.charAt(210,210) > .8)
    assert.equal(field.charAt(415,415),0)
    assert.equal(field.charAt(-1,210),0)
    const pixels = render(field)
    let holes = 0, red = 0, green = 0
    for (let y = 186; y < 234; y++) {
      for (let x = 186; x < 234; x++) {
        const i = offset(x,y)
        if (pixels[i+3] < 100) holes++
        red += pixels[i]
        green += pixels[i+1]
      }
    }
    samples[name] = {red, green, holes}
  }
  for (const name of ['wood','cork','sweet','bread','wax']) assert.equal(samples[name].holes,0,name)
  for (const name of ['paper','leaf','cloth']) assert.ok(samples[name].holes>30,name)
  assert.ok(samples.wood.red < samples.bread.red)
  assert.ok(samples.bread.red > samples.bread.green * 1.5)
  assert.ok(samples.sweet.green > samples.bread.green)
  assert.ok(samples.wax.green > samples.sweet.green)
})

test('switching objects preserves sub-frame progress and restores a painted or etched surface', () => {
  const source = cutout()
  for (const etch of [false,true]) {
    const field = new BurnField(source,'paper',7,etch)
    hold(field,2)
    field.step(.011,213,200,0)
    const snapshot = field.snapshot()
    assert.equal(Object.values(snapshot).filter(v=>typeof v==='object').length,1)
    assert.ok(snapshot.level.byteLength < 50000)
    const copy = new BurnField(source,'paper',7,etch).restore(snapshot)
    assert.deepEqual(render(field),render(copy))
    const ctx = {putImageData(){}}
    copy.paint(ctx)
    assert.equal(copy.surfaceChange,true)
    copy.paint(ctx)
    assert.equal(copy.surfaceChange,false)
    field.step(.012,145,178,1)
    copy.step(.012,145,178,1)
    copy.paint(ctx)
    assert.equal(copy.surfaceChange,true)
    hold(field,1,145,178)
    hold(copy,1,145,178)
    assert.deepEqual(field.snapshot(),copy.snapshot())
    assert.deepEqual(render(field),render(copy))
    assert.notDeepEqual(field.level,snapshot.level)
    if (etch) assert.equal(copy.charAt(145,178),0)
  }
})
