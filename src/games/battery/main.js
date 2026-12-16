import {Round,levels} from './logic.js'
import {desk,display,cable,fallback,rect,dot,text,tau} from './art.js'
import './style.css'
const $=s=>document.querySelector(s),stage=$('.stage')
document.body.classList.add('battery')
$('.actions').remove()
const viewport=$('.viewport')
viewport.innerHTML=`<div id="table"><canvas id="surface"></canvas><canvas id="objects"></canvas><canvas id="touch" aria-label="Drag the charging plug to the port" tabindex="0"></canvas></div>
<div id="panel" hidden></div>`
const nav=$('.gamebar')
const hud=document.createElement('div')
hud.id='hud'
hud.innerHTML=`<button id="levels" title="Levels"><span></span> <b></b> ▾</button><div id="clock"><i></i><span></span></div><button id="audio" aria-label="Sound" title="Sound"></button><button id="pause" title="Pause" aria-label="Pause"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/></svg></button>`
nav.insertBefore(hud,$('#next'))
const surface=$('#surface'),gl=$('#objects'),touch=$('#touch'),panel=$('#panel'),hint=$('#status')
const off=()=>document.createElement('canvas'),screen=off(),bg=off()
screen.width=546;screen.height=1128
const c=surface.getContext('2d'),ui=touch.getContext('2d'),s=screen.getContext('2d')
let g,world,scale,width,models,key,dragId,previous=0,paused=false,activeTime=0,fx=0,view='',audio,muted=read('one-muted')===true
let records=read('one-best-v1')
if(!Array.isArray(records))records=[]
const total=()=>records.reduce((n,r)=>n+(r?.stars||0),0)
const unlocked=()=>Math.min(7,records.findIndex(x=>!x)>=0?records.findIndex(x=>!x):records.length)
const set=(el,t)=>{if(el.textContent!==t)el.textContent=t}
const paintButton=()=>{$('#audio').innerHTML='<svg viewBox="0 0 24 24" width="21" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9v6h4l5 4V5L7 9Z"/><path d="'+(muted?'M16 9l6 6m-6 0 6-6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>';$('#audio').setAttribute('aria-pressed',String(!muted))}
paintButton()
function wake(){
 if(muted||!window.AudioContext)return
 try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}catch{}
}
function sound(...freqs){
 if(!audio||muted)return
 freqs.forEach((freq,i)=>{
 const start=audio.currentTime+i*.11,o=audio.createOscillator(),gain=audio.createGain()
 o.frequency.value=freq;gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.09,start+.01);gain.gain.exponentialRampToValueAtTime(.001,start+.29)
 o.connect(gain);gain.connect(audio.destination);o.start(start);o.stop(start+.3)
 })
}
$('#audio').onclick=()=>{muted=!muted;save('one-muted',muted);paintButton();wake();sound(640)}
function resize(){
 let b=touch.getBoundingClientRect()
 if(!b.width||!b.height)return
 let ratio=Math.min(2,window.devicePixelRatio||1,2000/b.width,1536/b.height)
 let w=Math.round(b.width*ratio),h=Math.round(b.height*ratio)
 scale=Math.min(h/720,w/396);width=w/scale;world=h/scale
 for(const el of [surface,touch,bg]){el.width=w;el.height=h}
 const canvas=bg.getContext('2d')
 transform(canvas);canvas.fillStyle='#14211f';canvas.fillRect(-width/2,-world,width,world*3)
 desk(canvas,width,g.n)
 const shrink=Math.min(1,1250/w,1100/h);models?.resize(Math.round(w*shrink),Math.round(h*shrink),width,world)
 draw()
}
function transform(ctx){ctx.setTransform(scale,0,0,scale,touch.width/2,(touch.height-720*scale)/2)}
function start(n){
 g=new Round(n);paused=false;view='';panel.hidden=true;panel.replaceChildren();dragId=null;key='';fx=0
 set($('#levels span'),String(n+1).padStart(2,'0')+' / 08');set($('#levels b'),levels[n][0])
 touch.setAttribute('aria-label',g.hint);resize()
}
function menu(type){
 if(g.drag)g.up(true)
 dragId=null;paused=true;view=type;panel.hidden=false
 const n=g.n
 let title,sub,items='',tag='LEVEL '+(n+1)+' / 8'
 const btn=(id,txt,primary=false)=>'<button data-do="'+id+'" class="'+(primary?'hot':'')+'">'+txt+'</button>'
 if(type==='levels'){
   tag=total()+' / 24 STARS';title='Choose a level';sub='Finish each challenge to unlock the next.'
   items='<div class="grid">'+levels.map(([name],i)=>'<button '+(i>unlocked()?'disabled':'')+' data-do="'+i+'"><small>0'+(i+1)+' · '+(records[i]?'★'.repeat(records[i].stars):i>unlocked()?'Locked':'Ready')+'</small>'+name+'</button>').join('')+'</div>'+btn('close','Back')
 }else if(type==='pause'){
   title='Paused';sub=g.hint;items=btn('close','Resume',true)+btn('retry','Restart')+btn('levels','Levels')
 }else if(type==='lost'){
   title='Power off';sub=['Grab the white end. Line up its metal tip with the center port.','Move the plug around the lower edge of the screen to find the port.','Pull the phone down and left first.','Move the loops apart so the white cord never crosses itself.','Pull the black brick down. Put the white one in its place, then charge.','Once connected, hold the cable at the green mark for 1.5 seconds.','Swipe both alerts off the screen before the next one arrives.','Follow the port as it slows near the edge. Keep holding for a full second.'][n]
   items=btn('retry','Try again',true)+btn('levels','Levels')
 }else if(type==='final'){
   title='All eight saved!';tag='1% BATTERY · COMPLETE';sub='You earned '+total()+' of 24 stars. Your best times add up to '+records.reduce((a,v)=>a+v.time,0).toFixed(1)+' seconds.'
   items=btn('share','Share result',true)+btn('levels','Improve stars')+btn('0','Play again')
 }else{
   title='Charging!';tag='LEVEL '+(n+1)+'   ·   '+'★'.repeat(g.stars)+'☆'.repeat(3-g.stars)
   sub=g.t.toFixed(1)+'s elapsed · '+g.left.toFixed(1)+'s left · Best '+records[n].time.toFixed(1)+'s'
   items=btn(n===7?'final':String(n+1),n===7?'See final score':'Next level',true)+btn('retry','Retry')+btn('levels','Levels')
 }
 panel.innerHTML='<section role="dialog" aria-label="'+title+'"><small>'+tag+'</small><h2>'+title+'</h2><p>'+sub+'</p><div class="options">'+items+'</div></section>'
}
function close(){
 if(['won','lost'].includes(g.phase))return menu(g.phase)
 panel.hidden=true;paused=false;view='';previous=performance.now()
}
panel.onclick=async e=>{
 const b=e.target.closest('button');if(!b)return
 const id=b.dataset.do;wake()
 if(id==='close')close()
 else if(id==='levels'||id==='final')menu(id)
 else if(id==='retry')start(g.n)
 else if(id==='share'){
  const msg='I saved all 8 phones with 1% battery! '+total()+'/24 stars. Can you beat me? '+location.href
  try{if(navigator.share)await navigator.share({text:msg});else{await navigator.clipboard.writeText(msg);b.textContent='Copied!'}}catch(err){if(err.name!=='AbortError')panel.querySelector('p').textContent=msg}
 }else if(+id<=unlocked())start(+id)
}
$('#pause').onclick=()=>paused?close():menu('pause')
$('#levels').onclick=()=>view==='levels'?close():menu('levels')
function pause(){if(!paused&&g.phase==='live')menu('pause')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',pause)
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement)$('#pause').click()})
function point(e){let b=touch.getBoundingClientRect();return{x:((e.clientX-b.left)/b.width-.5)*width,y:360+((e.clientY-b.top)/b.height-.5)*world}}
touch.onpointerdown=e=>{
 if(paused||!e.isPrimary||e.button!==0)return
 if(g.phase==="ready")previous=performance.now()
 wake();touch.setPointerCapture(e.pointerId);dragId=e.pointerId
 g.down(point(e))
 if(g.drag)sound(275)
}
function move(e){
 if(e.pointerId!==dragId||paused)return
 let lock=g.lock;g.move(point(e));if(!lock&&g.lock)sound(600,910)
}
touch.onpointermove=move
touch.onpointerup=e=>{
 if(e.pointerId!==dragId)return
 move(e);const before=g.solved||g.power,kind=g.drag?.kind
 g.up();dragId=null
 if(!before&&(g.solved||g.power)||kind==='message'||kind==='block')sound(510)
}
touch.onlostpointercapture=touch.onpointercancel=e=>{if(e.pointerId===dragId){dragId=null;g.up(true)}}
function adapter(){
 const x=g.block?0:g.plug.x,y=g.block?g.adapter.y:g.plug.y
 rect(c,-100,429,200,83,17,'#848584');rect(c,-100,421,200,83,17,'#e5e1d6')
 dot(c,-76,463,6,'#73bd66')
 for(let a of [-16,16])rect(c,a-4,448,8,27,3,'#171717')
 rect(c,x-46,y-22,92,83,12,g.block?'#101113':'#a5a19a')
 rect(c,x-46,y-29,92,82,12,g.block?'#31343a':'#fffdf5')
 text(c,g.block?'↓':'↑',x,y+24,36,g.block?'#ffd25b':'#444')
}
function draw(){
 if(!scale)return
 const {phone:f,plug:p,n}=g
 c.resetTransform();c.drawImage(bg,0,0);transform(c)
 ui.resetTransform();ui.clearRect(0,0,touch.width,touch.height);transform(ui)
 const hide=n===4&&!g.power
 let k=g.phase+g.lock+n
 if(key!==k){display(s,g);key=k}
 if(n===7){
  for(let side of [-1,1])for(let j=0;j<8;j++)rect(c,side*183-3,(j*120+g.t*156)%960-120,6,62,3,'#f7cc6555')
 }
 c.save();c.shadowColor='#030404de';c.shadowOffsetY=14*scale;c.shadowOffsetX=8*scale;c.shadowBlur=21*scale
 rect(c,f.x-95,f.y-349,190,356,31,'#111')
 c.restore()
 if(g.n===4&&g.power){
  rect(c,49,478,126,82,14,'#a2a7a4');rect(c,49,470,126,82,14,'#d9d6d0')
  rect(c,77,489,70,82,11,'#ebe9df');dot(c,111,524,5,'#27bd67')
 }
 if(hide)adapter()
 else{
  cable(c,g)
  c.save();c.translate(p.x+6,p.y+9);c.rotate(g.angle);c.shadowColor='#0009';c.shadowBlur=10*scale;rect(c,-16,16,33,58,7,'#0005');c.restore()
 }
 if(models)models.draw(g,k,hide);else fallback(c,g,screen,hide)
 if(n===1&&!g.lock){
  let light=ui.createRadialGradient(p.x,p.y-36,34,p.x,p.y-36,149)
  light.addColorStop(0,'#01040a00');light.addColorStop(1,'#020309f7')
  ui.fillStyle=light;ui.fillRect(-width/2,-world,width,world*3)
 }
 if(n===5&&g.lock){
   const x=f.x,y=f.y
   ui.lineWidth=11;ui.lineCap='round'
   function arc(start,end,color){ui.beginPath();ui.arc(x,y,124,Math.PI/2-end,Math.PI/2-start);ui.strokeStyle=color;ui.stroke()}
   arc(-1,1,'#091515');arc(g.target-.18,g.target+.18,'#46f5a6')
   dot(ui,x+124*Math.sin(g.angle),y+124*Math.cos(g.angle),9,'white')
 }
 if(n===6&&!g.lock){
  const msgs=['Are you there?','Your ride is here','Dinner at eight?','Call me back','Photo received']
  g.messages.forEach((id,i)=>{
   let x=g.drag?.index===i?g.drag.delta:0,y=368-i*104
   rect(ui,x-159,y,318,86,18,'#fffdf8fa');dot(ui,x-122,y+43,21,['#e96948','#438870','#7567c0'][id%3])
   text(ui,['M','J','A'][id%3],x-122,y+50,20)
   text(ui,msgs[id%msgs.length],x+20,y+37,20,'#162329');text(ui,'←   Swipe away   →',x+20,y+63,15,'#596766')
  })
 }
 if(g.n===2&&!g.lock){
   rect(ui,-116,687,52,33,6,'#b9b9ae');rect(ui,-113,690,46,30,6,'#eeeae1')
 }
 if(!g.lock&&!hide&&!(n===3&&!g.solved)&&!(n===6&&g.messages.length)){
  if(n!==1||g.near()){
    ui.strokeStyle=g.near()?'#60ffab':'#ffcc57';ui.lineWidth=3;ui.beginPath();ui.moveTo(f.x-14,f.y+10);ui.lineTo(f.x+14,f.y+10);ui.stroke()
  }
  if(!g.drag&&g.phase==='ready'){
   let x=p.x,y=p.y+44
   ui.strokeStyle='#ffd366bb';ui.lineWidth=2;ui.beginPath();ui.arc(x,y,36+4*Math.sin(activeTime*4),0,tau);ui.stroke()
   if(n===0){ui.beginPath();ui.setLineDash([3,8]);ui.moveTo(x,y-86);ui.lineTo(f.x,f.y+24);ui.stroke();ui.setLineDash([])}
  }
 }
 if(g.fill>0){
  rect(ui,f.x-65,f.y-79,130,12,6,'#001c1d');rect(ui,f.x-63,f.y-77,126*g.fill,8,4,'#67ffc0')
 }
 set(hint,g.hint);if(touch.getAttribute('aria-label')!==g.hint)touch.setAttribute('aria-label',g.hint)
 set($('#clock span'),g.left.toFixed(1)+'s')
 $('#clock').classList.toggle('danger',g.left<5)
 $('#clock i').style.width=g.left/g.limit*100+'%'
}
function frame(t){
 let dt=previous?Math.min(1,Math.max(0,(t-previous)/1000)):0;previous=t
 if(!paused&&!document.hidden){
   activeTime+=dt
   const last=g.phase,sec=Math.ceil(g.left),messages=g.messages.length
   g.step(dt)
   if(Math.ceil(g.left)<sec&&sec<=5)sound(390)
   if(g.messages.length>messages)sound(780,860)
   if(last!==g.phase&&g.phase==='won'){
    const old=records[g.n]
    records[g.n]={time:Math.min(old?.time??Infinity,g.t),stars:Math.max(old?.stars||0,g.stars)}
    save('one-best-v1',records);fx=.52;sound(523,659,784,1046)
   }else if(last!==g.phase&&g.phase==='lost'){fx=.4;sound(360,255,140)}
   draw()
   if(fx>0){fx-=dt;if(fx<=0)menu(g.phase)}
 }
 requestAnimationFrame(frame)
}
start(unlocked());new ResizeObserver(resize).observe(viewport)
requestAnimationFrame(frame)
if(gl.getContext('webgl2',{alpha:true,antialias:true})){
 import('./models.js').then(m=>{models=m.build(gl,screen);resize()}).catch(()=>{models=null;gl.hidden=true})
 gl.addEventListener('webglcontextlost',()=>{models=null;gl.hidden=true})
}
