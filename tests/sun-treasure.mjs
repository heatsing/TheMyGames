import test from 'node:test'
import assert from 'node:assert/strict'
import {items} from '../src/games/sun/items.js'
import {Ash} from '../src/games/sun/ash.js'
import {BurnField} from '../src/games/sun/fire.js'
import {Treasure,charmIds} from '../src/games/sun/treasure.js'
import {charmNames} from '../src/games/sun/charms.js'

test('charms are hidden only under brushable thin surfaces, one per item',()=>{
  assert.deepEqual(charmIds,items.flatMap(({material},i)=>new Ash(material).thin ? [i] : []))
  assert.equal(new Set(charmIds.map(i=>charmNames[i])).size,9)
})

test('the glint needs a local brush stroke, not just heat or unrelated dust',()=>{
  for(const index of charmIds) {
    const {material}=items[index]
    const token=new Treasure(index)
    const {x,y}=token
    const ash=new Ash(material)
    const field=new BurnField({data:new Uint8ClampedArray(420*420*4).fill(255)},material,26)
    assert.equal(token.collect(ash),false)
    for (let i=0;i<24;i++) field.step(.2,x,y,1)
    field.step(1,x,y,0)
    ash.sweep(field,x-50,y-50,x+50,y-50)
    assert.equal(token.collect(ash),false)
    ash.sweep(field,x-55,y,x+55,y)
    assert.equal(token.collect(ash),true,material)
    assert.equal(token.collect(ash),false)
  }
})
