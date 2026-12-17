// After npm run build, run with Playwright Core and Chrome as for sun.cjs.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')

async function play(browser,site,mobile) {
  const page = await browser.newPage(mobile ? {
    viewport:{width:375,height:760},hasTouch:true,isMobile:true
  } : {viewport:{width:1280,height:800}})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  await page.exposeFunction('unexpectedMediaRequest',()=>errors.push('Requested media access'))
  await page.addInitScript(()=>{
    if(navigator.mediaDevices) navigator.mediaDevices.getUserMedia = window.unexpectedMediaRequest
  })
  page.setDefaultTimeout(5000)
  await page.clock.install()
  const path = '/games/extreme-balloon/'
  let game = page
  if(mobile) await page.goto(site+path)
  else {
    await page.goto(site)
    await page.locator('article[data-id="10"] a').click()
    game = page.frameLocator('iframe[title="Game player"]')
  }
  const state = value=>game.locator('#puff-game[data-state="'+value+'"]').waitFor()
  const score = async id=>{
    const node = game.locator(id)
    await node.waitFor()
    const text = (await node.innerText()).trim().replaceAll(',','')
    assert.match(text,/^\d+$/)
    return Number(text)
  }
  async function quiet() {
    assert.equal(await game.locator('#points:visible,#best:visible').count(),0)
    assert.doesNotMatch(await game.locator('#puff-game').innerText(),/\d|%|\b(hold|release|press|drag|pull|swipe|tap|points|best)\b/i)
  }
  const cdp = mobile && await page.context().newCDPSession(page)
  const touch = (type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const handle = ()=>game.locator('#pump-handle').boundingBox()
  const release = (cancel=false)=>mobile?touch(cancel?'touchCancel':'touchEnd'):page.mouse.up()
  const click = id=>mobile?game.locator(id).tap():game.locator(id).click()
  async function grab() {
    const box = await handle()
    const x = box.x+box.width/2, top = box.y+box.height/2
    const h = page.viewportSize().height, bottom = Math.min(top+h*.45,h-2)
    if(mobile) await touch('touchStart',{x,y:top})
    else {
      await page.mouse.move(x,top)
      await page.mouse.down()
    }
    return down=>{
      const y = down?bottom:top
      return mobile?touch('touchMove',{x,y}):page.mouse.move(x,y)
    }
  }

  await state('ready')
  await quiet()
  const initial = await handle()
  let move = await grab()
  await page.clock.fastForward(12000)
  await state('ready') // Holding still must never pump air.
  await move(true)
  await state('playing')
  await release(mobile) // A cancelled touch should leave the handle where it stopped.
  await page.clock.fastForward(12000)
  await state('playing')
  assert.ok((await handle()).y>initial.y+10,'handle returned without an upstroke')
  await quiet()
  if(mobile) await click('#bank')
  else await page.keyboard.press('Enter')
  await state('banked')
  const saved = await score('#points')
  assert.ok(saved>0 && saved<10000)
  assert.equal(await score('#best'),saved)
  await click('#again')
  await state('ready')
  await quiet()
  if(!mobile) {
    await click('#lobby')
    await page.locator('iframe[title="Game player"]').waitFor({state:'detached'})
    game = page
    await page.goto(site+path)
  } else await page.reload()

  // Do not let go between strokes. The final release must not dismiss the result.
  await state('ready')
  move = await grab()
  for(let i=0;i<26;i++) {
    await move(true)
    if(await game.locator('#puff-game').getAttribute('data-state')==='popped') break
    await move(false)
  }
  await release()
  await state('popped')
  assert.equal(await score('#points'),0)
  assert.equal(await score('#best'),saved)
  if(!mobile) {
    await click('#again')
    await state('ready')
    await page.keyboard.press('ArrowDown')
    await state('playing')
    await page.keyboard.press('ArrowUp')
    await page.keyboard.press('Enter')
    await state('banked')
    assert.ok(await score('#points')>0)
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log('Extreme Balloon passed:',mobile?'touch and cancellation':'lobby, mouse and keyboard','+ manual strokes, bank, replay, pop and saved best')
}

async function verify() {
  const {preview} = await import('astro')
  const server = await preview({server:{host:'127.0.0.1',port:0},logLevel:'silent'})
  let browser
  try {
    const site = 'http://127.0.0.1:'+server.server.address().port
    browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
    await play(browser,site,false)
    await play(browser,site,true)
  } finally {
    await browser?.close()
    await server.stop()
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1})
