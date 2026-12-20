import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {webcrypto} from 'node:crypto'

const script=readFileSync('dist/player.js','utf8')
const turn=()=>new Promise(resolve=>setImmediate(resolve))
function openGame(id,storage,posts,success=true){
 const stage={dataset:{i:String(id),mode:'arcade'},querySelector(){return {replaceChildren(){},insertBefore(){}}}}
 const noop=()=>{}
 const window={addEventListener:noop}
 const document={
  body:{classList:{add:noop}},
  addEventListener:noop,
  querySelector:s=>s==='.stage'?stage:s==='dialog[open]'?null:{
   insertBefore:noop,replaceChildren:noop,remove:noop
  }
 }
 vm.runInNewContext(script,{
  window,parent:window,document,navigator:{},crypto:webcrypto,
  read:k=>storage.get(k)??[],save:(k,v)=>storage.set(k,v),
  fetch:async(url,opts)=>{
   posts.push({url,...JSON.parse(opts.body)})
   return {ok:success,headers:new Headers({'Content-Type':'application/json'}),json:async()=>({counts:{[id]:1}})}
  }
 })
 return window.markPlayed
}
test('play events count once per browser and game but personal history still tracks sessions',async()=>{
 const storage=new Map(),posts=[]
 const play=openGame(15,storage,posts)
 assert.equal(posts.length,0)
 play();play()
 await turn()
 openGame(15,storage,posts)()
 openGame(0,storage,posts)()
 await turn()
 assert.deepEqual(posts.map(p=>p.id),[15,0])
 assert.notEqual(posts[0].token,posts[1].token)
 assert.equal(storage.get('counts')[15],2)
 assert.deepEqual([...storage.get('recent')],[0,15])
})
test('unacknowledged request uses the same anonymous token next time',async()=>{
 const storage=new Map(),posts=[]
 openGame(0,storage,posts,false)()
 await turn()
 openGame(0,storage,posts)()
 await turn()
 assert.equal(posts.length,2)
 assert.match(posts[0].token,/^[0-9a-f]{32}$/)
 assert.deepEqual(posts[0],posts[1])
 assert.equal(storage.get('played-v1-0'),true)
})
