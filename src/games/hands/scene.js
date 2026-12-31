import {handModel} from './model.js'
import {rivals,names} from './duel.mjs'

const {PI,min,max,cos,sin}=Math
const ink='#142338',cream='#fffcdf',gold='#ffe04a'
const sprites=new Map()
function hand(player,shape,step=3){
 const id=player+'-'+shape+'-'+(shape?step:3)
 if(!sprites.has(id))sprites.set(id,handModel(player,shape,step/3,step===3?1.35:.72))
 return sprites.get(id)
}
// Build a single pose per task so early input need not wait for the full set.
let prepare
export function warm(level){
 clearTimeout(prepare)
 const queue=[]
 for(const step of [3,1,2]){
  for(const id of [0,level+1])for(let shape=1;shape<=2;shape++)queue.push([id,shape,step])
 }
 function next(){
  hand(...queue.shift())
  if(queue.length)prepare=setTimeout(next,50)
 }
 prepare=setTimeout(next,75)
}
const colors=[['#49d5c0','#118a91'],['#ff7f60','#ca394f'],['#bb82fc','#7240ae'],['#609fff','#2f46ab']]
export function courtScale(w,h){
 return w<h*1.06 ? min(w/412,h/740) : min(w/970,h/524)
}
export function render(c,w,h,g,{time=0,mode='idle',phase=0,preview=null,best=0,cover=false,still=false}={}){
 const portrait=w<h*1.06,u=courtScale(w,h)
 const x=w/2,y=h/2,enemy=g.mystery?3:g.level+1
 const rival=g.mystery?{name:'???',hint:'Spot the pattern. Who are you playing?'}:rivals[g.level]
 const small=!portrait&&u<.72
 const revealed=mode==='reveal'||mode==='over'
 const countdown=mode==='count'
 const flash=revealed&&!still?max(0,1-phase*2):0
 function circle(x,y,r,color,stroke=0){
  c.beginPath();c.arc(x,y,r,0,2*PI)
  if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}
  else{c.fillStyle=color;c.fill()}
 }
 function type(text,X,Y,size,color=cream,width=w){
  if(small&&size<=20)size=min(22,max(size,11.5/u))
  c.fillStyle=color;c.font='900 '+size+'px N, sans-serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText(text,X,Y,width)
 }
 function path(x1,y1,x2,y2,stroke,color){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=stroke;c.strokeStyle=color;c.stroke()
 }
 function pill(X,Y,W,H,fill){
  c.fillStyle=fill;c.beginPath();c.roundRect(X-W/2,Y-H/2,W,H,H/2);c.fill()
 }
 c.save()
 c.translate(x,y)
 // Two halves of the court.
 for(let side=0;side<2;side++){
  const p=colors[side?enemy:0],gradient=c.createRadialGradient(0,0,0,0,0,Math.hypot(x,y))
  gradient.addColorStop(0,p[0]);gradient.addColorStop(1,p[1]);c.fillStyle=gradient
  c.beginPath()
  if(portrait){
   const dir=side?-1:1
   c.moveTo(-x,-x*.29);c.lineTo(x,x*.29);c.lineTo(x,y*dir);c.lineTo(-x,y*dir)
  }else{
   const dir=side?1:-1
   c.moveTo(y*.19,-y);c.lineTo(-y*.19,y);c.lineTo(x*dir,y);c.lineTo(x*dir,-y)
  }
  c.fill()
 }
 const line='rgba(255,255,241,.34)'
 if(portrait)path(-x,-x*.29,x,x*.29,7*u,line)
 else path(y*.19,-y,-y*.19,y,7*u,line)
 c.scale(u,u)
 circle(0,0,125,line,6);circle(0,0,136,line,1.5)
 const T=y/u,L=x/u
 for(let j=0;j<2;j++){
  c.save()
  if(j)c.rotate(PI)
  for(let i=0;i<3;i++){
   const a=L-45-i*26
   path(a+160,-200,a-160,200,12,'#ffffff13')
  }
  for(let a=0;a<14;a++)for(let b=0;b<10;b++)circle(-L+12+a*14,-T+11+b*14,max(.2,4-(a+b)*.23),'#ffffff29')
  c.restore()
 }
 const beat=countdown&&!still?sin(phase*PI*3)**2:0
 for(let side=0;side<2;side++){
  c.save()
  const win=revealed&&(side?g.result<0:g.result>0)
  const move=revealed?(side?g.rival:g.last):(!side&&preview!==null?preview:0)
  const step=revealed&&!still?min(3,1+Math.floor(phase*17)):3
  const motion=sin(time*2+side*1.6)*5,show=cover?1.23:1
  const retreat=(move===0?0:move===1?69:65)*show
  const distance=(portrait?224:282)*show+retreat+beat*43-15*flash
  if(portrait){
   if(side)c.rotate(PI)
   c.translate(-36+motion,distance)
   if(side)c.scale(-1,1)
   c.rotate((side?-1:1)*(.19+beat*.18))
  }else{
   if(side)c.scale(-1,1)
   c.translate(-distance,31+motion-beat*31)
   c.rotate(PI*.5-.14-beat*.22)
  }
  const s=(portrait?.89:1.12)*show
  c.scale(s,s)
  const sprite=hand(side?enemy:0,move,step)
  c.shadowBlur=17*u;c.shadowOffsetY=16*u;c.shadowColor='#10233e70'
  c.drawImage(sprite,-191,-306,360,374)
  // Knitted cuff, striped sleeve and scalloped ribbing.
  const grad=c.createLinearGradient(-82,0,82,0)
  const rgb=side?['#171a30','#474363','#19182b']:['#c07324','#ffda4d','#ac5622']
  grad.addColorStop(0,rgb[0]);grad.addColorStop(.4,rgb[1]);grad.addColorStop(1,rgb[2])
  c.fillStyle=grad
  c.beginPath();c.roundRect(-84,55,168,max(T,L)*3,23);c.fill()
  c.shadowColor='transparent'
  c.fillStyle=side?'#fff4d5':'#353157'
  for(const a of [87,105])c.fillRect(-84,a,168,10)
  c.fillStyle='#0003';c.beginPath();c.roundRect(-65,-6,130,80,14);c.fill()
  c.fillStyle=grad;c.beginPath();c.roundRect(-68,-11,136,79,13);c.fill()
  for(let i=-61;i<=62;i+=6)path(i,-6,i,62,2.5,'#130b311b')
  if(win){
   c.save();c.translate(0,move?-200:-132)
   for(let n=0;n<9;n++){
    c.rotate(PI*2/9)
    path(0,128+flash*52,0,141+flash*74,5,gold)
   }
   c.restore()
  }
  c.restore()
 }
 // Scoreboard
 if(!cover){
  const J=portrait?120:168,K=portrait?46:60
  const top=-T+(portrait?39:52)
  const span=portrait?L-84:L-126
  for(let side=0;side<2;side++){
   const X=side?span:-span
   pill(X,top+4,J,K,'#0003')
   pill(X,top,J,K,ink)
   type(side?rival.name:'You',X-J*.267,top+1,portrait?18:23)
   for(let i=0;i<3;i++)circle(X+J*(.035+i*.16),top,J*.052,i<(side?g.them:g.you)?gold:'#485770')
  }
  pill(0,top,portrait?108:153,portrait?46:55,cream)
  type(g.mystery?'MYSTERY':'RIVAL '+enemy+' / 3',0,top-(small?11:9),portrait?15:20,ink,portrait?101:143)
  type('First to 3',0,top+(small?12:11),portrait?14:17,ink)
  if(g.history?.length && mode==='idle'){
   const Y=top+(portrait?62:72),spacing=portrait?92:111
   const start=-spacing*g.history.length/2
   pill(0,Y,spacing*(g.history.length+1)+12,56,ink)
   type('You',start,Y-10,16,gold)
   type(rival.name,start,Y+11,16,cream)
   g.history.forEach(({move,rival,result},i)=>{
    const X=start+spacing*(i+1)
    pill(X,Y,spacing-5,48,result>0?'#14745f':result<0?'#a8364d':'#485770')
    type(names[move],X,Y-10,16,gold,spacing-16)
    type(names[rival],X,Y+11,16,cream,spacing-16)
   })
  }
 }
 const medallion=countdown?['3','2','1'][min(2,Math.floor(phase*3))]:revealed&&!cover?g.result===1?'+1':g.result?'−1':'Tie':'VS'
 const r=cover?54:portrait?35:44
 circle(0,5,r+4,'#14233844');circle(0,0,r+4,cream);circle(0,0,r,ink)
 type(medallion,0,2,r*1.03,gold)
 if(cover){c.restore();return}
 let text=preview!==null?'Release for '+names[preview]:rival.hint
 if(countdown)text='Rock…   Paper…   Scissors!'
 if(revealed)text='You: '+names[g.last]+'     '+(g.result>0?'WIN':g.result<0?'LOSS':'TIE')+'     '+rival.name+': '+names[g.rival]
 if(mode==='idle'&&preview===null&&g.round&&!g.mystery){
  if(g.level===0)text='Juno cycles rock, paper, scissors. Last: '+names[g.rival]
  else text=g.level===1?'Echo will copy your '+names[g.last].toLowerCase()+'.':'Nova will counter your '+names[g.last].toLowerCase()+'.'
 }
 const H=T-(portrait?92:90)
 pill(0,H,portrait?382:small?592:502,38,ink)
 type(text,0,H+1,portrait?16:18,cream,portrait?352:small?552:473)
 if(mode!=='over'){
  const M=T-(portrait?47:44)
  if(portrait)pill(0,M+11,384,54,cream)
  type(portrait?'Left: Rock     Tap: Paper     Right: Scissors':'Swipe left · Rock        Tap · Paper        Swipe right · Scissors',0,M,portrait?16:19,ink,portrait?357:2*L-36)
  type(portrait?'Swipe or tap anywhere on the court':'Or use Left, Space and Right',0,M+23,portrait?14:15,ink)
 }
 if(mode==='over'){
  c.fillStyle='#10223770';c.fillRect(-L,-T,L*2,T*2)
  if(g.you===3){
   for(let i=0;i<87;i++){
    c.save()
    c.translate(L*sin(i*81)+(sin(time+i)*24),((i*43+time*(93+i))%(T*2))-T)
    c.rotate(i+time*4)
    c.fillStyle=[cream,gold,'#65e7bf','#ff805f'][i%4]
    c.fillRect(0,0,8*cos(i+time*3),13)
    c.restore()
   }
  }
  const actual=rivals[g.level]
  c.fillStyle=cream;c.beginPath();c.roundRect(-176,-150,352,300,26);c.fill()
  type(g.champion?'Champion!':g.result===1?'You beat '+actual.name:actual.name+' wins',0,-106,35,ink,328)
  type(g.you+'   –   '+g.them,0,-60,38,ink)
  type(g.mystery?actual.hint:'Best streak   '+best,0,-16,g.mystery?16:19,ink,323)
  pill(0,42,295,54,ink)
  type(g.mystery?'New mystery match':g.champion?'Tap to play again':g.result===1?'Tap to face '+rivals[enemy].name:'Tap for a rematch',0,43,21,gold)
 }
 c.restore()
}
