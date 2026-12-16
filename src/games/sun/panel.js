import {items, paintSprite} from './items.js'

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
    <canvas class="ps-board" tabindex="0" aria-label="Magnifying glass. Hold to focus, swipe cooled ash to brush it off. Arrow keys and Space also work. Pinch or scroll to zoom."></canvas>
    <div class="ps-hud">
      <div class="ps-label"><b></b><span></span><div><i></i></div><small hidden></small></div>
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
      <div class="ps-grid"></div></div>
    </dialog>`
  const bar = document.querySelector('.stage .actions')
  bar.innerHTML = '<button class="ps-reset">Reset</button><button class="ps-audio" aria-pressed="true">Sound on</button>'
  const $ = selector => root.querySelector(selector)
  const picker = $('.ps-picker')
  const choices = items.map(({name}, i) => {
    const el = document.createElement('button')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 160
    paintSprite(canvas.getContext('2d'), atlas, i, maple)
    const best=document.createElement('small')
    best.hidden = true
    el.append(canvas, name, best)
    $('.ps-grid').append(el)
    return el
  })
  $('.ps-title button').onclick = () => picker.close()
  picker.onclick = e => { if (e.target === picker) picker.close() }

  const note = $('.ps-note')
  const label = $('.ps-label')
  const download = $('.ps-download')
  let lastProgress = -1
  return {
    canvas:$('.ps-board'), trace:$('.ps-trace'), fit:$('.ps-fit'), picker, choices, download, objects:$('.ps-objects'),
    prev:$('.ps-prev'), next:$('.ps-next'), burn:$('.ps-burn'), etch:$('.ps-etch'),
    audio:bar.querySelector('.ps-audio'), reset:bar.querySelector('.ps-reset'),
    update(index,mode,earned,scores,guide) {
      const tracing = mode==='trace'
      $('.ps-burn').setAttribute('aria-pressed',mode==='burn')
      $('.ps-etch').setAttribute('aria-pressed',mode==='draw')
      $('.ps-trace').setAttribute('aria-pressed',tracing)
      $('.ps-label b').textContent = guide?.name || items[index].name
      label.classList.toggle('drawing',mode==='draw')
      label.classList.toggle('tracing',tracing)
      const record = $('.ps-label small')
      record.hidden = !tracing
      record.textContent = scores[index] ? 'Best ' + scores[index] + '%' : 'Target 85%'
      const won = i=>tracing ? scores[i]>=85 : earned.has(i)
      const count = items.filter((_,i)=>won(i)).length+'/'+items.length
      $('.ps-objects small').textContent = count
      $('.ps-objects small').hidden = mode==='draw'
      $('.ps-title span').textContent = mode==='draw' ? '' : count+' complete'
      choices.forEach((choice,i) => {
        choice.setAttribute('aria-pressed',i===index)
        choice.classList.toggle('earned',mode!=='draw' && won(i))
        choice.setAttribute('aria-label',items[i].name+(won(i)?', complete':''))
        const best = choice.querySelector('small')
        best.hidden = !tracing || !scores[i]
        best.textContent = (scores[i] || 0)+'%'
      })
      lastProgress = -1
    },
    progress(field,guide) {
      const n = guide ? guide.score : Math.floor(field.progress*100)
      if (lastProgress === n) return
      lastProgress = n
      const done = guide ? guide.complete : field.complete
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
