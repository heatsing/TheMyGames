import {preparePhoto,savePhoto,canCopyPhoto,copyPhoto,filePayload,sharePhoto} from './snapshot.js'
import {inviteText,inviteURL,shareLinks} from './challenge.js'

export function mountReview(review,icon){
  const copy=icon('M8 8h12v13H8zM15 5V3H3v13h2')
  const link=icon('M9.5 14.5l5-5M8 10l-3 3a4.24 4.24 0 0 0 6 6l3-3M10 8l3-3a4.24 4.24 0 0 1 6 6l-3 3')
  const share=icon('M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3')
  const smile=icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 6 8 0M8.5 9v.5m7-.5v.5')
  const art=(path)=>'<svg class="sp-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
  review.innerHTML=`
  <div id="sp-result">
    <div id="sp-picture">
      <button type="button" id="sp-print" aria-label="Enlarge photo"></button>
      <span id="sp-timing" hidden></span>
    </div>
    <div id="sp-details">
      <div id="sp-caption" role="status">
        <div id="sp-score">${smile}<b></b><span id="sp-badge" hidden></span><button id="sp-compare" hidden></button></div>
        <div id="sp-verdict"></div>
      </div>
      <div id="sp-buttons">
        <button id="sp-advance"></button>
        <button id="sp-share" hidden>${share}Share photo</button>
        <button id="sp-copy" hidden>${copy}Copy photo</button>
        <button id="sp-save" disabled>${icon('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')}Download</button>
      </div>
      <button id="sp-exit" hidden>Back to my game</button>
      <section id="sp-challenge" aria-labelledby="sp-invite-title">
        <h2 id="sp-invite-title">Challenge a friend</h2>
        <p id="sp-words"></p>
        <div id="sp-links">
          <button id="sp-invite" title="Copy score, caption and challenge link">${copy}Copy invite</button>
          <button id="sp-link" aria-label="Copy challenge link only" title="Copy link only">${link}</button>
          <a data-app="whatsapp" aria-label="Share invite on WhatsApp, text and link only" title="WhatsApp · text and link" target="_blank" rel="noopener noreferrer">${art('M12 1a10.9 10.9 0 0 0-9.5 16.3L1 23l5.9-1.5A10.95 10.95 0 1 0 12 1zm0 2a9 9 0 1 1-4.6 16.7l-.4-.2-3.2.8.85-3.15-.29-.5A9 9 0 0 1 12 3zM8.3 6.9c-.35 0-.63.07-.92.38-.3.33-1.12 1-1.12 2.58 0 1.53 1.1 3 1.27 3.22.17.2 2.22 3.45 5.42 4.6 2.68.98 3.22.41 3.82.08.56-.35 1.37-1.13 1.22-2.23-.05-.19-.19-.26-.49-.41l-2.44-1.16c-.31-.12-.48-.11-.7.17l-1.04 1.24c-.22.21-.4.17-.69.04-1.66-.73-2.76-1.69-3.55-3.07-.19-.28-.01-.48.13-.65l.69-.78c.23-.3.26-.52.14-.83L9 7.39c-.19-.5-.43-.49-.7-.49z') }</a>
          <a data-app="x" aria-label="Post invite on X, text and link only" title="X · text and link" target="_blank" rel="noopener noreferrer">${art('M18.9 2H22l-7 8.1L23 22h-6.6l-5.1-7.4L4.8 22H1.6L10 12.7 2.5 2H9l4.7 6.6L18.9 2Zm-1.3 18h1.8L8 3.9H6.1Z') }</a>
          <a data-app="telegram" aria-label="Share invite on Telegram, text and link only" title="Telegram · text and link" target="_blank" rel="noopener noreferrer">${art('M2 10.4 20.6 3c1.1-.4 1.8.3 1.5 1.7l-3 15c-.2 1.2-1 1.6-2.1 1l-6.5-4.8 7.8-7.2c.52-.51.13-.8-.47-.42l-9.7 6.1L2 12.5c-1.2-.3-1.3-1.5 0-2.1Z') }</a>
        </div>
        <textarea id="sp-manual" readonly aria-label="Select and copy your invitation" hidden></textarea>
      </section>
      <div id="sp-notice" role="status" aria-live="polite"></div>
    </div>
  </div>
  <dialog id="sp-large" aria-label="Your group photo">
    <button aria-label="Close photo">${icon('M5 5l14 14M19 5 5 19')}</button>
    <img alt="">
  </dialog>`
  const find=sel=>review.querySelector(sel)
  const print=find('#sp-print'),large=find('#sp-large'),save=find('#sp-save')
  const send=find('#sp-share'),duplicate=find('#sp-copy'),manual=find('#sp-manual')
  const notice=find('#sp-notice')
  let timer
  function tell(message){
    clearTimeout(timer)
    notice.textContent=message
    if(message)timer=setTimeout(()=>{notice.textContent=''},4400)
  }
  large.querySelector('button').onclick=()=>large.close()
  large.onclick=e=>{if(e.target===large)large.close()}
  large.onclose=()=>large.querySelector('img').removeAttribute('src')
  return function showPhoto(shot,current,verdict){
    const {score}=shot
    const alt='Group photo with '+score.smiles+' of '+score.total+' smiling. '+shot.message
    tell('')
    manual.value=''
    manual.hidden=true
    print.disabled=save.disabled=true
    send.hidden=duplicate.hidden=true
    send.innerHTML=share+'Share photo'
    print.replaceChildren(shot.photo)
    shot.photo.setAttribute('aria-label',alt)
    find('#sp-score b').textContent=score.smiles+' / '+score.total+' smiling'
    find('#sp-verdict').textContent=verdict||shot.message
    find('#sp-words').textContent=inviteText(score)
    const links=shareLinks(score)
    review.querySelectorAll('[data-app]').forEach(a=>{a.href=links[a.dataset.app]})
    function actions(){
      const nativeFirst=matchMedia('(pointer:coarse)').matches
      const items=!shot.payload?.files?[duplicate,save,send]:
        nativeFirst?[send,duplicate,save]:[duplicate,send,save]
      let first=true
      for(const item of items){
        item.classList.toggle('sp-photo-main',first&&!item.hidden)
        if(!item.hidden)first=false
        find('#sp-buttons').append(item)
      }
    }
    actions()
    preparePhoto(shot,current,()=>{
      if(!shot.url){tell('Couldn’t prepare the PNG. You can still copy the invite.');return}
      const picture=new Image()
      picture.src=shot.url
      picture.alt=alt
      print.replaceChildren(picture)
      print.disabled=save.disabled=false
      shot.payload=filePayload(shot)
      send.hidden=!shot.payload
      if(!shot.payload&&navigator.share){
        const invite={title:'Smile, Please!',text:inviteText(score),url:inviteURL(score,'native')}
        try{
          if(!navigator.canShare||navigator.canShare(invite)){
            shot.payload=invite
            send.innerHTML=share+'Share invite'
            send.hidden=false
          }
        }catch{}
      }
      duplicate.hidden=!canCopyPhoto(shot)
      actions()
    })
    print.onclick=()=>{
      const img=large.querySelector('img')
      img.src=shot.url
      img.alt=alt
      if(large.showModal)large.showModal()
      else window.open(shot.url,'_blank','noopener')
    }
    save.onclick=()=>{
      try{
        savePhoto(shot)
        tell('If the download doesn’t start, open the photo and save it.')
      }catch{tell('Open the photo and save it from your browser.')}
    }
    send.onclick=async()=>{
      tell('')
      try{await sharePhoto(shot)}
      catch(error){
        if(current()&&error?.name!=='AbortError'){
          tell(shot.payload.files?'Photo sharing unavailable. Download the PNG or open the photo to save it.':
            'Sharing unavailable. Use Copy invite instead.')
        }
      }
    }
    duplicate.onclick=async()=>{
      try{
        await copyPhoto(shot)
        if(current())tell('Photo copied! Paste it into your chat.')
      }catch{
        if(current())tell('Can’t copy here. Download the PNG or open the photo to save it.')
      }
    }
    async function copyText(invite){
      const text=(invite?inviteText(score)+'\n':'')+inviteURL(score,invite?'invite':'copy')
      try{
        await navigator.clipboard.writeText(text)
        if(current()){manual.hidden=true;tell(invite?'Invite and link copied!':'Challenge link copied!')}
      }catch{
        if(!current())return
        manual.hidden=false
        manual.value=text
        manual.focus()
        manual.select()
        tell('Select the text and copy it manually.')
      }
    }
    find('#sp-invite').onclick=()=>copyText(true)
    find('#sp-link').onclick=()=>copyText(false)
  }
}
