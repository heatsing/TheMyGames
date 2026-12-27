import {drawCode} from './print-code.js'
import {inviteText,inviteURL} from './challenge.js'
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
  const footer=Math.round(width*.151)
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
  const base=height+margin,mid=base+footer*.55
  const edge=margin+width
  c.textBaseline='middle'
  c.fillStyle='#17243f'
  c.font='900 '+footer*.4+'px N, sans-serif'
  c.fillText('Smile, Please!',margin,base+footer*.39,width*.455)
  c.font='700 '+footer*.195+'px N, sans-serif'
  c.fillStyle='#425573'
  c.fillText('Level '+(frame.level+1)+'  ·  '+frame.place,margin,base+footer*.8,width*.43)
  c.textAlign='right'
  c.fillStyle=score.perfect?'#007860':'#cf3051'
  c.font='900 '+footer*.33+'px N, sans-serif'
  c.fillText(score.smiles+'/'+score.total+' smiling',edge-footer*1.02,base+footer*.4,width*.36)
  c.font='900 '+footer*.205+'px N, sans-serif'
  c.fillStyle='#17243f'
  c.fillText('themygames.com',edge-footer*1.02,base+footer*.8,width*.36)
  drawCode(c,edge,mid,footer)
  return {photo,score,message,name:'smile-please-'+score.smiles+'-of-'+score.total+'.png'}
}

// Start encoding immediately. All gesture handlers below use the finished PNG
// synchronously so the browser can still recognize the tap as user activation.
export function preparePhoto(shot,current,ready){
  const finish=blob=>{
    if(!current())return
    if(blob){
      shot.blob=blob
      try{shot.url=URL.createObjectURL(blob)}catch{}
      try{shot.file=new File([blob],shot.name,{type:'image/png'})}catch{}
    }
    if(!shot.url){
      try{shot.url=shot.photo.toDataURL('image/png')}catch{}
    }
    ready()
  }
  try{shot.photo.toBlob(finish,'image/png')}catch{finish(null)}
}
export function releasePhoto(shot){
  if(!shot)return
  if(shot.url?.startsWith('blob:'))URL.revokeObjectURL(shot.url)
  shot.photo.width=0
  shot.payload=shot.blob=shot.file=shot.url=null
}
export function savePhoto(shot){
  const a=document.createElement('a')
  a.download=shot.name
  a.href=shot.url
  document.body.append(a)
  a.click()
  a.remove()
}
export function canCopyPhoto(shot){
  try{
    return !!(shot.blob&&navigator.clipboard?.write&&typeof ClipboardItem!=='undefined'
      &&ClipboardItem.supports?.('image/png')!==false)
  }catch{return false}
}
export function copyPhoto(shot){
  return navigator.clipboard.write([new ClipboardItem({'image/png':shot.blob})])
}
export function filePayload(shot){
  if(!shot.file||!navigator.share||!navigator.canShare)return null
  const files=[shot.file]
  try{
    if(!navigator.canShare({files}))return null
    const data={files,title:'Smile, Please!',text:inviteText(shot.score),url:inviteURL(shot.score,'native')}
    try{if(navigator.canShare(data))return data}catch{}
    return {files}
  }catch{return null}
}
export function sharePhoto(shot){
  return navigator.share(shot.payload)
}
