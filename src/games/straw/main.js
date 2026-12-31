import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {pierce,flavors,response,windowFor,spillStep} from './logic.js'
const ink='#4f2740',cream='#fff6d9'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))

function counter(c,w,h){
  rect(c,0,0,w,h,gradient(c,0,0,0,h,'#68d8d8','#b4efe0','#fffdd8'))
  for(let x=0;x<=w;x+=60)line(c,x,0,x,h,'#fffada4a',2)
  for(let y=0;y<h;y+=60)line(c,0,y,w,y,'#fffada4a',2)
  for(let i=0;i<w/70;i++){
    const x=i*70
    rect(c,x,0,70,69,'#80494238',null,0,26)
    const col=i%2?'#fff2c0':'#ff7072'
    rect(c,x,0,70,60,col,ink,3,24);rect(c,x,0,70,32,col)
    line(c,x,0,x,32,ink,3)
    line(c,x+10,14,x+10,39,'#ffffff88',6)
  }
  const base=h-96
  for(const flip of [1,-1]){
    c.save()
    if(flip<0){c.translate(w,0);c.scale(-1,1)}
    const scale=w<600?.71:1
    c.translate(0,base);c.scale(scale,scale)
    for(let row=0;row<2;row++){
      c.save();c.translate(0,-72-row*147)
      for(let i=0;i<(w<600?2:3);i++){
        const x=30+i*65
        const [,a,b]=flavors[(i+row+(flip===1?0:2))%5]
        rect(c,x-24,-96,48,97,cream,'#89515a',3,10)
        rect(c,x-19,-68,38,60,gradient(c,0,-68,0,0,b,a),null,0,5)
        oval(c,x,-43,14,12,cream)
        path(c,'M'+(x-6)+' -45q6 11 12 0',null,a,3)
        line(c,x-14,-79,x-14,-28,'#fff8',5)
        rect(c,x-26,-107,52,17,a,'#89515a',3,6)
      }
      rect(c,-20,0,w<600?153:227,16,'#cd835a','#814654',3,6)
      line(c,-10,4,w<600?123:196,4,'#ffdda1',5)
      c.restore()
    }
    c.restore()
  }
  rect(c,0,base,w,96,'#ffc47b')
  rect(c,0,base,w,14,'#f29a6a')
  line(c,0,base,w,base,ink,5)
  for(let x=-70;x<w+200;x+=123)line(c,x,base+3,x+(x-w/2)*.28,h,'#d180597d',3)
  for(let i=0;i<19;i++)oval(c,(i*151)%w,h-15-(57*i)%61,16+i%3*8,2,'#ea965c77')
}
function pearl(c,x,y,r){
  circle(c,x,y,r,'#572843',ink,2)
  circle(c,x,y+2,r*.77,'#391833')
  oval(c,x-3,y-4,r*.36,r*.19,'#f3a59f',null,0,-.55)
}
mount(api=>{
  const {w,h,portrait}=api,X=w/2,Y=h-338
  let index,points,mode,age,turn,hold,power,dx,tip,particles,outcome,film,water,lean,random,aim
  const shift=portrait?217:166
  const guide='Pull up and release in green. Aim for the gold mark!'
  let art,seal,zone,tick,redo,lastPull
  function round(){
    mode='ready';age=hold=power=dx=film=water=lean=0;particles=[];tip=-74;outcome=null
    random=index===0?0:Math.random()*6;aim=0;zone='';tick=0
    seal=response(flavors[index][4])
    api.hint(lastPull==null?guide:'One more shot! The black mark shows your last pull.');api.score(points+' pts');api.buttons()
  }
  function reset(){redo=true;lastPull=null;index=points=turn=0;round()}
  function down(x,y){
    if(mode==='done'){next();return}
    if(mode!=='ready')return
    mode='pull';hold={x,y,base:dx}
  }
  function move(x,y){
    if(mode!=='pull')return
    power=clamp((hold.y-y)/shift,0,1);aim=clamp(hold.base+x-hold.x,-171,171)
    dx=aim;lean=(dx-hold.base)*.0015;tip=-74-power*138
    const band=windowFor(dx/145,flavors[index][4])
    const next=power<band.start?'low':power>band.end?'high':'ok'
    if(zone!==next&&next!=='low')api.tone(next==='ok'?605:290,.045,'triangle',.045)
    zone=next
  }
  function up(x,y){
    if(mode!=='pull')return
    move(x,y)
    if(power<.032){round();return}
    mode='strike';turn=0
    outcome=pierce(power,dx/145,flavors[index][4])
    api.tone(640,.115,'sine',.06,110)
  }
  function spray(){
    const big=outcome.kind==='splash',n=big?80:8
    for(let i=0;i<n;i++){
      const boba=big&&i%8===0
      const a=(Math.random()-.5)*(big?2.85:1.35)
      const speed=(.38+Math.random()*.8)*(big?800:204)
      particles.push({x:dx,y:0,vx:Math.sin(a)*speed,vy:-Math.cos(a)*speed,r:boba?11+Math.random()*5:3+Math.random()*(big?10:5),boba,floor:277+Math.random()*40})
    }
  }
  function next(i=0){
    if(mode!=='done')return
    if(i===1&&redo&&!outcome.points){
      redo=false;lastPull=power;round()
      return
    }
    lastPull=null
    if(index===flavors.length-1){
      api.end(points>=380?'Boba boss!':points>=150?'Freshly shaken':'Mop duty!',points+' out of 500. Aim near the middle and adjust for each seal.',points)
    }else{index++;round()}
  }
  function step(dt){
    age+=dt;turn+=dt
    if(mode==='ready'){
      dx=(index?50+index*12:19)*Math.sin(age*(1.1+index*.32)+random)
      tip=-74+6*Math.sin(age*3);lean=.06*Math.sin(age*2)
    }
    if(mode==='strike'){
      const progress=Math.min(1,turn/.16)
      tip=(-74-power*138)*(1-progress*progress);lean*=.9
      if(progress===1){
        mode='dent';turn=0
        api.tone(outcome.kind==='miss'?130:180,.07,'triangle',.14,50)
      }
    }else if(mode==='dent'){
      const flex=Math.sin(Math.min(1,turn/seal.delay)*Math.PI/2)
      tip=film=outcome.kind==='miss'?0:flex*(13+power*34)*seal.flex
      if(turn>seal.delay){
        mode='recover';turn=0;points+=outcome.points;api.score(points+' pts')
        if(outcome.kind==='sip'||outcome.kind==='splash'){
          spray();api.tone(370,.17,'triangle',.18,outcome.kind==='splash'?65:1200)
        }else api.tone(390,.22,'sine',.12,112)
      }
    }else if(mode==='recover'){
      const q=Math.min(1,turn/.5),kind=outcome.kind
      film*=.84
      water=Math.sin(q*24)*Math.exp(-q*3)*(kind==='splash'?42:15)
      if(kind==='miss'||kind==='bounce'){
        tip=film-135*Math.sin(q*Math.PI*.8)
        lean=(dx>=0?1:-1)*q*.96
      }else tip=film+(kind==='sip'?86+outcome.depth*91:232)*(1-(1-q)**6)
      if(turn>.64){
        mode='done'
        const label=index===4?'Results':'Next cup'
        if(redo&&!outcome.points)api.buttons(label,'Retry ×1')
        else api.buttons(label)
        api.hint(({sip:'Nice! Every pearl stayed in the cup.',miss:'You hit the rim. Line up the tip before letting go.',bounce:'The film held. Pull up farther.',splash:'Too hard! Try a shorter pull.'})[kind])
      }
    }
    tick-=dt
    for(const p of particles){
      if(spillStep(p,dt,w/2-p.r)&&tick<=0){
        api.tone(260+p.r*6,.054,'sine',.042,140)
        tick=.065
      }
    }
    if(outcome?.kind==='sip'&&turn>.45)particles=[]
  }
  function tube(c){
    c.save();c.translate(dx,tip);c.rotate(lean)
    const color=flavors[index][3]
    path(c,'M-14 -384H14V-15L-14 0Z',gradient(c,-14,0,14,0,'#e6425b','#ffded4',color),ink,3)
    c.save();c.clip(new Path2D('M-13 -382H13V-16L-13 -2Z'))
    for(let i=0;i<10;i++)poly(c,[-14,-35-i*40,14,-50-i*40,14,-35-i*40,-14,-20-i*40],cream)
    line(c,-7,-379,-7,-9,'#ffffffa8',5);c.restore()
    oval(c,0,-7,14,3,'#932f54',ink,2,-.47);c.restore()
  }
  function cup(c){
    const [,color,top,deep]=flavors[index],spilled=outcome?.kind==='splash'&&tip>38
    const body=new Path2D('M-148 0H148L117 243Q115 270 0 270Q-115 270 -117 243Z')
    oval(c,0,266,176,25,'#6f302d55')
    path(c,body,'#fff8e2c9',ink,5)
    c.save();c.clip(body)
    c.translate(0,spilled?65:15)
    c.beginPath();c.moveTo(-150,320);c.lineTo(-150,water)
    c.bezierCurveTo(-60,-water*2,64,water*2,150,-water);c.lineTo(150,320);c.closePath()
    c.fillStyle=gradient(c,0,0,10,235,top,color,deep);c.fill()
    for(let i=0;i<11;i++){
      const x=i*71%246-118
      const y=Math.abs(x)<91?28+i*37%23:28+i*97%132
      c.save();c.translate(x,y+Math.sin(age*2+i)*3+water*.25)
      c.rotate(i*.54);rect(c,-19,-16,38,32,'#ffffff46','#fff9',2,7);line(c,-12,-10,5,-10,'#fff8',3);c.restore()
    }
    c.restore()
    if(tip>0){
      c.save();c.clip(body);c.globalAlpha=.65;tube(c);c.restore()
    }
    c.save();c.clip(body)
    for(let i=0;i<(spilled?15:25);i++)pearl(c,-105+i*29%209,250-22*Math.floor(i/8)-Math.sin(i)*6+water*.14,11+i%4)
    rect(c,-134,4,270,265,gradient(c,-136,0,138,0,'#fff2','#fff4','#fff0','#fff0','#fff3','#41243a24'))
    c.restore()
    line(c,-130,23,-108,204,'#fffa',10);line(c,131,37,124,94,'#fff9',6)
    const face=mode==='recover'||mode==='done'?outcome.kind:''
    for(const side of [-1,1]){
      oval(c,side*79,130,17,9,'#f452728c')
      if(face==='splash'||face==='sip'){
        c.save();c.translate(side*59,107);c.scale(side,1)
        path(c,face==='splash'?'M13 -10L-7 0L13 10':'M-12 5Q0 -17 12 5',null,ink,6);c.restore()
      }else{
        oval(c,side*56,105,11,mode==='dent'?2:15,ink)
        if(mode!=='dent')circle(c,side*56-3+dx*.024,99,4,'white')
      }
    }
    if(face==='sip'){
      path(c,'M-26 129Q0 134 26 129Q0 177 -26 129Z','#be375d',ink,4)
      oval(c,0,144,10,4,'#ff9a91')
    }else if(face)oval(c,0,136,13,16,'#c74462',ink,5)
    else path(c,'M-15 131Q0 146 15 131',null,ink,5)
    oval(c,0,0,156,19,deep,ink,4)
    oval(c,0,-5,156,17,cream,ink,4)
    oval(c,0,-6,141,11,top,deep,2)
    if(film>.1){
      poly(c,[dx-49,0,dx,film,dx+49,0],top)
      path(c,'M'+(dx-49)+' 0q31 0 49 '+film+'q14 -'+film+' 49 -'+film,null,deep,3)
    }
    for(let i=0;i<Math.round((flavors[index][4]-.10)*16);i++)circle(c,-116+i*14,-6,4,deep)
    c.save();c.beginPath();c.rect(-450,-400,900,402+film);c.clip();tube(c);c.restore()
    if(tip>40)oval(c,dx,2,16,4,null,ink,3)
  }
  function gauge(c){
    const band=windowFor(dx/145,flavors[index][4]),off=Math.abs(dx)>.91*145
    const left=X-139,y=h-32,px=v=>left+278*v
    rect(c,left-14,y-18,306,36,cream,ink,3,18)
    rect(c,left,y-8,278,16,'#db9659',null,0,8)
    rect(c,px(band.end),y-8,px(1)-px(band.end),16,'#ed5363',null,0,6)
    rect(c,px(band.start),y-8,px(band.end)-px(band.start),16,off?'#ed5363':'#13bc91')
    if(!off)line(c,px(band.sweet),y-8,px(band.sweet),y+8,'#ffea60',6)
    if(lastPull!=null){
      line(c,px(lastPull),y-12,px(lastPull),y+12,cream,8)
      line(c,px(lastPull),y-12,px(lastPull),y+12,ink,4)
    }
    circle(c,px(power),y,11,cream,ink,4)
    circle(c,px(power),y,4,ink)
    if(off)label(c,'Rim!',X,y,18,cream,'center',ink,4)
  }
  function splash(c){
    const q=Math.min(1,turn/.47)
    if(q===1)return
    const [,tea,foam,edge]=flavors[index]
    c.save();c.translate(dx,0)
    for(const d of [-1,1]){
      c.save();c.scale(d,1)
      const high=Math.sin(q*Math.PI)*(d>0?180:135),far=58+q*111
      const stream='M0 4Q'+far*.4+' '+(-high*1.8)+' '+far+' '+(-high*.34+q*q*80)
      path(c,stream,null,edge,35*(1-q)+2)
      path(c,stream,null,tea,31*(1-q)+1)
      path(c,stream,null,foam,9*(1-q))
      c.restore()
    }
    c.restore()
  }
  function draw(c){
    if(!art){
      art=document.createElement('canvas');art.width=w*2;art.height=h*2
      const back=art.getContext('2d');back.scale(2,2);counter(back,w,h)
    }
    c.drawImage(art,0,0,w,h)
    c.save();c.translate(X,Y)
    cup(c)
    if(mode==='recover'&&outcome.kind==='splash')splash(c)
    for(const p of particles){
      if(p.boba)pearl(c,p.x,p.y,p.r)
      else if(p.y===p.floor)oval(c,p.x,p.y,p.r*2,p.r*.42,flavors[index][1],flavors[index][3],1.4)
      else oval(c,p.x,p.y,p.r*.77,p.r*1.4,flavors[index][1],flavors[index][3],2,Math.atan2(-p.vx,p.vy))
    }
    if(mode==='ready'){
      const z=-125+Math.sin(age*4)*8
      const x=dx+54
      path(c,'M'+x+' '+z+'v-55m-16 15 16 -16 16 16',null,ink,13)
      path(c,'M'+x+' '+z+'v-55m-16 15 16 -16 16 16',null,cream,6)
    }
    if(mode==='done'){
      const msg={miss:'Off the rim!',sip:'+'+outcome.points+'  Sweet!',splash:'Tea tsunami!',bounce:'Boing!'}[outcome.kind]
      label(c,msg,0,-98,portrait?42:52,'#fff6be','center',ink,10)
    }
    c.restore()
    if(mode==='pull'||mode==='ready')gauge(c)
    rect(c,12,14,portrait?166:196,60,cream,ink,3,16)
    label(c,flavors[index][0],portrait?95:110,33,21,ink)
    label(c,'CUP '+(index+1)+' / 5',portrait?95:110,58,15,'#ad3250')
    rect(c,w-136,14,124,60,cream,ink,3,16)
    label(c,seal.name,w-74,32,18)
    for(let i=0;i<5;i++)rect(c,w-119+i*19,47,15,13,i<Math.round((flavors[index][4]-.10)*16)?flavors[index][3]:'#ded4c1',ink,1.6,3)
  }
  return {reset,step,draw,down,move,up,action:next,cancel(){if(mode==='pull')round()}}
})
