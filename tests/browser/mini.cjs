// Use the built site so a missing entry, stylesheet or control fails before deployment.
const {chromium}=require('playwright-core')
const {resolve,sep}=require('node:path')
const assert=require('node:assert/strict')
const root=resolve('dist'),origin='https://arcade.test'

async function check(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:1280,height:800}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(20000)
  const errors=[],plays=[]
  page.on('pageerror',e=>errors.push(page.url()+' '+e.message))
  await page.route(/^https?:\/\//,route=>{
    const req=route.request(),url=new URL(req.url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/players.php'){
      if(req.method()==='POST')plays.push(req.postDataJSON().id)
      return route.fulfill({json:{counts:{}}})
    }
    const file=resolve(root,'.'+url.pathname+(url.pathname.endsWith('/')?'index.html':''))
    if(!file.startsWith(root+sep))return route.abort()
    return route.fulfill({path:file})
  })
  const press=selector=>mobile?page.tap(selector):page.click(selector)
  const canvas=page.locator('#mini-canvas')
  const cdp=mobile?await page.context().newCDPSession(page):null
  async function swipe(ax,ay,bx,by){
    const rect=await canvas.boundingBox()
    const x=n=>rect.x+rect.width*n,y=n=>rect.y+rect.height*n
    if(mobile){
      const touch=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
      await touch('touchStart',[{x:x(ax),y:y(ay)}])
      await touch('touchMove',[{x:x((ax+bx)/2),y:y((ay+by)/2)}])
      await touch('touchMove',[{x:x(bx),y:y(by)}])
      await touch('touchEnd',[])
    }else{
      await page.mouse.move(x(ax),y(ay))
      await page.mouse.down()
      await page.mouse.move(x(bx),y(by),{steps:5})
      await page.mouse.up()
    }
  }
  const {byId}=await import('../../src/catalog.mjs')
  const expected=[]
  for(let id=17;id<=27;id++){
    const {name,url}=byId.get(id)
    await page.goto(origin+url)
    await canvas.waitFor()
    assert.equal(await canvas.getAttribute('aria-label'),name)
    const box=await canvas.boundingBox()
    assert.ok(box.width>300&&box.height>300&&box.y>=0&&box.y+box.height<=viewport.height+1,name)
    assert.equal(box.width<box.height,mobile)
    assert.ok((await page.textContent('#mini-hint')).trim(),name)
    await press('#mini-mute')
    assert.equal(await page.getAttribute('#mini-mute','title'),'Enable sound')
    await press('#mini-mute')
    await press('#mini-pause')
    await page.waitForSelector('#mini-app[data-state="paused"] #mini-go')
    assert.deepEqual(plays,expected)
    await press('#mini-go')
    await page.waitForSelector('#mini-app[data-state="live"] canvas')
    if(id===21){
      await swipe(.02,.515,.98,.515)
      await page.waitForSelector('#mini-controls button')
      assert.match(await page.textContent('#mini-score'),/^\d+\.\d+%$/)
    }else if(id===27){
      for(let round=0;round<5;round++){
        await page.waitForSelector('#mini-controls button',{state:'detached'})
        const pull=[.55,.21,1,.55,.72][round]
        await swipe(.5,.61,.5,.61-(mobile ? .31 : .277)*pull)
        await page.waitForSelector('#mini-controls button')
        if(round===0)assert.match(await page.textContent('#mini-hint'),/^Nice!/)
        if(round===1)assert.match(await page.textContent('#mini-hint'),/film held/)
        if(round===2)assert.match(await page.textContent('#mini-hint'),/Too hard/)
        await press('#mini-controls button')
      }
      await page.waitForSelector('#mini-app[data-state="over"] #mini-go')
      assert.match(await page.textContent('#mini-best'),/Score [1-9]/)
      await press('#mini-go')
      assert.equal(await page.textContent('#mini-score'),'0 pts')
    }else await press('#mini-canvas')
    expected.push(id)
    await press('#mini-restart')
    await page.waitForSelector('#mini-app[data-state="live"] canvas')
    await press('#mini-canvas')
    assert.deepEqual(plays,expected,name)
    assert.deepEqual(errors,[])
  }
  await page.close()
  console.log('Eleven games passed in '+(mobile?'mobile touch':'desktop mouse')+' mode, including precision scoring, five seals, pause, mute, restart and launch counts')
}

async function run(){
  const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  try{await check(browser,false);await check(browser,true)}
  finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
