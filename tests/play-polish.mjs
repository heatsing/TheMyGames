import {test} from 'node:test'
import assert from 'node:assert/strict'
import {recordResult,resultText} from '../src/games/mini/results.js'
import {restoreMix} from '../src/games/flush/logic.js'
import {soundEnabled,saveSound} from '../src/games/sound.js'

test('an explicit mute or unmute follows you between games and legacy settings survive until then',()=>{
  const data=new Map()
  globalThis.window={read:k=>data.get(k)??[],save:(k,v)=>data.set(k,v)}
  try{
    assert.equal(soundEnabled(false),false)
    assert.equal(soundEnabled(true),true)
    saveSound(false)
    assert.equal(soundEnabled(true),false)
    saveSound(true)
    assert.equal(soundEnabled(false),true)
  }finally{delete globalThis.window}
})
test('a score keeps only the last five finishes without dropping an older record',()=>{
  const first=recordResult(0,[],[])
  assert.deepEqual(first,{points:0,best:0,record:false,delta:null,recent:[0]})
  const recent=Object.freeze([0,50,5,45,23,12])
  assert.deepEqual(recordResult(10,70,recent),{points:10,best:70,record:false,delta:-2,recent:[5,45,23,12,10]})
  assert.equal(recordResult(80,70,recent).record,true)
})
test('malformed history is ignored and unscored results never create a score',()=>{
  assert.deepEqual(recordResult(4,{},[0,'no',-1,Infinity,null]).recent,[0,4])
  assert.equal(recordResult(NaN,5,[0]),null)
  const url='https://themygames.com/games/claw-master/'
  assert.equal(resultText('Claw Master','Great!','One bear.',recordResult(100,300,[]),url),'Claw Master · Score 100 — Great! One bear. '+url)
  assert.equal(resultText('Claw Master','Great!','One bear.',null,url),'Claw Master — Great! One bear. '+url)
})
test('flush remembers duplicates in the last mix and ignores invalid or oversized saves',()=>{
  assert.deepEqual(restoreMix([0,0,0]),[0,0,0])
  for(const data of [undefined,{},[9],[1.2],[-1,2],['5'],[1,2,3,4,5,6,7]])assert.deepEqual(restoreMix(data),[])
})
