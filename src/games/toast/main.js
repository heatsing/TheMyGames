import {soundEnabled,saveSound} from '../sound.js'
import {round, advance, levels, clamp} from './toss.js'
import {renderer} from './art.js'
import './style.css'

const stage = document.querySelector('.stage[data-i="0"]')
const view = stage.querySelector('.viewport')
const actions = stage.querySelector('.actions')
view.innerHTML = `
 <canvas class="brunch" tabindex="0" aria-label="Catch the toast. Tap or drag to move the plate, or use the left and right arrows. Press P to pause."></canvas>
 <div class="brunch-hud">
  <div><b></b><span></span></div>
  <div><b></b><span></span></div>
 </div>
 <div class="brunch-shade" hidden><div role="dialog" aria-modal="true" aria-labelledby="brunch-title">
  <span></span><strong id="brunch-title"></strong><p></p><small></small>
  <button type="button"></button><button type="button">Restart round</button>
 </div></div>`
actions.innerHTML = '<button type="button" aria-pressed="true">Sound on</button><button type="button">Pause</button>'
const [soundButton, pauseButton] = actions.querySelectorAll('button')
const canvas = view.querySelector('canvas')
const [title, progress, score, best] = view.querySelectorAll('.brunch-hud b, .brunch-hud span')
const shade = view.querySelector('.brunch-shade')
const [caption, heading, message, stat, primary, secondary] = shade.firstElementChild.children
let g = round(), mode = 'ready', pausedReady = false, record = Number(window.read?.('toast-best')) || 0
let sound = soundEnabled(window.read?.('toast-muted') !== true), audio, draw, lastFrame = 0, lastPaint = 0
const held = new Set()

function resize() {
 const {width, height} = view.getBoundingClientRect()
 if (!width || !height) return
 const scale = Math.min(devicePixelRatio || 1, 2, 2150 / Math.max(width, height))
 canvas.width = Math.round(width * scale)
 canvas.height = Math.round(height * scale)
 draw = renderer(canvas)
 draw(g, mode === 'ready')
}
new ResizeObserver(resize).observe(view)
resize()

function hud() {
 const level = g.level
 title.textContent = 'Round ' + (g.index + 1) + '/' + levels.length + ' · ' + level.name
 const tally = g.hits >= level.goal ? '✓ ' + g.hits : g.hits + '/' + level.goal
 progress.textContent = tally + ' right · ' + (level.total - g.hits - g.misses) + ' left'
 score.textContent = g.points.toLocaleString() + ' pts'
 best.textContent = mode === 'play' && g.streak >= 2 ?
  g.streak + ' in a row' + (g.focus ? ' · Slow-mo!' : '') : 'Best ' + record.toLocaleString()
 best.parentElement.classList.toggle('brunch-focus', mode === 'play' && !!g.focus)
 soundButton.textContent = sound ? 'Sound on' : 'Sound off'
 soundButton.setAttribute('aria-pressed', String(sound))
 pauseButton.disabled = mode === 'result'
 pauseButton.textContent = mode === 'paused' ? 'Resume' : 'Pause'
}
hud()

function unlock() {
 if (!sound || !window.AudioContext) return
 try {
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume().catch(() => {})
 } catch {}
}
function note(freq, end, time, wait=0) {
 if (!sound || !audio) return
 const osc = audio.createOscillator(), gain = audio.createGain(), start = audio.currentTime + wait
 osc.type = 'triangle'
 osc.frequency.setValueAtTime(freq, start)
 osc.frequency.exponentialRampToValueAtTime(end, start + time)
 gain.gain.setValueAtTime(0, start)
 gain.gain.linearRampToValueAtTime(.12, start + .006)
 gain.gain.exponentialRampToValueAtTime(.0001, start + time)
 osc.connect(gain).connect(audio.destination)
 osc.start(start)
 osc.stop(start + time)
}
soundButton.onclick = () => {
 sound = !sound
 window.save?.('toast-muted', !sound)
 saveSound(sound)
 hud()
 unlock()
 note(750, 980, .12)
 canvas.focus()
}

function start() {
 shade.hidden = true
 mode = 'play'
 lastFrame = performance.now()
 unlock()
 canvas.focus({preventScroll:true})
 hud()
}
function replay() {
 g = round(g.index, g.initial)
 start()
}
function dialog(label, name, body, detail, text, action, allowRetry) {
 held.clear()
 caption.textContent = label
 heading.textContent = name
 message.textContent = body
 stat.textContent = detail
 primary.textContent = text
 primary.onclick = action
 secondary.hidden = !allowRetry
 secondary.onclick = replay
 shade.hidden = false
 primary.focus({preventScroll:true})
 hud()
}
function pause() {
 if (mode !== 'play' && mode !== 'ready') return
 pausedReady = mode === 'ready'
 mode = 'paused'
 dialog('Round ' + (g.index+1), 'Paused', g.level.hint, 'Drag or use ← →. Get three right in a row to slow the next slice.', 'Resume', resume, !pausedReady)
}
function resume() {
 if (!pausedReady) return start()
 mode = 'ready'
 shade.hidden = true
 canvas.focus({preventScroll:true})
 hud()
}
function finish() {
 mode = 'result'
 const won = g.hits >= g.level.goal
 const next = levels[g.index + 1]
 const stats = g.hits + '/' + g.level.total + ' right · ' + g.perfect + ' perfect · ' + g.longest + ' best streak'
 if (won) [523,659,784,1046].forEach((freq,i) => note(freq,freq,.31,.1*i))
 else note(240,140,.4)
 dialog('Round ' + (g.index+1) + ' · ' + g.points.toLocaleString() + ' pts',
  !won ? 'Try again' : next ? 'Round cleared!' : 'Breakfast served!',
  !won ? 'Get ' + g.level.goal + ' right to pass. ' + g.level.hint :
   next ? next.name + ' — ' + next.hint : 'You cleared all four rounds. Your best score is ' + record.toLocaleString() + '.',
  stats, !won ? 'Retry round' : next ? 'Start round ' + (g.index+2) : 'Play again',
  !won ? replay : () => {g = next ? round(g.index+1, g.points) : round(); start()}, won)
}
pauseButton.onclick = () => mode === 'paused' ? resume() : pause()
window.addEventListener('blur', pauseIfPlaying)
function pauseIfPlaying() {
 if (mode === 'play') pause()
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseIfPlaying() })
document.querySelector('[data-feedback-open]')?.addEventListener('click', pauseIfPlaying)

function move(event) {
 if (!event.isPrimary || mode !== 'play' || (held.size && event.pointerType === 'mouse' && !event.buttons)) return
 const rect = canvas.getBoundingClientRect()
 g.target = clamp((event.clientX - rect.left) / rect.width, .09, .91)
}
canvas.addEventListener('pointerdown', e => {
 if (!e.isPrimary || e.button !== 0) return
 if (mode === 'ready' || mode === 'play') window.markPlayed?.()
 canvas.setPointerCapture(e.pointerId)
 if (mode === 'ready') start()
 move(e)
})
canvas.addEventListener('pointermove', move)
const controls = ['ArrowLeft','ArrowRight','KeyA','KeyD','Space']
window.addEventListener('keydown', e => {
 if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]') || e.target.closest('input,textarea,select')) return
 if (e.code === 'KeyP' || e.code === 'Escape') {
  if (!e.repeat && mode !== 'result') mode === 'paused' ? resume() : pause()
  return
 }
 if (mode === 'paused' || mode === 'result' || !controls.includes(e.code)) return
 if (e.code === 'Space' && e.target.closest('button,a')) return
 if (!e.repeat) window.markPlayed?.()
 e.preventDefault()
 if (mode === 'ready') start()
 if (!e.repeat && e.code !== 'Space') {
  const dir = e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : -1
  g.target = clamp(g.target+dir*.022,.09,.91)
 }
 held.add(e.code)
})
window.addEventListener('keyup', e => held.delete(e.code))

function tick(now) {
 requestAnimationFrame(tick)
 const dt = Math.min(.1, Math.max(0, now - lastFrame)/1000)
 lastFrame = now
 if (mode === 'play') {
  const dir = Number(held.has('ArrowRight') || held.has('KeyD')) - Number(held.has('ArrowLeft') || held.has('KeyA'))
  const prev = g.last, t = g.t
  advance(g, dt, dir)
  if (g.slices.some(s => s.launch > t && s.launch <= g.t)) note(170, 570, .16)
  if (g.last !== prev) {
   if (g.last.success) {
    note(480, 675, .17)
    if (g.last.center || g.last.gold) note(990,1060,.22,.08)
    if (g.focus) note(1320, 1550, .28, .18)
    if (g.points > record) {
     record = g.points
     window.save?.('toast-best', record)
    }
   } else note(180, 70, .25)
   hud()
  }
  draw?.(g)
  if (g.done) finish()
 } else if (mode === 'ready' && now-lastPaint > 32) {
  draw?.(g, true, now/1000)
  lastPaint = now
 }
}
requestAnimationFrame(tick)
