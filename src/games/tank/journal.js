export function fishName(text){
 return Array.from(String(text??'').replace(/\s+/g,' ').trim()).slice(0,14).join('')
}
export function care(f){
 const percent=v=>Math.max(0,Math.min(100,Math.floor(v*100)))
 const stage=f.age>=1?'Adult':f.baby&&f.age<.25?'Fry':'Young'
 return {stage,growth:percent(f.age),fullness:percent(f.full),hungry:f.full<.82}
}

export function journal(fish,breeds,onSave,onFeed){
 const book=document.createElement('dialog')
 book.className='fish-record'
 book.setAttribute('aria-labelledby','fish-title')
 book.innerHTML=`
  <div class="book-top">
    <button type="button" aria-label="Previous fish">←</button>
    <strong></strong>
    <button type="button" aria-label="Next fish">→</button>
    <button type="button" aria-label="Close" autofocus>×</button>
  </div>
  <header>
    <svg viewBox="0 0 68 50" width="68" aria-hidden="true">
      <path d="M24 24Q4 7 3 13Q7 25 3 37Q4 43 24 26ZM28 14Q39 -3 49 14L44 23Z" fill="var(--tail)"/>
      <ellipse cx="40" cy="25" rx="24" ry="15" fill="var(--body)"/>
      <path d="M41 24Q24 23 29 35Q39 34 41 24" fill="var(--tail)"/>
      <circle cx="53" cy="22" r="4" fill="white"/><circle cx="54" cy="22" r="2.5" fill="#102d37"/>
    </svg>
    <div><h2 id="fish-title"></h2><span></span></div>
  </header>
  <label>Growth <output></output><progress max="100"></progress></label>
  <label>Fullness <output></output><progress max="100"></progress></label>
  <p class="meals"></p>
  <form><label for="fish-name">Nickname</label>
    <div><input id="fish-name" autocomplete="off" maxlength="28" placeholder="Up to 14 characters"><button>Save</button></div>
    <small role="status"></small>
  </form>
  <button type="button" class="flake">Drop one flake</button>`
 document.body.append(book)
 const $=s=>book.querySelector(s),[prev,next,close]=book.querySelectorAll('.book-top button')
 const input=$('input'),[growth,full]=book.querySelectorAll('progress'),[g,f]=book.querySelectorAll('output')
 let index=0
 function update(){
  if(!book.open)return
  const a=fish[index],stats=care(a),species=breeds[a.i][0]
  $('#fish-title').textContent=a.name||species
  $('header span').textContent=(a.name?species+' · ':'')+stats.stage
  growth.value=stats.growth;g.textContent=stats.growth+'%'
  full.value=stats.fullness;f.textContent=stats.fullness+'%'
  $('.meals').textContent=a.meals+' flakes eaten · '+(stats.hungry?'Hungry':'Full')
  $('.flake').disabled=!stats.hungry
 }
 function open(i){
  index=(i+fish.length)%fish.length
  const a=fish[index],breed=breeds[a.i]
  prev.disabled=next.disabled=fish.length<2
  $('strong').textContent='Fish '+(index+1)+' of '+fish.length
  input.value=a.name||'';$('small').textContent=''
  book.style.setProperty('--body',breed[2]||'#fff9ee')
  book.style.setProperty('--tail',breed[4]||'#bfdfed')
  if(!book.open)book.showModal()
  update()
 }
 prev.onclick=()=>open(index-1);next.onclick=()=>open(index+1)
 close.onclick=()=>book.close()
 $('form').onsubmit=e=>{
  e.preventDefault()
  const a=fish[index],name=fishName(input.value)
  if(name)a.name=name
  else delete a.name
  input.value=name;input.blur();onSave(index)
  $('small').textContent=name?'Named '+name+' on this device.':'Nickname cleared.'
  update()
 }
 $('.flake').onclick=()=>{book.close();onFeed(index)}
 return {open,update}
}
