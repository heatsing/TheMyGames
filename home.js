const $=s=>document.querySelector(s),cards=[...document.querySelectorAll('article')],cats=[...document.querySelectorAll('[data-c]')],search=$('input'),sort=$('select')
const order = new Map(cards.map((el,index)=>[Number(el.dataset.id),index]))
// A pasted slug, a curly apostrophe and a missing space should all find the same card.
const searchKey=value=>value.toLowerCase().replace(/[^a-z0-9]+/g,'')
const index=new Map(cards.map(el=>[el,searchKey(el.querySelector('h2').textContent+' '+el.dataset.search)]))
const activeIds=key=>Array.from(read(key)||[]).filter(id=>order.has(id))
let view='',cat='All',likes=activeIds('likes'),visible=[]
function show(){
 const q=searchKey(search.value)||search.value.trim()
 const recent=activeIds('recent'),counts=read('counts')
 $('#heading').textContent=view==='fav'?'Favorites':view?'Recently Played':'All Games'
 for(let v of ['recent','fav'])$('#'+v).setAttribute('aria-pressed',view===v)
 cats.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===cat))
 sort.hidden=view==='recent'
 visible=cards.filter(el=>{
 const i=Number(el.dataset.id)
 el.querySelector('button').setAttribute('aria-pressed',likes.includes(i))
 el.hidden=!!((view==='fav'&&!likes.includes(i))||(view==='recent'&&!recent.includes(i))||(cat!=='All'&&cat!==el.dataset.cat)||!index.get(el).includes(q))
 return !el.hidden
 })
 const rank=i=>view==='recent'?recent.indexOf(i):sort.selectedIndex===1?-(counts[i]||0):order.get(i)
 visible.sort((a,b)=>view!=='recent'&&sort.selectedIndex===2?a.querySelector('h2').textContent.localeCompare(b.querySelector('h2').textContent):rank(a.dataset.id*1)-rank(b.dataset.id*1)).forEach(a=>$('.cards').append(a))
 $('#empty').hidden=!!visible.length
 $('#empty p').textContent=view==='fav'&&!likes.length?'Tap a heart to save a game here.':view==='recent'&&!recent.length?'Start a game to see it here.':'No games match your search.'
 $('#surprise').disabled=!visible.length
}
cards.forEach(el=>el.querySelector('button').onclick=()=>{const i=Number(el.dataset.id);likes=likes.includes(i)?likes.filter(x=>x!==i):[...likes,i];save('likes',likes);show()})
function reset(v){view=v;cat='All';search.value='';show()}
for(let v of ['recent','fav'])$('#'+v).onclick=()=>reset(view===v?'':v)
$('#empty button').onclick=()=>reset('')
cats.forEach(b=>b.onclick=()=>{cat=b.dataset.c;show()})
search.oninput=sort.onchange=show
search.onkeydown=e=>{
 if(e.key==='Enter'&&!e.isComposing&&visible.length===1){
  e.preventDefault();visible[0].querySelector('a').click()
 }else if(e.key==='Escape'){search.value='';show()}
}
$('#surprise').onclick=()=>{
 const last=activeIds('recent')[0]
 const pool=visible.length>1?visible.filter(card=>Number(card.dataset.id)!==last):visible
 pool[Math.floor(Math.random()*pool.length)]?.querySelector('a').click()
}
onpageshow=()=>{likes=activeIds('likes');show();refreshCounts()}
show()

;(()=>{
 const root=document.documentElement, lobbyTitle=document.title
 let frame,origin
 function launch(card){
   openGame(card.querySelector('a').pathname)
   window.recordPlay?.(Number(card.dataset.id),updateCounts)
 }
 function openGame(path){
   if(frame)frame.remove()
   frame=document.createElement('iframe')
   frame.title='Game player'
   frame.allow='fullscreen'
   frame.src=path
   frame.style='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:100;background:#071719'
   root.style.overflow='hidden'
   frame.onload=event=>{
     if(event.target!==frame)return
     document.title=frame.contentDocument?.title||lobbyTitle
     frame.focus()
   }
   document.body.append(frame)
   frame.focus()
 }
 function closeGame(){
   frame?.remove();frame=null
   document.title=lobbyTitle
   root.style.overflow=''
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
   origin?.focus({preventScroll:true})
   dispatchEvent(new Event('pageshow'))
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('.cards a')
   if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   origin=a
   history.pushState({player:true},'',a.pathname)
   launch(a.closest('article'))
   if(document.fullscreenEnabled&&!document.fullscreenElement)root.requestFullscreen().catch(()=>{})
 })
 window.addEventListener('popstate',e=>e.state?.player?openGame(location.pathname):closeGame())
 window.addEventListener('message',e=>{
   if(!frame||e.origin!==location.origin||e.source!==frame.contentWindow)return
   if(e.data==='all-games')history.back()
   const next=e.data?.game&&cards.find(card=>card.querySelector('a').pathname===e.data.game)
   if(next){
     history.replaceState({player:true},'',e.data.game)
     launch(next)
   }
 })
})()

// The static page already shows the virtual starting figure. Only the server
// supplies additional plays. A late lobby response must not undo a play.
const seenCounts = new Map()
function updateCounts(counts){
 for(const card of cards){
  const id=card.dataset.id, value=counts?.[id]
  if(!Number.isSafeInteger(value)||value<0||value<=(seenCounts.get(id)||0))continue
  const label=card.querySelector('.players')
  const total=Number(label.dataset.start)+value
  if(!Number.isSafeInteger(total))continue
  seenCounts.set(id,value)
  label.querySelector('span').textContent=total.toLocaleString('en-US')+' plays'
 }
}
async function refreshCounts(){
 try{
  const r=await fetch('/players.php',{cache:'no-store'})
  if(r.ok&&r.headers.get('content-type')?.includes('application/json'))updateCounts((await r.json()).counts)
 }catch{} // Keep the last confirmed totals offline.
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshCounts()})
