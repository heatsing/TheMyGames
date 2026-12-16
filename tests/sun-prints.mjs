import test from 'node:test'
import assert from 'node:assert/strict'
import {items} from '../src/games/sun/items.js'
import {PrintGuide} from '../src/games/sun/prints.js'

const source = {data:new Uint8ClampedArray(420*420*4).fill(255)}

test('every object has a different trace with equal rewards for either direction', () => {
  const names = new Set()
  for (let i=0; i<items.length; i++) {
    const guide = new PrintGuide(i,source)
    names.add(guide.name)
    assert.equal(guide.score,0)
    for (const [x,y] of guide.points) {
      assert.ok(x>12 && x<408 && y>12 && y<408)
      guide.stroke(x,y)
    }
    guide.lift()
    assert.equal(guide.score,100,guide.name)
    assert.equal(guide.coverage,1)
    assert.equal(guide.complete,true)
    guide.draw(null) // Completed designs must not paint over the finished piece.

    const reverse = new PrintGuide(i,source)
    for (const point of guide.points.toReversed()) reverse.stroke(...point)
    reverse.lift()
    assert.equal(reverse.score,100)
  }
  assert.equal(names.size,items.length)
})

test('a slightly uneven touch stroke works, but scribbling over the surface does not', () => {
  for (let i=0; i<items.length; i++) {
    const guide = new PrintGuide(i,source)
    for (let j=0; j<guide.points.length; j+=4) {
      const [x,y] = guide.points[j]
      guide.stroke(x+Math.sin(j/11)*11,y+Math.cos(j/7)*11)
    }
    guide.lift()
    assert.ok(guide.complete,guide.name)
    assert.ok(guide.score<100)
  }
  const scribble = new PrintGuide(0,source)
  for (let y=140; y<=340; y+=10) {
    scribble.stroke(88,y)
    scribble.stroke(321,y)
    scribble.lift()
  }
  assert.equal(scribble.coverage,1)
  assert.equal(scribble.complete,false)
})

test('holding still does not accumulate points and lifting does not bridge gaps', () => {
  const guide = new PrintGuide(5,source)
  guide.stroke(72,286)
  const score = guide.score
  for (let i=0; i<100; i++) guide.stroke(72,286)
  assert.equal(guide.score,score)
  guide.lift()
  guide.stroke(341,286)
  const separate = guide.score
  guide.stroke(72,286)
  assert.ok(guide.score>separate+20)
  const transparent = new PrintGuide(5,{data:new Uint8ClampedArray(420*420*4)})
  for (const point of guide.points) transparent.stroke(...point)
  assert.equal(transparent.score,0)
})
