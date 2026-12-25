import {background,scene,circleMisses} from './scene.js'
import {caption,grade} from './logic.js'

// Re-render the exact displayed frame at print resolution. The result never
// depends on a later animation tick or on a resize after the shutter press.
export function snapshot(frame,backdrop){
  const {w,h,faces,reduced,time}=frame
  const score=grade(faces),message=caption(score)
  const photo=document.createElement('canvas')
  const scale=1800/Math.max(w,h)
  const width=Math.round(w*scale),height=Math.round(h*scale)
  const margin=Math.round(Math.min(width,height)*.038)
  const footer=Math.round(Math.min(130,width*.135))
  photo.width=width+2*margin
  photo.height=height+2*margin+footer
  const c=photo.getContext('2d',{alpha:false})
  c.fillStyle='#fffdf4'
  c.fillRect(0,0,photo.width,photo.height)
  c.save()
  c.translate(margin,margin)
  c.beginPath();c.rect(0,0,width,height);c.clip()
  c.scale(width/w,height/h)
  background(c,w,h,backdrop)
  const spots=scene(c,w,h,faces,time,reduced)
  circleMisses(c,spots,score.misses)
  c.restore()
  const base=height+margin+footer*.54
  c.fillStyle='#16243e'
  c.textBaseline='middle'
  c.font='900 '+footer*.48+'px N, sans-serif'
  c.fillText('Smile, Please!',margin,base,width*.48)
  c.textAlign='right'
  c.fillStyle=score.perfect?'#007763':'#c82c4b'
  c.fillText(score.smiles+' / '+score.total+' smiling',margin+width,base,width*.48)
  c.fillStyle='#596378'
  c.font='700 '+footer*.245+'px N, sans-serif'
  c.fillText('themygames.com',margin+width,base+footer*.42)
  c.textAlign='left'
  c.fillText('Level '+(frame.level+1)+'  ·  '+frame.place,margin,base+footer*.42,width*.66)
  return {photo,score,message,name:'smile-please-'+score.smiles+'-of-'+score.total+'.png'}
}

export function savePhoto(shot){
  const a=document.createElement('a')
  a.download=shot.name
  a.href=shot.photo.toDataURL('image/png')
  document.body.append(a)
  a.click()
  a.remove()
}

export async function sharePhoto(shot){
  const {smiles,total}=shot.score
  const title='Smile, Please!'
  const url='https://themygames.com/games/smile-please/'
  const text='I caught '+smiles+' of '+total+' smiling in '+title+' Can you get everyone?'
  if(navigator.share){
    try{
      const data={title,text,url}
      if(shot.file&&navigator.canShare?.({files:[shot.file]}))data.files=[shot.file]
      await navigator.share(data)
      return ''
    }catch(e){if(e.name==='AbortError')return ''}
  }
  try{
    await navigator.clipboard.writeText(text+' '+url)
    return 'Score and link copied!'
  }catch{return text+' '+url}
}
