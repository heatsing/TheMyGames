import {drawBag} from './counter.js'
import {doorstep} from './door.js'
import {box,txt} from './art.js'

function shade(c,a,b,colors){
 const m=c.createLinearGradient(0,a,0,b)
 colors.forEach((color,i)=>m.addColorStop(i/(colors.length-1),color))
 return m
}
function wallet(c,x,y,k){
 c.save()
 c.translate(x,y);c.scale(k,k);c.rotate(.04)
 c.shadowColor='#140e0e88';c.shadowBlur=10*k;c.shadowOffsetY=7*k
 box(c,-83,-38,166,89,12,shade(c,-38,49,['#754739','#251c1c','#392421']))
 c.shadowColor='transparent'
 box(c,-77,-31,154,70,7,'#100f18')
 for(let j=0;j<3;j++)box(c,-68+j*6,-25+j*5,120,28,2,['#9dca9f','#6b9b88','#b1d9b1'][j])
 box(c,-84,-10,168,60,10,shade(c,-10,50,['#b16846','#83492f','#532f27']))
 c.strokeStyle='#ffd09288';c.setLineDash([3,3]);c.lineWidth=1.5
 c.beginPath();c.roundRect(-78,-5,156,49,7);c.stroke()
 box(c,45,5,42,28,8,'#603527')
 box(c,52,11,15,15,8,'#e4b076')
 txt(c,'WALLET',-12,26,14,'#ffe1ab')
 c.restore()
}
function banknotes(c,x,y,k,value){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.09)
 for(let j=0;j<3;j++){
  c.save();c.rotate((j-2)*.13);c.translate((2-j)*4,(j-2)*9)
  c.shadowColor='#14100555';c.shadowBlur=7*k;c.shadowOffsetY=4*k
  box(c,-83,-36,166,72,4,shade(c,-36,36,['#fbf7ce','#acd8a3','#d7e9b3']))
  c.shadowColor='transparent';c.lineWidth=1.8;c.strokeStyle='#316451'
  c.strokeRect(-78,-31,156,62)
  for(let i=-66;i<=66;i+=4){
   c.beginPath();c.ellipse(i,0,10,27,0,0,Math.PI*2);c.strokeStyle='#40796435';c.lineWidth=.75;c.stroke()
  }
  for(const side of [-1,1]){
   box(c,side*64-9,-11,18,22,8,'#2f6850')
   txt(c,'$',side*64,5,14,'#f9f6cc')
  }
  box(c,-49,-18,98,36,18,'#eff4c9')
  txt(c,'$'+value.toFixed(2),0,8,23,'#174c3a')
  c.restore()
 }
 c.restore()
}

function destination(c,x,y,k,t,active){
 const r=(50+Math.sin(t*5)*3)*k
 c.save();c.translate(x,y)
 c.strokeStyle=active?'#d2ffdf':'#fff6df'
 c.fillStyle=active?'#78ffe776':'#112e2f70'
 c.lineWidth=2.5*k;c.setLineDash([7*k,5*k])
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke()
 txt(c,'GIVE',0,6*k,16*k,'#fff')
 c.restore()
}
export function exchange(c,g,t,scene,drag,age){
 const {width:w,height:h}=c.canvas
 const cx=w*.5,cy=h*.49,k=Math.min(w/430,h/540),money=g.stage==='payment'
 const pos=(id,x,y,a,b)=>({id,x:cx+x*k,y:cy+y*k,w:a*k,h:b*k})
 scene.length=0
 doorstep(c,g,t,{cx,cy,k,w,h,age})
 if(!money){
  const bag=pos('meal',-112,173,137,153),hands=pos('hands',0,49,168,128)
  scene.push(bag,hands)
  destination(c,hands.x,hands.y,k,t,drag&&over(hands,drag))
  const p=drag||bag
  drawBag(c,g.o,p.x,p.y,k*(drag?1.07:1.14))
 }else{
  const bill=pos('cash',55,30,191,116),pocket=pos('wallet',-39,177,221,130)
  scene.push(bill,pocket)
  drawBag(c,g.o,cx-65*k,cy+80*k,.78*k)
  wallet(c,pocket.x,pocket.y,k)
  const p=drag||bill
  banknotes(c,p.x,p.y+(drag?0:3*k*Math.sin(t*4)),k*(drag?.95:1),g.pending.cash)
 }
}

export function over(rect,p){
 return Math.abs(rect.x-p.x)<=rect.w*.5 && Math.abs(rect.y-p.y)<=rect.h*.5
}
