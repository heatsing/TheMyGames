// Local coordinates are in the tray's frame. Cache the detailed lacquer,
// ceramics and ingredients separately so the broth can rock inside the rim.
const tau=Math.PI*2
function oval(c,x,y,w,h,color,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill()
}
function grad(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
function path(c,d,color,width=0){
  const p=new Path2D(d)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  else {c.fillStyle=color;c.fill(p)}
}
function layer(draw){
  const canvas=document.createElement('canvas')
  canvas.width=1560;canvas.height=840
  const c=canvas.getContext('2d')
  c.scale(2,2);c.translate(390,145)
  c.lineJoin=c.lineCap='round'
  draw(c)
  return canvas
}
function hands(c){
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    // The thumb curls over the edge of the tray.
    oval(c,326,137,31,68,'#34111888',.3)
    path(c,'M311 275 Q300 208 300 162 C300 135 286 91 306 85 Q329 77 349 132 L380 181 L389 275Z',
      grad(c,297,86,352,185,'#ffdb9b','#f9a16a','#b74c35'))
    oval(c,309,107,12,17,'#ffe2b7',-.33)
    path(c,'M305 144Q316 147 326 136','#bf6743',2)
    c.restore()
  }
}
function tray(c){
  const shape='M-320 15 Q-315 0 -299 0 H299 Q315 0 320 15 L388 226 H-388Z'
  path(c,shape,grad(c,0,0,0,210,'#4c1c18','#8a321e','#40141a'))
  path(c,shape,'#34171a',9)
  path(c,shape,'#e27839',3)
  path(c,'M-301 17 H301 L367 226 H-367Z','#2a151a')
  path(c,'M-301 24 H301 L367 226 H-367Z',grad(c,0,30,0,220,'#59241f','#7d3722','#50201c'))
  for(let i=0;i<20;i++)oval(c,Math.sin(i*12)*124,28+i*10,158+Math.cos(i)*18,1.8,'#35111645')
  c.save();c.translate(211,31);c.rotate(-.22)
  for(const x of [0,17]){
    path(c,'M'+x+' 2 v200','#31121ac0',15)
    c.save();c.translate(x,-3)
    path(c,'M-3 2 Q0 -3 3 2 L7 192 H-7Z',grad(c,-6,0,6,0,'#bd6126','#ffda84','#fcbf65','#9d441c'))
    c.fillStyle='#23303b';c.fillRect(-6,130,12,60)
    for(const y of [134,140,173,179]){c.fillStyle='#ffd679';c.fillRect(-6,y,12,3)}
    c.restore()
  }
  c.restore()
  oval(c,2,131,190,53,'#210c1299')
  oval(c,0,139,94,34,'#112638')
  const body='M-201 -1 C-188 108 -97 159 0 159 C97 159 188 108 201 -1Z'
  path(c,body,grad(c,-200,0,200,12,'#7f7164','#fff4cb','#e8c297','#876454','#c69468'))
  const glaze=grad(c,-193,0,191,0,'#143047','#237588','#174963','#102a42','#154960')
  path(c,'M-200 10 C-178 128 178 128 200 10 L188 52 C145 166 -145 166 -188 52Z',glaze)
  for(let i=-11;i<=11;i++){
    const a=i*.13
    oval(c,187*Math.sin(a),33+76*Math.cos(a),5.1*Math.cos(a),8,'#ffdd92',-a*.53)
  }
  oval(c,0,0,202,95,'#fff8d9')
  oval(c,0,0,196,90,'#215573')
  oval(c,0,0,192,86,grad(c,0,-90,0,57,'#935b44','#dfa36e','#ffe7b0','#b5542f'))
}
function ingredients(c){
  let seed=8217
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  oval(c,0,0,193,85,grad(c,-170,-20,133,87,'#8d2912','#dc6315','#f5921e','#cf4916','#9f2910'))
  c.save();c.clip()
  for(let i=0;i<180;i++){
    const x=random()*384-192,y=random()*166-83,r=2+random()**3*12
    oval(c,x,y,r,r*.46,i%4?'#ffd14566':'#ad190e99')
    if(i%3===0)oval(c,x-1,y-r*.28,r*.65,.9,'#fff9b9ab')
  }
  for(let i=0;i<11;i++){
    c.save();c.translate(-180+i*11,-32+i*8)
    const d='M-17 20 C24 -30 39 45 76 5 S115 34 173 -16 S212 9 263 -18'
    path(c,d,'#be4613aa',9);path(c,d,'#ffbe40',6);path(c,d,'#ffe58a',2)
    c.restore()
  }
  // Pork slices, rolled and browned.
  for(let i=0;i<2;i++){
    c.save();c.translate(74-i*39,-35+i*28);c.scale(1,.62);c.rotate(.25-i*.8)
    oval(c,0,3,66,48,'#8e2916')
    oval(c,0,0,64,46,'#c45527')
    oval(c,0,0,60,43,'#f6be7c')
    oval(c,-2,-2,55,37,'#df7950')
    path(c,'M-53 -13 C-33 -52 57 -36 50 4 C38 43 -38 40 -38 4 C-36 -24 32 -25 31 1 C31 20 -19 28 -15 4 Q-14 -4 0 0','#ffcc96',6)
    for(let j=0;j<14;j++)oval(c,random()*78-39,random()*47-24,2.1,1.7,'#862f1977')
    c.restore()
  }
  for(let i=0;i<39;i++){
    const x=(random()+random()-1)*60-65,y=random()*37-47
    c.save();c.translate(x,y);c.rotate((random()-.5)*1.2)
    oval(c,0,4,11,6,'#276335');oval(c,0,0,11,6,i%2?'#8ac639':'#bee054')
    oval(c,0,0,6,3,'#357029');c.restore()
  }
  c.save();c.translate(-81,17);c.rotate(-.24)
  oval(c,1,6,60,37,'#9f381b88')
  oval(c,0,0,59,37,grad(c,0,-20,0,39,'#ffffde','#fff7cb','#edb366'))
  oval(c,-3,-6,55,31,'#fffceb')
  oval(c,3,-4,32,21,grad(c,5,-25,0,17,'#ffaa00','#ff6a00','#d3470c'))
  oval(c,-5,-14,12,4,'#fff79ebd',-.15)
  c.restore()
  c.save();c.translate(88,30);c.scale(1,.65)
  for(let i=0;i<15;i++)oval(c,30*Math.cos(i*tau/15),30*Math.sin(i*tau/15),10,10,'#fff6da')
  oval(c,0,0,33,33,'#fff6da')
  path(c,'M-24 -5C-21 -39 32 -29 24 4S-16 29 -13 1Q-8 -15 8 -5Q17 6 1 9','#ff7790',6)
  c.restore()
  for(let i=0;i<38;i++)oval(c,random()*322-161,random()*134-67,3.6,1.25,i%4?'#ffe8a5':'#301f24',random()*3)
  c.restore()
}
export function makeBowl(canvas){
  const c=canvas.getContext('2d')
  const base=layer(tray),food=layer(ingredients)
  const drops=[]
  let w,h,last=0
  function resize(width,height,dpr){
    w=width;h=height
    canvas.width=w*dpr;canvas.height=h*dpr
    c.setTransform(dpr,0,0,dpr,0,0)
  }
  function draw(g,t,lost=0,serve=0){
    const dt=Math.min(.08,t-last);last=t
    c.clearRect(0,0,w,h)
    c.save()
    const s=Math.min(w/535,h/565),step=g.stride*Math.PI
    const bump=g.stun*2.8
    const holdY=h-Math.min(.26*h,158*s)+s*(Math.cos(2*step)*4+Math.sin(t*2)*1.8-23*bump+48*g.lookDown)
    c.translate(w/2+s*(Math.sin(step)*7-10*g.vx)*(1-serve),holdY*(1-serve)+h*.56*serve)
    const size=s*(1-.57*serve)
    const skid=g.skid*Math.sin(Math.PI*g.sliding/.48)
    c.scale(size,size);c.rotate((-.043*g.vx+Math.sin(step)*.009+.053*bump-.082*skid)*(1-serve))
    c.drawImage(base,-390,-145,780,420)
    if(serve<.55){
      c.save();c.translate(0,serve*680);hands(c);c.restore()
    }
    const x=g.roll,y=g.pitch,f=1-g.soup
    c.save()
    c.beginPath();c.ellipse(0,0,192,86,0,0,tau);c.clip()
    c.translate(11*x,6+70*f+12*y)
    c.transform(1-f*.24,-x*.79,0,1+y*1.58-f*.17,0,0)
    c.drawImage(food,-390,-145,780,420)
    // Scallions slide independently of the noodles. The crest gathers
    // against the same edge that sheds broth when the player turns.
    for(let j=0;j<9;j++){
      const q=j*2.37+t*.12,drift=39+8*Math.cos(q)
      const u=121*Math.cos(q)+x*drift-3*g.dr,v=51*Math.sin(q)+y*drift*.44-g.dp
      oval(c,u,v+1,8,4,'#264d29',q*.14)
      oval(c,u,v-1,8,4,'#b6e851',q*.14)
      oval(c,u,v-1,4,2,'#537f26',q*.14)
    }
    const wave=Math.min(1,Math.hypot(x,y)*5),direction=Math.atan2(y,x)
    if(wave>.14){
      c.save();c.lineCap='round';c.globalAlpha=wave
      for(let j=0;j<3;j++){
        const r=177-j*10+Math.sin(t*9+j)*3
        c.beginPath();c.ellipse(0,0,r,r*.426,0,direction-.71+j*.09,direction+.71-j*.09)
        c.strokeStyle=j?'#fff6b9c9':'#ffb326';c.lineWidth=8-j*3;c.stroke()
      }
      c.restore()
    }
    for(let i=0;i<5;i++){
      c.beginPath();c.ellipse(0,0,185-i*7,78-i*3,0,t+i*1.4,t+i*1.4+.24)
      c.lineWidth=2.5;c.strokeStyle='#fff6b496';c.stroke()
    }
    c.restore()
    for(let i=0;i<4;i++){
      const p=(t*.52+i*.241)%1
      c.save();c.translate(Math.sin(t*1.7+i)*18+65*i-96,-30-114*p)
      c.globalAlpha=.24*Math.sin(p*Math.PI)
      c.lineCap='round';path(c,'M0 0 C-30 -30 24 -26 8 -63','#fffad6',5+8*p)
      c.restore()
    }
    if(lost>0){
      const a=Math.atan2(y,x)
      for(let i=0;i<Math.min(26,Math.ceil(180*lost));i++){
        const q=a+(Math.random()-.5)*(bump?3:1)
        drops.push({x:189*Math.cos(q),y:80*Math.sin(q),vx:Math.cos(q)*(70+Math.random()*290),
          vy:-80-Math.random()*285+Math.sin(q)*115,r:2+Math.random()*7,age:0})
      }
    }
    for(let i=drops.length-1;i>=0;i--){
      const d=drops[i]
      d.x+=dt*d.vx;d.vy+=dt*1140;d.y+=dt*d.vy;d.age+=dt
      if(d.age>.62){drops.splice(i,1);continue}
      oval(c,d.x,d.y,d.r,d.r*1.34,'#e96513',Math.atan2(-d.vx,d.vy))
      oval(c,d.x-1,d.y-d.r*.4,d.r*.52,d.r*.4,'#ffdb68')
    }
    c.restore()
  }
  return {resize,draw,reset(){drops.length=0}}
}
