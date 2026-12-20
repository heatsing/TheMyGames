import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {games, categories, playerBase} from '../src/catalog.mjs'

const el = (extra={})=>({
  dataset:{}, setAttribute(key,v){this[key]=v},
  ...extra
})
// Simulate returning players with activity for the retired game.
const stored = {likes: [4,7], recent: [6,4,1,5], counts: [1,8,0,0,25,2,3]}
const buttons = new Map()
const labels = new Map()
const cards = games.map(({i,cat,name,desc})=>{
  const label = el({dataset:{start:String(playerBase)},span:{textContent:'1,000 players'},querySelector(){return this.span}})
  const button = el()
  labels.set(i,label)
  buttons.set(i,button)
  return el({
    dataset:{id:String(i),cat,search:desc},
    querySelector(key){return {'button':button,'h2':{textContent:name},'.players':label}[key]}
  })
})
const els=Object.fromEntries(['input','select','#fav','#recent','#heading','#empty','#empty p','#empty button','#surprise'].map(k=>[k,el()]))
const filters=categories.map(c=>el({dataset:{c}}))
let display=[]
els['.cards']={append(card){display.push(Number(card.dataset.id))}}
els.input.value=''
els.select.selectedIndex=0
const doc={
  querySelector:s=>els[s],
  querySelectorAll:s=>s==='article'?cards:filters,
  addEventListener(){}
}
const context=vm.createContext({
  document:doc,window:{addEventListener(){}},
  read:key=>stored[key], save:(key,v)=>{stored[key]=v}
})
vm.runInContext(readFileSync('dist/home.js','utf8'),context)
const visible=()=>{display=[];vm.runInContext('show()',context);return display}
assert.deepEqual(visible(),games.map(game=>game.i))
els['#fav'].onclick()
assert.deepEqual(visible(),[7])
buttons.get(7).onclick()
assert.deepEqual(visible(),[])
buttons.get(3).onclick()
assert.deepEqual(visible(),[3])
els['#recent'].onclick()
assert.deepEqual(visible(),[6,1,5])
els['#recent'].onclick()
els.select.selectedIndex=1
assert.deepEqual(visible().slice(0,3),[1,6,5])
for(const query of ['food delivery rush','food delivery simulator','dinner dash','scooter']){
  els.input.value=query
  assert.deepEqual(visible(),[1],query)
}
els.input.value='magnifying glass'
assert.deepEqual(visible(),[9])
for(const [query,id] of [["don't spill",11],["don’t spill",11],['automatic door',12],['unplug it',13],
  ["don't wake him",14],['don’t wake him',14],['midnight snack',14],['extreme balloon',10],
  ['angry chicken',15],['slingshot',15]]){
  els.input.value=query
  assert.deepEqual(visible(),[id],query)
}
els.input.value='the interview'
assert.deepEqual(visible(),[])
els.input.value='aquarium'
assert.deepEqual(visible(),[8])
els.input.value=''
filters.find(f=>f.dataset.c==='Puzzle').onclick()
// Filtering preserves the current sort. This player has played 1% Battery
// twice and has no history for Unplug It. Check both sort modes.
const puzzles=games.filter(g=>g.cat==='Puzzle').map(g=>g.i)
assert.deepEqual(visible(),[...puzzles].sort((a,b)=>(stored.counts[b]||0)-(stored.counts[a]||0)))
els.select.selectedIndex=0
assert.deepEqual(visible(),puzzles)
const update = vm.runInContext('updateCounts',context)
for (const {i} of games) assert.equal(labels.get(i).span.textContent,'1,000 players')
update({0:1, 7:2345})
assert.equal(labels.get(0).span.textContent,'1,001 players')
assert.equal(labels.get(7).span.textContent,'3,345 players')
update({0:0, 7:2345, 3:-5, 5:'5', 10:1.3, 4:100})
assert.equal(labels.get(0).span.textContent,'1,001 players')
assert.equal(labels.get(7).span.textContent,'3,345 players')
for (const {i} of games) if(i!==0&&i!==7)assert.equal(labels.get(i).span.textContent,'1,000 players')
console.log('Search, categories, favorites, history, personal sorting and player totals passed')
