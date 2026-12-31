import {soundEnabled,saveSound} from '../sound.js'
import {recordResult,resultText} from './results.js'
import {styles} from './style.js'

const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const soundIcon=off=>svg('M3 9h4l5-4v14l-5-4H3z '+(off?'M16 9l6 6M22 9l-6 6':'M16 9q3 3 0 6M19 6q6 6 0 12'))

// Each game owns its simulation; the player owns timing, input and the shell.
export function mount(factory){
  const $=s=>document.querySelector(s),stage=$('.stage')
  const style=document.createElement('style')
  style.textContent=styles
  document.head.append(style)
  stage.classList.add('mini')
  const title=$('.gamebar h1').textContent,id=stage.dataset.i
  const store=(key,value)=>window.save?.('mini-'+id+'-'+key,value)
  const read=key=>window.read?.('mini-'+id+'-'+key)
  const sound=window.read?.('mini-sound')
  let muted=!soundEnabled(sound!=='off'&&(sound==='on'||read('mute')!==true)), audio=null, state='live'
  $('.actions').innerHTML=`
    <span id="mini-score"></span>
    <button id="mini-restart" aria-label="Restart" title="Restart (R)">${svg('M4 11a8 8 0 1 1 1 6M4 5v6h6')}</button>
    <button id="mini-mute"></button>
    <button id="mini-pause" aria-label="Pause" title="Pause (Esc)">${svg('M8 5v14M16 5v14')}</button>`
  $('.viewport').innerHTML=`
    <div id="mini-app" data-state="live">
      <div id="mini-field"><canvas id="mini-canvas" tabindex="0" aria-describedby="mini-hint"></canvas></div>
      <div id="mini-bar"><span id="mini-hint" role="status"></span><div id="mini-controls"></div></div>
      <div id="mini-modal" hidden><section role="dialog" aria-labelledby="mini-heading">
        <h2 id="mini-heading"></h2><p id="mini-detail"></p><span id="mini-best"></span>
        <div id="mini-recent" hidden></div>
        <details id="mini-review" hidden><summary></summary><div></div></details>
        <div class="mini-row"><button id="mini-go">Resume</button><button id="mini-share">Share</button></div>
        <button id="mini-extra" hidden></button>
        <button id="mini-next" hidden></button><span role="status" id="mini-msg"></span>
      </section></div>
    </div>`
  const app=$('#mini-app'),field=$('#mini-field'),canvas=$('#mini-canvas'),c=canvas.getContext('2d')
  const modal=$('#mini-modal'),controls=$('#mini-controls'),hint=$('#mini-hint'),score=$('#mini-score')
  const go=$('#mini-go'),share=$('#mini-share'),mute=$('#mini-mute'),pauseBtn=$('#mini-pause')
  const next=$('#next'),jump=$('#mini-next')
  const extra=$('#mini-extra')
  if(next){
    jump.textContent='Next game  ·  '+(next.dataset.name||'Play')+'  →'
    jump.onclick=()=>next.click()
  }
  canvas.setAttribute('aria-label',title)
  const portrait=field.clientHeight>field.clientWidth
  const w=portrait?480:900,h=portrait?700:600
  let pointer=null,raf=0,time=0,bank=0,played=false,game,labels='',message=''
  const keys=new Set()
  function unlock(){
    if(muted)return
    try{
      audio??=new AudioContext()
      if(audio.state==='suspended')audio.resume().catch(()=>{})
    }catch{}
  }
  function play(){
    unlock()
    if(!played){played=true;window.markPlayed?.()}
  }
  function tone(hz=440,seconds=.1,type='sine',volume=.07,endHz=hz){
    if(!audio||muted||state==='paused')return
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
    osc.type=type;osc.frequency.setValueAtTime(Math.max(1,hz),t)
    osc.frequency.exponentialRampToValueAtTime(Math.max(1,endHz),t+seconds)
    gain.gain.setValueAtTime(.0001,t)
    gain.gain.linearRampToValueAtTime(volume,t+.005)
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds)
    osc.connect(gain).connect(audio.destination);osc.start(t);osc.stop(t+seconds+.01)
  }
  function soundButton(){
    mute.innerHTML=soundIcon(muted)
    mute.title=muted?'Enable sound':'Mute'
    mute.setAttribute('aria-label',mute.title)
  }
  function buttons(...names){
    const key=JSON.stringify(names)
    if(key===labels)return
    labels=key
    controls.replaceChildren(...names.map((name,i)=>{
      const b=document.createElement('button')
      b.type='button';b.textContent=name
      b.onclick=()=>{
        if(state!=='live')return
        play();game.action?.(i);b.blur()
      }
      return b
    }))
  }
  function results(result,review){
    const recent=$('#mini-recent'),panel=$('#mini-review')
    const best=$('#mini-best')
    best.textContent=result?'Score '+result.points+'   ·   '+(result.record?'New best!':'Best '+result.best):''
    recent.hidden=result?.delta==null
    if(!recent.hidden){
      const {delta}=result
      const change=delta===0?'Tied':(delta>0?'+':'')+delta
      const heading=document.createElement('span')
      heading.textContent='Recent'
      recent.title=change+' vs last round'
      recent.replaceChildren(heading,...result.recent.map(n=>{
        const chip=document.createElement('b')
        chip.textContent=String(n)
        return chip
      }))
      best.textContent+='   ·   '+change+' vs last'
    }
    panel.hidden=!review
    panel.open=false
    if(review){
      panel.querySelector('summary').textContent=review.title
      panel.querySelector('div').replaceChildren(...review.rows.map(({label,value,highlight})=>{
        const row=document.createElement('span'),amount=document.createElement('b')
        row.textContent=label;amount.textContent=value
        if(highlight)row.classList.add('highlight')
        row.append(amount)
        return row
      }))
    }
  }
  function status(title,detail,result,option){
    modal.hidden=false
    $('#mini-heading').textContent=title
    $('#mini-detail').textContent=detail
    results(result,option?.review)
    modal.scrollTop=0
    $('#mini-msg').textContent=''
    share.hidden=state!=='over'
    extra.hidden=!option?.start
    extra.textContent=option?.label||''
    extra.onclick=option?.start?()=>{
      if(state!=='over')return
      unlock();run(false);canvas.focus({preventScroll:true})
      option.start(()=>{
        if(state!=='live')return
        cancelAnimationFrame(raf)
        cancel()
        state=app.dataset.state='over'
        status(title,detail,result,option)
        draw()
      })
    }:null
    jump.hidden=!next||state!=='over'
    go.textContent=state==='paused'?'Resume':'Try again'
    controls.inert=canvas.inert=true
    pauseBtn.hidden=true
    if(!$('dialog[open]')&&!document.hidden)go.focus({preventScroll:true})
  }
  function end(heading,detail,points,option){
    if(state!=='live')return
    state=app.dataset.state='over'
    pointer=null;keys.clear()
    const result=recordResult(points,read('best'),read('recent'))
    if(result){
      store('best',result.best)
      store('recent',result.recent)
    }
    message=resultText(title,heading,detail,result,location.origin+location.pathname)
    status(heading,detail,result,option)
    draw()
  }
  const api={w,h,portrait,tone,buttons,end,get muted(){return muted},audio:()=>muted?null:audio,
    score(v){if(score.textContent!==String(v))score.textContent=v},
    hint(v){if(hint.textContent!==String(v))hint.textContent=v}}
  let lastFrame=null
  function draw(){
    if(!game)return
    lastFrame=game.staticFrame?.()
    c.save()
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    c.clearRect(0,0,w,h)
    c.lineJoin=c.lineCap='round'
    game.draw(c)
    c.restore()
  }
  function resize(){
    const k=Math.min(field.clientWidth/w,field.clientHeight/h)
    if(k<=0)return
    const density=Math.min(2.25,k*(devicePixelRatio||1))
    const width=Math.round(w*density),height=Math.round(h*density)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    canvas.style.width=w*k+'px';canvas.style.height=h*k+'px'
    draw()
  }
  function tick(now){
    if(state!=='live'||document.hidden)return
    bank+=Math.min(.09,Math.max(0,(now-time)/1000));time=now
    while(bank>=1/120&&state==='live'){game.step?.(1/120);bank-=1/120}
    // A finished print or open collection only changes on input or resize.
    if(lastFrame==null||lastFrame!==game.staticFrame?.())draw()
    if(state==='live')raf=requestAnimationFrame(tick)
  }
  function cancel(){
    if(pointer!==null){pointer=null;game.cancel?.()}
    for(const key of keys)game.key?.(key,false)
    keys.clear()
  }
  function run(fresh){
    cancelAnimationFrame(raf)
    cancel()
    state=app.dataset.state='live'
    modal.hidden=true;pauseBtn.hidden=false
    controls.inert=canvas.inert=false
    if(fresh){api.hint('');api.score('');buttons();game.reset()}
    else game.resume?.()
    bank=0;time=performance.now()
    resize()
    raf=requestAnimationFrame(tick)
  }
  function pause(){
    if(state!=='live')return
    cancelAnimationFrame(raf);cancel()
    state=app.dataset.state='paused'
    game.pause?.()
    audio?.suspend().catch(()=>{})
    status('Paused',hint.textContent||title)
    const best=read('best')
    if(Number.isFinite(best))$('#mini-best').textContent='Personal best  ·  '+best
  }
  pauseBtn.onclick=pause
  go.onclick=()=>{unlock();run(state==='over');canvas.focus({preventScroll:true})}
  $('#mini-restart').onclick=e=>{unlock();run(true);e.currentTarget.blur()}
  mute.onclick=()=>{
    muted=!muted;saveSound(!muted);window.save?.('mini-sound',muted?'off':'on');soundButton();mute.blur()
    if(muted)audio?.suspend().catch(()=>{})
    else if(state==='live')unlock()
  }
  share.onclick=async()=>{
    const text=message
    try{if(navigator.share){await navigator.share({title,text});return}}catch(e){if(e.name==='AbortError')return}
    let note=text
    try{await navigator.clipboard.writeText(text);note='Copied!'}catch{}
    if(message===text)$('#mini-msg').textContent=note
  }
  function at(e){
    const box=canvas.getBoundingClientRect()
    return [(e.clientX-box.left)*w/box.width,(e.clientY-box.top)*h/box.height]
  }
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
    if(pointer!==null||state!=='live'||e.button!==0)return
    e.preventDefault();play()
    pointer=e.pointerId;canvas.setPointerCapture(pointer)
    canvas.focus({preventScroll:true})
    game.down?.(...at(e))
  }
  canvas.onpointermove=e=>{if(pointer===e.pointerId)game.move?.(...at(e))}
  canvas.onpointerup=e=>{
    if(pointer!==e.pointerId)return
    pointer=null;game.up?.(...at(e))
  }
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)cancel()}
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||$('dialog[open]')||e.target.closest?.('input,textarea,select'))return
    if(e.code==='Escape'){
      if(!e.repeat){if(state==='paused')go.click();else pause()}
      return
    }
    if(e.code==='KeyR'){if(!e.repeat)$('#mini-restart').click();return}
    if(e.target.closest?.('button,a'))return
    if(e.code==='Space'){
      e.preventDefault()
      if(!e.repeat)(state!=='live'?go:controls.firstElementChild)?.click()
      return
    }
    if(state!=='live'||!game.key)return
    if(game.accepts?!game.accepts(e.code):!/^(Arrow|Key|Enter|Digit)/.test(e.code))return
    e.preventDefault()
    if(!keys.has(e.code)){play();keys.add(e.code);game.key(e.code,true)}
  })
  window.addEventListener('keyup',e=>{if(keys.delete(e.code))game.key?.(e.code,false)})
  const observer=new ResizeObserver(resize)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('blur',pause)
  window.addEventListener('pagehide',e=>{
    pause()
    if(!e.persisted){observer.disconnect();game.dispose?.();audio?.close().catch(()=>{})}
  })
  game=factory(api)
  soundButton();observer.observe(field);run(true)
}
