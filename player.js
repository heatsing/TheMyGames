;(()=>{
 const expand=document.querySelector('#expand')
 const embedded=parent!==window&&window.frameElement?.title==='Game player'&&parent.history.state?.player
 const doc=embedded?parent.document:document
 function sync(){
   const full=!!doc.fullscreenElement
   expand.title=full?'Exit full screen':'Full screen'
   expand.setAttribute('aria-label',expand.title)
   expand.querySelector('path').setAttribute('d',full?'M9 4v5H4m11-5v5h5M9 20v-5H4m11 0h-5v5':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5')
 }
 if(!doc.fullscreenEnabled)expand.remove()
 else{
   sync()
   doc.addEventListener('fullscreenchange',sync)
   window.addEventListener('pagehide',()=>doc.removeEventListener('fullscreenchange',sync))
   expand.onclick=async()=>{
     try{if(doc.fullscreenElement)await doc.exitFullscreen();else await doc.documentElement.requestFullscreen()}
     catch{expand.title='Full screen unavailable'}
     expand.blur()
   }
 }
 if(embedded)for(const a of document.querySelectorAll('.gamebar a'))a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   parent.postMessage(a.id==='lobby'?'all-games':{game:a.pathname},location.origin)
 }
})()

;(()=>{
 const stage=document.querySelector('.stage'),mode=stage.dataset.mode
 const bar=stage.querySelector('.actions'),play=stage.querySelector('#play')
 const nav=stage.querySelector('.gamebar')
 if(mode==='arcade'){
   document.body.classList.add('arcade')
   bar.replaceChildren()
   nav.insertBefore(bar,document.querySelector('#next'))
   return
 }
 if(mode==='tank'){
   const menu=document.createElement('details'),summary=document.createElement('summary')
   summary.textContent='Tank'
   menu.className='tools'
   nav.insertBefore(menu,document.querySelector('#next'))
   menu.append(summary,bar)
   bar.addEventListener('click',e=>{
     if(e.target.closest('button'))menu.open=false
   })
   stage.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))menu.open=false},true)
   document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false})
 }else if(mode==='drive')nav.insertBefore(bar,document.querySelector('#next'))
 else new MutationObserver(()=>{
   if(bar.children.length&&bar.parentNode!==play)play.append(bar)
 }).observe(bar,{childList:true})
})()

;(()=>{
 const stage=document.querySelector('.stage')
 // Record a session on the first real interaction, once per game document.
 function mark(event){
  if(!event.isTrusted || event.target.closest('.gamebar a,#expand,[data-feedback-open],#feedback-dialog'))return
  if(event.type==='keydown'&&(event.ctrlKey||event.altKey||event.metaKey||['Tab','Escape','Shift'].includes(event.key)))return
  const id=Number(stage.dataset.i)
  const counts=read('counts'),recent=read('recent')
  const plays=Array.isArray(counts)?counts:[]
  plays[id]=(Number(plays[id])||0)+1
  save('counts',plays)
  save('recent',[id,...(Array.isArray(recent)?recent:[]).filter(n=>n!==id)])
  stage.removeEventListener('pointerdown',mark,true)
  document.removeEventListener('keydown',mark,true)
 }
 stage.addEventListener('pointerdown',mark,true)
 document.addEventListener('keydown',mark,true)
})()
