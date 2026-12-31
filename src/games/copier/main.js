import {mount} from '../mini/shell.js'
import {rect,line,label} from '../mini/art.js'
import {cat,pawMark,names} from './cat.js'
import {base,laser,panel} from './machine.js'
import {albumSize,clamp,expose,inspect,layout,scanSeconds,demo,samplePoint,packAlbum,restoreAlbum} from './scan.js'

const ink='#262938',paper='#fffef5'
function sheet(w,h,k=2){
  const el=document.createElement('canvas')
  el.width=w*k;el.height=h*k
  const c=el.getContext('2d',{alpha:true})
  c.scale(k,k);c.lineCap=c.lineJoin='round'
  return c
}
function makeStamp(id){
  const c=sheet(480,300,2)
  c.translate(240,150);cat(c,id,0,0,true)
  // Map the drawn fur to a photocopier's black toner once per coat.
  const img=c.getImageData(0,0,960,600),d=img.data
  for(let i=0;i<d.length;i+=4){
    if(!d[i+3])continue
    const v=clamp((.26*d[i]+.6*d[i+1]+.14*d[i+2]-65)*1.08,0,231)
    d[i]=v+21;d[i+1]=v+22;d[i+2]=v+24
  }
  c.putImageData(img,0,0)
  return c.canvas
}
function drawColumn(c,stamp,k,i,[d,y]){
  if(d<=-239||d>=239)return
  c.drawImage(stamp,480+2*d-1/k,0,2/k,600,i,(y-150)*k,1,300*k)
}
function makePrint(image,title,n,id){
  const w=image.width/2+40,h=image.height/2+133
  const p=sheet(w,h)
  rect(p,0,0,w,h,paper)
  p.save();p.setLineDash([4,5])
  line(p,17,56,w-17,56,ink,1.4);line(p,17,h-66,w-17,h-66,ink,1.4)
  p.restore()
  pawMark(p,35,29,.77,ink)
  label(p,'COPY CAT',61,31,23,ink,'left')
  label(p,'No. '+String(n).padStart(3,'0'),w-21,31,20,ink,'right')
  p.drawImage(image,20,60,w-40,h-133)
  label(p,title,21,h-39,w<600?27:32,ink,'left')
  label(p,'themygames.com',22,h-15,15,'#636873','left')
  p.save();p.translate(w-81,h-33);p.rotate(-.08)
  rect(p,-59,-16,118,32,null,'#363b52',2.6,6)
  label(p,names[id].toUpperCase(),0,1,20,'#363b52')
  p.restore()
  return p.canvas
}
// Export only on demand, once. Save and Share use the very same PNG and
// never need to wait for a background encoder after the user's gesture.
function png(record){
  return record.png??=record.image.toDataURL('image/png')
}
function pngBlob(record){
  if(record.blob)return record.blob
  const data=atob(png(record).split(',')[1])
  const bytes=new Uint8Array(data.length)
  for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
  return record.blob=new Blob([bytes],{type:'image/png'})
}
function download(record){
  const a=document.createElement('a')
  a.download='copy-cat-'+record.serial+'.png'
  a.href=png(record)
  document.body.append(a);a.click();a.remove()
}

mount(api=>{
  const {w,h,portrait}=api,b=layout(portrait)
  const frame=sheet(w,h)
  base(frame,b,w,h,portrait)
  const original=sheet(b.w,b.h)
  const home={x:b.w/2,y:b.h/2}
  const history=restoreAlbum(window.read?.('copy-cat-prints')),arrows=new Set()
  const saved=Number(window.read?.('copy-cat-no'))
  let serial=Math.max(Number.isSafeInteger(saved)&&saved<Number.MAX_SAFE_INTEGER?saved:0,0,...history.map(card=>card.serial))
  let id=0,preset=0,stamp=makeStamp(0),t=0,time,mode,actual,aim,held,sample,points,auto,selected=0
  let print
  const rate=b.w/scanSeconds
  function reset(){
    mode='ready';held=null;time=0;auto=false
    aim={...home};actual={...home};arrows.clear()
    api.hint('Drag the cat with the light or wiggle it back and forth.')
    api.score('')
    api.buttons('Scan','Switch cat',history.length?'Prints ('+history.length+')':'Surprise')
  }
  function switchCat(){
    id=(id+1)%names.length;stamp=makeStamp(id)
    api.tone(630,.12,'triangle',.08,970)
    aim={...home};api.hint(names[id]+' is ready. Drag during the scan to stretch the print.')
  }
  function start(demo=false){
    if(mode!=='ready')return
    mode='scan';auto=demo;time=0;points=[]
    if(demo)preset=(preset+1)%3
    original.clearRect(0,0,b.w,b.h)
    sample={...actual,i:0}
    api.hint(demo?'Auto scan. Grab the cat any time to take over.':'Follow the beam for a long cat. Reverse for extra faces!')
    api.buttons('Start over');api.tone(820,.13,'triangle',.09,520)
    api.score('0%')
  }
  function cutStrip(dt){
    const until=Math.min(b.w,Math.floor(time*rate))
    const k=b.k
    expose(sample,until,actual,(i,x,y)=>{
      const point=samplePoint((i+.5-x)/k,y/k)
      points.push(point)
      drawColumn(original,stamp,k,i,point)
    })
    const pct=Math.floor(until/b.w*100)
    api.score(pct+'%')
    if(Math.floor(time*7)!==Math.floor((time-dt)*7))
      api.tone(104+time*9,.052,'triangle',.035,80)
    if(until===b.w){
      const {name}=inspect(points)
      const image=makePrint(original.canvas,name,++serial,id)
      const record={image,name,serial,id,portrait,points}
      history.unshift(record)
      if(history.length>albumSize)history.pop()
      window.save?.('copy-cat-no',serial)
      window.save?.('copy-cat-prints',packAlbum(history))
      mode='eject';time=0;held=null;selected=0
      api.hint('Printing…');api.buttons();api.score('')
      api.tone(174,.53,'triangle',.075,360)
    }
  }
  // A coat swap redraws the original beam path. It never pushes a print
  // out of the six saved slots, and never reuses a previous coat's PNG.
  function show(i,coatId=history[i].id){
    mode='print';selected=i;time=0;held=null
    const source=history[i]
    const card=print=coatId===source.id?source:{
      id:coatId,name:source.name,serial:source.serial,portrait:source.portrait,points:source.points
    }
    if(!card.image){
      const size=layout(card.portrait),copy=sheet(size.w,size.h)
      const coat=card.id===id?stamp:makeStamp(card.id)
      card.points.forEach((point,j)=>drawColumn(copy,coat,size.k,j,point))
      card.image=makePrint(copy.canvas,card.name,card.serial,card.id)
    }
    api.score('#'+card.serial)
    api.hint(card.name+(history.length>1?' · '+(i+1)+'/'+history.length+' · Tap or swipe to browse.':' · A one-of-a-kind print!'))
    if(card!==source)api.hint(names[coatId]+' remix · Original saved in Prints.')
    api.buttons('New scan','Save PNG','Share','Swap cat')
  }
  async function share(){
    const record=print
    const text=record.name+' · Copy Cat · '+location.origin+location.pathname
    const finish=msg=>{if(mode==='print'&&print===record)api.hint(msg)}
    try{
      const blob=pngBlob(record)
      const files=window.File?[new File([blob],'copy-cat.png',{type:'image/png'})]:[]
      if(files.length&&navigator.canShare?.({files})){
        await navigator.share({files,title:'Copy Cat',text});return
      }
      if(window.ClipboardItem&&navigator.clipboard?.write){
        await navigator.clipboard.write([new ClipboardItem({'image/png':blob})])
        finish('Print copied. Paste it into a chat!');return
      }
      if(navigator.share){await navigator.share({title:'Copy Cat',text});return}
      await navigator.clipboard.writeText(text);finish('Game link copied. Save the PNG to share your print.')
    }catch(e){
      if(e.name==='AbortError')return
      finish('Save the PNG to share this print.')
    }
  }
  function action(i){
    if(mode==='ready'){
      if(i===0)start()
      else if(i===1)switchCat()
      else if(history.length)show(0)
      else start(true)
    }else if(mode==='scan')reset()
    else if(mode==='print'){
      if(i===0)reset()
      if(i===1){
        const record=print
        download(record)
        api.hint('PNG ready. Check your downloads.')
      }
      if(i===2)share()
      if(i===3){
        show(selected,(print.id+1)%names.length)
        api.tone(410,.12,'triangle',.07,775)
      }
    }
  }
  function move(x,y){
    if(!held||mode==='print')return
    aim.x=clamp(x-b.x+held.dx,20,b.w-20)
    aim.y=clamp(y-b.y+held.dy,46,b.h-46)
    if(Math.hypot(x-held.x,y-held.y)>4&&mode==='ready')start()
  }
  function down(x,y){
    if(mode==='print'){
      if(history.length>1)held={x,y}
      return
    }
    if(mode==='eject')return
    if(mode==='ready'&&y>b.y+b.h+16){
      if(Math.abs(y-b.y-b.h-(portrait?60:55))>26)return
      if(Math.abs(x-(b.x+(portrait?70:94)))<(portrait?74:96))switchCat()
      else if(Math.abs(x-(w/2+(portrait?29:0)))<54)start(true)
      else if(Math.abs(x-(b.x+b.w-(portrait?32:48)))<41)start()
      return
    }
    if(y<b.y-8||y>b.y+b.h+8)return
    auto=false
    const dx=actual.x-(x-b.x),dy=actual.y-(y-b.y)
    const grab=Math.abs(dx)<204*b.k&&Math.abs(dy)<143*b.k
    held={x,y,dx:grab?dx:0,dy:grab?dy:0}
    move(x,y)
  }
  function step(dt){
    t+=dt;time+=dt
    if(mode==='eject'){
      if(time>.83){show(0);api.tone(920,.14,'sine',.08,1360)}
      return
    }
    if(mode==='print')return
    if(auto)aim=demo(b,time/scanSeconds,preset)
    const dir=key=>Number(arrows.has('Arrow'+key))
    if(arrows.size){
      aim.x=clamp(aim.x+dt*b.w*.51*(dir('Right')-dir('Left')),20,b.w-20)
      aim.y=clamp(aim.y+dt*b.h*.81*(dir('Down')-dir('Up')),46,b.h-46)
    }
    const lerp=1-Math.exp(-dt*23)
    actual.x+=(aim.x-actual.x)*lerp;actual.y+=(aim.y-actual.y)*lerp
    if(mode==='scan')cutStrip(dt)
  }
  function draw(c){
    c.drawImage(frame.canvas,0,0,w,h)
    const f=mode==='scan'?Math.min(time/scanSeconds,1):0
    panel(c,b,w,h,portrait,mode,id,t,f)
    c.save();c.translate(b.x,b.y)
    c.beginPath();c.rect(0,0,b.w,b.h);c.clip()
    if(mode==='scan'||mode==='eject'){
      const x=mode==='scan'?sample.i:b.w
      rect(c,0,0,x,b.h,'#fffef5')
      c.drawImage(original.canvas,0,0,b.w,b.h)
    }
    function animal(alpha){
      c.save();c.translate(actual.x,actual.y);c.scale(b.k,b.k)
      c.globalAlpha=alpha
      cat(c,id,t,mode==='ready'?Math.sin(t*1.3):clamp((sample.i-actual.x+90*b.k)/80,-1,1),mode==='scan')
      c.restore()
    }
    if(mode==='ready')animal(1)
    if(mode==='scan'){
      const x=sample.i
      c.save();c.beginPath();c.rect(x,0,b.w-x,b.h);c.clip();animal(1);c.restore()
      c.save();c.beginPath();c.rect(0,0,x,b.h);c.clip();animal(.15);c.restore()
      laser(c,x,b.h,t)
    }
    c.restore()
    if(mode==='eject'||mode==='print'){
      const card=(mode==='print'?print:history[selected]).image
      const k=Math.min((w-28)/card.width,(h-32)/card.height)
      const q=mode==='print'?1:1-Math.pow(1-clamp(time/.83,0,1),3)
      rect(c,0,0,w,h,'rgba(8,25,45,'+(.55*q)+')')
      c.save()
      const slot=h-(portrait?98:61)
      if(mode==='eject'){
        c.beginPath();c.rect(0,0,w,slot+(h-slot)*q);c.clip()
      }
      c.translate(w/2,h/2+(1-q)*(slot-h/2+card.height*k/2))
      c.rotate(-.017-(1-q)*.08);c.scale(k,k)
      if(history.length>1){
        c.save();c.rotate(.048);rect(c,-card.width/2,-card.height/2,card.width,card.height,'#e6dece',ink,4);c.restore()
      }
      c.shadowColor='#0006';c.shadowBlur=24;c.shadowOffsetY=9
      c.drawImage(card,-card.width/2,-card.height/2);c.restore()
    }
  }
  function up(x,y){
    if(!held)return
    if(mode==='print'){
      const dx=x-held.x,dy=y-held.y
      if(Math.abs(dy)<24||Math.abs(dx)>Math.abs(dy)){
        show((selected+(dx>28?history.length-1:1))%history.length)
      }
    }else move(x,y)
    held=null
  }
  return {reset,draw,step,down,move,up,staticFrame:()=>mode==='print'?print:null,accepts:code=>code.startsWith('Arrow'),
    action,cancel(){held=null},key(code,on){
      if(!code.startsWith('Arrow'))return
      if(on&&mode==='print'){show((selected+(code==='ArrowLeft'?history.length-1:1))%history.length);return}
      if(on){auto=false;arrows.add(code)}else arrows.delete(code)
    }}
})
