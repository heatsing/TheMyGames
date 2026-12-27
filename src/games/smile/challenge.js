import {sizes} from './logic.js'

const base='https://themygames.com/games/smile-please/'

// Only the target score and group size are accepted. Never trust a level, URL,
// caption or progression flag from the query string.
export function readChallenge(search){
  const values=new URLSearchParams(search).getAll('sp')
  if(values.length!==1||!/^(0|[1-9]\d?)-[1-9]\d?$/.test(values[0]))return null
  const [smiles,total]=values[0].split('-').map(Number)
  const level=sizes.indexOf(total)
  if(level<0||smiles>total)return null
  return {level,smiles,total}
}

export function inviteText({smiles,total,misses,perfect}){
  const score=smiles+'/'+total
  if(perfect)return total===30?'30/30. Even the back row smiled. Can you match it in one shot?':
    score+' smiles in one shot. Can you match it?'
  const pet=misses.find(m=>m.pose==='dog'||m.pose==='cat')
  const joke=pet?.pose==='dog'?'The dog thinks this is his headshot.':
    pet?'The cat insisted on being in it.':misses.length>2?'It was going so well.':
    ({blink:'I said “cheese.” Someone heard “nap.”',yawn:'My audience is yawning.',
      look:'Something off camera was way more interesting.',run:'Nobody told the kid to stop.',
      tongue:'Someone had other plans.',sneeze:'One sneeze. Terrible timing.',
      pick:'Great time to pick your nose.'})[misses[0]?.pose]||'So close.'
  return score+' smiles. '+joke+' Can you get all '+total+'?'
}

export function inviteURL({smiles,total},source='copy'){
  const url=new URL(base)
  url.search=new URLSearchParams({sp:smiles+'-'+total,utm_source:source,utm_medium:'social',utm_campaign:'smile_please'})
  return url.href
}

export function shareLinks(score){
  const text=encodeURIComponent(inviteText(score))
  const link=source=>encodeURIComponent(inviteURL(score,source))
  return {
    whatsapp:'https://wa.me/?text='+text+'%20'+link('whatsapp'),
    x:'https://x.com/intent/tweet?text='+text+'&url='+link('x'),
    telegram:'https://t.me/share/url?url='+link('telegram')+'&text='+text
  }
}
