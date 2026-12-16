import './style.css'
import {items, paintSprite} from './items.js'
import {BurnField} from './fire.js'
import {Embers} from './particles.js'
import {SunSound} from './sound.js'
import {Scene} from './scene.js'
import {createPanel} from './panel.js'

async function loadImage(url) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

async function start() {
  const root = document.querySelector('.stage .viewport')
  const [atlas, table] = await Promise.all(['/sun-things.webp','/sun-table.webp'].map(loadImage))
  const ui = createPanel(root, atlas)
  const {canvas, picker} = ui
  const feedback = document.getElementById('feedback-dialog')
  const scene = new Scene(canvas, table)
  const sound = new SunSound(read('sun-sound') !== 'off')
  const saved = read('sun-complete')
  const earned = new Set(Array.isArray(saved) ? saved.filter(i => Number.isInteger(i) && items[i]) : [])
  const work = new Map()
  const keys = new Set()
  const lens = {x:280, y:160, focus:0, heat:0, side:1}
  let board, index = 0, etch = false
  let pointer = null, offsetX = 0, offsetY = 0, travel = 0, wind = 0
  let t = 0, last = performance.now(), idle = 0, liftOnIdle = false
  const holding = () => pointer !== null || keys.has(' ')
  const blocked = () => document.hidden || feedback?.open || picker.open
  const repaint = () => scene.draw(board.embers, lens, t)

  function updateHint() {
    const f = board.field
    if (etch) {
      ui.hint(board.marked ? '' : 'Drag to draw with light', board.marked && !holding())
    } else if (f.complete) {
      ui.hint(earned.size === items.length ? 'All 16 complete!' : '✓ ' + items[index].name + ' complete')
    } else if (holding()) {
      ui.hint('')
    } else if (f.ignited) {
      ui.hint('Trace fresh edges to reach 70%')
    } else {
      ui.hint('Hold on the object to light it')
    }
  }

  function release() {
    if (holding()) advance(performance.now())
    if (pointer !== null && canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
    pointer = null
    keys.clear()
    if (etch && board) {
      board.field.step(0,0,0,0)
      board.field.paint(scene.surface)
    }
    if (board) updateHint()
    sound.update(0,0)
    idle = 0
  }

  function choose(i, draw = etch, reset = false) {
    release()
    index = (i + items.length) % items.length
    etch = draw
    const key = index + (etch ? items.length : 0)
    const original = paintSprite(scene.surface, atlas, index)
    scene.backdrop()
    if (reset || !work.has(key)) {
      const seed = Math.floor(Math.random() * 0xffffffff)
      work.set(key, {
        field:new BurnField(original, items[index].material, seed, etch),
        embers:new Embers(seed), marked:false, cool:0
      })
    }
    board = work.get(key)
    board.field.paint(scene.surface)
    Object.assign(lens, {x:280, y:157, focus:0, heat:0, side:1})
    liftOnIdle = board.marked
    wind = travel = 0
    ui.update(index, etch, earned)
    ui.progress(board.field)
    updateHint()
    repaint()
  }

  function playClick() {
    sound.unlock()
    sound.pick()
  }
  function select(i, draw = etch, reset = false) {
    playClick()
    if (picker.open) picker.close()
    choose(i,draw,reset)
  }
  ui.burn.onclick = () => { if (etch) select(index,false) }
  ui.etch.onclick = () => { if (!etch) select(index,true) }
  ui.reset.onclick = () => select(index,etch,true)
  ui.prev.onclick = () => select(index-1)
  ui.next.onclick = () => select(index+1)
  ui.objects.onclick = () => {
    release()
    playClick()
    picker.showModal()
    ui.choices[index].focus({preventScroll:true})
    ui.choices[index].scrollIntoView({block:'nearest'})
  }
  ui.choices.forEach((el,i) => { el.onclick = () => select(i) })
  ui.download.onclick = () => {
    const link = document.createElement('a')
    link.download = 'pocket-sun-' + items[index].name.toLowerCase().replaceAll(' ','-') + '.png'
    link.href = scene.postcard()
    link.click()
  }
  function showSound() {
    ui.audio.textContent = sound.enabled ? 'Sound on' : 'Sound off'
    ui.audio.setAttribute('aria-pressed', sound.enabled)
  }
  ui.audio.onclick = () => {
    sound.setEnabled(!sound.enabled)
    save('sun-sound',sound.enabled ? 'on' : 'off')
    showSound()
    sound.pick()
  }

  // Sample pointer positions as well as animation frames so quick pen strokes
  // survive a low refresh rate. The handle can be grabbed away from the glass.
  function aim(x, y) {
    const dx = x-lens.x, dy = y-lens.y
    travel += Math.hypot(dx,dy)
    wind = Math.min(1, Math.max(-1, wind + dx*.022))
    lens.x = x
    lens.y = y
    if (etch && holding()) {
      board.field.step(.024,x,y,1)
      if (board.field.heat > 0) {
        board.marked = true
        board.cool = 2
      }
    }
  }
  canvas.onpointerdown = e => {
    if (e.button !== 0 || holding() || blocked()) return
    e.preventDefault()
    canvas.focus({preventScroll:true})
    last = performance.now()
    keys.clear()
    pointer = e.pointerId
    canvas.setPointerCapture(pointer)
    playClick()
    const p = scene.toLocal(e.clientX,e.clientY)
    const dx = p.x-lens.x, dy = p.y-lens.y
    const r = scene.radius/scene.scale
    const along = (dx*.743 + dy*.669)/r
    const handle = along > 1 && along < 3.25 && Math.abs(dx*.669 - dy*.743) < r*.34
    offsetX = handle ? dx : 0
    offsetY = handle ? dy : 0
    aim(p.x-offsetX,p.y-offsetY)
    liftOnIdle = true
    travel = wind = idle = 0
    updateHint()
  }
  canvas.onpointermove = e => {
    if (e.pointerId !== pointer) return
    const p = scene.toLocal(e.clientX,e.clientY)
    aim(p.x-offsetX,p.y-offsetY)
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (e.pointerId === pointer) release()
  }
  canvas.oncontextmenu = e => e.preventDefault()
  canvas.onkeydown = e => {
    if (blocked() || pointer !== null || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) return
    e.preventDefault()
    if (e.repeat) return
    if (!keys.size) last = performance.now()
    if (liftOnIdle && idle > .28) {
      lens.x = lens.y = 210
      travel = 0
    }
    if (e.key === ' ') playClick()
    keys.add(e.key)
    liftOnIdle = false
    idle = 0
    updateHint()
  }
  canvas.onkeyup = e => {
    if (!keys.has(e.key)) return
    advance(performance.now())
    keys.delete(e.key)
    if (e.key === ' ') {
      if (etch) board.field.step(0,0,0,0)
      updateHint()
    }
  }
  canvas.onblur = release
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange',release)
  window.addEventListener('pagehide', () => {
    release()
    sound.dispose()
  })

  function frame() {
    requestAnimationFrame(frame)
    advance(performance.now())
  }

  function advance(now) {
    // Integrate the elapsed hold, including the part before pointer-up.
    // Discard time spent in a hidden tab or a modal.
    const dt = Math.min(1,(now-last)/1000)
    last = now
    if (blocked() || dt <= 0) return
    const {field, embers} = board
    if (keys.size) {
      const dx = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
      const dy = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))
      const bound = v => Math.min(415, Math.max(5,v))
      const distance = Math.min(.2,dt)*150
      aim(bound(lens.x+dx*distance),bound(lens.y+dy*distance))
    }
    const active = holding()
    idle = active || keys.size ? 0 : idle + dt
    if (idle > 1.6 && !board.cool) return
    t += dt
    if (liftOnIdle && idle > .28) {
      // Lift the glass after release so it doesn't cover the player's marks.
      const lift = 1-Math.exp(-dt*8)
      const portrait = canvas.clientWidth < canvas.clientHeight
      lens.x += ((portrait ? 338 : 434)-lens.x)*lift
      lens.y += ((portrait ? 16 : 104)-lens.y)*lift
    }
    const target = !active ? 0 : etch ? 1 : 1/(1+travel/(dt*360))
    travel = 0
    wind *= Math.exp(-dt*4)
    const settle = step => { lens.focus += (target-lens.focus)*(1-Math.exp(-step*9)) }
    if (active || board.cool) {
      const won = field.complete
      // Keep fire and particles in sync even if the display is very slow.
      const steps = Math.ceil(dt*10)
      for (let i=0; i<steps; i++) {
        settle(dt/steps)
        field.step(dt/steps,lens.x,lens.y,active ? (etch ? 1 : lens.focus) : 0)
        embers.step(dt/steps,field.emitters,wind)
      }
      if (field.heat > 0) board.marked = true
      field.paint(scene.surface)
      board.cool = active ? 4.5 : Math.max(0,board.cool-dt)
      if (field.complete && !won) {
        earned.add(index)
        save('sun-complete',[...earned])
        sound.win()
        ui.update(index,etch,earned)
        updateHint()
      }
      ui.progress(field)
    } else settle(dt)
    lens.heat = active ? field.heat : 0
    sound.update(field.activity,active ? lens.focus : 0)
    repaint()
  }
  showSound()
  scene.resize()
  choose(0)
  new ResizeObserver(() => {scene.resize();repaint()}).observe(canvas)
  requestAnimationFrame(frame)
}

start().catch(error => {
  console.error(error)
  document.querySelector('.stage .viewport').innerHTML = '<a href="">Could not load Pocket Sun. Tap to retry.</a>'
})
