import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {sizes,grade} from '../src/games/smile/logic.js'
import {readChallenge,inviteText,inviteURL,shareLinks} from '../src/games/smile/challenge.js'
import {filePayload,copyPhoto,sharePhoto,preparePhoto,releasePhoto} from '../src/games/smile/snapshot.js'

const dog=grade([...Array(7).fill(null),{pose:'dog',miss:true}])

test('every score round-trips through all three invitation URLs',()=>{
  const origins={telegram:'https://t.me/share/url',whatsapp:'https://wa.me/',x:'https://x.com/intent/tweet'}
  for(const [level,total] of sizes.entries()){
    for(let smiles=0;smiles<=total;smiles++){
      const score=grade(Array.from({length:total},(_,i)=>i<smiles?null:{pose:'blink',miss:true}))
      const links=shareLinks(score)
      assert.equal(Object.keys(links).length,3)
      for(const [service,href] of Object.entries(links)){
        const url=new URL(href)
        assert.equal(url.origin+url.pathname,origins[service])
        const q=url.searchParams
        const target=inviteURL(score,service)
        if(service==='whatsapp')assert.equal(q.get('text'),inviteText(score)+' '+target)
        else{
          assert.equal(q.get('text'),inviteText(score))
          assert.equal(q.get('url'),target)
        }
        const result=new URL(target)
        assert.equal(result.origin+result.pathname,'https://themygames.com/games/smile-please/')
        assert.equal(result.searchParams.get('utm_source'),service)
        assert.equal(result.searchParams.get('utm_medium'),'social')
        assert.equal(result.searchParams.get('utm_campaign'),'smile_please')
        assert.deepEqual(readChallenge(result.search),{level,smiles,total})
      }
    }
  }
})
test('invalid groups, malformed scores and repeated targets never set a challenge',()=>{
  for(const val of ['', '9-8','0-0','2-9','2.2-8','-1-8','1-08','01-8','0-30&sp=2-5','3-5%0a','<bad>','2-999'])
    assert.equal(readChallenge('?sp='+val),null)
  assert.equal(readChallenge('?utm_source=photo'),null)
  assert.deepEqual(readChallenge('?sp=7-8&level=8&complete=true'),{smiles:7,total:8,level:2})
  assert.match(inviteText(dog),/7\/8.+dog.+all 8/)
  assert.match(inviteText(grade(Array(30).fill(null))),/30\/30.+match/i)
})
test('one PNG is shared, copied and released; a late encode cannot replace it',async()=>{
  const shot={name:'test.png',score:dog,photo:{width:1800,toBlob(done){done(new Blob(['png'],{type:'image/png'}))}}}
  let called=0
  preparePhoto(shot,()=>false,()=>called++)
  assert.equal(called,0)
  assert.equal(shot.url,undefined)
  preparePhoto(shot,()=>true,()=>called++)
  assert.equal(called,1)
  assert.equal(shot.file.type,'image/png')
  assert.equal(await shot.file.text(),await shot.blob.text())
  let seen
  const prior=Object.getOwnPropertyDescriptor(globalThis,'navigator')
  const old=Object.getOwnPropertyDescriptor(globalThis,'ClipboardItem')
  try{
    const nav={share:data=>{seen=data},canShare:()=>true,clipboard:{write:items=>{seen=items}}}
    Object.defineProperty(globalThis,'navigator',{configurable:true,value:nav})
    Object.defineProperty(globalThis,'ClipboardItem',{configurable:true,value:class{constructor(data){this.data=data}}})
    shot.payload=filePayload(shot)
    await sharePhoto(shot)
    assert.equal(seen.files[0],shot.file)
    assert.equal(seen.url,inviteURL(dog,'native'))
    assert.equal(seen.text,inviteText(dog))
    await copyPhoto(shot)
    assert.equal(seen[0].data['image/png'],shot.blob)
    nav.canShare=data=>!data.text
    assert.deepEqual(filePayload(shot),{files:[shot.file]})
    nav.canShare=()=>false
    assert.equal(filePayload(shot),null)
    nav.canShare=undefined
    assert.equal(filePayload(shot),null)
    releasePhoto(shot)
    assert.equal(shot.url,null)
    assert.equal(shot.photo.width,0)
  }finally{
    if(prior)Object.defineProperty(globalThis,'navigator',prior)
    else delete globalThis.navigator
    if(old)Object.defineProperty(globalThis,'ClipboardItem',old)
    else delete globalThis.ClipboardItem
  }
})
test('the game cover is a lightweight JPEG; check the generated head after build',()=>{
  const jpg=readFileSync('public/smile-please-v1.jpg')
  assert.equal(jpg.readUInt16BE(0),0xffd8)
  assert.ok(jpg.length<600000)
  if(!existsSync('dist'))return
  const head=readFileSync('dist/games/smile-please/index.html','utf8').split('</head>')[0]
  for(const [key,value] of Object.entries({
    'og:url':'https://themygames.com/games/smile-please/',
    'og:image':'https://themygames.com/smile-please-v1.jpg',
    'og:image:width':'1200','og:image:height':'630',
    'twitter:card':'summary_large_image','twitter:image':'https://themygames.com/smile-please-v1.jpg'
  })){
    assert.equal(head.split('"'+key+'"').length,2,key)
    assert.ok(head.includes('"'+key+'" content="'+value+'"'),key)
  }
  assert.ok(!readFileSync('dist/games/angry-chicken/index.html','utf8').includes('smile-please-v1.jpg'))
})
