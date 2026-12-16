import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Ash} from '../src/games/sun/ash.js'
import {BurnField} from '../src/games/sun/fire.js'

test('brushing moves only loose residue and respects the underlying material', () => {
  for(const material of ['paper','wood','wax']) {
    const surface = {data:new Uint8ClampedArray(420*420*4).fill(220)}
    const f = new BurnField(surface,material,53)
    const ash = new Ash(material)
    assert.equal(ash.sweep(f,110,210,300,210),0)
    assert.ok(!ash.mask)
    for(let i=0;i<16;i++) f.step(.25,210,210,1)
    f.step(1,210,210,0)
    assert.ok(f.charAt(210,210)>.5)
    const n = ash.sweep(f,120,210,296,210)
    if(material==='wax') {assert.equal(n,0);continue}
    assert.ok(n>0 && ash.bits.length>0)
    let output
    ash.apply(surface,{
      createImageData:()=>({data:surface.data.slice()}),
      putImageData:image=>{output=image.data}
    })
    const i = (420*210+210)*4
    assert.equal(output[i+3],material==='paper'?0:220)
    assert.equal(output[3],220)
    assert.equal(surface.data[i+3],220)
    for(let j=0;j<120;j++) ash.step(.025)
    assert.equal(ash.bits.length,0)
  }
})
