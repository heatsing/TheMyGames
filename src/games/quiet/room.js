// Dimensions below are in thousandths of the viewport height. The back
// wall, furniture and lighting share one offscreen layer per game instance.
const tau=Math.PI*2
function backdrop(c,W,bed){
  const {x,y,w,h}=bed
  const floor=y+h-50,center=W/2,pendant=x<80
  const night='#171734'
  let seed=14
  function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
  function grad(x0,y0,x1,y1,...colors){
    const g=c.createLinearGradient(x0,y0,x1,y1)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function glow(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  function box(x,y,w,h,col,r=0){
    c.fillStyle=col
    if(!r)return c.fillRect(x,y,w,h)
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
  }
  function oval(x,y,rx,ry,col,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,tau);c.fillStyle=col;c.fill()
  }
  function path(color,d,width=0){
    const p=new Path2D(d)
    if(!width){c.fillStyle=color;c.fill(p)}
    else{c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  }
  function place(x,y,s,draw){
    c.save();c.translate(x,y);c.scale(s,s);draw();c.restore()
  }
  function star(x,y,r,color){
    place(x,y,r,()=>path(color,'M0 -1Q.1 -.1 .8 0Q.1 .1 0 1Q-.1 .1 -.8 0Q-.1 -.1 0 -1'))
  }
  function plant(){
    for(let i=0;i<13;i++){
      const angle=-1.18+i*.198, l=40+random()*29+23*Math.cos(angle)
      c.save();c.translate(0,-35);c.rotate(angle)
      box(-1,-l,2,l,'#33687a')
      oval(0,-l*.73,10,l*.37,['#2f7083','#4a9693','#275577','#397f85'][i%4],-.1)
      oval(-4,-l*.85,3,l*.21,'#9ad6ba50',-.18)
      c.restore()
    }
    path(grad(-35,0,35,0,'#663e59','#a75b61','#f09572'),'M-36 -43H36L27 -3Q0 4 -27 -3Z')
    box(-39,-49,78,12,'#ffae7b',5)
    box(-39,-44,78,9,'#b76868',4)
    for(let i=-2;i<=2;i++)oval(i*11,-20,2.5,7,'#ffc48599')
  }
  function book(stack,color){
    box(0,0,stack,14,night,3);box(0,0,stack,11,color,3)
    box(7,2,stack-8,7,'#d7a181',2)
  }
  // Wallpaper and paneling.
  box(0,0,W,floor+5,grad(0,0,0,floor,'#202455','#494381','#343567'))
  const spacing=Math.min(65,Math.max(38,W*.064))
  for(let i=0;i<=W/spacing;i++){
    const bx=i*spacing
    box(bx,0,spacing*.41,floor,'#9b9ee212')
    box(bx,0,2,floor,'#a5a4f217')
    for(let j=0;j<4;j++)star(bx+spacing*.7,(j+.5*(i%2))*72+14,4,'#9c97d629')
  }
  box(0,floor-143,W,144,grad(0,floor-143,0,floor,'#23234f','#332850','#1e1b3a'))
  for(let i=0;i<W;i+=86){
    box(i+3,floor-134,75,122,'#55539144',3)
    box(i+6,floor-130,69,116,'#171e42')
    box(i+7,floor-125,68,111,'#2c2950')
  }
  box(0,floor-151,W,13,'#1c193e')
  box(0,floor-152,W,4,'#565389')
  box(0,floor-24,W,26,night);box(0,floor-25,W,4,'#503e64')

  // Floorboards taper toward the same vanishing point.
  const horizon=floor-(1000-floor)/3
  box(0,floor,W,1000-floor,grad(0,floor,0,1000,'#211c3d','#573650','#38243d'))
  const plank=118
  for(let i=-Math.ceil(center/plank);i<=Math.ceil(center/plank);i++){
    const start=center+i*plank, end=center+(i+1)*plank
    const far=center+i*plank*4
    path(['#fe8d7018','#11143c25','#73558d22','#ffa16a0e'][Math.abs(i)%4],
      'M'+start+' '+floor+'H'+end+'L'+(far+4*plank)+' 1000H'+far+'Z')
    path('#1717378a','M'+start+' '+floor+'L'+far+' 1000',3)
    path('#bd84a025','M'+(start+4)+' '+floor+'L'+(far+8)+' 1000',3)
    for(let j=0;j<6;j++){
      const z=1+random()*1.86,u=plank*(.07+random()*.84+i)
      const x0=center+z*u,y0=horizon+(floor-horizon)*z
      oval(x0,y0,z*1.7,z*10,'#16163642',-Math.atan(u/(floor-horizon)))
    }
  }
  path('#709aef17','M'+(W*.69)+' '+floor+'H'+W+'L'+(W*.85)+' 1000H'+center+'Z')
  oval(center,floor+33,w*.66,55,'#0f102f55')
  oval(center,floor+28,w*.5,40,'#0f102f70')
  const ry=floor+310
  for(const [r,tint] of [[1.03,'#1f173c88'],[1,'#432f57'],[.98,'#bd715e'],[.955,'#744464'],[.9,'#623d60'],[.885,'#cb7660'],[.87,'#5d385c']]){
    oval(center,ry,647*r,212*r,tint)
  }
  for(let i=0;i<72;i++)oval(center+597*Math.sin(tau*i/72),ry+195*Math.cos(tau*i/72),12,5,'#f4997c77',.6*Math.cos(tau*i/36))

  // The city window has a warm staggered skyline beyond blue drapes.
  const ww=Math.min(W*.45,440),wh=Math.min(291,ww*.96+40)
  const wx=Math.min(W-ww*.62,center+.52*w+ww*.17)
  const wy=Math.max(14,Math.min(44,y*.15))
  glow(wx,wy+wh*.5,ww,'#6a96ff77')
  c.save();c.translate(wx-ww*.5,wy);c.scale(ww/400,wh/300)
  box(-19,-11,442,345,'#1715366e',8)
  box(-12,-11,424,322,night,7)
  box(-7,-7,414,314,'#656daf',4)
  c.save()
  box(0,0,400,300,grad(0,0,0,300,'#112055','#3248a2','#986fbc','#dc8e9e'),1)
  c.clip()
  for(let i=0;i<64;i++){
    const a=random()*400,b=random()*170
    if(i%6)oval(a,b,.7+random(),1.3,'#cae5ffa3')
    else star(a,b,3+random()*5,'#ffeac7')
  }
  c.save();c.translate(266,82);c.scale(1,.75*ww/wh);c.translate(-266,-82)
  glow(266,82,100,'#98cfffbb')
  oval(266,82,39,39,'#fff8d9')
  for(const [a,b,r] of [[250,73,9],[252,96,4],[280,108,6],[266,58,3]])oval(a,b,r,r,'#ffdc9e80')
  c.restore()
  for(const [a,b,z] of [[118,103,1],[337,126,1.14],[228,155,.6],[42,174,.58]]){
    place(a,b,z,()=>path('#b5c3ff4d','M-78 0Q-73 -10 -46 -10Q-34 -27 -17 -19Q8 -48 34 -21Q53 -24 64 -8Q78 -8 87 0Z'))
  }
  for(let l=0;l<2;l++){
    for(let a=-12;a<402;){
      const bw=26+random()*39,b=150+Math.round(random()*64)+48*l
      const wall=l?'#1d2857':'#414483'
      box(a,b,bw,300-b,wall);box(a+4,b-6,bw*.44,9,wall)
      if(random()>.46){box(a+bw*.32,b-32,2,28,wall);oval(a+bw*.32+1,b-32,2,2,'#f19993')}
      for(let i=a+5;i<a+bw-7;i+=11)for(let j=b+7;j<295;j+=15){
        const n=random()
        box(i,j,6,8,n>.8?'#ffd498':n>.49?'#86affb99':'#141f4866',1)
      }
      a+=bw+1
    }
  }
  box(0,0,400,300,grad(0,0,56,301,'#d1dfff17','#cedfff05','#79a1ff1c'))
  c.restore()
  box(190,0,13,300,'#151e4d');box(200,0,4,300,'#728bd0')
  box(0,174,400,11,'#172151');box(0,173,400,3,'#93abe5')
  box(-22,304,444,9,'#8795db',3);box(-21,312,442,13,'#222153',3)
  for(let side=0;side<2;side++){
    c.save()
    if(side){c.translate(400,0);c.scale(-1,1)}
    path(grad(-48,0,80,0,'#272055','#493779','#2a2964','#50509a','#767bd0'),
      'M-39 -72H88Q95 36 59 125Q43 159 20 197Q49 254 48 330Q12 342 -18 331Q-32 341 -55 334Q-55 270 -35 196Q-54 161 -39 -72Z')
    path('#241f545e','M-12 -32Q-19 94 -8 192Q3 167 -12 -32M52 -29Q49 101 7 194Q35 134 52 -29M-26 331Q-20 245 2 201Q-12 252 -7 333Z')
    path('#9598e580','M88 -19Q91 102 18 195M19 201Q45 261 46 329',5)
    box(-37,190,62,16,'#bc755d',7);box(-36,190,60,6,'#f9c78f',3)
    c.restore()
  }
  c.restore()
  if(W>960)place(wx+ww*.28,wy+wh+5,.63,plant)

  // A shelf of books, hanging pothos and a tiny mountain print.
  const shelfW=Math.min(304,W*(pendant?.24:.4))
  const shelfX=pendant?W*.315:Math.max(shelfW*.54,x*.54),shelfY=Math.max(74,Math.min(120,y*.5+68))
  place(shelfX,shelfY,shelfW/300,()=>{
    box(-152,3,306,24,'#13173c5c',4)
    for(let i=0;i<7;i++){
      const bw=15+i%2*4,bh=54+(i*13)%36,px=-126+i*20
      box(px,-bh,bw,bh,['#b8596b','#57558c','#418386','#955878','#d69170'][i%5],2)
      box(px+3,-bh+6,bw-6,4,'#fbcd8a99')
      box(px+2,-12,bw-4,2,'#d6ccf47a')
    }
    box(30,-67,61,68,night,3);box(34,-64,53,62,'#aa7975',3)
    box(39,-59,43,47,'#6567a0')
    oval(62,-42,9,9,'#ffc184');path('#353e72','M39 -31L55 -42L68 -24L82 -35V-12H39Z')
    place(116,2,.48,plant)
    box(-150,-2,300,15,'#683f59',3);box(-150,-4,300,6,'#bd766c',3)
    for(let i=0;i<10;i++){
      const bx=130+Math.sin(i*.73)*6,by=i*8-8
      oval(bx+(i%2?5:-5),by,7,12,i%2?'#378480':'#305d79',i%2?-.6:.6)
    }
  })
  if(W>1650){
    const fx=center+w*.182
    place(fx,Math.max(-13,y-27),.85,()=>{
      box(-70,0,145,175,'#17173777',5)
      box(-75,-6,140,169,'#a96c6f',4)
      box(-69,0,128,156,'#d9aa95')
      box(-62,7,114,142,grad(0,0,0,153,'#4b5187','#e08584'))
      oval(-17,62,25,25,'#ffd796')
      path('#56528b','M-62 97L-29 72L13 109L52 88V149H-62Z')
      path('#303965','M-62 108L-36 107L11 64L52 98V149H-62Z')
      path('#b1b2ca','M-14 87L11 64L33 82L18 78L12 82L0 78Z')
    })
  }
  if(W>1990){
    const sx=W-(W-wx-ww*.55)*.44
    place(sx,floor+24,1.55,()=>{
      oval(0,0,79,11,'#17143166')
      box(-50,-106,100,98,'#312644',7)
      box(-54,-117,108,12,'#795162',2);box(-54,-118,108,4,'#ba776e')
      place(0,-118,1.4,plant)
    })
  }

  // Amber pool over the bedside lamp and its drawers.
  const lampScale=pendant?Math.min(.84,W*.00117):Math.min(1.1,Math.max(.65,(x+30)/195))
  const lampX=pendant?.095*W+26*lampScale:Math.max(57,x-Math.min(x*.5,90))
  const lampY=pendant?Math.max(88,y*.71)+247*lampScale:floor+37
  glow(lampX,lampY-229*lampScale,320*lampScale,'#f7794a9e')
  place(lampX,lampY,lampScale,()=>{
    if(pendant){
      box(-31,-800,10,462,night)
      box(-39,-361,26,22,'#c77657',6)
      box(-45,-352,38,15,'#ffd178',5)
    }else{
      oval(0,1,162,23,'#180f3077')
      for(const a of [-93,75])box(a,-43,18,42,'#30203f',4)
      box(-105,-167,210,149,night,8)
      box(-103,-165,201,140,grad(-100,0,75,0,'#734252','#ad5d54','#67374f'),6)
      for(let i=0;i<2;i++){
        const d=-155+i*62
        box(-90,d,177,58,'#442642',7);box(-90,d,177,53,'#985453',5)
        box(-88,d+1,172,3,'#d97959',2);oval(0,d+29,12,8,'#492440')
        oval(-1,d+25,11,7,'#e9a568');oval(-3,d+23,7,3,'#ffe39c')
      }
      path('#c6755a','M-118 -169L-94 -192H93L116 -169Z')
      box(-118,-170,235,16,'#71394e',3);box(-118,-171,235,6,'#f89966',3)
      place(18,-190,1,()=>book(81,'#473257'));place(25,-202,1,()=>book(71,'#447381'))
      oval(-27,-179,51,8,'#58233f80')
      oval(-27,-183,38,9,'#c16548');oval(-27,-187,37,8,'#ffb867')
      box(-33,-279,12,94,'#e89660',4);box(-31,-262,4,69,'#ffd083',3)
    }
    glow(-26,-257,164,'#ff99577a')
    path(grad(-95,0,41,0,'#f48553','#ffc46c','#ffe3a0','#ffb459','#e96b51'),
      'M-70 -342Q-26 -351 15 -342L45 -247Q-24 -234 -97 -247Z')
    for(let i=-2;i<=2;i++)path('#fff4af50','M'+(-27+i*15)+' -341L'+(-27+i*24)+' -246',4)
    oval(-26,-245,71,9,'#f69251');oval(-26,-244,65,7,'#fff3b8')
    glow(-26,-246,72,'#fff7aa72')
  })
  glow(lampX-26*lampScale,lampY-264*lampScale,114*lampScale,'#ffd27f61')
  const vignette=grad(0,0,W,0,'#12123048','#14133700','#14133700','#14133700','#12123048')
  box(0,0,W,1000,vignette)
  return {lampX:lampX-26*lampScale,lampY:lampY-247*lampScale,wx,wy,ww,wh}
}
export function makeRoom(){
  let cache,key,spots
  return function drawRoom(c,w,h,bed,t=0,lit=0){
    if(!w||!h)return
    const z=h/1000,D=Math.min(2,c.canvas.width/w,Math.sqrt(2600000/(w*h)))
    const size=[w,h,D,bed.x,bed.y,bed.w,bed.h].join('/')
    if(size!==key){
      cache??=document.createElement('canvas')
      cache.width=Math.ceil(w*D);cache.height=Math.ceil(h*D)
      const bg=cache.getContext('2d',{alpha:false})
      bg.scale(z*D,z*D)
      spots=backdrop(bg,w/z,{x:bed.x/z,y:bed.y/z,w:bed.w/z,h:bed.h/z})
      key=size
    }
    c.save()
    c.drawImage(cache,0,0,w,h)
    if(lit>0){
      const wash=c.createLinearGradient(0,0,0,h)
      wash.addColorStop(0,'#ffd279');wash.addColorStop(1,'#ff8a48')
      c.globalAlpha=lit*.28;c.fillStyle=wash;c.fillRect(0,0,w,h)
    }
    c.scale(z,z)
    c.fillStyle='#ffe2aa'
    for(let i=0;i<17;i++){
      const x=spots.lampX+Math.cos(i*31+t*.38)*103
      const y=spots.lampY+Math.sin(i*3+t*.53)*120
      c.globalAlpha=.19+.16*Math.sin(i+t*1.21)
      c.beginPath();c.arc(x,y,i%3*.5+1,0,tau);c.fill()
    }
    c.fillStyle='#ffffff'
    for(let i=0;i<6;i++){
      const x=spots.wx+spots.ww*Math.sin(i*1.37)*.29
      const y=spots.wy+spots.wh*(.1+.26*(i%3)*.5)
      c.globalAlpha=.3+.28*Math.cos(i*3+t*2.35)
      c.beginPath();c.arc(x,y,1.7,0,tau);c.fill()
    }
    c.restore()
  }
}
