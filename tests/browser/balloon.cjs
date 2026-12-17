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
  const path = '/games/one-more-puff/'
  let game = page
  if(mobile) await page.goto(site+path)
  else {
    await page.goto(site)
    await page.locator('article[data-id="10"] a').click()
    game = page.frameLocator('iframe[title="Game player"]')
  }
  const state = value=>game.locator('#puff-game[data-state="'+value+'"]').waitFor()
  const score = async id=>{
    const text = (await game.locator(id).innerText()).trim().replaceAll(',','')
    assert.match(text,/^\d+$/)
    return Number(text)
  }
  await state('ready')
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500))
  // Advance across long gaps as a single frame, then let the UI paint.
  async function advance(ms) {
    await page.clock.fastForward(ms)
    await page.clock.runFor(48)
  }
  if(mobile) {
    const cdp = await page.context().newCDPSession(page)
    const touch = (type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    async function hold(selector) {
      const {x,y,width,height} = await game.locator(selector).boundingBox()
      await touch('touchStart',{x:x+width/2,y:y+height/2})
      await advance(900)
      await state('blowing')
    }
    await hold('#inflate')
    await touch('touchCancel')
    await advance(9000)
    await state('paused')
    await hold('#sky')
    await touch('touchEnd')
    await advance(9000)
    await state('paused')
    await game.locator('#bank').tap()
  } else {
    await page.keyboard.down('Space')
    await advance(1500)
    await state('blowing')
    await page.keyboard.up('Space')
    await advance(9000)
    await state('paused')
    await page.keyboard.press('Enter')
  }
  await advance(800)
  await state('banked')
  const saved = await score('#points')
  assert.ok(saved>0 && saved<10000)
  assert.equal(await score('#best'),saved)
  await game.locator('#again').click()
  await state('ready')
  if(mobile) {
    // A release over the newly visible Play again button must not skip the score.
    const client=await page.context().newCDPSession(page)
    const {x,y,width,height}=await game.locator('#inflate').boundingBox()
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x+width/2,y:y+height/2}]})
    await advance(9000)
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await advance(500)
    await state('popped')
    assert.equal(await score('#points'),0)
    await game.locator('#again').tap()
    await state('ready')
  } else {
    await game.locator('#sky').hover()
    await page.mouse.down()
    await advance(9000)
    await page.mouse.up()
    await advance(1200)
    await state('popped')
    assert.equal(await score('#points'),0)
    assert.equal(await score('#best'),saved)
    await game.locator('#lobby').click()
    await page.locator('iframe[title="Game player"]').waitFor({state:'detached'})
  }
  await page.clock.resume()
  game = page
  if(mobile) await page.reload()
  else await page.goto(site+path)
  await state('ready')
  assert.equal(await score('#best'),saved)
  await page.keyboard.down('Space')
  await state('blowing')
  await game.locator('[data-feedback-open]').click()
  await game.locator('#feedback-dialog[open]').waitFor()
  // Opening feedback dispatches blur and must stop the hold before keyup.
  await state('paused')
  await page.keyboard.up('Space')
  assert.deepEqual(errors,[])
  await page.close()
  console.log('One More Puff passed:',mobile?'touch and cancellation':'lobby, keyboard, mouse and pop','+ bank, replay, best and feedback')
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
