// Run against an Astro build with Playwright Core and Chrome, as for sun.cjs.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const {createServer} = require('node:http')
const {readFile} = require('node:fs/promises')
const {extname,resolve,sep} = require('node:path')

const dist = resolve('dist')
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp'}
const server = createServer(async (req,res) => {
  const {pathname} = new URL(req.url,'http://localhost')
  const file = resolve(dist,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
  try {
    const type = types[extname(file)]
    if (!type || !file.startsWith(dist+sep)) throw Error()
    const content = await readFile(file)
    res.writeHead(200,{'Content-Type':type})
    res.end(content)
  } catch {
    res.writeHead(404)
    res.end()
  }
})

async function play(browser,site,mobile) {
  const mode = mobile?'touch':'mouse'
  const page = await browser.newPage(mobile ? {
    viewport:{width:375,height:760},hasTouch:true,isMobile:true
  } : {viewport:{width:1280,height:800}})
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(6000)
  const cdp = mobile && await page.context().newCDPSession(page)
  const touch = (type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const press = async ({x,y})=>{
    if(mobile) return touch('touchStart',{x,y})
    await page.mouse.move(x,y)
    await page.mouse.down()
  }
  const move = ({x,y})=>mobile?touch('touchMove',{x,y}):page.mouse.move(x,y)
  const release = ()=>mobile?touch('touchEnd'):page.mouse.up()
  const click = locator=>mobile?locator.tap():locator.click()

  let game = page
  if(mobile) await page.goto(site+'/games/charge-me/')
  else {
    await page.goto(site)
    await click(page.locator('article[data-id="5"] a'))
    game = page.frameLocator('iframe[title="Game player"]')
  }
  const board = ()=>game.locator('#touch')
  const action = id=>game.locator('#panel [data-do="'+id+'"]')
  // Use the projected 396 x 720 game coordinates, independent of device pixel ratio.
  let point
  async function measure() {
    await board().waitFor()
    const box = await board().boundingBox()
    const scale = Math.min(box.width/396,box.height/720)
    point = (x,y)=>({x:box.x+box.width/2+x*scale,y:box.y+box.height/2+(y-360)*scale})
  }
  async function drag(x,y,u,v) {
    await press(point(x,y))
    await move(point((x+u)/2,(y+v)/2))
    await move(point(u,v))
    await release()
  }
  async function next(level) {
    await click(action(level))
    await measure()
    console.log(mode,'passed level',level)
  }
  await measure()
  const initial = await game.locator('#clock').innerText()
  await drag(-70,566,95,590)
  await click(game.locator('#pause'))
  await click(action('retry'))
  assert.equal(await game.locator('#clock').innerText(),initial)
  await drag(-70,566,0,468)
  await action(1).waitFor()
  if(!mobile) {
    await click(game.locator('#lobby'))
    await page.locator('iframe[title="Game player"]').waitFor({state:'detached'})
  }

  // Re-enter via a direct link. Pick a centered hidden port and a right-hand
  // contact zone without reading the game object or injecting saved progress.
  await page.clock.install()
  await page.addInitScript(()=>{Math.random=()=>0.5})
  await page.goto(site+'/games/charge-me/')
  game = page
  await measure()
  assert.match(await page.locator('#levels').innerText(),/02/)
  console.log(mode,'passed level 1, restart and saved unlock')

  await drag(-70,566,0,448)
  await next(2)
  await drag(68,200,0,350)
  await drag(-92,596,0,550)
  await next(3)
  await drag(-80,608,-145,620)
  await drag(104,478,-27,560)
  await drag(-118,474,0,414)
  await next(4)
  await drag(0,490,0,627)
  await drag(72,579,0,493)
  await drag(-99,584,0,423)
  await next(5)
  await press(point(-70,566))
  await move(point(0,468))
  if(!mobile) {
    await release()
    await press(point(0,525))
  }
  await move(point(59,524))
  await action(6).waitFor()
  await release()
  await next(6)
  await drag(0,306,-120,306)
  await drag(0,410,120,410)
  await drag(-70,566,0,468)
  await next(7)

  // Follow the moving phone in game time, independent of browser/CI frame rate.
  await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500))
  await press(point(-70,566))
  for(let i=0;i<12;i++) {
    await move(point(Math.min(85,10*i),455))
    await page.clock.runFor(100)
  }
  await release()
  await page.clock.resume()
  await click(action('final'))
  await action('share').waitFor()
  await click(action('levels'))
  assert.equal(await page.locator('#panel .grid button:enabled').count(),8)
  assert.deepEqual(errors,[])
  await page.close()
  console.log(mode,'passed level 8 and final score')
}

async function verify() {
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const site = 'http://127.0.0.1:'+server.address().port
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'})
  try {
    await play(browser,site,false)
    await play(browser,site,true)
  } finally {
    await browser.close()
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close())
