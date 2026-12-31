import {approach,clamp,distanceToDoor,turnAway,waitLeft} from './logic.js'

// Draw the plaza once at display resolution. The actors and both moving
// panes share its coordinate system, with the vanishing point at (0, 222).
export function entrance(canvas){
  let c,back,W,D,unit
  const ink='#233147',white='#fffcf3'
  const {sin,cos,PI}=Math
  function paint(fill,edge,width){
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineJoin=c.lineCap='round';c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function box(x,y,w,h,col,r=0,edge,b=2){
    c.beginPath();c.roundRect(x,y,w,h,r);paint(col,edge,b)
  }
  function oval(x,y,w,h,col,edge,b=2,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,2*PI);paint(col,edge,b)
  }
  function path(col,edge,b,...xy){
    c.beginPath();c.moveTo(xy[0],xy[1])
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
    if(col)c.closePath()
    paint(col,edge,b)
  }
  function line(col,b,...xy){path(null,col,b,...xy)}
  function label(str,x,y,size,col,weight=900){
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
    c.font=weight+' '+size+'px system-ui,sans-serif'
    c.fillText(str,x,y)
  }
  function grad(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function place(x,y,s=1,v=s,r=0){
    c.save();c.translate(x,y);c.scale(s,v);c.rotate(r)
  }
  function shop(x,y,w,color,awning,name){
    box(x,y,w,304-y,color)
    box(x,y,w,6,'#fff4cc')
    box(x,y+7,w,5,'#412d631f')
    for(let xx=x+10;xx<x+w-18;xx+=36){
      box(xx,y+18,26,154-y,'#fff3d8')
      box(xx+3,y+22,20,146-y,'#83b3c9')
      line(color,2,xx+13,y+22,xx+13,168)
    }
    box(x,181,w,110,'#fff2d8')
    box(x+5,186,w-10,95,grad(0,189,0,281,'#243d5c','#75b6bb'))
    for(let i=x+10;i<x+w-18;i+=28){
      box(i,258,14,18,'#614c63')
      line('#fff4cd',3,i+17,218,i+17,281)
      line('#ffeac3',1,i,208,i,235)
      oval(i,235,4,4,'#ffdc85')
    }
    box(x-1,173,w+2,26,awning)
    label(name,x+w/2,186,14,white)
    const n=Math.round(w/13)
    for(let i=0;i<n;i++)box(x+i*w/n,199,w/n+.5,23,i%2?awning:'#fff1cd',[0,0,6,6])
    box(x,289,w,7,'#bfaaa2')
  }
  function tree(x,y,s){
    place(x,y,s)
    line('#855e4e',9,0,0,1,-118)
    line('#855e4e',5,0,-40,24,-93)
    for(const [dx,dy,r] of [[0,-107,45],[-25,-77,36],[24,-86,33],[1,-73,35]]){
      oval(dx,dy,r,r,'#1a886e')
      oval(dx-4,dy-8,r-3,r-5,'#54b56e')
      oval(dx-12,dy-16,r*.67,r*.60,'#acda69')
      for(let a=0;a<8;a++)oval(dx+sin(a*42)*r*.65,dy+cos(a*23)*r*.65,4,2,a%2?'#74c45c':'#349f66')
    }
    c.restore()
  }
  function plaza(){
    box(-W/2,0,W,300,grad(0,65,0,240,'#75d3ee','#fff7d4'))
    for(let i=-3;i<3;i++){
      for(let j=0;j<5;j++)oval(195*i+26*j,132-(i%2)*35-sin(j*.81)*10,31,8+sin(j*.81)*13,'#fffcea')
    }
    for(let i=-8;i<8;i++){
      const h=47+19*sin(i*16)
      box(i*43,226-h,43,h,'#bed6d4')
      for(let j=1;j<5;j++)box(i*43+7,226-h+j*8,28,4,'#a9c9cd')
    }
    box(-W/2,225,W,495,grad(0,235,0,598,'#fff3d7','#eebd9b','#cb8782'))
    for(let i=-75;i<=75;i++)line('#9f606049',1.4,0,225,i*248,600)
    for(let y=250;y<600;y+=(y-215)*.278){
      line('#ffeacd95',2,-W/2,y,W/2,y)
      line('#95444d45',1.5,-W/2,y+2,W/2,y+2)
    }
    for(let s of [-1,1]){
      for(let i=0;i<6;i++)tree(s*(60+i*20),246+i*5,.28+i*.065)
    }
    shop(-299,100,197,'#ffa370','#e75348','BAKERY')
    shop(114,114,195,'#ffcf81','#078c8b','C A F É')
    for(let i=0;i*205<W/2;i++){
      shop(-504-205*i,72,205,'#a7d9ca','#275d83','HOTEL')
      shop(309+205*i,77,205,'#fba568','#dd5b42','B O O K S')
    }
    for(const s of [-1,1]){
      tree(s*311,321,1.67)
      tree(s*511,338,2)
      place(s*321,323,s,1)
      path('#49356540',null,0,-61,0,80,0,169,21,-10,19)
      box(-68,-32,136,32,'#ac6450',5)
      box(-72,-36,144,10,'#ed9c64',4)
      for(let i=-62;i<70;i+=9){
        oval(i,-42,13,10+5*cos(i),'#3b9660')
        oval(i,-49+sin(i)*6,5,5,i%2?'#ffca42':'#ff7982')
      }
      c.restore()
      place(s*148,310,s,1)
      box(-17,-45,34,45,'#e79859',3)
      box(-13,-40,26,35,'#345859',2)
      for(let i=0;i<3;i++)box(-8,-27+i*5,15,1,'#ffffffab')
      oval(0,-34,5,3,'#fff0b8')
      c.restore()
    }
    // The deep shade of the entrance over the paving.
    path('#47365729',null,0,-W/2,416,W/2,541,W/2,608,-W/2,608)
    box(-W/2,597,W,125,grad(0,600,0,720,'#8f7166','#d9966c','#f7bd82'))
    for(let x=-W/2;x<W/2;x+=38)line('#ab6d4c',1,x,601,x*1.28,720)
    for(const s of [-1,1]){
      place(0,0,s,1)
      box(D,42,W,555,'#70bdcf42')
      path('#ffffff40',null,0,D+100,55,D+163,55,D+10,394,D+10,254)
      box(D,46,28,557,grad(D,0,D+28,0,'#364157','#dae6de','#738391','#304056'))
      box(D+29,45,4,552,'#2c4351')
      box(D+32,340,W,10,'#ffffff82')
      c.restore()
    }
    box(-W/2,590,W,16,'#344052')
    box(-W/2,594,W,3,'#758f98')
    box(-W/2,602,W,4,'#bdcaca')
    box(-W/2,606,W,5,'#70463776')
    const m=Math.min(D+12,W*.43)
    path('#173b42','#123139',5,-m,622,m,622,m*1.22,723,-m*1.22,723)
    for(let i=0;i<16;i++){
      const r=m*(1+i*.014)-5
      line('#2c5054',3,-r,627+i*6,r,627+i*6)
    }
    for(let s of [-1,1]){
      if(W/2-D<78)continue
      place(s*(D+94),648,s,1)
      oval(0,0,82,16,'#13233755')
      for(let i=0;i<18;i++){
        const x=sin(i*7)*72,y=-136-94*cos(i*.81)**2
        line('#164b41',5,0,-68,x,y)
        oval(x,y,26,68,i%3===1?'#328264':i%3?'#195647':'#4aa760',null,0,x*.013)
        line('#9cc77388',2,x,y,x+35*sin(x*.013),y-35*cos(x*.013))
      }
      path(grad(-56,0,56,0,'#b85542','#f98e58','#ffba76'),ink,3,-53,-95,53,-95,38,0,-38,0)
      box(-60,-111,120,24,'#eb7955',7,ink,3)
      c.restore()
    }
  }
  const outfits=[
    ['#ff6547','#ad333f','#fabb83','#402132','#ffbc23','#205b7b'],
    ['#1eb1a3','#16717e','#9e5742','#291b33','#f78543','#313258'],
    ['#ffbc30','#d7782b','#ffd2ad','#b04532','#a562e5','#413855'],
    ['#605aea','#363697','#c17a53','#251c30','#ee5373','#242f43'],
    ['#ef457d','#ac3460','#f6b786','#794134','#59d2b0','#42355a'],
    ['#3073e7','#35468d','#f6c6a5','#e4edf4','#fd9b42','#443c4c']
  ]
  function customer(e,phase,waiting,checking=false){
    const i=e.style,[coat,shade,skin,hair,bag,pants]=outfits[i]
    const step=sin(phase),bounce=Math.abs(step)*(e.express?10:5),fringe=i%3===0
    for(let side of [-1,1]){
      const x=side*21,dy=side*step*11-10
      line(ink,35,x,-112,x+side*2,-63,x+side*4,dy-12)
      line(pants,28,x,-112,x+side*2,-63,x+side*4,dy-12)
      box(x-19,dy-15,38,21,ink,10)
      box(x-16,dy-17,32,17,white,8,ink,3)
      line(shade,4,x-7,dy-8,x+6,dy-8)
    }
    place(step*3,-bounce,1,1,waiting?-.035:e.express?-.10:0)
    if(fringe)box(-61,-292,122,150,hair,55,ink,4)
    for(let side of [-1,1]){
      let x=side*(60+step*6),y=-106+step*side*15
      if(e.express){x=side*54;y=-120}
      else if(side===1&&e.tail){x=65;y=-134}
      else if(side===1&&checking){x=48;y=-155}
      line(ink,31,side*28,-184,x,-143,x,y)
      line(coat,24,side*28,-184,x,-143,x,y)
      if(side===1&&!e.express){
        if(e.tail){
          line(ink,7,x-6,y,x-6,-89)
          line(ink,7,x+12,y,x+12,-89)
          for(const k of [47,87])oval(k,bounce-7,6,8,ink)
          box(32,-99+bounce,69,90,bag,13,ink,4)
          for(let a=45;a<100;a+=14)line('#48334d4d',5,a,-84+bounce,a,-24+bounce)
          box(74,-83+bounce,16,14,white,2)
        }else if(!checking){
          line(ink,5,x-16,y+25,x,y,x+16,y+25)
          path(bag,ink,4,x-24,y+23,x+29,y+23,x+35,y+77,x-27,y+77)
          line('#fff6d4',5,x-6,y+45,x-3,y+51,x+9,y+51,x+13,y+45)
        }
      }
      oval(x,y,13,15,skin,ink,3.5)
    }
    box(-46,-202,92,108,coat,[28,28,15,15],ink,4)
    box(-44,-115,88,16,shade,[0,0,13,13])
    line('#fff4da',4,0,-177,0,-104)
    line(shade,5,-35,-142,-21,-123)
    line(shade,5,35,-142,21,-123)
    oval(0,-180,36,16,shade)
    place(0,-241,1,1,checking?.20:waiting?-.14:step*.032)
    if(i===1||i===4)oval(-34,-50,31,30,hair,ink,4)
    for(let s of [-1,1])oval(s*54,14,11,15,skin,ink,4)
    box(-55,-49,110,107,skin,[43,43,48,48],ink,4)
    path(hair,ink,3,-56,10,-60,-28,-49,-48,-26,-60,23,-60,46,-43,59,-23,54,7,35,-21,13,-7,16,-20,-22,-4,-13,-20,-44,-12)
    for(let s of [-1,1]){
      oval(s*33,26,10,5,'#e93b384d')
      if(i===3||i===5)oval(s*24,15,20,18,'#fffcff52',ink,4)
      oval(s*23,14,5.5,9,ink)
      oval(s*23-1,11,2,2,white)
      if(waiting)line(ink,4,s*32,-6,s*14,1)
    }
    if(waiting)line(ink,4,-8,40,0,35,9,40)
    else {
      c.beginPath();c.arc(0,28,11,.2,PI-.2);paint(null,ink,4)
    }
    if(e.express){
      box(-66,-80,132,61,'#ff5a31',[61,61,6,6],ink,4)
      box(-12,-78,24,54,'#ffeca7',[11,11,0,0])
      box(-72,-34,144,18,'#ffe14c',8,ink,4)
      oval(-33,-55,12,6,'#ffa77b',null,0,-.7)
    }else if(i===0||i===2){
      box(-61,-69,122,50,bag,[42,42,4,4],ink,4)
      box(-65,-36,130,21,bag,9,ink,4)
      for(let j=-50;j<=50;j+=10)line('#5c343542',3,j,-30,j,-21)
      oval(-5,-72,17,15,white,ink,4)
    }
    c.restore()
    if(e.express){
      // A stack of pizza boxes bounces against the runner's apron.
      place(0,-128-bounce*.54,1,1,step*.05)
      for(let j=0;j<2;j++){
        box(-68,-22*j,136,24,white,4,ink,4)
        box(-66,3-22*j,132,9,'#ec4437',3)
        for(let i=-58;i<64;i+=18)box(i,3-22*j,8,9,white)
      }
      oval(0,-1,23,22,'#ffbd34',ink,3)
      path('#fff1c1',ink,2,-13,-11,13,-11,0,15)
      for(const x of [-6,6])oval(x,-5,3,3,'#df3931')
      oval(0,2,3,3,'#df3931')
      for(const s of [-1,1])oval(s*59,12,13,11,skin,ink,3)
      c.restore()
    }
    if(checking){
      place(42,-155,1,1,.25)
      box(-18,-29,36,58,'#5c77c6',6,ink,4)
      oval(-9,-19,4,4,ink)
      oval(7,20,13,12,skin,ink,3)
      c.restore()
    }
    c.restore()
  }
  function pet(e,phase){
    const dog=e.animal==='dog',fur=dog?'#bb703b':'#fca341'
    const step=sin(phase*1.36),bounce=6*Math.abs(step)
    place(0,-bounce)
    const wag=sin(phase*2.2)
    for(const [stroke,b] of [[ink,14],[fur,8]]){
      c.beginPath();c.moveTo(32,-42)
      c.quadraticCurveTo(65,-50,55+wag*9,-88-wag*8)
      paint(null,stroke,b)
    }
    for(let i=0;i<4;i++){
      const x=(i%2?27:-22)+(i<2?1:-1)*8
      const offset=i===0||i===3?step:-step
      line(ink,18,x,-32,x+offset*6,-9+offset*6)
      line(fur,11,x,-32,x+offset*6,-9+offset*6)
      oval(x+offset*6-2,-8+offset*6,10,6,white,ink,3)
    }
    oval(5,-44,39,26,fur,ink,3.5)
    oval(2,-35,23,13,white)
    box(-34,-52,39,11,dog?'#42cabb':'#ed4955',6,ink,3)
    oval(-24,-40,7,7,'#ffde5a',ink,2.5)
    place(-18,-78,1,1,step*.082)
    oval(0,1,37,31,fur,ink,3.5)
    for(const s of [-1,1]){
      if(dog)oval(s*32,-8,11,24,'#754337',ink,3,-s*.48+step*.11)
      else{
        path(fur,ink,3,s*34,-7,s*32,-38,s*10,-24)
        path('#fc8563',null,0,s*29,-14,s*28,-30,s*17,-22)
        for(let j=0;j<2;j++)line(ink,2,s*19,10+j*4,s*41,7+j*11)
      }
      oval(s*14,-4,6,8,ink)
      oval(s*14-1,-6,2.2,2.2,white)
    }
    if(!dog)for(const i of [-1,0,1])line('#b85820',4,i*9,-24,i*7,-16)
    if(dog)box(-10,15,18,18,'#ff7587',8,ink,3)
    for(const s of [-1,1])oval(s*6,12,10,8,white)
    oval(0,6,7,5,ink)
    for(const s of [-1,1])line(ink,2,0,9,0,13,5*s,15,8*s,13)
    c.restore();c.restore()
  }
  function pigeon(e,phase,flee){
    const bob=sin(phase*1.6)
    for(const s of [-1,1]){
      const x=s*14,y=-4+s*bob*4
      line(ink,9,x,-27,x,y,x-9,y+1)
      line('#f89439',5,x,-27,x,y,x-9,y+1)
    }
    place(0,-2*Math.abs(bob))
    path('#545b7f',ink,3,19,-52,66,-69,58,-50,29,-32)
    oval(2,-40,43,28,'#b5c3d5',ink,3.5,-.15)
    place(-19+bob*4,-71,1,1,bob*.1)
    oval(1,6,24,34,grad(0,-6,0,36,'#545f95','#13aa9a','#8052b6'),ink,3.5)
    oval(0,-11,25,24,'#626d96',ink,3.5)
    path('#f9a432',ink,3,-22,-11,-42,0,-21,2)
    oval(-8,-13,12,12,'#fddc67',ink,2.5)
    oval(-12,-13,6.5,7,ink)
    oval(-14,-15,2.5,2.5,white)
    if(e.tail||e.style===3){
      line(ink,4,-20,-23,3,-30)
      box(-26,-39,53,12,'#fd6c43',6,ink,3)
      box(-37,-32,34,6,'#ffbb48',3,ink,2)
    }
    c.restore()
    place(8,-49,1,1,flee?-1.6+sin(phase*2.7)*.9:-.24)
    oval(12,0,29,16,'#8192b3',ink,3)
    line('#374462',5,11,-13,22,12)
    line('#374462',5,24,-12,33,7)
    c.restore();c.restore()
  }
  function header(g){
    box(-W/2,0,W,62,grad(0,0,0,62,'#8b9ea7','#dee6dd','#b8c7c9','#8798ac'))
    box(-W/2,57,W,6,'#203549')
    box(-W/2,63,W,8,'#00193118')
    box(-110,5,220,46,'#1b2d3b',13,'#718da0',3)
    for(let i=0;i<3;i++){
      place((i-1)*31,28,.81)
      const col=g.lives>i?'#ff636d':'#475861'
      c.beginPath();c.moveTo(0,15)
      c.bezierCurveTo(-32,-4,-10,-23,0,-11)
      c.bezierCurveTo(10,-23,32,-4,0,15)
      paint(col)
      if(g.lives>i)oval(-7,-7,3,2,'#ffcba7')
      c.restore()
    }
    oval(-80,28,18,18,'#36c594')
    oval(-80,21,5,5,ink)
    box(-90,27,20,11,ink,[9,9,3,3])
    oval(80,28,18,18,'#eff7ea')
    oval(80,33,8,6,ink)
    for(let i=0;i<4;i++)oval(71+i*6,22+Math.abs(i-1.5)*3,2.6,3.5,ink)
    line('#ed434f',4,68,16,92,40)
    oval(80,28,18,18,null,'#ed434f',3)
  }
  function glass(g){
    const x=g.gap*D
    for(const s of [-1,1]){
      place(x*s,0,s,1)
      box(0,62,D,530,grad(0,65,0,590,'#aeedfa48','#95edff0e','#2284ad38'))
      c.save()
      c.clip()
      path('#fffef526',null,0,D-93,62,D-51,62,0,D*2+14,0,D*2-71)
      path('#ffffff20',null,0,D-40,62,D-29,62,0,D*2+58,0,D*2+35)
      box(0,339,D,6,'#efffff88')
      box(0,349,D,2,'#efffff70')
      box(0,72,D,6,'#ffffff2b')
      c.restore()
      box(0,61,9,531,grad(0,0,9,0,'#112937','#435565','#b2c8c6','#647f8f'))
      box(0,572,D,19,grad(0,572,0,591,'#bfcfcf','#657887','#9ca9ad'))
      box(0,590,D,3,'#263647')
      box(D-7,62,8,530,'#546976')
      box(0,390,8,49,'#203649',3)
      box(3,394,3,40,g.gap>.7?'#61ffbb':'#ff8254',2)
      c.restore()
    }
  }
  function passerby(g,e,t){
    const moment=turnAway(e,g.time)
    if(!moment)return
    const {distance,age,turn}=moment
    const depth=1/(1+distance*.37),side=e.decoy.side
    const x=side*(D*(.32+.35*clamp(-age))+turn*(D+90))
    const k=1.21*depth*Math.min(1,D/151)
    const checking=age>-.24&&age<.54
    place(x,222+365*depth,side*(age>=.22?1:-1)*k,k)
    c.globalAlpha=clamp((age+2.15)*4)*clamp((.88-age)*3.6)
    oval(0,-2,79,14,'#362d4a42')
    customer(e.decoy,checking?0:t*9,false,checking)
    if(checking){
      oval(0,-331,21,22,'#ffed77',ink,3)
      label('!',0,-329,32,ink)
    }
    c.restore()
  }
  function actor(g,e,t){
    const left=distanceToDoor(e,g.time)
    if(left>approach)return
    const age=e.resolved===undefined?0:g.time-e.resolved
    const exit=age/(e.entered?.82:.86)
    if(exit>=1)return
    const bird=e.bird,depth=1/(1+Math.max(0,left)*.37)
    let x=e.side*D*(.085+.61*clamp(left*.61))
    if(e.tail&&e.bird)x=e.side*depth*84
    let y=222+365*depth
    const scale=(bird?1.52:1.29)*depth*Math.min(1,D/151)
    let size=scale
    if(e.entered){
      x+=e.side*(D*.83+100)*exit**1.6
      y+=450*exit
      size*=1+exit*1.24
    }else if(e.resolved!==undefined){
      x+=e.side*(D+100)*exit
      y-=(e.animal==='pigeon'?235:82)*exit
      size*=1-.3*exit
    }
    const waiting=left<0&&!e.entered
    const phase=g.state==='ready' ? .68+.12*sin(t*3):left<0&&!e.resolved?0:(t*(e.express?16:9)+e.style*2)
    if(g.state==='ready')y+=sin(t*3+e.style)*1.4
    place(x,y,size,size)
    c.globalAlpha=clamp((approach-left)*5)*clamp((1-exit)*3)
    if(!bird||!waiting)oval(0,-2,bird?46:83,bird?11:14,'#362d4a42')
    c.scale(e.side*(bird?1:-1)*(waiting?-1:1),1)
    if(bird&&e.animal!=='pigeon')pet(e,phase)
    else if(bird)pigeon(e,phase,waiting)
    else customer(e,phase,waiting)
    if(waiting&&!bird){
      label('?',-57,-344,47,ink)
    }
    c.restore()
  }
  function draw(g,t){
    const unitY=canvas.clientHeight
    if(!unitY)return
    const u=Math.min(window.devicePixelRatio||1,2,1800/unitY)
    const w=Math.round(canvas.clientWidth*u),h=Math.round(unitY*u)
    if(!w||!h)return
    if(!back||w!==canvas.width||h!==canvas.height){
      W=720*w/h;D=Math.min(328,W*.45)
      unit=h/720
      back=document.createElement('canvas')
      back.width=canvas.width=w;back.height=canvas.height=h
      c=back.getContext('2d')
      c.setTransform(unit,0,0,unit,w/2,0)
      plaza()
      c=canvas.getContext('2d',{alpha:false})
    }
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(back,0,0)
    c.setTransform(unit,0,0,unit,w/2,0)
    const ready=g.state==='ready'
    const m=ready?Math.min(D*.71,145):Math.min(D*.76,199)
    if(ready)label('Hold to open',0,663,Math.min(D*.15,31),white)
    for(const s of [-1,1]){
      const x=m+(ready?sin(t*4)*5:0)
      place(0,0,s,1)
      for(const k of [x,x+16])line(ready?'#ffcf63':'#578076',5,k,651,k+12,663,k,675)
      c.restore()
    }
    if(ready)label('PEOPLE IN   ·   ANIMALS OUT',0,695,Math.min(D*.08,14),'#b9e2d3',700)
    for(let i=g.events.length-1;i>=0;i--){
      const e=g.events[i]
      // A passerby stands between the animal and the *next* shopper.
      if(e.decoy&&e.at>g.time)passerby(g,e,t)
      if(!e.entered)actor(g,e,t)
    }
    glass(g)
    for(const e of g.events)if(e.entered)actor(g,e,t)
    const last=g.events[g.next-1]
    const elapsed=last?g.time-last.resolved:Infinity
    if(elapsed<.57){
      const glow=last.good?'#32b589':'#f84b51'
      c.globalAlpha=clamp(1-elapsed/.57)
      box(-W/2,537,W,75,grad(0,537,0,612,glow+'00',glow+'99'))
      box(-W/2,599,W,6,glow)
      c.globalAlpha=1
    }
    if(!ready){
      const next=g.events[g.next],moment=next&&turnAway(next,g.time)
      const quip=moment&&moment.age>=-.07?['Wrong mall!','Forgot my wallet!','Not today!'][next.decoy.quip]:''
      const sprint=next?.express&&distanceToDoor(next,g.time)<approach
      const waiting=waitLeft(g)
      const miss=elapsed<.92&&!last?.good
      const warning=miss?(last.bird?'Animal slipped in!':'Guest turned away'):''
      const message=waiting?'Open now!':warning||quip||(sprint?'Express delivery!':(g.customers+g.blocked)+' / '+g.events.length)
      const size=Math.min(26,D*(2.15/Math.max(message.length,13)))
      label(message,0,656,size,waiting?'#ffe565':miss?'#ffaca8':quip||sprint?'#ffe565':white)
      if(waiting){
        const width=Math.min(D,205)
        box(-width/2,681,width,10,'#18333d',5)
        box(-width/2,681,width*waiting,10,waiting<.35?'#ff8c80':'#ffda64',5)
      }else{
        const resolved=last&&last.good&&elapsed<.74
        const result=resolved?(last.bird?'Blocked!':'Welcome!')+'  +1':null
        const streak=g.streak>1?g.streak+' in a row':''
        const detail=miss?(last.bird?'Release to close':'Hold to open'):[result,streak].filter(Boolean).join('  ·  ')
        label(detail,0,692,Math.min(D*.092,19),miss?'#ffe7c7':resolved?'#99ffc7':'#beeadd')
      }
    }
    header(g)
  }
  return draw
}
