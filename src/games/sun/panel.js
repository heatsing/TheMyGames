import {items, paintSprite} from './items.js'

const icon = path => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
const fire = icon('M13 2c.5 6-8 7-8 13a7 7 0 1 0 14 0c0-3-1-6-2-7l-2 3s2-5-2-9ZM12 21c-4-1-3-4 0-7 2 2 4 6 0 7')
const pen = icon('M3 21l5-1L21 7l-4-4L4 16Z M14 6l4 4')
const grid = icon('M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z')
const back = icon('M15 5l-7 7 7 7')
const forward = icon('M9 5l7 7-7 7')

export function createPanel(root, atlas) {
  root.classList.add('ps')
  root.innerHTML = `
    <canvas class="ps-board" tabindex="0" aria-label="Magnifying glass. Hold and drag, or use the arrow keys and space."></canvas>
    <div class="ps-hud">
      <div class="ps-label"><b></b><span></span><div><i></i></div></div>
      <div class="ps-mode" role="group" aria-label="Game mode">
        <button class="ps-burn">${fire}Burn</button><button class="ps-etch">${pen}Draw</button>
      </div>
      <button class="ps-objects" aria-haspopup="dialog">${grid}Objects <small></small></button>
    </div>
    <button class="ps-prev" aria-label="Previous object">${back}</button>
    <button class="ps-next" aria-label="Next object">${forward}</button>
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
    paintSprite(canvas.getContext('2d'), atlas, i)
    el.append(canvas, name)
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
    canvas:$('.ps-board'), picker, choices, download, objects:$('.ps-objects'),
    prev:$('.ps-prev'), next:$('.ps-next'), burn:$('.ps-burn'), etch:$('.ps-etch'),
    audio:bar.querySelector('.ps-audio'), reset:bar.querySelector('.ps-reset'),
    update(index, etch, earned) {
      $('.ps-burn').setAttribute('aria-pressed', !etch)
      $('.ps-etch').setAttribute('aria-pressed', etch)
      $('.ps-label b').textContent = items[index].name
      label.classList.toggle('drawing', etch)
      const count = earned.size + '/' + items.length
      $('.ps-objects small').textContent = count
      $('.ps-title span').textContent = count + ' complete'
      choices.forEach((choice,i) => {
        choice.setAttribute('aria-pressed', i === index)
        choice.classList.toggle('earned', earned.has(i))
        choice.setAttribute('aria-label', items[i].name + (earned.has(i) ? ', complete' : ''))
      })
      lastProgress = -1
    },
    progress(field) {
      const n = Math.floor(field.progress*100)
      if (lastProgress === n) return
      lastProgress = n
      $('.ps-label span').textContent = (field.complete ? '✓ ' : '') + n + '%'
      $('.ps-label i').style.width = n + '%'
      label.classList.toggle('earned', field.complete)
    },
    hint(message, canSave = false) {
      if (note.textContent !== message) note.textContent = message
      note.hidden = !message
      download.hidden = !canSave
    }
  }
}
