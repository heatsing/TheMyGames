import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {webcrypto} from 'node:crypto'

const script=['plays','player'].map(name=>readFileSync('dist/'+name+'.js','utf8')).join('\n')
const turn=()=>new Promise(resolve=>setImmediate(resolve))
function openGame(id,storage,posts,{embedded=false,referrer='',type='navigate',failFirst=false}={}){
 const stage={dataset:{i:String(id),mode:'arcade'},querySelector(){return {replaceChildren(){},insertBefore(){}}}}
 const noop=()=>{}
 const window={addEventListener:noop,frameElement:embedded?{title:'Game player'}:null}
 const document={
  referrer,body:{classList:{add:noop}},
  addEventListener:noop,querySelectorAll:()=>[],
  querySelector:s=>s==='.stage'?stage:s==='dialog[open]'?null:{
   insertBefore:noop,replaceChildren:noop,remove:noop
  }
 }
 vm.runInNewContext(script,{
  window,parent:embedded?{document,history:{state:{player:true}}}:window,document,
  navigator:{},crypto:webcrypto,location:{origin:'https://themygames.com'},
  performance:{getEntriesByType:()=>[{type}]},setTimeout:fn=>fn(),
  read:k=>storage.get(k)??[],save:(k,v)=>storage.set(k,v),
  fetch:async(url,opts)=>{
   posts.push({url,...JSON.parse(opts.body)})
   if(failFirst&&posts.length===1)throw Error('Lost reply')
   return Response.json({counts:{[id]:1}})
  }
 })
 return window.markPlayed
}

test('direct visits count again even for an existing browser, but only once per launch',async()=>{
 const storage=new Map([['played-v1-15',true]]),posts=[]
 const play=openGame(15,storage,posts)
 assert.equal(posts.length,0)
 play();play()
 openGame(15,storage,posts)()
 openGame(0,storage,posts)()
 await turn()
 assert.deepEqual(posts.map(p=>p.id),[15,15,0])
 assert.equal(new Set(posts.map(p=>p.token)).size,3)
 assert.equal(storage.get('counts')[15],2)
 assert.deepEqual([...storage.get('recent')],[0,15])
})

test('the lobby owns iframe launches and standalone site links count before input',()=>{
 const storage=new Map(),posts=[],referrer='https://themygames.com/'
 openGame(15,storage,posts,{embedded:true,referrer})()
 openGame(15,storage,posts,{referrer,type:'reload'})
 assert.equal(posts.length,0)
 const play=openGame(15,storage,posts,{referrer})
 assert.equal(posts.length,1)
 play()
 assert.equal(posts.length,1)
})

test('a lost response retries the same token without consuming the next click',async()=>{
 const storage=new Map(),posts=[]
 openGame(0,storage,posts,{failFirst:true})()
 await turn()
 assert.equal(posts.length,2)
 assert.match(posts[0].token,/^[0-9a-f]{32}$/)
 assert.deepEqual(posts[0],posts[1])
 openGame(0,storage,posts)()
 assert.equal(posts.length,3)
 assert.notEqual(posts[1].token,posts[2].token)
})
