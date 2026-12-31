import {mount} from '../mini/shell.js'
import {rect,oval,circle,line,poly,label,path,gradient} from '../mini/art.js'
import {shopper,kg,pack,leave,balance,LIMIT,copyLoad,catchBag,swapBags} from './rules.js'

const ink='#34253b',ivory='#fff8df',red='#f34b50',green='#04766d'
const bags=['#ffc744','#fa6b55','#72d5a1','#f79aba','#69c8e8','#edb97c']
const sum=s=>kg(s.left)+kg(s.right)

function produce(c,id){
  if(id%3===0){
    oval(c,-9,-3,7,22,'#fda832',ink,2,.25)
    for(let i=0;i<3;i++)line(c,-10+i,-8-i*6,-6+i,-5-i*6,ivory,2)
    circle(c,8,-1,10,red,ink,2)
    oval(c,11,-11,7,3,'#56c54e',ink,1.7,-.45)
  }else if(id%3===1){
    poly(c,[-16,8,-16,-18,-11,-25,3,-25,8,-18,8,8],ivory,ink,2)
    rect(c,-15,-17,22,12,'#5baff2')
    line(c,-11,-24,3,-24,'#2583d1',3)
    oval(c,13,-4,7,16,'#5fb850',ink,2,.34)
  }else{
    for(let i=0;i<4;i++)oval(c,-14+i*9,-7-i%2*6,7,13,i%2?'#98d24a':'#35a463',ink,2,(i-1.5)*.34)
  }
}
function tote(c,item,x,y,tilt,scale=1){
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(scale,scale)
  line(c,-18,35,0,0,ink,3.2);line(c,18,35,0,0,ink,3.2)
  c.translate(0,34)
  produce(c,item.id)
  path(c,'M-25 0H25L21 44H-21Z',bags[item.id%bags.length],ink,3)
  path(c,'M-23 3L-19 41H-10L-14 3Z','#52204324')
  line(c,-19,5,20,5,'#fff7d681',2)
  label(c,item.weight,2,23,20,ink)
  c.restore()
}
function shop(c,w,y,offer){
  const wide=Math.min(630,w-22)
  c.save();c.translate(w/2,y)
  rect(c,-wide/2,-440,wide,440,'#fcbb77',ink,4,7)
  rect(c,-wide/2+16,-315,wide-32,311,'#107978',ink,4)
  for(let i=0;i<4;i++){
    const pane=(wide-42)/4,x=-wide/2+21+i*pane
    rect(c,x+3,-294,pane-6,287,gradient(c,0,-280,0,0,'#275774','#78c5bd'),ink)
    for(let j=0;j<4;j++){
      const shelf=-37-j*56
      for(let k=0;k<5;k++)rect(c,x+9+k*(pane-17)/5,shelf-22-(k%2)*8,(pane-17)/5-3,23+(k%2)*8,['#edd87f','#f99375','#f6f0cd','#a4dd9c'][(i+j+k)%4],null,0,3)
      rect(c,x+5,shelf,pane-10,6,'#588394')
    }
    poly(c,[x+5,-180,x+5,-90,x+pane-5,-144,x+pane-5,-234],'#fffff633')
    if(i===1||i===2)rect(c,x+(i===1?pane-20:10),-141,10,53,'#fff4b4',ink,2,5)
  }
  const stripe=wide/15
  for(let i=0;i<15;i++){
    const x=-wide/2+i*stripe
    const color=i%2?ivory:red
    rect(c,x,-371,stripe+1,63,color)
    oval(c,x+stripe/2,-310,stripe/2,19,i%2?'#ffdaa4':'#d62e48',ink,2)
    rect(c,x,-331,stripe+1,22,color)
  }
  line(c,-wide/2,-370,wide/2,-370,ink,3)
  rect(c,-111,-412,222,78,green,ink,4,24)
  label(c,offer||'MARKET',0,-372,offer?25:36,ivory)
  for(const d of [-1,1])circle(c,d*96,-373,4,'#ffcb5b')
  c.restore()
}
function street(c,w,h,y,scroll,offer){
  rect(c,0,0,w,h,gradient(c,0,0,0,y,'#5fc9fc','#ffe4a5'))
  circle(c,w*.79,110,53,'#fff5bc')
  for(let i=0;i<5;i++){
    const x=(i*245+130-scroll*.13+5000)%1250-120
    oval(c,x,109+i%2*38,80,18,'#fff7dc')
    circle(c,x-12,96+i%2*38,28,'#fff7dc')
    circle(c,x+22,101+i%2*38,18,'#fff7dc')
  }
  for(let i=-1;i<=Math.ceil(w/173)+1;i++){
    const j=i+Math.floor(scroll/173)+10,x=i*173-scroll%173
    const roof=y-220-j%3*45
    rect(c,x,roof,169,y-roof,['#c0ddba','#ffc688','#fa9792','#b8d9e8'][j%4],ink)
    rect(c,x-3,roof-6,175,13,'#93647a',ink,3,5)
    for(let k=0;k<2;k++){
      const pos=x+15+k*79
      rect(c,pos,roof+27,59,74,'#7cbad9',ink,3,4)
      line(c,pos+30,roof+27,pos+30,roof+101,ivory,5)
      line(c,pos+2,roof+54,pos+57,roof+54,ivory,4)
    }
    rect(c,x+51,y-103,70,103,'#528297',ink,3,8)
    circle(c,x+106,y-56,4,'#ffda73',ink,2)
    rect(c,x+9,y-116,13,116,'#a86636',ink,2)
    for(let k=0;k<3;k++)circle(c,x+15+(k-1)*24,y-128-k%2*23,33,k%2?'#85cf59':'#51b36c','#387267',3)
  }
  rect(c,0,y,w,h-y,'#ffd8ae')
  for(let i=-1;i<w/136+1;i++){
    const x=i*136-(scroll*1.14)%136
    line(c,x,y,x+(x-w/2)*.33,h,'#d69d86',3)
  }
  line(c,0,y+70,w,y+70,'#d69d86',3)
  line(c,0,y,w,y,ink,3)
  if(scroll<650){c.save();c.translate(-scroll,0);shop(c,w,y,offer);c.restore()}
}
function hero(c,s,t,kick){
  const moving=s.phase==='walk',swing=moving?Math.sin(t*10):0
  const skin='#fcb277'
  oval(c,0,0,105,16,'#4b21383b')
  for(const d of [-1,1]){
    const x=d*(28+9*swing),y=Math.min(0,swing*d*19)
    line(c,d*20,-104,x,y-16,ink,31)
    line(c,d*20,-104,x,y-16,'#305995',24)
    rect(c,x-19,y-21,38,22,ivory,ink,3.5,10)
    line(c,x-15,y-6,x+15,y-6,red,4)
  }
  c.save();c.translate(0,-75);c.rotate(s.angle)
  for(const d of [-1,1]){
    const items=d<0?s.left:s.right
    const y=-63+items.length*2-Math.sin(kick*Math.PI)*13
    line(c,0,-88,d*116,y,ink,30)
    line(c,0,-88,d*116,y,skin,23)
    line(c,0,-88,d*61,y-11,ink,45)
    line(c,0,-88,d*61,y-11,red,38)
    for(let i=0;i<items.length;i++){
      const x=d*114+(i-(items.length-1)/2)*16
      const lean=Math.sin(t*4+i*.47)*.085+swing*.15
      tote(c,items[i],x,y,-s.angle+lean+(i-(items.length-1)/2)*.18,.97)
    }
    oval(c,d*116,y,16,14,skin,ink,3)
    oval(c,d*110,y-8,8,6,skin)
  }
  path(c,'M-44 6L-42 -72Q-40 -116 0 -116Q40 -116 42 -72L44 6Q0 15 -44 6Z',red,ink,4)
  path(c,'M-42 -45Q-8 -32 42 -45V-25Q0 -12 -42 -25Z',ivory)
  path(c,'M-20 -106Q0 -63 20 -106',skin,ink,4)
  circle(c,0,-161,69,'#673939',ink,4)
  for(const d of [-1,1])circle(c,d*61,-149,13,skin,ink,3)
  oval(c,0,-156,61,56,skin,ink,4)
  for(const d of [-1,1]){
    oval(c,d*39,-136,12,6,'#f57762')
    oval(c,d*23,-154,10,14,ivory,ink,2.8)
    oval(c,d*23-s.angle*7,-151,6,10,ink)
    circle(c,d*23-2-s.angle*7,-155,2.5,'#fff')
    line(c,d*14,-173+Math.abs(s.angle)*10,d*33,-177,ink,5)
  }
  if(Math.abs(s.angle)>.23){
    oval(c,0,-125,10,11,ink)
    path(c,'M47 -145Q31 -124 47 -125Q58 -125 47 -145','#78e3ff',ink,2)
  }else path(c,'M-18 -131Q0 -128 18 -131Q0 -102 -18 -131',ivory,ink,3)
  circle(c,-5,-239,9,'#f98821',ink,3)
  path(c,'M-69 -179Q-75 -242 0 -238Q68 -231 69 -181Q5 -191 -69 -179Z','#ffc133',ink,4)
  path(c,'M-66 -178Q-18 -199 72 -184Q100 -177 78 -169Q25 -183 -66 -174Z','#ff9722',ink,3)
  oval(c,10,-211,14,14,ivory,ink,2)
  path(c,'M2 -211L8 -204L20 -217',null,green,4)
  c.restore()
}
mount(api=>{
  const {w,h}=api,small=api.portrait
  const ground=h*.72,foot=h*.84,scale=small?1.11:1.25
  let s,t,lean,kick,drops,finish,weights
  let startLoad,rescue,used,saved,swapping,choice,history,cursor
  const windowTime=1.25
  const armX=d=>w/2+d*(small?151:216),armY=foot-scale*225
  function stats(){
    api.score(sum(s)+' kg')
    if(s.phase!=='load')return
    swapping=false;choice=cursor=null
    const canSwap=s.left.length&&s.right.length&&s.left.length+s.right.length>2
    if(canSwap)api.buttons('Walk home','Undo','Swap')
    else api.buttons('Walk home','Undo')
    const diff=kg(s.left)-kg(s.right)
    const load=diff?Math.abs(diff)+' kg heavier on the '+(diff>0?'left':'right'):'Even load'
    api.hint(load+' · '+(s.left.length+s.right.length===2*LIMIT?'Ready to walk':'Tap either side to pack'))
  }
  const next=()=>weights[s.left.length+s.right.length]
  const steer=x=>Math.abs(x-w/2)<w*.06?0:x<w/2?-1:1
  function reset(same=false){
    t=lean=kick=finish=0;drops=[];rescue=null;used=saved=false
    if(same)s=copyLoad(startLoad)
    else{
      s=shopper()
      weights=[1,1,2,...Array.from({length:2*LIMIT-3},()=>1+Math.floor(Math.random()*4))]
      pack(s,-1,1);pack(s,1,1)
    }
    history=[];stats()
  }
  function remember(load){
    history.push(load)
    if(history.length>32)history.shift()
  }
  function pick(d,i){
    const arm=d<0?s.left:s.right
    if(!arm[i])return
    if(!choice||choice.d===d){
      choice={d,i}
      api.hint('Swap '+arm[i].weight+' kg with a bag on the '+(d<0?'right.':'left.'))
      api.tone(520,.09)
      return
    }
    const before=copyLoad(s)
    if(swapBags(s,d<0?i:choice.i,d>0?i:choice.i)){
      remember(before);kick=1;stats()
      api.tone(350,.14,'triangle',.08,740)
    }
  }
  function take(side){
    const before=copyLoad(s)
    if(pack(s,side,next())){
      remember(before)
      kick=1;api.tone(350+sum(s)*12,.1,'triangle',.11,510)
      stats()
    }else api.tone(100,.1)
  }
  function action(i){
    if(s.phase!=='load')return
    if(swapping){stats();return}
    if(i===2){
      swapping=true;api.buttons('Cancel swap')
      cursor=small?null:{d:-1,i:0}
      api.hint(small?'Pick one bag on each arm to trade places.':'Pick a bag on each arm. Click or use arrows and Enter.')
      return
    }
    if(i===1){
      if(history.length){s=history.pop();stats();return}
      const arm=(s.left.at(-1)?.id??-1)>(s.right.at(-1)?.id??-1)?s.left:s.right
      if(s.left.length+s.right.length>1){arm.pop();stats()}
      return
    }
    startLoad=copyLoad(s)
    leave(s);lean=0;api.buttons()
    api.hint('Hold left or right to stay balanced.')
    api.tone(490,.14,'triangle',.09,800)
  }
  function attempt(side){
    if(rescue.side!==side||!catchBag(s,rescue))return
    saved=true;kick=1;lean=0;rescue=null
    stats();api.tone(540,.24,'triangle',.12,1120)
    api.hint('Caught it! Keep your balance.')
  }
  return {reset,action,
    down(x,y){
      const d=x<w/2?-1:1
      if(rescue)return attempt(d)
      if(swapping){
        cursor=null
        if(Math.abs(x-armX(d))<80)pick(d,Math.round((y-armY)/60)-1)
        return
      }
      if(s.phase==='load')take(d)
      else lean=steer(x)
    },
    move(x){if(!rescue&&s.phase==='walk')lean=steer(x)},
    up(){lean=0},cancel(){lean=0},
    key(code,pressed){
      const d=code==='ArrowLeft'?-1:code==='ArrowRight'?1:0
      if(swapping){
        if(!pressed)return
        cursor??={d:-1,i:0}
        if(d)cursor={d,i:0}
        if(code==='ArrowUp'||code==='ArrowDown'){
          const count=(cursor.d<0?s.left:s.right).length
          cursor.i=(cursor.i+count+(code==='ArrowUp'?-1:1))%count
        }
        if(code==='Enter'){
          pick(cursor.d,cursor.i)
          if(swapping)cursor={d:-cursor.d,i:0}
        }
        return
      }
      if(!d)return
      if(rescue){if(pressed)attempt(d);return}
      if(s.phase==='load'&&pressed)take(d)
      else lean=pressed?d:0
    },
    step(dt){
      t+=dt;kick=Math.max(0,kick-dt*4)
      if(rescue){
        rescue.time-=dt
        if(rescue.time>0)return
        drops.push({item:rescue.bag,t:0,dir:rescue.side})
        api.hint('Missed it! Lean against the tilt.')
        rescue=null;stats()
      }
      const left=s.left.length,dropped=balance(s,lean,dt)
      if(dropped){
        const dir=s.left.length<left?-1:1
        if(!used){
          used=true;lean=0
          rescue={side:dir,bag:dropped,time:windowTime}
          api.hint('Tap '+(dir<0?'left':'right')+' to catch the bag!')
          api.tone(820,.36,'sine',.12,420)
          return
        }
        api.tone(210,.3,'triangle',.12,48)
        drops.push({item:dropped,t:0,dir});stats()
      }
      drops=drops.filter(d=>(d.t+=dt)<1.25)
      if(s.phase==='done'&&(finish+=dt)>.82){
        const ok=sum(s)>0
        const points=sum(s)*100
        const recap=ok?sum(s)+' kg delivered. '+s.lost+' dropped.'+(saved?' One caught!':''):Math.floor(s.distance)+' m walked. Try a more even load.'
        api.end(ok?'Made it home!':'Groceries down!',recap,points,{label:'Same groceries',start:()=>reset(true)})
      }
    },
    draw(c){
      const full=s.left.length+s.right.length===2*LIMIT
      const offer=swapping?'Swap bags':full?'All packed!':'Next bag  '+next()+' kg'
      street(c,w,h,ground,s.distance*16,small?null:s.phase==='load'?offer:'')
      c.save();c.translate(w/2,foot+(s.phase==='walk'?Math.cos(20*t)*3:0));c.scale(scale,scale)
      hero(c,s,t,kick)
      for(const d of drops){
        tote(c,d.item,d.dir*(98+83*d.t),-51+Math.min(252,460*d.t*d.t-143*d.t),d.dir*d.t*8)
        c.save();c.translate(d.dir*(116+26*d.t),-51+340*d.t*d.t-195*d.t)
        c.rotate(-d.dir*d.t*10);produce(c,d.item.id);c.restore()
        if(d.t<.82)label(c,'−'+d.item.weight+' kg',d.dir*142,-128-d.t*110,24,red,'center',ivory,5)
      }
      c.restore()
      if(s.phase==='load'){
        if(small){
          rect(c,w/2-104,17,208,46,ivory,ink,3,20)
          label(c,offer,w/2,41,23,ink)
        }
        for(const d of [-1,1]){
          const x=armX(d),y=armY
          const arm=d<0?s.left:s.right
          if(swapping){
            rect(c,x-58,y-25,116,50,green,ink,3.5,18)
            label(c,kg(arm)+' kg',x,y,22,ivory)
            arm.forEach((b,i)=>{
              const by=y+(i+1)*60,chosen=choice?.d===d&&choice.i===i
              rect(c,x-68,by-27,136,54,chosen?'#ffcf65':ivory,chosen?green:ink,chosen?5:3,16)
              if(cursor?.d===d&&cursor.i===i)rect(c,x-63,by-22,126,44,null,'#195fca',4,11)
              tote(c,b,x-41,by-20,0,.54)
              label(c,b.weight+' kg',x+18,by,23,ink)
            })
            continue
          }
          rect(c,x-58,y-25,116,50,arm.length<LIMIT?ivory:'#ffcf65',ink,3.5,18)
          if(arm.length<LIMIT){
            circle(c,x-34,y,16,green)
            label(c,'+',x-34,y,26,ivory)
          }
          label(c,kg(arm)+' kg',x+(arm.length<LIMIT?16:0),y,22,green)
        }
      }else{
        const mw=Math.min(520,w-60)
        rect(c,w/2-mw/2,24,mw,33,ivory,ink,3,16)
        if(s.distance>.2)rect(c,w/2-mw/2+4,28,(mw-8)*s.distance/100,25,'#50d9a3',null,0,12)
        label(c,Math.floor(s.distance)+' / 100 m',w/2,41,20,ink)
        const y=h-44,m=Math.min(340,w*.64)
        rect(c,w/2-m/2,y-11,m,22,'#ff7160',ink,3,11)
        rect(c,w/2-m*.37,y-10,m*.74,20,'#61d99b')
        const x=w/2+Math.max(-.5,Math.min(.5,s.angle*.65))*m
        poly(c,[x-13,y-23,x+13,y-23,x,y+5],'#ffed73',ink,3)
        for(const d of [-1,1]){
          const tx=w/2+d*(m/2+31)
          const recover=d*s.angle<-.36
          if(recover)circle(c,tx,y,26+2*Math.sin(t*14),null,ivory,3)
          circle(c,tx,y,22,d===lean?'#fdcf33':recover?'#61d99b':ivory,ink,3)
          poly(c,[tx+9*d,y,tx-6*d,y-10,tx-6*d,y+10],ink)
        }
      }
      if(rescue){
        const k=rescue.time/windowTime,x=w/2+rescue.side*(small?135:210),y=h*.32
        rect(c,0,0,w,h,'#22152d60')
        circle(c,x,y,64,'#ffdf67',ink,5)
        c.save();c.beginPath();c.arc(x,y,59,-Math.PI/2,Math.PI*(k*2-.5));c.lineWidth=8;c.strokeStyle=red;c.stroke();c.restore()
        tote(c,rescue.bag,x,y-48+18*(1-k),Math.sin(t*12)*.12,1.08)
        rect(c,x-76,y+56,152,43,ink,ivory,3,20)
        label(c,'Catch!',x,y+78,26,ivory)
      }
    }
  }
})
