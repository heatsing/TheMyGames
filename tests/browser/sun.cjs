// Exercise the production build in Chrome, including real touch input.
const {chromium} = require('playwright-core')
const {createServer} = require('node:http')
const {readFile} = require('node:fs/promises')
const {extname,resolve,sep} = require('node:path')
const assert = require('node:assert/strict')

const dist = resolve('dist')
const types = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.woff2':'font/woff2', '.png':'image/png'}
const server = createServer(async (req,res) => {
  const {pathname} = new URL(req.url,'http://localhost')
  const file = resolve(dist,'.'+pathname+(pathname.endsWith('/')?'index.html':''))
  try {
    const type = types[extname(file)]
    if (!type || !file.startsWith(dist+sep)) throw Error()
    const content = await readFile(file)
    res.writeHead(200, {'Content-Type':type})
    res.end(content)
  } catch {
    res.writeHead(404)
    res.end()
  }
})

async function verify() {
  await new Promise(r => server.listen(0,'127.0.0.1',r))
  const site = 'http://127.0.0.1:'+server.address().port
  const browser = await chromium.launch({channel:'chrome',headless:true})
  const errors = []
  try {
    const desk = await browser.newPage({viewport:{width:1280,height:800}})
    desk.on('pageerror',e=>errors.push(e.message))
    await desk.goto(site)
    await desk.locator('article[data-id="9"] a').click()
    const game = desk.frameLocator('iframe[title="Game player"]')
    const field = game.locator('.ps-board')
    await field.waitFor({timeout:8000})
    const box = await field.boundingBox()
    assert.ok(box.width >= 1278 && box.height >= 730)
    await desk.mouse.move(box.x+box.width/2, box.y+box.height/2)
    await desk.mouse.down()
    await game.locator('.ps-label.earned').waitFor({timeout:30000})
    await desk.mouse.up()
    // A fast sweep on a cooled patch should change the surface without
    // destroying the completion record.
    await game.getByText(/Maple leaf complete/).waitFor()
    await desk.mouse.move(520,426)
    await desk.mouse.down()
    await desk.mouse.move(806,422,{steps:4})
    await desk.mouse.up()
    await game.locator('.ps-label.earned').waitFor()
    await game.locator('.ps-pins .found').waitFor({state:'attached',timeout:3500})
    // Wait for the transient reward to reach its slot, then zoom the table.
    await game.locator('.ps-prize').waitFor({state:'hidden',timeout:3500})
    await desk.mouse.move(758,421)
    await desk.mouse.wheel(0,-280)
    await game.locator('.ps-fit').waitFor()
    await game.locator('.ps-fit').click()
    assert.ok(!await game.locator('.ps-fit').isVisible())
    await game.locator('.ps-reset').click()
    assert.equal(await game.locator('.ps-label span').textContent(),'0%')
    await game.locator('.ps-objects').click()
    const pin=game.locator('.ps-pins .found')
    assert.equal(await pin.getAttribute('aria-label'),'Sun charm · Maple leaf')
    await pin.click()
    await game.locator('.ps-picker').waitFor({state:'hidden'})
    await game.locator('[data-feedback-open]').click()
    assert.equal(await game.locator('#feedback-game').inputValue(),'pocket-sun')
    await game.locator('.feedback-close').click()
    await game.locator('#lobby').click()
    await desk.locator('iframe').waitFor({state:'detached'})
    console.log('Lobby, mouse hold, completion, reset, feedback and return passed')

    // A long press must still work on a device drawing only two frames per second.
    await desk.addInitScript(() => {
      const frame = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = callback => setTimeout(()=>frame(callback),500)
    })
    await desk.goto(site+'/games/pocket-sun/')
    await desk.waitForSelector('.ps-board')
    assert.equal(await desk.locator('.ps-pins .found').count(),1)
    await desk.mouse.move(640,425)
    await desk.mouse.down()
    await desk.waitForFunction(()=>parseInt(document.querySelector('.ps-label span').textContent)>0,
      null,{polling:100,timeout:4000})
    await desk.mouse.up()
    await desk.close()
    console.log('Low frame rate hold passed')

    const phone = await browser.newPage({viewport:{width:375,height:720},hasTouch:true,isMobile:true})
    phone.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
    await phone.goto(site+'/games/pocket-sun/')
    await phone.waitForSelector('.ps-board')
    const touch = await phone.context().newCDPSession(phone)
    const move = (type,x,y) => touch.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y}]:[]})
    const pinch = (type,ps) => touch.send('Input.dispatchTouchEvent',{type,
      touchPoints:ps.map((x,id)=>({id,x,y:360}))})
    await pinch('touchStart',[150,220])
    await pinch('touchMove',[93,285])
    await pinch('touchEnd',[])
    await phone.waitForSelector('.ps-fit',{timeout:5000})
    await phone.tap('.ps-fit')
    assert.equal(await phone.textContent('.ps-label span'),'0%')

    await phone.tap('.ps-trace')
    await phone.tap('.ps-objects')
    assert.equal(await phone.locator('.ps-grid .ps-pattern:visible').count(),16)
    assert.equal(await phone.locator('.ps-grid button').nth(3).getAttribute('aria-label'),'Cat on Toast')
    await phone.tap('.ps-title button')
    const boxPhone=await phone.locator('.ps-board').boundingBox()
    const scale=boxPhone.width*.99/420
    const path=[[214,299],[169,270],[140,246],[128,220],[139,194],[163,184],[190,190],
      [214,209],[241,189],[267,184],[289,198],[297,221],[280,254],[243,282],[214,299]]
    for (const [i,[x,y]] of path.entries()) {
      await move(i?'touchMove':'touchStart',boxPhone.x+boxPhone.width/2+(x-210)*scale,
        boxPhone.y+boxPhone.height/2+(y-210)*scale)
    }
    await move('touchEnd')
    await phone.waitForSelector('.ps-label.earned',{timeout:5000})
    await phone.waitForSelector('.ps-download',{timeout:5000})
    const record=await phone.textContent('.ps-label small')
    assert.match(record,/Best (?:[89][0-9]|100)%/)
    const score=await phone.textContent('.ps-label span')
    await phone.tap('.ps-undo')
    assert.equal(await phone.textContent('.ps-label span'),'0%')
    assert.equal(await phone.textContent('.ps-label small'),record)
    assert.equal(await phone.isVisible('.ps-download'),false)
    await phone.tap('.ps-etch')
    await phone.tap('.ps-trace')
    await phone.tap('.ps-redo')
    assert.equal(await phone.textContent('.ps-label span'),score)
    assert.equal(await phone.isVisible('.ps-download'),true)
    await phone.tap('.ps-reset')
    await phone.waitForFunction(()=>document.querySelector('.ps-label span').textContent==='0%',
      null,{timeout:3000}).catch(async error=>{
        console.error('Trace reset',await phone.evaluate(()=>({
          panel:document.querySelector('.ps-label').textContent,
          focused:document.activeElement.className,
          reset:document.querySelector('.ps-reset').getBoundingClientRect().toJSON(),
          activeMode:document.querySelector('.ps-mode [aria-pressed=true]').textContent
        })))
        throw error
      })
    assert.equal(await phone.textContent('.ps-label small'),record)
    assert.equal(await phone.textContent('.ps-label span'),'0%')
    await phone.tap('.ps-burn')
    console.log('Charm collection and reload, pattern picks, trace undo and redo across mode changes passed')
    console.log('Brush, wheel, pinch, touch heart, score, reset and record passed')
    await phone.tap('.ps-objects')
    const objects = phone.locator('.ps-grid button')
    assert.equal(await objects.count(),16)
    await objects.nth(7).tap()
    assert.equal(await phone.textContent('.ps-label b'),'Wood slice')
    await phone.tap('.ps-etch')
    await move('touchStart',130,375)
    for(let x=135;x<=240;x+=5) await move('touchMove',x,350+Math.sin(x/20)*28)
    await move('touchEnd')
    const save = phone.waitForEvent('download',{timeout:8000})
    await phone.tap('.ps-download')
    const png = await save
    assert.equal(png.suggestedFilename(),'pocket-sun-wood-slice.png')
    assert.equal(await png.failure(),null)
    await phone.keyboard.press('Control+z')
    assert.equal(await phone.isVisible('.ps-download'),false)
    await phone.keyboard.press('Control+Shift+z')
    assert.equal(await phone.isVisible('.ps-download'),true)
    await phone.tap('.ps-burn')
    await move('touchStart',187,390)
    await phone.waitForFunction(()=>document.querySelector('.ps-label span').textContent!=='0%')
    await move('touchEnd')
    await phone.tap('.ps-etch')
    await phone.waitForSelector('.ps-download')
    await phone.tap('.ps-next')
    assert.equal(await phone.textContent('.ps-label b'),'Marshmallow')
    for(const [width,height] of [[320,568],[390,844],[844,390]]) {
      await phone.setViewportSize({width,height})
      const bounds = await phone.locator('.gamebar, .gamebar button:visible, .ps-hud, .ps-mode button, .ps-objects, .ps-next, .ps-prev').evaluateAll(nodes=>
        nodes.map(el=>{const r=el.getBoundingClientRect();return [el.className,r.left,r.top,r.right,r.bottom]}))
      for(const [name,x,y,r,b] of bounds) assert.ok(x>=-1 && y>=-1 && r<=width+1 && b<=height+1, name+' out of bounds '+[width,height,x,y,r,b])
    }
    assert.deepEqual(errors,[])
    console.log('16 choices, touch drawing, PNG, touch burn, mode restore, next and viewport bounds passed')
  } finally {
    await browser.close()
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>server.close())
