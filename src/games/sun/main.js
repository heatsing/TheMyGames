import {soundEnabled,saveSound} from '../sound.js'
import './style.css'
import {items} from './items.js'
import {BurnField} from './fire.js'
import {Embers} from './particles.js'
import {SunSound} from './sound.js'
import {Scene} from './scene.js'
import {createPanel} from './panel.js'
import {PrintGuide} from './prints.js'
import {Ash} from './ash.js'
import {StrokeHistory} from './history.js'
import {packDraft,readDraft} from './drafts.js'
import {Treasure,charmIds} from './treasure.js'

async function loadImage(url) {
  const image = new Image()
  image.src = url
  await image.decode()
  return image
}

async function start() {
  const root = document.querySelector('.stage .viewport')
  const [atlas,table,maple] = await Promise.all(['/sun-things.webp','/sun-bench.webp','/sun-maple.webp'].map(loadImage))
  const ui = createPanel(root,atlas,maple)
  const {canvas,picker} = ui
  const feedback = document.getElementById('feedback-dialog')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const scene = new Scene(canvas,table)
  const sound = new SunSound(soundEnabled(read('sun-sound') !== 'off'))
  const saved = read('sun-complete')
  const collection = read('sun-charms')
  const found = new Set(charmIds.filter(i=>Array.isArray(collection) && collection.includes(i)))
  ui.album(found)
  const earned = new Set(Array.isArray(saved) ? saved.filter(i=>Number.isInteger(i) && items[i]) : [])
  const best = read('sun-traces')
  const scores = items.map((_,i)=>Number.isInteger(best[i]) && best[i]>=0 && best[i]<=100 ? best[i] : 0)
  const work = new Map()
  const drafts = items.map((_,i)=>readDraft(read('sun-draft-'+i),BurnField.cellCount))
  let mirror=read('sun-mirror')===true
  ui.mirror.setAttribute('aria-pressed',mirror)
  const nibs=[['Medium',7.2],['Bold',13],['Fine',4.3]]
  let nib=Math.max(0,nibs.findIndex(([name])=>name===read('sun-nib')))
  function showNib(){
    const [name,radius]=nibs[nib]
    ui.nib.style.setProperty('--nib',Math.round(radius*1.6)+'px')
    ui.nib.textContent=name
    ui.nib.title=name+' stroke. Tap for '+nibs[(nib+1)%nibs.length][0].toLowerCase()+'.'
    ui.nib.setAttribute('aria-label',ui.nib.title)
  }
  showNib()
  const keys = new Set()
  const fingers = new Map()
  const lens = {x:280,y:160,focus:0,heat:0,tilt:0}
  let board,index=0,mode='burn'
  let press=null,pinch=null,hover=null,travel=0,wind=0
  let t=0,last=performance.now(),idle=0,liftOnIdle=false
  const holding = () => !!press || keys.has(' ')
  const blocked = () => document.hidden || feedback?.open || picker.open
  const repaint = () => scene.draw(board,lens,t)

  function refresh() {
    ui.update(index,mode,earned,scores,board.guide,drafts)
    ui.progress(board.field,board.guide)
    ui.history(board.history)
    ui.zoom(scene.zoom)
  }

  function hint() {
    const {field,guide,marked,ash,treasure} = board
    ui.active(holding())
    if (holding() || pinch) return ui.hint('')
    if (guide) {
      if (guide.complete) return ui.hint('',true)
      if (guide.coverage>.97) return ui.hint('Undo to tidy the line')
      return ui.hint(marked ? 'Fill in the dotted line' : 'Trace the dotted line')
    }
    if (mode==='draw') return ui.hint(marked?'':mirror?'Draw on both sides':'Drag to draw with light',marked)
    if (treasure && !treasure.found && field.ignited) {
      const ready=ash.canBrush(field,treasure.x,treasure.y)
      if(!field.complete) return ui.hint(ready?'Swipe the sparkle':'Hold on the sparkle')
      if(ready) return ui.hint(items[index].name+' complete · Swipe the sparkle')
    }
    if (field.complete) return ui.hint(earned.size===items.length ? 'All 16 complete!' : '✓ '+items[index].name+' complete')
    if (!field.ignited) return ui.hint('Hold to focus')
    if (ash.thin && !ash.mask) return ui.hint('Swipe to brush away ash')
    ui.hint('Reach 70% to finish')
  }

  function paint(force=false) {
    // The lens and loose embers can move without changing any surface pixels.
    if (!force && !board.ash.changed && !board.field.dirty.includes(1)) return
    board.field.paint(scene.surface)
    scene.finishSurface(board,force)
  }

  function saveDrawing() {
    if (mode!=='draw') return
    const draft=packDraft(board)
    save('sun-draft-'+index,draft)
    drafts[index]=draft && {seed:board.seed,level:board.field.level.slice()}
    save('sun-open-drawing',draft ? index+1 : 0)
  }

  // Rebuild surface textures from the seed and a small lattice. Even after
  // switching through all 48 boards, only the active one needs a full renderer.
  function choose(i,nextMode=mode,reset=false) {
    ui.clearPrize()
    const previous = board
    if (previous) {
      interrupt()
      if ((previous.marked || previous.history?.canRedo) && !reset) {
        const {key,field,seed,guide,ash,marked,cool,history,treasure} = previous
        if (guide) guide.source=null
        ash.bits.length=0
        ash.output=null
        work.set(key,{state:field.snapshot(),guide,ash,seed,marked,cool,history,treasure})
      }
    }
    index=(i+items.length)%items.length
    mode=nextMode
    const key = mode+'-'+index
    const original = scene.select(index,atlas,maple)
    const memo = !reset && work.get(key)
    work.delete(key)
    const draft = mode==='draw' && !memo && !reset ? drafts[index] : null
    const seed = memo?.seed ?? draft?.seed ?? Math.floor(Math.random()*0xffffffff)
    const material = items[index].material
    const field = new BurnField(original,material,seed,mode!=='burn')
    field.mirror=mode==='draw' && mirror
    if (mode==='draw') field.nibRadius=nibs[nib][1]
    if (memo) field.restore(memo.state)
    else if (draft) {
      field.level.set(draft.level)
      field.dirty.fill(1)
    }
    const guide = mode==='trace' ? memo?.guide || new PrintGuide(index,original) : null
    if (guide) guide.source=original.data
    board={key,field,guide,seed,embers:new Embers(seed,material),ash:memo?.ash || new Ash(material),
      history:field.etch ? memo?.history || new StrokeHistory() : null,
      treasure:mode==='burn' && charmIds.includes(index) ? memo?.treasure || new Treasure(index) : null,
      chimed:!!guide?.complete,
      cool:memo?.cool || 0,marked:!!memo?.marked || !!draft}
    save('sun-open-drawing',mode==='draw' && board.marked ? index+1 : 0)
    paint(true)
    sound.material(material)
    if (previous) {
      sound.unlock()
      sound.switchItem()
    }
    scene.drop = previous && !reduced ? 1 : 0
    Object.assign(lens,{x:guide?346:239,y:guide?102:180,focus:0,heat:0,tilt:0,touch:false})
    liftOnIdle=board.marked || !!guide
    wind=travel=idle=0
    last=performance.now()
    refresh()
    hint()
    repaint()
  }

  for (const [button,key] of [[ui.burn,'burn'],[ui.etch,'draw'],[ui.trace,'trace']]) {
    button.onclick=()=>{ if (mode!==key) choose(index,key) }
  }
  ui.nib.onclick=()=>{
    if (mode!=='draw' || holding() || pinch) return
    nib=(nib+1)%nibs.length
    board.field.nibRadius=nibs[nib][1]
    save('sun-nib',nibs[nib][0])
    showNib()
  }
  ui.mirror.onclick=()=>{
    if (mode!=='draw' || holding() || pinch) return
    board.field.mirror=mirror=!mirror
    ui.mirror.setAttribute('aria-pressed',mirror)
    save('sun-mirror',mirror)
    hint()
    repaint()
  }
  function resetBoard() {
    if (mode!=='draw') return choose(index,mode,true)
    interrupt()
    // Treat clearing the drawing as a stroke, so an accidental Reset is safe.
    board.history.begin(board)
    board.field.level.fill(0)
    board.field.dirty.fill(1)
    board.marked=false
    board.history.commit(board)
    scene.camera(1)
    redrawEdit()
  }
  function edit(action) {
    if (holding() || pinch || blocked() || !board.history?.[action](board)) return
    redrawEdit()
  }
  function redrawEdit() {
    saveDrawing()
    board.embers=new Embers(board.seed,items[index].material)
    board.cool=0
    board.chimed=!!board.guide?.complete
    idle=0
    liftOnIdle=true
    hover=null
    lens.heat=lens.focus=0
    paint(true)
    refresh()
    hint()
    repaint()
    sound.unlock()
    sound.lift()
  }
  ui.undo.onclick=()=>edit('undo')
  ui.redo.onclick=()=>edit('redo')
  window.addEventListener('keydown',e=>{
    if (blocked() || !board.history || !(e.ctrlKey || e.metaKey) || e.altKey) return
    const key=e.key.toLowerCase()
    if (key!=='z' && key!=='y') return
    e.preventDefault()
    edit(key==='y' || e.shiftKey ? 'redo' : 'undo')
  })
  ui.reset.onclick=resetBoard
  // A swipe can suppress the next compatibility click. Activate on touch
  // release, including over the nested SVG, then suppress the duplicate.
  for (const button of [ui.undo,ui.redo,ui.reset,ui.burn,ui.trace,ui.etch,ui.nib,ui.mirror,ui.prev,ui.next,ui.objects,ui.download,ui.fit,ui.audio]) {
    button.addEventListener('touchend',e=>{
      if (!e.cancelable || e.touches.length || e.changedTouches.length!==1 || button.disabled) return
      const {clientX,clientY}=e.changedTouches[0]
      if (!button.contains(document.elementFromPoint(clientX,clientY))) return
      e.preventDefault()
      button.click()
    },{passive:false})
  }
  ui.prev.onclick = () => choose(index-1)
  ui.next.onclick = () => choose(index+1)
  ui.objects.onclick = () => {
    interrupt()
    if (mode==='draw') refresh()
    ui.clearPrize()
    sound.unlock()
    sound.pick()
    picker.showModal()
    ui.choices[index].focus({preventScroll:true})
    ui.choices[index].scrollIntoView({block:'nearest'})
  }
  ui.choices.forEach((el,i) => { el.onclick = () => {
    picker.close()
    if (index!==i) choose(i)
  } })
  ui.pins.forEach((pin,j)=>{ pin.onclick=()=>ui.choices[charmIds[j]].click() })
  ui.download.onclick = () => {
    const link=document.createElement('a')
    link.download='pocket-sun-'+items[index].name.toLowerCase().replaceAll(' ','-')+'.png'
    link.href=scene.postcard()
    link.click()
  }
  function showSound() {
    ui.audio.textContent=sound.enabled?'Sound on':'Sound off'
    ui.audio.setAttribute('aria-pressed',sound.enabled)
  }
  ui.audio.onclick=()=>{
    sound.setEnabled(!sound.enabled)
    saveSound(sound.enabled)
    save('sun-sound',sound.enabled?'on':'off')
    showSound()
    sound.pick()
  }

  function engrave(x,y) {
    board.field.step(.024,x,y,1)
    board.guide?.stroke(x,y)
    if (board.field.heat>0) {
      board.marked=true
      board.cool=2
    }
  }

  function aim(x,y) {
    const dx=x-lens.x,dy=y-lens.y
    travel+=Math.hypot(dx,dy)
    wind=Math.min(1,Math.max(-1,wind+dx*.024))
    lens.x=x
    lens.y=y
    if (mode!=='burn' && holding() && !press?.pending) engrave(x,y)
  }

  function finishStroke() {
    const {guide,field} = board
    scene.releaseTouch(lens)
    if (mode!=='burn') {
      field.step(0,0,0,0)
      paint()
    }
    guide?.lift()
    if (board.history?.commit(board)) {
      ui.history(board.history)
      saveDrawing()
    }
    if (guide) {
      if (guide.score>scores[index]) {
        scores[index]=guide.score
        save('sun-traces',scores)
      }
      if (guide.complete && !board.chimed) sound.win()
      board.chimed=guide.complete
      refresh()
    }
    hint()
    idle=0
    repaint()
    sound.update(0,0)
  }

  function interrupt() {
    const wasHolding=holding()
    press=pinch=hover=null
    for (const id of fingers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id)
    fingers.clear()
    keys.clear()
    if (board && wasHolding) finishStroke()
    sound.silence()
  }

  function brush(a,b) {
    const {field,ash,treasure}=board
    const force=ash.sweep(field,a.x,a.y,b.x,b.y)
    if (!force) return false
    window.markPlayed?.()
    board.cool=2.2
    sound.brush(force)
    if (treasure?.collect(ash)) {
      found.add(index)
      save('sun-charms',[...found])
      ui.album(found)
      ui.collect(treasure,scene,found.size,reduced)
      sound.charm()
    }
    return true
  }

  // The pointer can grip the wooden handle, or control the focus point
  // directly. A quick swipe through cooled residue works like a finger brush.
  canvas.onpointerdown = e => {
    if (e.button!==0 || blocked() || fingers.size>=2 || keys.has(' ')) return
    e.preventDefault()
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,e)
    if (fingers.size===2) {
      const [x,y,span]=twoFingers()
      press=null
      finishStroke()
      pinch={span,zoom:scene.zoom,anchor:scene.toLocal(x,y)}
      hint()
      return
    }
    if (pinch) return
    window.markPlayed?.()
    ui.clearPrize()
    last=performance.now()
    keys.clear()
    sound.unlock()
    sound.pick()
    const p=scene.toLocal(e.clientX,e.clientY)
    const dx=p.x-lens.x, dy=p.y-lens.y, r=scene.radius/scene.scale
    const along=(dx*.743+dy*.669)/r
    const handle=mode==='burn' && along>1 && along<3.25 && Math.abs(dx*.669-dy*.743)<r*.34
    lens.touch=e.pointerType==='touch' && !handle
    board.history?.begin(board)
    press={id:e.pointerId,at:last,from:p,point:p,ox:handle?dx:0,oy:handle?dy:0,
      pending:e.pointerType==='touch' && mode!=='burn',
      canBrush:!handle && mode==='burn' && board.field.ignited}
    scene.drop=0
    hover=null
    aim(p.x-press.ox,p.y-press.oy)
    liftOnIdle=true
    travel=wind=idle=0
    hint()
  }

  canvas.onpointermove = e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId,e)
    if (pinch && fingers.size===2) {
      const [x,y,span]=twoFingers()
      zoom(pinch.zoom*span/pinch.span,pinch.anchor,x,y)
      return
    }
    const p=scene.toLocal(e.clientX,e.clientY)
    if (!holding() && !pinch && e.pointerType==='mouse' && !blocked() && !keys.size) {
      hover=p
      idle=0
      liftOnIdle=false
      return
    }
    if (press?.id!==e.pointerId) return
    const distance=Math.hypot(p.x-press.from.x,p.y-press.from.y)
    if (press.pending && distance>3) {
      press.pending=false
      engrave(lens.x,lens.y)
    }
    // Test the entire swept segment so brushing can start outside the ash.
    if (press.brushing) brush(press.point,p)
    else if (press.canBrush && distance>7 && performance.now()-press.at<420 && brush(press.point,p)) {
      press.brushing=true
      scene.releaseTouch(lens)
    }
    if (!press.brushing) aim(p.x-press.ox,p.y-press.oy)
    press.point=p
  }
  canvas.onpointerleave = () => {
    if (!holding()) {hover=null; liftOnIdle=true;idle=0}
  }

  function endPointer(e) {
    if (!fingers.delete(e.pointerId)) return
    if (pinch) {
      if (!fingers.size) {pinch=null;hint()}
      return
    }
    if (!press || press.id!==e.pointerId) return
    if (e.type==='pointerup') {
      if (press.pending) engrave(lens.x,lens.y)
      advance(performance.now())
      if (!press.brushing) sound.lift()
    }
    press=null
    finishStroke()
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=endPointer
  canvas.oncontextmenu=e=>e.preventDefault()

  function twoFingers() {
    const [a,b]=[...fingers.values()]
    return [(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2,
      Math.max(8,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))]
  }
  function zoom(z,anchor,x,y) {
    scene.camera(z,anchor,scene.toLocal(x,y,true))
    ui.zoom(scene.zoom)
    idle=0
    liftOnIdle=true
    hover=null
    repaint()
  }
  // Keep zoom anchored to the pointer even as a reward flies across the table.
  root.addEventListener('wheel',e=>{
    if (holding() || blocked()) return
    e.preventDefault()
    const delta=e.deltaY*(e.deltaMode===1?16:1)
    zoom(scene.zoom*Math.exp(-delta*.0018),scene.toLocal(e.clientX,e.clientY),e.clientX,e.clientY)
  },{passive:false})
  ui.fit.onclick=()=>{scene.camera(1);ui.zoom(1);repaint()}

  canvas.onkeydown=e=>{
    if (!blocked() && mode==='burn' && !holding() && !pinch && e.key.toLowerCase()==='b') {
      e.preventDefault()
      sound.unlock()
      if (brush({x:lens.x-46,y:lens.y},{x:lens.x+46,y:lens.y})) { idle=0; hint() }
      return
    }
    if (blocked() || fingers.size || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) return
    e.preventDefault()
    if (e.repeat) return
    if (!keys.size) last=performance.now()
    if (liftOnIdle && idle>.28) {
      lens.x=lens.y=210
      travel=0
    }
    if (e.key===' ') {board.history?.begin(board);sound.unlock();sound.pick()}
    window.markPlayed?.()
    keys.add(e.key)
    hover=null
    liftOnIdle=false
    idle=0
    hint()
  }
  canvas.onkeyup=e=>{
    if (!keys.has(e.key)) return
    advance(performance.now())
    keys.delete(e.key)
    if (e.key===' ') finishStroke()
  }
  canvas.onblur=interrupt
  window.addEventListener('blur',interrupt)
  document.addEventListener('visibilitychange',interrupt)
  window.addEventListener('pagehide',()=>{interrupt();sound.dispose()})

  function advance(now) {
    const dt=Math.min(1,(now-last)/1000)
    last=now
    if (blocked() || dt<=0 || pinch) return
    const {field,embers,ash,guide,treasure}=board
    const active=holding() && !press?.brushing
    idle=holding() || keys.size ? 0 : idle+dt
    if (idle>1.6 && !board.cool && !ash.bits.length) return
    t+=dt
    scene.drop=Math.max(0,scene.drop-dt*4.7)
    if (press?.pending && now-press.at>90) {
      press.pending=false
      engrave(lens.x,lens.y)
    }
    if (keys.size) {
      const dx=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
      const dy=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))
      const bound=v=>Math.min(415,Math.max(5,v))
      const distance=Math.min(.2,dt)*150
      aim(bound(lens.x+dx*distance),bound(lens.y+dy*distance))
    } else if (hover && idle<.45) {
      const follow=1-Math.exp(-dt*35)
      aim(lens.x+(hover.x-lens.x)*follow,lens.y+(hover.y-lens.y)*follow)
    } else if (press?.brushing || (liftOnIdle && idle>.28)) {
      const lift=1-Math.exp(-dt*10)
      const portrait=scene.w<scene.h
      const x=(scene.w*.82-scene.left)/scene.scale
      const y=(scene.h*(portrait ? .19 : .23)-scene.top)/scene.scale
      lens.x+=(x-lens.x)*lift
      lens.y+=(y-lens.y)*lift
    }
    const speed=travel/dt
    const target=!active?0:mode!=='burn'?1:1/(1+speed/360)
    travel=0
    lens.tilt+=(wind-lens.tilt)*(1-Math.exp(-dt*14))
    wind*=Math.exp(-dt*5)
    const settle = step => {lens.focus+=(target-lens.focus)*(1-Math.exp(-step*9))}
    if (active || board.cool || ash.changed) {
      const won=field.complete
      const ready=treasure && !treasure.found && ash.canBrush(field,treasure.x,treasure.y)
      const steps=Math.ceil(dt*10)
      for (let i=0;i<steps;i++) {
        settle(dt/steps)
        const power=active && !press?.pending ? (mode!=='burn'?1:lens.focus) : 0
        field.step(dt/steps,lens.x,lens.y,power)
        embers.step(dt/steps,field.emitters,wind)
        ash.step(dt/steps)
      }
      if (field.heat>0) board.marked=true
      paint()
      board.cool=active?4.5:Math.max(0,board.cool-dt)
      if (!active && treasure && !treasure.found && !ready && ash.canBrush(field,treasure.x,treasure.y)) hint()
      if (field.complete && !won) {
        earned.add(index)
        save('sun-complete',[...earned])
        sound.win()
        refresh()
        hint()
      }
      ui.progress(field,guide)
    } else settle(dt)
    if (treasure && !treasure.found) {
      treasure.visible=field.ignited && (!active || ash.canBrush(field,treasure.x,treasure.y))
      treasure.still=reduced
    }
    lens.heat=active?field.heat:0
    sound.update(field.activity,active?lens.focus:0,active?Math.min(1,speed/460):0)
    repaint()
  }

  showSound()
  scene.resize()
  const recent=Number(read('sun-open-drawing'))-1
  if (Number.isInteger(recent) && drafts[recent]) choose(recent,'draw')
  else choose(0)
  new ResizeObserver(()=>{scene.resize();ui.zoom(1);repaint()}).observe(canvas)
  function frame() {
    requestAnimationFrame(frame)
    advance(performance.now())
  }
  requestAnimationFrame(frame)
}

start().catch(error=>{
  console.error(error)
  document.querySelector('.stage .viewport').innerHTML='<a href="">Could not load Pocket Sun. Tap to retry.</a>'
})
