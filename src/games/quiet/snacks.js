const tau=Math.PI*2,ink='#261a3b'
const unit=x=>Math.max(0,Math.min(1,x))
function grad(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function draw(c,shape,color,edge,width){
  const p=typeof shape==='string'?new Path2D(shape):shape
  if(color){c.fillStyle=color;c.fill(p)}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(p)}
  return p
}
function oval(c,x,y,w,h,color,edge,width){
  const p=new Path2D()
  p.ellipse(x,y,w,h,0,0,tau)
  return draw(c,p,color,edge,width)
}
function sparkle(c,x,y,size,color='#fff6b9'){
  c.save();c.translate(x,y);c.scale(size,size)
  draw(c,'M0 -1.4 Q.13 -.1 1 0 Q.12 .15 0 1.4 Q-.12 .14 -1 0 Q-.13 -.12 0 -1.4',color)
  c.restore()
}
function word(c,text,x,y,w,size,outline,shade){
  c.save();c.translate(x,y);c.rotate(-.132);c.transform(1,0,-.15,1,0,0)
  c.font='1000 '+size+'px N, Arial, sans-serif'
  c.scale(w/c.measureText(text).width,1)
  c.textAlign='center';c.textBaseline='middle'
  for(const [d,k,color] of [[8,18,outline],[5,12,shade],[0,11,outline],[0,1.4,'#ffefc5']]){
    c.lineWidth=k;c.strokeStyle=color;c.strokeText(text,0,d)
  }
  c.fillStyle=grad(c,0,-size*.35,0,size*.34,'white','#fffddc','#ffe6ab')
  c.fillText(text,0,0)
  c.restore()
}
function chip(c,x,y,a,s){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
  draw(c,'M-48 -15Q-45 -45 -4 -39Q31 -33 50 11C64 44 12 46 -23 32Q-58 19 -48 -15Z',
    grad(c,-13,-35,5,40,'#ffeda0','#ffd352','#d97b19'),'#8d3b14',3)
  draw(c,'M-46 -23Q-31 -49 -2 -34Q33 -21 48 15Q22 -17 -6 -29Q-31 -36 -46 -23','#fff4b0')
  draw(c,'M-48 -16Q-38 7 -13 19T52 22Q45 52 -24 31Q-52 21 -48 -16','#ef991d')
  for(let i=0;i<14;i++){
    const dx=33*Math.sin(i*3.54),dy=18*Math.cos(i*1.62)+dx*.24
    oval(c,dx,dy,2+i%3,1.6+i%2,'#ba6d1869')
    oval(c,dx,dy+2,.9+i%3,1.2,'#ffe58b')
  }
  c.restore()
}
function wrapper(c,p,t,held){
  // Both sides of the bag meet at the advancing tear. The rear flap
  // bends away while the front lip drops, exposing foil and whole chips.
  const end=130+340*p
  function seam(sign){
    let d='M130 96'
    if(p){
      const depth=(sign>0?75:-33)*p
      for(let i=1;i<=42;i++){
        const u=i/42,y=96+Math.pow(Math.sin(u*Math.PI),.75)*(depth+Math.sin(i*1.8)*3)
        d+='L'+(130+340*p*u)+' '+y
      }
    }
    return d+'L470 96'
  }
  const front=seam(1)
  if(p>.005){
    const back=seam(-1)+'L476 230H126Z'
    const foil=grad(c,130,70,462,126,'#df8955','#ffe8be','#76637b','#b8c8db','#65506e','#dddbe5')
    c.save()
    c.clip(draw(c,back,foil,ink,5))
    for(let i=0;i<24;i++){
      const x=134+14*i
      draw(c,'M'+x+' 63l-9 72 22 -22Z',i%2?'#33415d44':'#fff8ce42')
    }
    oval(c,(130+end)/2,122,162*p,53*p,'#28182f')
    c.save();c.translate(0,(1-p)*50)
    for(const [i,x] of [189,250,369,433,281,330,209].entries()){
      chip(c,x,124+13*Math.sin(i*4),i*.45-1.4,.78)
    }
    c.restore();c.restore()
  }
  const body=front+'Q514 203 489 372L512 505H88L110 379Q91 195 130 96Z'
  c.save()
  c.clip(draw(c,body,grad(c,101,100,492,162,'#992438','#ff782e','#fc4920','#f42c26','#d42139','#7b244e'),ink,7))
  draw(c,'M124 92Q166 149 148 264L132 407L124 265L115 332L113 225Z','#ffdf7157')
  draw(c,'M124 85L183 219L164 138L256 181L174 90','#ffce5b50')
  draw(c,'M465 88L433 229L451 198L488 339L479 217L451 190L473 139Z','#51224d80')
  draw(c,'M434 270L479 181L483 210L457 243L465 234L480 354Z','#ffbc7838')
  for(let i=0;i<15;i++){
    c.save();c.translate(298,270);c.rotate(i*tau/15)
    draw(c,'M0 0L-19 -235H28Z','#ffcc4d20')
    c.restore()
  }
  draw(c,'M88 371Q186 287 304 328T520 308L510 431V485H86Z',
    grad(c,108,350,488,345,'#aa561e','#ffee8f','#ffbd28','#fd9b21','#b0522c'),'#ffde64',6)
  draw(c,'M116 380L172 302L151 330L178 248L153 301Z','#fff2af70')
  draw(c,'M119 430L151 371L125 395L160 364L115 369Z','#96233d61')
  draw(c,'M483 294L430 319L467 318L438 354L480 335L472 395L493 375Z','#5d204d66')
  draw(c,'M455 128Q482 168 486 268',null,'#8e90d49a',4)
  draw(c,'M114 231Q117 154 137 120',null,'#fff4a991',5)
  draw(c,'M193 250L177 217L245 222L271 181L321 197L382 171L384 198L460 173L420 214L460 248L419 249L429 274L359 272L346 304L299 285L262 319L240 293L170 310L188 278L147 266Z','#ffab18')
  word(c,'CRUNCH',299,239,275,73,'#561939','#ab242d')
  chip(c,244,383,-.8,1.24)
  chip(c,356,363,1.13,1.24)
  chip(c,306,417,.07,1.38)
  for(const [x,y,s] of [[175,197,9],[172,309,13],[419,288,9],[391,313,6],[211,318,5]])sparkle(c,x,y,s)
  draw(c,front,null,'#8e2643',14)
  draw(c,front,null,'#fff4b8',7)
  c.restore()
  // The torn band curls up but stays attached until the last few millimetres.
  c.save()
  const lift=(held?2*Math.sin(t*23):0)+p*33
  const detached=unit((p-.94)/.06)
  c.globalAlpha*=1-detached
  c.translate(24*detached,-detached*15)
  const strip='M124 '+(96-lift)+'L135 '+(90-lift)+'L120 '+(80-lift)+'L124 '+(56-lift)+
    'Q'+(130+p*220)+' '+(57-lift)+' '+end+' 56L478 56L480 84L468 96H'+end+
    'Q'+(130+p*200)+' '+(96-lift)+' 124 '+(96-lift)+'Z'
  c.clip(draw(c,strip,grad(c,127,60,470,60,'#ea7334','#ffd872','#fcae21','#f18624','#a8363b'),ink,5))
  for(let i=0;i<36;i++){
    const x=126+i*10
    draw(c,'M'+x+' 10l6 110',null,'#8b13404d',3)
    draw(c,'M'+(x+3)+' 10l6 110',null,'#fff3ad66',2)
  }
  c.translate(0,6);draw(c,strip,null,'#fff3aa98',3)
  c.restore()
}

export function grip(stage,p){
  return stage===0?{x:130+340*p,y:96}:{x:300,y:177-108*Math.sin(p*1.53)}
}

function soda(c,p,t,held){
  const steel=grad(c,131,110,465,136,'#555468','#fff9d8','#b7a1a4','#fcf4cf','#adc6dd','#657394','#c5e2ef','#6b6281')
  const can='M136 148Q133 160 120 176Q110 191 113 243L134 483H466L488 243Q492 192 480 176Q469 161 464 148Z'
  c.save()
  c.clip(draw(c,can,grad(c,111,189,489,189,'#096986','#24d1c8','#10b3c2','#008cbb','#004b90','#252f6b'),ink,7))
  draw(c,'M100 172Q177 267 510 185L505 111H110Z','#10245869')
  draw(c,'M107 257Q177 316 254 315L326 258L294 308Q387 278 496 202L479 320Q321 429 122 362Z',
    grad(c,111,189,489,189,'#f88335','#fff37e','#ffc427','#f2602b','#c52b49'))
  draw(c,'M449 255Q370 305 340 314L381 264L335 277L358 228L303 238L246 321L286 307L238 395L276 369L245 438L369 343L328 352Z','#ff6927')
  draw(c,'M109 393Q275 456 491 315',null,'#29dce9',9)
  draw(c,'M129 415Q360 466 475 346',null,'#9bffed',4)
  draw(c,'M137 179Q174 225 192 220L191 483H145Z','#ffffff38')
  draw(c,'M442 182Q450 231 475 205L457 480H436Z','#2324654f')
  draw(c,'M477 192Q489 197 470 424',null,'#8fdbff78',5)
  word(c,'FIZZ',294,317,221,113,'#282250','#4b72a3')
  for(let i=0;i<59;i++){
    const x=300+172*Math.sin(i*37),y=200+(37*i)%242,r=2+(i*13)%6
    if(Math.abs(x-300)<119&&Math.abs(y-312)<67)continue
    oval(c,x,y,r*.78,r,'#001a483d')
    oval(c,x-r*.2,y-r*.43,r*.36,r*.24,'#fffeeac9')
    oval(c,x+r*.1,y+r*.47,r*.45,r*.17,'#dcfdf894')
  }
  for(const [x,y,s] of [[174,272,12],[409,359,9],[429,332,4],[177,356,7]])sparkle(c,x,y,s)
  c.restore()
  oval(c,300,139,165,90,steel,ink,5)
  oval(c,300,130,165,89,steel,ink,4)
  oval(c,300,130,153,80,'#434c66','#fff8d5',3)
  oval(c,300,134,148,76,grad(c,224,56,368,209,'#9b8084','#ffe3ac','#d2d0c2','#829abd','#b9cae0'))
  oval(c,300,134,135,64,null,'#756f8d',2.4)
  oval(c,300,136,135,64,null,'#fffadc8c',1.8)
  draw(c,'M154 99Q180 56 259 51',null,'#fff9dc',5)
  const open=unit((p-.35)/.46)
  const hole='M243 101C232 67 368 67 357 101C350 134 250 134 243 101'
  draw(c,hole,open?'#15122b':'#817991','#51415c',4)
  c.save();c.clip(new Path2D(hole))
  c.translate(0,open*49)
  draw(c,hole,steel,'#eff9fa',3)
  c.restore()
  const g=grip(1,p),tap=held?Math.sin(t*24)*1.2:0
  // Metal tab pivots about its rivet. Its underside catches the warm lamp.
  const top=g.y+tap
  oval(c,310,175-p*59,45,20,'#382a5547')
  const tab=new Path2D()
  tab.moveTo(278,136)
  tab.bezierCurveTo(274,top,249,top-19,255,top)
  tab.ellipse(300,top,45,24,0,Math.PI,0,top<136?false:true)
  tab.lineTo(322,136);tab.quadraticCurveTo(300,152,278,136);tab.closePath()
  c.save()
  c.translate(0,6);draw(c,tab,'#566079',ink,4)
  c.restore()
  draw(c,tab,grad(c,261,top,339,top,'#adabb2','#fff5ce','#90a0bc','#f5f4dc'),'#535570',2.5)
  oval(c,300,top,44,23,steel,'#474562',2.7)
  oval(c,300,top,30,14,'#404159','#fffad6',2.5)
  oval(c,300,top+3,28,11,top<119?'#231c30':'#aeabaf')
  draw(c,'M265 '+(top-10)+'q16 -14 44 -9',null,'#fffbd3',3.8)
  oval(c,300,135,13,7,'#5b576c',ink,2)
  oval(c,300,133,10,5,'#d0ded8','#fffae4',2)
  if(open>0){
    c.save();c.globalAlpha*=open
    for(let i=0;i<26;i++){
      const life=(t*1.6+i*.612)%1
      const x=300+Math.sin(i*4.12)*(16+86*life),y=100-life*(63+31*Math.sin(i*1.25))
      const r=1+(1-life)*(i%6)
      oval(c,x,y,r,r,'#d7f7ff77','#edffff',1.3)
    }
    c.restore()
  }
  sparkle(c,165,90,7+Math.sin(t*2)*3)
}
export function drawSnack(c,stage,p,t,held){
  c.save()
  c.lineCap=c.lineJoin='round'
  if(stage===0)wrapper(c,p,t,held)
  else soda(c,p,t,held)
  c.restore()
}
