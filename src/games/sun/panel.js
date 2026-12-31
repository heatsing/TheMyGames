import {items, paintSprite} from './items.js'
import {charmNames,drawCharm} from './charms.js'
import {charmIds} from './treasure.js'
import {PrintGuide} from './prints.js'

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
const fire = icon('M13 2c.5 6-8 7-8 13a7 7 0 1 0 14 0c0-3-1-6-2-7l-2 3s2-5-2-9ZM12 21c-4-1-3-4 0-7 2 2 4 6 0 7')
const pen = icon('M3 21l5-1L21 7l-4-4L4 16Z M14 6l4 4')
const grid = icon('M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z')
const trace = icon('M12 20C7 16 3 13 3 8a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 5-4 8-9 12Z')
const back = icon('M15 5l-7 7 7 7')
const forward = icon('M9 5l7 7-7 7')

export function createPanel(root, atlas, maple) {
  root.classList.add('ps')
  root.innerHTML = `
    <canvas class="ps-board" tabindex="0" aria-label="Magnifying glass. Hold to focus, swipe ash to find charms. Use arrows to aim, Space to focus and B to brush. Pinch or scroll to zoom."></canvas>
    <canvas class="ps-prize" width="300" height="300" aria-hidden="true" hidden></canvas>
    <div class="ps-reward" role="status" hidden></div>
    <div class="ps-hud">
      <div class="ps-label"><b></b><span></span><div><i></i></div><small hidden></small>
        <button class="ps-nib" hidden></button>
        <button class="ps-mirror" aria-label="Mirror drawing" title="Draw on both sides" aria-pressed="false" hidden>${icon('M12 2v20M8 5v14H2ZM16 5v14h6Z')}Mirror</button>
      </div>
      <div class="ps-mode" role="group" aria-label="Game mode">
        <button class="ps-burn">${fire}Burn</button><button class="ps-trace">${trace}Trace</button><button class="ps-etch">${pen}Draw</button>
      </div>
      <button class="ps-objects" aria-haspopup="dialog">${grid}Objects <small></small></button>
    </div>
    <button class="ps-prev" aria-label="Previous object">${back}</button>
    <button class="ps-next" aria-label="Next object">${forward}</button>
    <button class="ps-fit" aria-label="Reset zoom" hidden></button>
    <div class="ps-note" role="status"></div>
    <button class="ps-download" hidden>${icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')}Save picture</button>
    <dialog class="ps-picker" aria-labelledby="ps-title">
      <div><div class="ps-title"><h2 id="ps-title">Pick an object</h2><span></span>
        <button aria-label="Close objects">${icon('M6 6l12 12M6 18 18 6')}</button>
      </div>
      <section class="ps-album" aria-label="Hidden charms">
        <div><b>Hidden charms</b><span></span></div>
        <div class="ps-pins"></div>
      </section>
      <div class="ps-grid"></div></div>
    </dialog>`
  const bar = document.querySelector('.stage .actions')
  bar.innerHTML = `
    <button class="ps-undo" title="Undo" aria-label="Undo last stroke" hidden>${icon('M9 5l-6 6 6 6M3 11h12a6 6 0 0 1 6 6v2')}</button>
    <button class="ps-redo" title="Redo" aria-label="Redo stroke" hidden>${icon('M15 5l6 6-6 6m6-6H9a6 6 0 0 0-6 6v2')}</button>
    <button class="ps-reset">Reset</button><button class="ps-audio" aria-pressed="true">Sound on</button>`
  const undo=bar.querySelector('.ps-undo'), redo=bar.querySelector('.ps-redo')
  const $ = selector => root.querySelector(selector)
  const picker = $('.ps-picker')
  const pins = charmIds.map(i=>{
    const el=document.createElement('button')
    const picture=document.createElement('canvas')
    picture.width=picture.height=128
    el.append(picture)
    $('.ps-pins').append(el)
    return el
  })
  const designs=[]
  const choices = items.map(({name}, i) => {
    const el = document.createElement('button')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 160
    const original=paintSprite(canvas.getContext('2d'), atlas, i, maple)
    const pattern=new PrintGuide(i,original)
    designs.push(pattern.name)
    const overlay=document.createElement('canvas')
    overlay.className='ps-pattern'
    overlay.width=overlay.height=160
    const c=overlay.getContext('2d')
    c.drawImage(canvas,0,0)
    c.scale(160/420,160/420)
    c.beginPath()
    for(const pt of pattern.points) c.lineTo(...pt)
    c.lineJoin=c.lineCap='round'
    c.strokeStyle='#281304'
    c.lineWidth=14
    c.stroke()
    c.strokeStyle='#fff7c0'
    c.lineWidth=7
    c.stroke()
    const best=document.createElement('small')
    best.hidden = true
    const title=document.createElement('span')
    el.append(canvas,overlay,title,best)
    $('.ps-grid').append(el)
    return el
  })
  $('.ps-title button').onclick = () => picker.close()
  picker.onclick = e => { if (e.target === picker) picker.close() }

  const note = $('.ps-note')
  const label = $('.ps-label')
  const download = $('.ps-download')
  const prize=$('.ps-prize'), reward=$('.ps-reward')
  let flight,timer
  function clearPrize() {
    clearTimeout(timer)
    flight?.cancel()
    prize.hidden=reward.hidden=true
  }
  let lastProgress = -1
  return {
    canvas:$('.ps-board'), trace:$('.ps-trace'), fit:$('.ps-fit'), picker, choices, download, objects:$('.ps-objects'),
    prev:$('.ps-prev'), next:$('.ps-next'), burn:$('.ps-burn'), etch:$('.ps-etch'),
    audio:bar.querySelector('.ps-audio'), reset:bar.querySelector('.ps-reset'),
    undo,redo,pins,clearPrize,mirror:$('.ps-mirror'),nib:$('.ps-nib'),
    history(history) {
      undo.hidden=redo.hidden=!history
      undo.disabled=!history?.canUndo
      redo.disabled=!history?.canRedo
    },
    collect(token,scene,count,reduced) {
      clearPrize()
      const fromX=(scene.left+token.x*scene.scale)*root.clientWidth/scene.w
      const fromY=(scene.top+token.y*scene.scale)*root.clientHeight/scene.h
      const to=$('.ps-objects').getBoundingClientRect(), origin=root.getBoundingClientRect()
      const x=to.left-origin.left+to.width/2, y=to.top-origin.top+to.height/2
      const size=prize.width
      const c=prize.getContext('2d')
      c.clearRect(0,0,size,size)
      drawCharm(c,token.index,size/2,size/2,size)
      prize.hidden=reward.hidden=false
      reward.textContent=count===charmIds.length ? 'All 9 charms found!' : charmNames[token.index]+' charm · '+count+'/'+charmIds.length
      const at=(x,y,s,r=0)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%) scale('+s+') rotate('+r+'deg)'
      const center=at(root.clientWidth/2,root.clientHeight*.47,1)
      if(reduced || !prize.animate) prize.style.transform=center
      else flight=prize.animate([
        {transform:at(fromX,fromY,.4,-12),offset:0},
        {transform:at(root.clientWidth/2,root.clientHeight*.47,1.1,6),offset:.21},
        {transform:center,offset:.3},
        {transform:center,offset:.72,opacity:1},
        {transform:at(x,y,.16,14),opacity:0,offset:1}
      ],{duration:1450,easing:'ease-in-out',fill:'forwards'})
      timer=setTimeout(clearPrize,1750)
    },
    album(found) {
      $('.ps-album span').textContent=found.size+' / '+charmIds.length
      pins.forEach((el,j)=>{
        const i=charmIds[j],done=found.has(i)
        el.classList.toggle('found',done)
        el.title=(done?charmNames[i]+' charm':'Hidden charm')+' · '+items[i].name
        el.setAttribute('aria-label',el.title)
        const c=el.firstChild.getContext('2d')
        if (done) {
          c.clearRect(0,0,128,128)
          drawCharm(c,i,64,64,125)
        }
      })
    },
    update(index,mode,earned,scores,guide,drafts) {
      const tracing = mode==='trace'
      $('.ps-album').hidden=mode!=='burn'
      $('.ps-grid').classList.toggle('patterns',tracing)
      $('#ps-title').textContent=tracing?'Pick a pattern':'Pick an object'
      $('.ps-burn').setAttribute('aria-pressed',mode==='burn')
      $('.ps-etch').setAttribute('aria-pressed',mode==='draw')
      $('.ps-trace').setAttribute('aria-pressed',tracing)
      $('.ps-label b').textContent = guide?.name || items[index].name
      label.classList.toggle('drawing',mode==='draw')
      $('.ps-mirror').hidden=mode!=='draw'
      $('.ps-nib').hidden=mode!=='draw'
      label.classList.toggle('tracing',tracing)
      const record = $('.ps-label small')
      record.hidden = !tracing
      record.textContent = scores[index] ? 'Best ' + scores[index] + '%' : 'Target 85%'
      const won = i=>tracing ? scores[i]>=85 : earned.has(i)
      const count = items.filter((_,i)=>won(i)).length+'/'+items.length
      $('.ps-objects small').textContent = count
      $('.ps-objects small').hidden = mode==='draw'
      $('.ps-title span').textContent = mode==='draw' ? '' : count+(tracing?' traced':' burned')
      choices.forEach((choice,i) => {
        choice.setAttribute('aria-pressed',i===index)
        choice.classList.toggle('earned',mode!=='draw' && won(i))
        choice.querySelector('span').textContent=tracing?designs[i]:items[i].name
        choice.setAttribute('aria-label',(tracing?designs[i]+' on ':'')+items[i].name+(mode!=='draw' && won(i)?', complete':''))
        const best = choice.querySelector('small')
        best.hidden = mode==='draw' ? !drafts[i] : !tracing || !scores[i]
        best.textContent = mode==='draw' ? 'Draft' : (scores[i] || 0)+'%'
      })
      lastProgress = -1
    },
    progress(field,guide) {
      const n = guide ? guide.score : Math.floor(field.progress*100)
      if (lastProgress === n) return
      lastProgress = n
      const done = guide ? guide.complete : field.complete
      $('.ps-next').classList.toggle('ps-ready',done)
      $('.ps-label span').textContent = (done ? '✓ ' : '') + n + '%'
      $('.ps-label i').style.width = n + '%'
      label.classList.toggle('earned',done)
    },
    zoom(z) {
      const button = $('.ps-fit')
      button.hidden = z<=1
      button.textContent = Math.round(z*100)+'% ×'
    },
    active(down) {
      root.classList.toggle('ps-active',down)
    },
    hint(message,canSave=false) {
      note.textContent = message
      note.hidden = !message
      download.hidden = !canSave
    }
  }
}
