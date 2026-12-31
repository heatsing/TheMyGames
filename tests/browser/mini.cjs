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
  // Check the OS handoff without actually sharing anything or touching the clipboard.
  await page.addInitScript(()=>{
    window.shared=[]
    Object.defineProperty(navigator,'canShare',{value:data=>!!data.files?.length})
    Object.defineProperty(navigator,'share',{value:async data=>{
      const f=data.files[0]
      window.shared.push([f.type,f.size])
    }})
  })
  const press=selector=>mobile?page.tap(selector):page.click(selector)
  const canvas=page.locator('#mini-canvas')
  const cdp=mobile?await page.context().newCDPSession(page):null
  async function swipe(ax,ay,bx,by){
    const rect=await canvas.boundingBox()
    const x=n=>rect.x+rect.width*n,y=n=>rect.y+rect.height*n
    if(mobile){
      // CDP can batch drag points and the next tap in the same frame.
      const touch=async(type,points)=>{
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points})
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())))
      }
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
  const at=async(x,y)=>{
    const box=await canvas.boundingBox()
    const position={x:x*box.width,y:y*box.height}
    if(mobile)await canvas.tap({position})
    else await canvas.click({position})
  }
  for(let id=17;id<=32;id++){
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
    await page.evaluate(()=>document.fonts.ready)
    if(id===19){
      await swipe(.1,.59,.86,.69)
      await page.waitForSelector('#mini-app[data-state="over"] #mini-extra')
      const best=await page.textContent('#mini-best')
      assert.match(best,/Score [0-9]+/)
      await press('#mini-extra')
      assert.equal(await page.textContent('#mini-controls'),'Skip replay')
      await page.waitForSelector('#mini-app[data-state="over"] #mini-extra')
      assert.equal(await page.textContent('#mini-best'),best)
      assert.equal(await page.evaluate(()=>window.read('mini-19-recent').length),1)
      await press('#mini-go')
      assert.equal(await page.textContent('#mini-score'),'5/5')
    }else if(id===23){
      await swipe(.78,.45,.78,.45)
      assert.equal(await page.textContent('#mini-score'),'4 kg')
      await press('#mini-controls button:first-child')
      await page.keyboard.down('ArrowRight')
      await page.waitForFunction(()=>document.querySelector('#mini-hint').textContent.includes('to catch'))
      await page.waitForSelector('#mini-app[data-state="over"] #mini-extra')
      await page.keyboard.up('ArrowRight')
      await press('#mini-extra')
      assert.equal(await page.textContent('#mini-score'),'4 kg')
      assert.match(await page.textContent('#mini-hint'),/2 kg heavier on the right/)
      await press('#mini-controls button:nth-child(2)')
      assert.equal(await page.textContent('#mini-score'),'2 kg')
    }else if(id===21){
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
        if(round===1){
          assert.match(await page.textContent('#mini-hint'),/film held/)
          const score=await page.textContent('#mini-score')
          await press('#mini-controls button:nth-child(2)')
          assert.match(await page.textContent('#mini-hint'),/last pull/)
          await swipe(.5,.61,.5,.61-(mobile ? .31 : .277)*.21)
          await page.waitForSelector('#mini-controls button')
          assert.equal(await page.textContent('#mini-score'),score)
          assert.equal(await page.locator('#mini-controls button').count(),1)
        }
        if(round===2)assert.match(await page.textContent('#mini-hint'),/Too hard/)
        await press('#mini-controls button')
      }
      await page.waitForSelector('#mini-app[data-state="over"] #mini-go')
      assert.match(await page.textContent('#mini-best'),/Score [1-9]/)
      assert.ok(await page.isVisible('#mini-next'))
      assert.ok((await page.textContent('#mini-next')).includes(byId.get(byId.get(id).nextId).name))
      await press('#mini-go')
      assert.equal(await page.textContent('#mini-score'),'0 pts')
    }else if(id===28){
      const btn=i=>'#mini-controls button:nth-child('+i+')'
      await press(btn(2))
      await press(btn(1))
      await page.waitForFunction(()=>document.querySelector('#mini-controls').textContent==='Start over')
      await swipe(.29,.46,.77,.39)
      await page.waitForFunction(()=>document.querySelector('#mini-controls').textContent.includes('Save PNG'))
      assert.equal(await page.textContent('#mini-score'),'#1')
      const [dl]=await Promise.all([page.waitForEvent('download'),press(btn(2))])
      assert.equal(dl.suggestedFilename(),'copy-cat-1.png')
      const bytes=await require('node:fs/promises').readFile(await dl.path())
      assert.equal(bytes.subarray(1,4).toString(),'PNG')
      assert.ok(bytes.length>5000&&bytes.readUInt32BE(16)>=900)
      await page.waitForFunction(()=>document.querySelector('#mini-hint').textContent.startsWith('PNG ready.'))
      await press(btn(3))
      await page.waitForFunction(()=>window.shared.length===1)
      const [type,size]=await page.evaluate(()=>window.shared[0])
      assert.equal(type,'image/png')
      assert.equal(size,bytes.length)
      await press(btn(4))
      assert.match(await page.textContent('#mini-hint'),/remix/)
      const [remix]=await Promise.all([page.waitForEvent('download'),press(btn(2))])
      assert.notDeepEqual(await require('node:fs/promises').readFile(await remix.path()),bytes)
      assert.equal(await page.evaluate(()=>window.read('copy-cat-prints').length),1)
      await press(btn(1))
      await press(btn(3))
      assert.equal(await page.textContent('#mini-score'),'#1')
      await press('#mini-mute')
      await page.reload()
      await canvas.waitFor()
      await page.evaluate(()=>document.fonts.ready)
      assert.equal(await page.textContent(btn(3)),'Prints (1)')
      assert.equal(await page.getAttribute('#mini-mute','title'),'Enable sound')
      await press(btn(3))
      expected.push(id)
      assert.equal(await page.textContent('#mini-score'),'#1')
      const [again]=await Promise.all([page.waitForEvent('download'),press(btn(2))])
      const restored=await require('node:fs/promises').readFile(await again.path())
      assert.equal(again.suggestedFilename(),dl.suggestedFilename())
      assert.deepEqual(restored.subarray(0,24),bytes.subarray(0,24))
      assert.ok(restored.length>5000)
      await press('#mini-mute')
    }else if(id===29){
      const pick=async i=>{
        const [x,y]=mobile?[(63+i%4*118)/480,(537+106*Math.floor(i/4))/700]:[(65+i*110)/900,.9]
        const rect=await canvas.boundingBox()
        const pos={x:rect.width*x,y:rect.height*y}
        if(mobile)await canvas.tap({position:pos})
        else await canvas.click({position:pos})
      }
      const loaded=async n=>{
        await page.locator('#mini-hint').filter({hasText:n+' in the bowl'}).waitFor()
      }
      const run=async verb=>{
        const control=page.getByRole('button',{name:verb,exact:true})
        if(mobile)await control.tap()
        else await control.click()
        await page.locator('#mini-controls button').first().waitFor({state:'detached'})
      }
      await swipe(mobile?63/480:65/900,mobile?537/700:.9,.5,.42)
      await loaded(1)
      await run('Flush')
      await page.locator('#mini-score').getByText('1 / 11',{exact:true}).waitFor()
      await pick(5);await loaded(1);await run('Flush');await run('Plunge')
      await page.waitForFunction(()=>document.querySelector('#mini-controls button')?.textContent==='Flush')
      await pick(0);await loaded(1);await pick(4);await loaded(2);await run('Flush')
      await page.locator('#mini-score').getByText('4 / 11',{exact:true}).waitFor()
      await press('#mini-controls button:nth-child(2)')
      assert.match(await page.textContent('#mini-hint'),/secret/)
      const row=.5+92/(mobile?700:600)
      await swipe(.5,row,.5,row)
      await loaded(2)
      const third='#mini-controls button:nth-child(3)'
      await press(third);await loaded(1)
      await press(third)
      assert.equal(await page.textContent(third),'Last mix')
      await press(third);await loaded(2)
    }else if(id===30){
      await at(.5,.52)
      await page.getByRole('button',{name:'Next room',exact:true}).waitFor()
      assert.match(await page.textContent('#mini-hint'),/Meeting adjourned/)
      await press('#mini-controls button:first-child')
      assert.equal(await page.textContent('#mini-score'),'2/5')
    }else if(id===31){
      await press('#mini-controls button')
      await page.getByRole('button',{name:'Slow replay',exact:true}).waitFor()
      await at(mobile?.20:.26,mobile?.24:.25)
      await page.getByRole('button',{name:'Next floor',exact:true}).waitFor()
      assert.match(await page.textContent('#mini-hint'),/^(Got it|Oops)!/)
    }else if(id===32){
      await at(mobile?1/6:1/12,.35)
      await press('#mini-controls button')
      await page.waitForSelector('#mini-app[data-state="over"] #mini-extra',{timeout:30000})
      assert.match(await page.textContent('#mini-best'),/Score [1-9]/)
      assert.equal(await page.textContent('#mini-extra'),'Same shoppers')
      await press('#mini-review summary')
      assert.equal(await page.locator('#mini-review span').count(),6)
      await press('#mini-review summary')
      await press('#mini-extra')
      assert.equal(await page.textContent('#mini-score'),'')
    }else await press('#mini-canvas')
    expected.push(id)
    await press('#mini-restart')
    await page.waitForSelector('#mini-app[data-state="live"] canvas')
    if(id===29)assert.equal(await page.textContent('#mini-score'),'4 / 11')
    await press('#mini-canvas')
    assert.deepEqual(plays,expected,name)
    assert.deepEqual(errors,[])
  }
  await page.close()
  console.log('Sixteen games passed in '+(mobile?'mobile touch':'desktop mouse')+' mode, including yawns, elevator clues, checkout, slow-motion replay, grocery retry, scoring, scanned PNG download, file sharing, flush secrets, pause, restart and launch counts')
}

async function run(){
  const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
  try{await check(browser,false);await check(browser,true)}
  finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
