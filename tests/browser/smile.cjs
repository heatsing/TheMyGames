// Chrome runs the built game. Only OS integrations and the play counter are mocked.
const {chromium}=require('playwright-core')
const {resolve,sep}=require('node:path')
const {readFile}=require('node:fs/promises')
const assert=require('node:assert/strict')

const dist=resolve('dist')
const origin='https://smile.test'
async function check(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:1280,height:800}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors=[],plays=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route(/^https?:\/\//,route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/players.php'){
      if(req.method()==='POST')plays.push(req.postDataJSON().id)
      return route.fulfill({json:{counts:{}}})
    }
    const file=resolve(dist,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))
    if(!file.startsWith(dist+sep))return route.abort()
    return route.fulfill({path:file})
  })
  await page.addInitScript(mobile=>{
    localStorage.setItem('tmg-smile-completed','1')
    localStorage.setItem('tmg-smile-muted','true')
    const out=window.out={images:[],texts:[],shares:[],taps:[]}
    document.addEventListener('click',e=>out.taps.push(e.target.closest('button,a')?.id||e.target.tagName),true)
    Object.defineProperty(navigator,'clipboard',{value:{
      async write([item]){out.images.push(await item.getType('image/png'))},
      async writeText(text){out.texts.push(text)}
    }})
    Object.defineProperty(navigator,'canShare',{value:data=>!!data.files?.length})
    Object.defineProperty(navigator,'share',{value:mobile?async data=>{
      out.shares.push(data)
      if(out.cancel)throw new DOMException('Cancelled','AbortError')
    }:undefined})
  },mobile)
  const press=selector=>mobile?page.tap(selector):page.click(selector)
  await page.goto(origin+'/games/smile-please/?sp=7-8&utm_source=copy')
  await page.waitForSelector('#sp-game[data-mode=live][data-level="3"]')
  assert.match(await page.textContent('#sp-guide'),/7\/8/)
  if(mobile)await page.tap('#sp-shutter')
  else await page.keyboard.press('Space')

  const photo=page.locator('#sp-print img')
  await photo.waitFor()
  const dimensions=await photo.evaluate(async img=>{
    await img.decode()
    await document.fonts.ready
    return [img.naturalWidth,img.naturalHeight]
  })
  assert.ok(Math.max(...dimensions)>=1800)
  assert.equal(await page.locator('#sp-buttons .sp-photo-main').getAttribute('id'),mobile?'sp-share':'sp-copy')
  await press('#sp-print')
  await page.waitForSelector('#sp-large[open] img')
  assert.equal(await page.getAttribute('#sp-large img','src'),await photo.getAttribute('src'))
  await press('#sp-large button')
  await press('#sp-copy')
  await page.waitForFunction(()=>window.out.images.length===1)
  const [download]=await Promise.all([page.waitForEvent('download'),press('#sp-save')])
  const png=await readFile(await download.path())
  assert.match(download.suggestedFilename(),/^smile-please-[0-8]-of-8\.png$/)
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],dimensions)
  assert.equal(await page.evaluate(()=>window.out.images[0].size),png.length)
  const words=await page.textContent('#sp-words')
  const inviteButton=await page.locator('#sp-invite').boundingBox()
  assert.ok(inviteButton.y+inviteButton.height<=viewport.height+1,'Invite hidden: '+JSON.stringify(inviteButton))
  await press('#sp-invite')
  const received=await page.evaluate(()=>({texts:window.out.texts,taps:window.out.taps}))
  assert.equal(received.texts.length,1,'Missing invitation: '+JSON.stringify(received))
  const [invite]=received.texts
  assert.equal(invite.split('\n')[0],words,JSON.stringify(received))
  assert.equal(new URL(invite.split('\n')[1]).searchParams.get('utm_source'),'invite')
  await press('#sp-link')
  const link=await page.evaluate(()=>window.out.texts[1])
  assert.match(link,/^https:\/\/themygames\.com\/games\/smile-please\/\?sp=[0-8]-8&/)
  if(mobile){
    await press('#sp-share')
    assert.deepEqual(await page.evaluate(()=>{
      window.out.cancel=true
      const {files:[file],url}=window.out.shares[0]
      return [file.name,file.type,file.size,new URL(url).searchParams.get('sp')]
    }),[download.suggestedFilename(),'image/png',png.length,new URL(link).searchParams.get('sp')])
    await press('#sp-share')
    assert.deepEqual(await page.evaluate(()=>[window.out.shares.length,window.out.images.length,window.out.texts.length]),[2,1,2])
    assert.equal(await page.textContent('#sp-notice'),'')
  }

  // Short screens allow vertical scrolling. Controls still have to be reachable and intact.
  for(const size of [viewport,...(mobile?[{width:320,height:568},{width:568,height:320},{width:844,height:390}]:[])]){
    await page.setViewportSize(size)
    assert.ok(await page.locator('#sp-review').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Horizontal overflow at '+size.width)
    await page.locator('#sp-review').evaluate(el=>{el.scrollTop=0})
    const advance=await page.locator('#sp-advance').boundingBox()
    assert.ok(advance.y+advance.height<=size.height+1,'Retake button not visible at '+size.width)
    const failures=await page.locator('#sp-details :is(button,a):visible').evaluateAll(nodes=>
      nodes.filter(el=>{
        el.scrollIntoView({block:'nearest'})
        const r=el.getBoundingClientRect()
        return r.width<43.9||r.height<43.9||r.left< -1||r.right>innerWidth+1||
          r.top< -1||r.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1
      }).map(el=>[el.id||el.dataset.app,el.clientWidth,el.scrollWidth,el.getBoundingClientRect().toJSON()]))
    assert.deepEqual(failures,[],'Clipped or undersized controls at '+size.width+': '+JSON.stringify(failures))
  }
  await press('#sp-exit')
  await page.waitForSelector('#sp-game[data-mode=live][data-level="2"]')
  assert.equal(new URL(page.url()).searchParams.has('sp'),false)
  assert.equal(await page.evaluate(()=>localStorage.getItem('tmg-smile-completed')),'1')
  await press('#sp-view')
  await photo.waitFor()
  assert.equal(await page.isVisible('#sp-exit'),false)
  assert.deepEqual(plays,[16])
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Smile, Please! '+(mobile?'touch, file share and cancellation':'keyboard and mouse')+
    ', zoom, clipboard, PNG download, invitations, layout and saved progress passed')
}

async function run(){
  const browser=await chromium.launch({channel:'chrome',headless:true})
  try{await check(browser,false);await check(browser,true)}
  finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
