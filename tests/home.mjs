import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {webcrypto} from 'node:crypto'
import {games, categories, playerBase} from '../src/catalog.mjs'

const el = (extra={})=>({
  dataset:{}, setAttribute(key,v){this[key]=v},
  ...extra
})
// Simulate returning players with activity for the retired game.
const stored = {likes: [4,7], recent: [6,4,1,5], counts: [1,8,0,0,25,2,3]}
const buttons = new Map()
const labels = new Map()
const handlers={},posts=[]
const listen=(type,fn)=>{handlers[type]=fn}
const cards = games.map(({i,cat,name,desc,url})=>{
  const label = el({dataset:{start:String(playerBase)},span:{textContent:'1,000 plays'},querySelector(){return this.span}})
  const button = el()
  labels.set(i,label)
  buttons.set(i,button)
  const link={pathname:url,closest:()=>card,click:()=>handlers.click({target:{closest:()=>link},preventDefault(){}})}
  const card=el({
    dataset:{id:String(i),cat,search:desc},
    querySelector(key){return {'button':button,'h2':{textContent:name},'.players':label,'a':link}[key]}
  })
  return card
})
const els=Object.fromEntries(['input','select','#fav','#recent','#heading','#empty','#empty p','#empty button','#surprise'].map(k=>[k,el()]))
const filters=categories.map(c=>el({dataset:{c}}))
let display=[]
els['.cards']={append(card){display.push(Number(card.dataset.id))}}
els.input.value=''
els.select.selectedIndex=0
let frame
const doc={
  documentElement:{style:{}},body:{append(el){frame=el}},
  createElement:()=>({contentWindow:{},focus(){},remove(){}}),
  querySelector:s=>els[s],
  querySelectorAll:s=>s==='article'?cards:filters,
  addEventListener:listen
}
const context=vm.createContext({
  document:doc,window:{addEventListener:listen},crypto:webcrypto,
  history:{pushState(){},replaceState(){}},location:{origin:'https://themygames.com'},
  fetch:async(url,opts)=>{
    const post=JSON.parse(opts.body)
    posts.push(post)
    return Response.json({counts:{[post.id]:posts.filter(p=>p.id===post.id).length}})
  },
  read:key=>stored[key], save:(key,v)=>{stored[key]=v}
})
for(const name of ['plays','home'])vm.runInContext(readFileSync('dist/'+name+'.js','utf8'),context)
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
  ['angry chicken',15],['slingshot',15],['smile, please!',16],['family photo',16],
  ['just a trim',17],["it'll fit",18],['tablecloth',19],['move the couch',20],['50/50',21],
  ['walk me',22],['one trip only',23],['save the egg',24],['mosquito hunt',25],['claw master',26],['straw trouble',27],
  ['pass-the-yawn',30],['chain reaction',30],['who farted?',31],['elevator detective',31],
  ['wrong-line-again',32],['checkout',32],['grocery queue',32],
  ['copycat',28],['CoPy-CaT',28],['copy cat',28],['dontwakehim',14],['itll-fit',18],['photocopier',28],['will it flush',29],['toilet',29]]){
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
for (const {i} of games) assert.equal(labels.get(i).span.textContent,'1,000 plays')
update({0:1, 7:2345})
assert.equal(labels.get(0).span.textContent,'1,001 plays')
assert.equal(labels.get(7).span.textContent,'3,345 plays')
update({0:0, 7:2345, 3:-5, 5:'5', 10:1.3, 4:100})
assert.equal(labels.get(0).span.textContent,'1,001 plays')
assert.equal(labels.get(7).span.textContent,'3,345 plays')
for (const {i} of games) if(i!==0&&i!==7)assert.equal(labels.get(i).span.textContent,'1,000 plays')
assert.equal(posts.length,0)
for(const card of cards){
  card.querySelector('a').click()
  card.querySelector('a').click()
}
assert.deepEqual(posts.map(p=>p.id),games.flatMap(({i})=>[i,i]))
assert.equal(new Set(posts.map(p=>p.token)).size,posts.length)
await new Promise(resolve=>setImmediate(resolve))
assert.equal(labels.get(15).span.textContent,'1,002 plays')
const next={origin:context.location.origin,source:frame.contentWindow,data:{game:games[0].url}}
handlers.message(next)
handlers.message(next) // A late message from the previous frame must not launch a second game.
handlers.popstate({state:{player:true}})
assert.equal(posts.length,games.length*2+1)
assert.equal(posts.at(-1).id,games[0].i)
els['#surprise'].onclick()
assert.equal(posts.length,games.length*2+2)
assert.notEqual(posts.at(-1).id,games[0].i)
filters.find(f=>f.dataset.c==='All').onclick()
els.input.value='will-it-flush'
els.input.oninput()
els.input.onkeydown({key:'Enter',preventDefault(){}})
assert.equal(posts.at(-1).id,29)
els.input.onkeydown({key:'Escape'})
assert.equal(els.input.value,'')
console.log('Search, categories, favorites, history, personal sorting and repeat launches passed')
