const tau=2*Math.PI,ink='#662f31',cream='#fff6d9'
const random=i=>(Math.sin(i*41.28+5.91)*17855.114)%1*.5+.5
function poly(c,p){
  c.beginPath()
  for(const [x,y] of p)c.lineTo(x,y)
  c.closePath()
}
function paint(c,f,s,w=1){
  if(f){c.fillStyle=f;c.fill()}
  if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke()}
}
function oval(c,x,y,w,h,f,s,b=1,a=0){
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);paint(c,f,s,b)
}
function box(c,x,y,w,h,r,f,s,b){
  c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,s,b)
}
function leaf(c,x,y,a,z){
  c.save();c.translate(x,y);c.rotate(a);c.scale(z,z)
  c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(-2,-15,11,0);c.quadraticCurveTo(0,13,-11,0)
  paint(c,'#56ac43','#23693d',1.15)
  c.beginPath();c.moveTo(-11,0);c.lineTo(6,0);c.moveTo(-5,0);c.lineTo(-1,-4);c.moveTo(0,0);c.lineTo(3,4)
  paint(c,null,'#acf46a',1.5);c.restore()
}
export function table(c,w,h){
  const tall=h>w
  c.fillStyle='#227f85';c.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=44){c.fillStyle='#39a2a1';c.fillRect(x,0,21,h)}
  for(let y=0;y<h;y+=44){c.fillStyle='#fff7dd30';c.fillRect(0,y,w,21)}
  c.save();c.translate(w/2,h/2);c.rotate(-.025)
  const bw=tall?445:704,bh=tall?611:538
  box(c,-bw/2,bh/-2+14,bw,bh,45,'#12474a69')
  box(c,-bw/2,bh/-2+7,bw,bh,45,'#9e492c','#642f22',4)
  box(c,-bw/2,bh/-2,bw,bh,45,'#e7a55f','#743c27',3)
  c.save();c.clip()
  const woods=['#edb16e','#f8c586','#f7b76f','#e7a35f','#efb16c']
  for(let k=0;k<11;k++){
    const x=-bw/2+k*74
    c.fillStyle=woods[k%5];c.fillRect(x,bh/-2,74,bh)
    for(let i=0;i<15;i++){
      let a=x+random(i*57+k)*72,b=(random(i*14+k)-.5)*bh
      oval(c,a,b,.3+random(k+i)*1.2,2+random(i+k)*56,i%3?'#bd70322f':'#fff8ad44')
    }
  }
  c.restore()
  box(c,-bw/2+14,-bh/2+14,bw-28,bh-28,32,null,'#ffdc8f',5)
  box(c,-bw/2+14,-bh/2+11,bw-28,bh-28,32,null,'#b76132',3)
  c.restore()
  if(!tall){
    c.save();c.translate(28,h*.24);c.rotate(.34)
    box(c,-120,-112,191,338,5,'#fff6dd','#6b412d',2)
    box(c,35,-112,10,338,0,'#fe6950')
    box(c,53,-112,3,338,0,'#fe6950')
    box(c,-10,-40,21,228,11,'#abb9c8','#314255',3)
    box(c,-4,5,6,167,3,'#e4f6ff')
    oval(c,0,-42,29,31,'#acb7c1','#314255',3)
    for(let k=-1.5;k<=1.5;k++)box(c,k*14-5,-106,10,69,4,'#c5d7e4','#314255',2)
    box(c,-24,-57,48,25,5,'#c5d7e4')
    c.restore()
    oval(c,w-14,h-59,78,77,'#15575b55')
    oval(c,w-14,h-68,77,77,'#fffcdf',ink,3)
    oval(c,w-14,h-68,63,63,'#e36135','#e4c38a',4)
    leaf(c,w-40,h-53,.48,2)
    leaf(c,w-31,h-86,-.81,1.6)
    leaf(c,w-66,99,-1.1,2.45);leaf(c,w-34,113,.4,2.3)
    leaf(c,70,h-69,-.3,2.6)
  }
}
export function food(c,id,outline,clip,progress=0){
  c.save()
  c.lineJoin='round'
  const scaled=points=>points.map(([x,y])=>[x*100,y*100])
  outline=scaled(outline)
  const section=clip?scaled(clip):outline
  const base=['#ec8737','#24884c','#fca331','#af5839','#f7db97','#3c6a35'][id]
  const depth=6+progress*1.3
  c.translate(0,depth+3)
  poly(c,section);paint(c,'#6c381b69')
  c.translate(0,-3)
  poly(c,section);paint(c,base,ink,2.1)
  c.translate(0,-depth)
  poly(c,section);c.clip()
  poly(c,outline);paint(c,['#ffc967','#43c96a','#ffdf5b','#fff6da','#fff9e2','#96cf59'][id])
  if(id===0){
    for(let i=0;i<28;i++){
      const a=i/28*tau
      oval(c,Math.cos(a)*90,Math.sin(a)*90,2,4,'#dd7036ab',null,0,a)
    }
    oval(c,0,0,85,85,'#df4c25','#bd4a28',2)
    oval(c,0,0,80,80,'#ffdb68','#ff9241',3)
    for(let i=0;i<155;i++){
      const a=i*2.414,r=Math.sqrt(random(i))*78
      oval(c,r*Math.cos(a),r*Math.sin(a),random(i+50)*4,random(i+15)*4,i%2?'#ffb34e':'#fff597')
    }
    for(const [x,y] of [[-43,-38],[-4,-57],[47,-33],[56,12],[-23,8],[13,-14],[-60,2],[-38,46],[31,50]]){
      oval(c,x,y,13.4,13.4,'#e63d29','#b82f29',1.4)
      for(let k=0;k<6;k++)oval(c,x+8*Math.cos(k*2.5),y+9*Math.sin(k*2.5),2,1.8,'#ff9658')
    }
    for(const [x,y] of [[-34,-12],[27,-56],[17,20],[-13,55],[-62,27],[-16,-29]]){
      oval(c,x,y,12,11,cream,'#eb983b',1.1);leaf(c,x+3,y+1,x*.45,1.13)
    }
  }
  if(id===1){
    oval(c,0,0,94,80,'#f8ffaa')
    oval(c,0,0,88,74,'#fa4347','#ff9270',3.5)
    oval(c,0,0,58,47,'#ff5451')
    for(let i=0;i<17;i++){
      const a=i*tau/17,r=i%2?74:55
      oval(c,Math.cos(a)*r,Math.sin(a)*r*.79,4,2.4,'#422537','#be3939',.65,a)
    }
    for(let i=0;i<70;i++){
      const a=i*32.75,r=Math.sqrt(random(i))*82
      oval(c,Math.cos(a)*r,Math.sin(a)*r*.8,1.5,1,'#ffd3a756')
    }
  }
  if(id===2){
    for(const [x,y,r] of [[-54,41,21],[37,-35,18],[-7,6,10],[85,-19,11],[31,73,29],[-93,-7,25],[-10,-68,19],[48,13,9],[-52,-30,12],[-24,76,8]]){
      oval(c,x,y+2,r,r,'#fff695');oval(c,x,y,r,r,'#e69726');oval(c,x,y+3,r-3,r-3,'#ffbb30')
    }
    c.lineWidth=11;poly(c,outline);paint(c,null,'#efa826aa',11)
  }
  if(id===3){
    for(let i=0;i<75;i++)oval(c,random(i)*199-100,random(i+30)*185-91,1.7,3,'#e7b677',null,1,i*7)
    for(const [x,y,r] of [[-49,-43,1],[7,-45,.85],[52,-24,1],[-33,18,.93],[25,41,1.1]]){
      c.save();c.translate(x,y);c.scale(r,r);c.rotate(x*.21)
      oval(c,0,5,24,27,'#ffdbcb')
      oval(c,0,0,24,27,'#fffefa')
      c.beginPath();c.moveTo(0,22);c.bezierCurveTo(44,-27,-44,-27,0,22);paint(c,'#ed3751','#bf2945',1.45)
      for(let k=0;k<9;k++)oval(c,Math.cos(k*2.4)*8,Math.sin(k*2.4)*9,.9,1.7,'#fff6a7')
      leaf(c,1,-14,.1,.83)
      c.restore()
    }
  }
  if(id===4){
    poly(c,outline);paint(c,null,'#ffdfa4',5)
    oval(c,-16,13,42,39,'#edd09a');oval(c,-16,9,40,39,'#ffac10','#f7901e',2)
    oval(c,-16,5,36,32,'#ffca19');oval(c,-30,-15,12,6,'#fff797',null,1,-.3)
    for(let i=0;i<50;i++)oval(c,random(i)*164-82,random(i+80)*142-71,1.4,.8,i%2?'#9e662a':'#58863d',null,1,i)
  }
  if(id===5){
    c.save();c.scale(.84,.87);poly(c,outline);paint(c,'#daef83','#acd958',6)
    c.scale(.78,.84);poly(c,outline);paint(c,'#fff3ad');c.restore()
    oval(c,0,26,39,41,'#96af41')
    oval(c,0,21,37,39,'#7b3a2a','#753c24',2)
    oval(c,-3,17,33,33,'#b96932')
    oval(c,-15,-1,12,6,'#e0a561',null,1,-.48)
  }
  c.restore()
  c.save();poly(c,section);paint(c,null,ink,1.95);c.restore()
}
